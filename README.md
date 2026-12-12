<div align="center">

# 📈 StockAI

### AI-Based Stock Market Prediction for NSE Stocks

**Forecast prices. Get Buy / Hold / Sell signals. Know your risk, all in one sleek dashboard.**

<br/>

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)

[Features](#-features) · [Preview](#-preview) · [How It Works](#-how-it-works) · [Getting Started](#-getting-started) · [API](#-api-reference) · [Roadmap](#-roadmap)

</div>

---

## 🚀 Overview

**StockAI** is a full-stack decision-support system for Indian (NSE) stocks. It pulls live market data, runs it through machine-learning models, and turns the result into clear, actionable insights: price forecasts, trading signals, target and stop-loss levels, and a risk score.

It is built as three cooperating services, a **React** dashboard, a **Spring Boot** REST API, and a **Flask + scikit-learn** ML engine, so each layer can be developed and scaled on its own.

> ⚠️ **Educational project.** Nothing here is financial advice. See the [disclaimer](#️-disclaimer).

## ✨ Features

| | Feature | What you get |
|---|---|---|
| 🔮 | **Multi-horizon forecasts** | Predicted price and return for **1, 7, 15 and 30 days** |
| 🎯 | **AI trading signals** | **BUY / HOLD / SELL** with a confidence score, 7-day target price and expected return |
| 🛑 | **Smart stop-loss** | Volatility-aware (ATR-based) stop-loss level for every signal |
| 🛡️ | **Risk analysis** | Risk score (10 to 95) from volatility and RSI, labelled Low / Medium / High |
| 🗓️ | **Buy window** | Suggested timing, e.g. *"1 - 3 Trading Days"* or *"Wait for Support"* |
| 📊 | **Interactive charts** | Price charts and indicator views built with Recharts |
| ⭐ | **Watchlist** | Track your favourite stocks, saved in MongoDB |
| 💼 | **Portfolio tracker** | Record holdings and see invested value vs. current value |
| 🔔 | **Price alerts** | Create and manage alerts for the stocks you follow |
| 🧮 | **Option price estimates** | Black-Scholes call/put estimates returned alongside each forecast |
| 🔐 | **Accounts** | Register and log in with username or email |

**Pages:** Dashboard · Market Overview · Stock Search · AI Recommendations · Risk Analysis · Watchlist · Portfolio · News Sentiment *(in progress)* · Alerts · Profile

**Covered stocks (12):** TCS · RELIANCE · INFY · HDFCBANK · ICICIBANK · SBIN · WIPRO · BHARTIARTL · ITC · KOTAKBANK · LT · AXISBANK

## 🖼️ Preview

<p align="center">
  <img src="docs/screenshots/ui-preview.jpeg" alt="StockAI dashboard design preview" width="900"/>
</p>

<details>
<summary><b>📐 See the page wireframes</b></summary>
<br/>
<p align="center">
  <img src="docs/screenshots/wireframes.jpeg" alt="StockAI page wireframes" width="900"/>
</p>
</details>

<!--
Add real app screenshots here once you have them, e.g.:
<p align="center"><img src="docs/screenshots/ai-recommendations.png" alt="AI Recommendations" width="900"/></p>
-->

## 🧠 How It Works

```mermaid
flowchart LR
    U(["👤 User"]) --> F["⚛️ React + Vite<br/>:5173"]
    F -->|REST| S["☕ Spring Boot API<br/>:8080"]
    S -->|"prices + symbol"| M["🐍 Flask ML Service<br/>:5000"]
    S --> D[("🍃 MongoDB<br/>:27017")]
    S -->|"daily OHLCV"| Y["📉 Yahoo Finance"]
    M -->|"3-year history"| Y
```

1. The **React** app asks the **Spring Boot** API for a stock's data or prediction.
2. Spring Boot fetches recent daily prices from Yahoo Finance and forwards them to the **Flask ML service**.
3. The ML service builds technical features, runs the trained models, and returns forecasts, a signal, and risk metrics.
4. Watchlists, portfolios, alerts, and user accounts are stored in **MongoDB**.

### 🤖 The ML engine

- **Models:** scikit-learn `HistGradientBoosting` regressors, one per horizon (1, 7, 15, 30 days), plus a classifier that estimates the probability of an upward move.
- **Features (13):** distance from 20/50-day SMA, RSI, MACD and signal line, Bollinger %B and width, ATR, volume ratio, 1/3/5-day returns, and the Nifty 50 7-day return as a market-regime signal.
- **Training data:** 3 years of daily history per stock via `yfinance`, scaled with `StandardScaler`.
- **Signal logic:** a BUY needs a predicted 7-day gain above an ATR-based threshold, a non-overbought RSI, and a high enough up-move probability; a SELL triggers on a predicted drop or an overbought RSI.
- **Self-healing:** if a stock's model file is missing, the service trains one automatically on the first request.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, React Router, Recharts, Lucide Icons |
| **Backend API** | Java 21, Spring Boot, Spring Web (REST), Spring Data MongoDB |
| **ML service** | Python, Flask, Flask-CORS, scikit-learn, pandas, NumPy, yfinance, joblib |
| **Database** | MongoDB |
| **Data source** | Yahoo Finance |

## 🏁 Getting Started

### Prerequisites

- **Node.js** 20+ and npm
- **Java JDK 21**
- **Python** 3.10+
- **MongoDB** Community Server running on `localhost:27017`

### 1. Clone the repository

```bash
git clone https://github.com/YugalSarode/AI-Based-Stock-Market-Prediction.git
cd AI-Based-Stock-Market-Prediction
```

### 2. Start the ML service (port 5000)

```bash
cd ai-stock-market-backend/ml-services
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
python app.py
```

### 3. Start the Spring Boot API (port 8080)

Make sure MongoDB is running, then in a new terminal:

```bash
cd ai-stock-market-system

# Windows
mvnw.cmd spring-boot:run
# macOS / Linux
# ./mvnw spring-boot:run
```

### 4. Start the React frontend (port 5173)

In a third terminal:

```bash
cd ai-stock-market-backend
npm install
npm run dev
```

Open **http://localhost:5173** and register an account to get started. 🎉

> **Start order:** ML service → Spring Boot → Frontend.

### Configuration

The default settings need no API keys. To point the API at a different MongoDB (for example MongoDB Atlas), edit `ai-stock-market-system/src/main/resources/application.properties`:

```properties
server.port=8080
spring.data.mongodb.uri=mongodb://localhost:27017/ai_stock_market
```

> 🔒 Never commit API keys or passwords. Keep secrets in environment variables and reference them as `${MY_SECRET}`.

### Retraining the models

Pre-trained models for all 12 stocks are included in `ml-services/models/`. To retrain them on fresh data:

```bash
cd ai-stock-market-backend/ml-services
python train_models.py
```

## 🔌 API Reference

**Spring Boot API** · `http://localhost:8080`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Log in with username or email |
| `GET` | `/api/stocks/{symbol}` | Recent daily price data |
| `GET` | `/api/prediction/{symbol}` | AI forecast, signal and risk metrics |
| `GET` `POST` `DELETE` | `/api/watchlist/...` | Manage the watchlist |
| `GET` `POST` `DELETE` | `/api/portfolio/...` | Manage portfolio holdings |
| `GET` `POST` `DELETE` | `/api/alerts/...` | Manage price alerts |

**Flask ML service** · `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/predict` | Run the models for a symbol |

<details>
<summary><b>📦 Example prediction response</b></summary>

```json
{
  "symbol": "TCS",
  "currentPrice": 3820.50,
  "recommendation": "BUY",
  "confidence": 71.4,
  "targetPrice": 3905.20,
  "stopLoss": 3752.10,
  "expectedReturn": 2.22,
  "buyWindow": "1 - 3 Trading Days",
  "riskScore": 38,
  "riskLevel": "Medium Risk",
  "predictions": {
    "day1":  { "price": 3831.10, "returnPct": 0.28 },
    "day7":  { "price": 3905.20, "returnPct": 2.22 },
    "day15": { "price": 3940.00, "returnPct": 3.13 },
    "day30": { "price": 3988.75, "returnPct": 4.40 }
  }
}
```

*Values above are illustrative.*
</details>

## 📁 Project Structure

```
AI-Based-Stock-Market-Prediction/
├── ai-stock-market-backend/        # React + Vite frontend and the ML service
│   ├── src/
│   │   ├── components/             # Navbar, Sidebar, charts
│   │   ├── pages/                  # Dashboard, Portfolio, Risk Analysis, ...
│   │   └── services/api.js         # REST client for the Spring Boot API
│   └── ml-services/                # Flask ML API
│       ├── app.py                  # /predict endpoint
│       ├── train_models.py         # Feature engineering + model training
│       └── models/                 # Trained models and scalers (.pkl)
├── ai-stock-market-system/         # Spring Boot REST API
│   └── src/main/java/com/aistock/  # controller · service · model · repository
└── docs/screenshots/               # README images
```

## 🧩 Troubleshooting

- **Predictions fail or time out:** make sure the Flask ML service is running on port 5000 *before* you open the app.
- **CORS errors in the browser:** the API only allows the frontend at `http://localhost:5173`. Run Vite on its default port.
- **scikit-learn version warning when loading models:** the `.pkl` files were saved with a specific version. Run `python train_models.py` to retrain them for your environment.
- **Empty data for a stock:** Yahoo Finance occasionally rate-limits requests. Wait a minute and try again.

## 🗺️ Roadmap

- [ ] 📰 News sentiment analysis (the UI and Spring Boot route are ready; the Python NLP endpoint is next)
- [ ] 🔐 Stronger authentication: password hashing (BCrypt) and JWT with Spring Security
- [ ] 📈 Backtesting and model accuracy dashboard
- [ ] 🐳 Docker Compose setup to run all services with one command
- [ ] ☁️ Cloud deployment

## ⚠️ Disclaimer

StockAI is built **for learning and demonstration only**. Predictions come from statistical models trained on historical data and **can be wrong**. Nothing in this project is financial, investment, or trading advice. Do your own research and consult a registered advisor before investing.

## 🤝 Contributing

Ideas and improvements are welcome! Fork the repo, create a feature branch, and open a pull request.

## 👨‍💻 Author

Built by **[@YugalSarode](https://github.com/YugalSarode)**

<div align="center">

⭐ **If you found this project useful, please give it a star!** ⭐

</div>
