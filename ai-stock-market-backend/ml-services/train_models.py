import os
import math
import joblib
import numpy as np
import pandas as pd
import yfinance as yf
from sklearn.ensemble import HistGradientBoostingClassifier, HistGradientBoostingRegressor
from sklearn.model_selection import TimeSeriesSplit
from sklearn.preprocessing import StandardScaler

# Ensure models directory exists
os.makedirs('models', exist_ok=True)

SYMBOL_MAP = {
    'TCS': 'TCS.NS', 'RELIANCE': 'RELIANCE.NS', 'INFY': 'INFY.NS',
    'HDFCBANK': 'HDFCBANK.NS', 'ICICIBANK': 'ICICIBANK.NS', 'SBIN': 'SBIN.NS',
    'WIPRO': 'WIPRO.NS', 'BHARTIARTL': 'BHARTIARTL.NS', 'ITC': 'ITC.NS',
    'KOTAKBANK': 'KOTAKBANK.NS', 'LT': 'LT.NS', 'AXISBANK': 'AXISBANK.NS'
}

FEATURE_COLS = [
    'Dist_SMA_20', 'Dist_SMA_50', 'RSI', 'MACD_Norm', 'MACD_Signal_Norm',
    'Bollinger_PctB', 'Bollinger_Width', 'ATR_Norm', 'Vol_Ratio',
    'Ret_1D', 'Ret_3D', 'Ret_5D', 'Nifty_Ret_7D'
]

def get_stock_data(symbol):
    yf_ticker = SYMBOL_MAP.get(symbol.upper(), f"{symbol.upper()}.NS")
    try:
        hist = yf.Ticker(yf_ticker).history(period="3y", interval="1d")
        if hist.empty or len(hist) < 150:
            hist = yf.Ticker(symbol.upper()).history(period="3y", interval="1d")
        
        # Add Nifty 50 Market Regime Data
        nifty = yf.Ticker("^NSEI").history(period="3y", interval="1d")
        nifty_rets = nifty['Close'].pct_change(7).reindex(hist.index).ffill().bfill()
        hist['Nifty_Ret_7D'] = nifty_rets
        
        return hist
    except Exception as e:
        print(f"Error fetching {symbol}: {e}")
        return pd.DataFrame()

