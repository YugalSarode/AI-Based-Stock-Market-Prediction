import math
import traceback
import numpy as np
import pandas as pd
import yfinance as yf
from flask import Flask, jsonify, request
from flask_cors import CORS
import joblib
import os

from train_models import (
    create_stationary_features,
    train_and_save_model,
    FEATURE_COLS,
    SYMBOL_MAP
)

app = Flask(__name__)
CORS(app)

# In-memory Portfolio Storage (Connect to DB in production)
USER_PORTFOLIO = [
    {"id": 1, "symbol": "RELIANCE", "buyPrice": 1150.00, "quantity": 100, "totalInvested": 115000.00},
    {"id": 2, "symbol": "TCS", "buyPrice": 2000.00, "quantity": 67.5, "totalInvested": 135000.00}
]

def safe_float(val, default=0.0):
    try:
        f = float(val)
        return default if (math.isnan(f) or math.isinf(f)) else f
    except (ValueError, TypeError):
        return default

def black_scholes_price(S, K, T, r, sigma, option_type='call'):
    if T <= 0:
        return max(0.0, S - K) if option_type.lower() == 'call' else max(0.0, K - S)
    if sigma <= 0 or S <= 0 or K <= 0:
        return 0.0

    d1 = (math.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)

    def norm_cdf(x):
        return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

    if option_type.lower() == 'call':
        price = S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)
    else:
        price = K * math.exp(-r * T) * norm_cdf(-d2) - S * norm_cdf(-d1)
    
    return max(0.0, price)

def load_models(symbol):
    try:
        scaler = joblib.load(f'models/scaler_{symbol}.pkl')
        model_7d = joblib.load(f'models/model_7d_{symbol}.pkl')
        model_cls = joblib.load(f'models/model_cls_{symbol}.pkl')
        model_1d = joblib.load(f'models/model_1d_{symbol}.pkl')
        model_15d = joblib.load(f'models/model_15d_{symbol}.pkl')
        model_30d = joblib.load(f'models/model_30d_{symbol}.pkl')
        tech_state = joblib.load(f'models/tech_state_{symbol}.pkl')
        return scaler, model_7d, model_cls, model_1d, model_15d, model_30d, tech_state
    except FileNotFoundError:
        print(f"Model missing for {symbol}. Triggering dynamic model training...")
        success = train_and_save_model(symbol)
        if success:
            return load_models(symbol)
        return None

# ==========================================
# PORTFOLIO ENDPOINTS
# ==========================================
@app.route('/api/portfolio', methods=['GET'])
def get_portfolio():
    return jsonify({'portfolio': USER_PORTFOLIO}), 200

