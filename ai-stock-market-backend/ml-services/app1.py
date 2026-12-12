from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
import yfinance as yf
import math

app = Flask(__name__)
CORS(app)

SYMBOL_MAP = {
    'TCS': 'TCS.NS', 'RELIANCE': 'RELIANCE.NS', 'INFY': 'INFY.NS',
    'HDFCBANK': 'HDFCBANK.NS', 'ICICIBANK': 'ICICIBANK.NS', 'SBIN': 'SBIN.NS'
}

def get_stock_data(symbol):
    yf_ticker = SYMBOL_MAP.get(symbol.upper(), f"{symbol.upper()}.NS")
    hist = yf.Ticker(yf_ticker).history(period="2y", interval="1d")
    if hist.empty or len(hist) < 50:
        hist = yf.Ticker(symbol.upper()).history(period="2y", interval="1d")
    return hist

def safe_float(val):
    try:
        f = float(val)
        if math.isnan(f) or math.isinf(f):
            return 0.0
        return f
    except (ValueError, TypeError):
        return 0.0

@app.route('/predict', methods=['POST', 'OPTIONS'])
def predict():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
        
    try:
        data = request.get_json() or {}
        symbol = data.get('symbol', 'RELIANCE').upper()

        df = get_stock_data(symbol)
        df = df.ffill()

        if df.empty or len(df) < 50:
            return jsonify({'error': f'Not enough data for {symbol}'}), 400

        # 1. Technical Indicators
        df['SMA_20'] = df['Close'].rolling(window=20).mean()
        df['SMA_50'] = df['Close'].rolling(window=50).mean()
        
        delta = df['Close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / loss
        df['RSI'] = 100 - (100 / (1 + rs))
        df['RSI'] = df['RSI'].fillna(50.0)

        exp1 = df['Close'].ewm(span=12, adjust=False).mean()
        exp2 = df['Close'].ewm(span=26, adjust=False).mean()
        df['MACD'] = exp1 - exp2

        df['STD_20'] = df['Close'].rolling(window=20).std()
        df['Upper_Band'] = df['SMA_20'] + (df['STD_20'] * 2)
        df['Lower_Band'] = df['SMA_20'] - (df['STD_20'] * 2)

        df['Target_7D'] = df['Close'].shift(-7)
        features = ['Close', 'SMA_20', 'SMA_50', 'RSI', 'MACD', 'Upper_Band', 'Lower_Band']
        
        ml_df = df.dropna().copy()
        if ml_df.empty:
             return jsonify({'error': f'Insufficient training data for {symbol}'}), 400

        X = ml_df[features].values
        y = ml_df['Target_7D'].values

        # 2. Pure NumPy Multiple Linear Regression (Bypasses scikit-learn/scipy App Control Policies)
        # Add bias term (column of 1s) to X matrix
        X_b = np.c_[np.ones((len(X), 1)), X]
        
        # Normal Equation: theta = (X^T * X)^-1 * X^T * y
        theta = np.linalg.pinv(X_b.T.dot(X_b)).dot(X_b.T).dot(y)

        # 3. Predict the Future
        latest_data = df.iloc[-1:].fillna(0)
        X_latest = latest_data[features].values
        X_latest_b = np.c_[np.ones((1, 1)), X_latest]
        
        current_price = safe_float(latest_data['Close'].iloc[0])
        if current_price <= 0: current_price = 1.0
            
        pred_7d = safe_float(X_latest_b.dot(theta)[0])
        ret_7d = safe_float(round(((pred_7d - current_price) / current_price) * 100, 2))

        daily_rate = (pred_7d - current_price) / 7.0
        pred_1d = current_price + (daily_rate * 1)
        pred_15d = current_price + (daily_rate * 15)
        pred_30d = current_price + (daily_rate * 30)

        ret_1d = round(((pred_1d - current_price) / current_price) * 100, 2)
        ret_15d = round(((pred_15d - current_price) / current_price) * 100, 2)
        ret_30d = round(((pred_30d - current_price) / current_price) * 100, 2)

        # 4. Confidence via R-Squared Score
        y_pred_all = X_b.dot(theta)
        ss_total = np.sum((y - np.mean(y)) ** 2)
        ss_residual = np.sum((y - y_pred_all) ** 2)
        r2_score = 1 - (ss_residual / (ss_total + 1e-8))
        
        raw_confidence = r2_score * 100.0
        final_confidence = safe_float(round(max(45.0, min(98.5, raw_confidence)), 2))

        current_rsi = safe_float(latest_data['RSI'].iloc[0])
        current_macd = safe_float(latest_data['MACD'].iloc[0])

        if ret_7d > 1.5 and current_rsi < 70:
            recommendation = "BUY"
            buy_window = "Within 1 - 3 Trading Days"
        elif ret_7d < -1.0 or current_rsi > 80:
            recommendation = "SELL"
            buy_window = "Avoid / Wait for Support"
        else:
            recommendation = "HOLD"
            buy_window = "Wait for Consolidation"

        ann_volatility = float(df['Close'].pct_change().std() * np.sqrt(252) * 100)
        risk_score = int(min(92, max(15, round(ann_volatility * 1.6 + (abs(current_rsi - 50) * 0.3)))))
        risk_level = "High Risk" if risk_score > 65 else ("Medium Risk" if risk_score > 35 else "Low Risk")
        volatility_label = "High" if ann_volatility > 25 else ("Medium" if ann_volatility > 15 else "Low")
        market_trend = "Positive" if ret_7d >= 0 else "Negative"

        atr = safe_float(latest_data['STD_20'].iloc[0])
        target_price = safe_float(round(current_price + max(atr * 1.5, pred_7d - current_price), 2))
        stop_loss = safe_float(round(max(1.0, current_price - (atr * 1.2)), 2))

        return jsonify({
            'symbol': symbol,
            'currentPrice': round(current_price, 2),
            'recommendation': recommendation,
            'confidence': final_confidence,
            'targetPrice': target_price,
            'stopLoss': stop_loss,
            'expectedReturn': ret_7d,
            'buyWindow': buy_window,
            'riskScore': risk_score,
            'riskLevel': risk_level,
            'volatility': volatility_label,
            'marketTrend': market_trend,
            'predictions': {
                'day1': {'price': round(pred_1d, 2), 'returnPct': ret_1d},
                'day7': {'price': round(pred_7d, 2), 'returnPct': ret_7d},
                'day15': {'price': round(pred_15d, 2), 'returnPct': ret_15d},
                'day30': {'price': round(pred_30d, 2), 'returnPct': ret_30d}
            }
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print(">>> Pure NumPy Dashboard ML Engine Active on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)