def create_stationary_features(df):
    data = df.copy()
    
    # Moving Average Distances
    sma_20 = data['Close'].rolling(20).mean()
    sma_50 = data['Close'].rolling(50).mean()
    data['Dist_SMA_20'] = (data['Close'] - sma_20) / sma_20
    data['Dist_SMA_50'] = (data['Close'] - sma_50) / sma_50

    # RSI
    delta = data['Close'].diff()
    gain = delta.where(delta > 0, 0).rolling(14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(14).mean()
    rs = gain / (loss + 1e-9)
    data['RSI'] = 100 - (100 / (1 + rs))

    # Normalized MACD
    exp1 = data['Close'].ewm(span=12, adjust=False).mean()
    exp2 = data['Close'].ewm(span=26, adjust=False).mean()
    macd = exp1 - exp2
    macd_signal = macd.ewm(span=9, adjust=False).mean()
    data['MACD_Norm'] = macd / data['Close']
    data['MACD_Signal_Norm'] = macd_signal / data['Close']

    # Bollinger %B & Bandwidth
    std_20 = data['Close'].rolling(20).std()
    upper_band = sma_20 + (std_20 * 2)
    lower_band = sma_20 - (std_20 * 2)
    data['Bollinger_PctB'] = (data['Close'] - lower_band) / (upper_band - lower_band + 1e-9)
    data['Bollinger_Width'] = (upper_band - lower_band) / sma_20

    # Normalized ATR
    tr = np.maximum(
        data['High'] - data['Low'],
        np.maximum(abs(data['High'] - data['Close'].shift(1)), abs(data['Low'] - data['Close'].shift(1)))
    )
    data['ATR_Norm'] = tr.rolling(14).mean() / data['Close']

    # Volume Ratio & Returns
    data['Vol_Ratio'] = data['Volume'] / (data['Volume'].rolling(20).mean() + 1e-9)
    data['Ret_1D'] = data['Close'].pct_change(1)
    data['Ret_3D'] = data['Close'].pct_change(3)
    data['Ret_5D'] = data['Close'].pct_change(5)

    # Multi-horizon explicit target returns
    data['Target_1D'] = data['Close'].shift(-1) / data['Close'] - 1
    data['Target_7D'] = data['Close'].shift(-7) / data['Close'] - 1
    data['Target_15D'] = data['Close'].shift(-15) / data['Close'] - 1
    data['Target_30D'] = data['Close'].shift(-30) / data['Close'] - 1
    
    # Dynamic Direction Classification Threshold
    data['ATR_Abs'] = data['ATR_Norm'] * data['Close']
    data['Target_Direction_7D'] = (data['Target_7D'] > (data['ATR_Abs'] * 0.5 / data['Close'])).astype(int)

    # Lag features by 1 day to eliminate look-ahead bias
    data[FEATURE_COLS] = data[FEATURE_COLS].shift(1)

    return data

def train_and_save_model(symbol):
    symbol = symbol.upper()
    print(f"Training model for {symbol}...")
    raw_df = get_stock_data(symbol)
    if raw_df.empty or len(raw_df) < 150:
        print(f"Insufficient historical data for {symbol}.")
        return False

    df = create_stationary_features(raw_df).ffill()
    ml_df = df.dropna(subset=FEATURE_COLS + ['Target_7D', 'Target_Direction_7D']).copy()

    if len(ml_df) < 100:
        print(f"Clean dataset too small for {symbol}.")
        return False

    X = ml_df[FEATURE_COLS].values
    y_7d = ml_df['Target_7D'].values
    y_dir = ml_df['Target_Direction_7D'].values
    y_1d = ml_df['Target_1D'].values
    y_15d = ml_df['Target_15D'].values
    y_30d = ml_df['Target_30D'].values

    final_scaler = StandardScaler()
    X_scaled = final_scaler.fit_transform(X)

    # Train Regressors & Classifiers
    model_7d = HistGradientBoostingRegressor(max_iter=120, max_depth=5, random_state=42).fit(X_scaled, y_7d)
    model_cls = HistGradientBoostingClassifier(max_iter=120, max_depth=4, random_state=42).fit(X_scaled, y_dir)
    model_1d = HistGradientBoostingRegressor(max_iter=100, max_depth=4, random_state=42).fit(X_scaled, y_1d)
    model_15d = HistGradientBoostingRegressor(max_iter=100, max_depth=4, random_state=42).fit(X_scaled, y_15d)
    model_30d = HistGradientBoostingRegressor(max_iter=100, max_depth=4, random_state=42).fit(X_scaled, y_30d)

    # Save artifacts
    joblib.dump(final_scaler, f'models/scaler_{symbol}.pkl')
    joblib.dump(model_7d, f'models/model_7d_{symbol}.pkl')
    joblib.dump(model_cls, f'models/model_cls_{symbol}.pkl')
    joblib.dump(model_1d, f'models/model_1d_{symbol}.pkl')
    joblib.dump(model_15d, f'models/model_15d_{symbol}.pkl')
    joblib.dump(model_30d, f'models/model_30d_{symbol}.pkl')
    
    latest_row = df.iloc[-1:]
    tech_state = {
        'price': latest_row['Close'].iloc[0],
        'rsi': latest_row['RSI'].iloc[0],
        'atr_norm': latest_row['ATR_Norm'].iloc[0],
        'macd_norm': latest_row['MACD_Norm'].iloc[0]
    }
    joblib.dump(tech_state, f'models/tech_state_{symbol}.pkl')
    print(f"Model for {symbol} saved successfully.")
    return True

if __name__ == '__main__':
    for symbol in SYMBOL_MAP.keys():
        train_and_save_model(symbol)