@app.route('/api/portfolio/add', methods=['POST'])
def add_to_portfolio():
    try:
        data = request.get_json() or {}
        symbol = data.get('symbol', '').upper()
        buy_price = safe_float(data.get('buyPrice'))
        quantity = safe_float(data.get('quantity'))

        if not symbol or buy_price <= 0 or quantity <= 0:
            return jsonify({'error': 'Invalid stock parameters provided.'}), 400

        new_entry = {
            "id": len(USER_PORTFOLIO) + 1,
            "symbol": symbol,
            "buyPrice": round(buy_price, 2),
            "quantity": quantity,
            "totalInvested": round(buy_price * quantity, 2)
        }
        USER_PORTFOLIO.append(new_entry)
        return jsonify({'message': f'{symbol} added to portfolio!', 'portfolio': USER_PORTFOLIO}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==========================================
# PREDICTION ENDPOINT
# ==========================================
@app.route('/predict', methods=['POST', 'OPTIONS'])
def predict():
    if request.method == 'OPTIONS':
        return jsonify({}), 200

    try:
        data = request.get_json() or {}
        symbol = data.get('symbol', 'RELIANCE').upper()
        days_to_expiry = int(data.get('days_to_expiry', 7))

        models = load_models(symbol)
        if not models:
            return jsonify({'error': f'Failed to load or generate model for {symbol}.'}), 404

        scaler, model_7d, model_cls, model_1d, model_15d, model_30d, tech_state = models
        
        yf_ticker = SYMBOL_MAP.get(symbol, f"{symbol}.NS")
        recent_hist = yf.Ticker(yf_ticker).history(period="3mo", interval="1d")
        nifty_hist = yf.Ticker("^NSEI").history(period="3mo", interval="1d")

        if recent_hist.empty:
            return jsonify({'error': f'Could not fetch recent market data for {symbol}.'}), 500

        nifty_rets = nifty_hist['Close'].pct_change(7).reindex(recent_hist.index).ffill().bfill()
        recent_hist['Nifty_Ret_7D'] = nifty_rets

        current_price = safe_float(recent_hist['Close'].iloc[-1])

        feat_df = create_stationary_features(recent_hist)
        latest_feat_row = feat_df.iloc[-1:][FEATURE_COLS].ffill()
        
        if latest_feat_row.isnull().any().any():
            return jsonify({'error': 'Incomplete indicator data for live prediction.'}), 500

        X_latest = scaler.transform(latest_feat_row.values)

        pred_ret_1d = safe_float(model_1d.predict(X_latest)[0])
        pred_ret_7d = safe_float(model_7d.predict(X_latest)[0])
        pred_ret_15d = safe_float(model_15d.predict(X_latest)[0])
        pred_ret_30d = safe_float(model_30d.predict(X_latest)[0])

        buy_proba = model_cls.predict_proba(X_latest)[0]
        confidence = round(float(max(buy_proba) * 100), 2)

        pred_1d_price = current_price * (1 + pred_ret_1d)
        pred_7d_price = current_price * (1 + pred_ret_7d)
        pred_15d_price = current_price * (1 + pred_ret_15d)
        pred_30d_price = current_price * (1 + pred_ret_30d)

        current_rsi = safe_float(feat_df['RSI'].iloc[-1])
        current_atr_norm = safe_float(feat_df['ATR_Norm'].iloc[-1])
        current_macd_norm = safe_float(feat_df['MACD_Norm'].iloc[-1])
        
        current_atr_abs = current_atr_norm * current_price
        current_macd_abs = current_macd_norm * current_price

        significance_threshold = (current_atr_abs * 0.5) / current_price 

        if pred_ret_7d > significance_threshold and current_rsi < 68 and buy_proba[1] > 0.58:
            recommendation = "BUY"
            buy_window = "1 - 3 Trading Days"
        elif pred_ret_7d < -significance_threshold or current_rsi > 75:
            recommendation = "SELL"
            buy_window = "Wait for Support"
        else:
            recommendation = "HOLD"
            buy_window = "Consolidation Range"

        ann_volatility = float(recent_hist['Close'].pct_change().std() * np.sqrt(252) * 100)
        risk_score = int(min(95, max(10, round(ann_volatility * 1.4 + (abs(current_rsi - 50) * 0.25)))))
        risk_level = "High Risk" if risk_score > 65 else ("Medium Risk" if risk_score > 35 else "Low Risk")

        risk_free_rate = 0.065
        t_current = days_to_expiry / 365.0
        t_future_7d = max(0.0, (days_to_expiry - 7) / 365.0)

        nearest_strike = round(current_price / 50) * 50
        est_iv = max(0.12, ann_volatility / 100.0)
        
        moneyness = nearest_strike / current_price
        if moneyness < 0.95:
            est_iv *= 1.15
        elif moneyness > 1.05:
            est_iv *= 1.10

        current_call = black_scholes_price(current_price, nearest_strike, t_current, risk_free_rate, est_iv, 'call')
        current_put = black_scholes_price(current_price, nearest_strike, t_current, risk_free_rate, est_iv, 'put')

        pred_call = black_scholes_price(pred_7d_price, nearest_strike, t_future_7d, risk_free_rate, est_iv, 'call')
        pred_put = black_scholes_price(pred_7d_price, nearest_strike, t_future_7d, risk_free_rate, est_iv, 'put')

        return jsonify({
            'symbol': symbol,
            'currentPrice': round(current_price, 2),
            'recommendation': recommendation,
            'confidence': confidence,
            'targetPrice': round(pred_7d_price, 2),
            'stopLoss': round(max(1.0, current_price - (current_atr_abs * 1.5)), 2),
            'expectedReturn': round(pred_ret_7d * 100, 2),
            'buyWindow': buy_window,
            'riskScore': risk_score,
            'riskLevel': risk_level,
            'technicalIndicators': {
                'rsi': round(current_rsi, 2),
                'macd': round(current_macd_abs, 2),
                'atr': round(current_atr_abs, 2),
                'RSI': round(current_rsi, 2),
                'MACD': round(current_macd_abs, 2),
                'ATR': round(current_atr_abs, 2)
            },
            'predictions': {
                'day1': {'price': round(pred_1d_price, 2), 'returnPct': round(pred_ret_1d * 100, 2)},
                'day7': {'price': round(pred_7d_price, 2), 'returnPct': round(pred_ret_7d * 100, 2)},
                'day15': {'price': round(pred_15d_price, 2), 'returnPct': round(pred_ret_15d * 100, 2)},
                'day30': {'price': round(pred_30d_price, 2), 'returnPct': round(pred_ret_30d * 100, 2)}
            },
            'options': {
                'strike': nearest_strike,
                'daysToExpiry': days_to_expiry,
                'currentCall': round(current_call, 2),
                'currentPut': round(current_put, 2),
                'predictedCall_7d': round(pred_call, 2),
                'predictedPut_7d': round(pred_put, 2)
            },
            'modelUsed': 'HistGradientBoosting (Stationary + Dynamic Auto-Training)'
        })

    except Exception:
        traceback.print_exc()
        return jsonify({'error': 'Prediction runtime failure.'}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)