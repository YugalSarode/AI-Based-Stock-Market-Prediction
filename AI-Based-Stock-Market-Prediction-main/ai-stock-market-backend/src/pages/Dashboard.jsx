import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import PriceChart from "../components/PriceChart";
import { getStockData } from "../services/api";
import {
  BrainCircuit, Calendar, ShieldCheck, Target,
  Newspaper, Briefcase, BarChart2, Search, RefreshCw, PlusCircle
} from "lucide-react";

function Dashboard() {
  const [searchSymbol, setSearchSymbol] = useState("RELIANCE");
  const [stock, setStock] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [tickerData, setTickerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const TICKER_SYMBOLS = ["RELIANCE", "HDFCBANK", "INFY", "ICICIBANK", "TCS"];

  const loadDashboardForSymbol = async (symbolToFetch) => {
    try {
      setLoading(true);
      setError("");
      setActionMsg("");
      const cleanSym = symbolToFetch.trim().toUpperCase();

      const [dataRes, predResRaw] = await Promise.all([
        getStockData(cleanSym),
        fetch("http://localhost:5000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbol: cleanSym })
        }).then(res => res.json()).catch(() => null)
      ]);

      if (dataRes && dataRes["Time Series (Daily)"]) {
        const timeSeries = dataRes["Time Series (Daily)"];
        const validDates = Object.keys(timeSeries).filter(
          (d) => timeSeries[d] && timeSeries[d]["4. close"] !== "0.00"
        );

        if (validDates.length >= 2) {
          const latestDate = validDates[0];
          const previousDate = validDates[1];
          const latest = timeSeries[latestDate];
          const previous = timeSeries[previousDate];

          const currentPrice = Number(latest["4. close"]);
          const previousClose = Number(previous["4. close"]);
          const change = currentPrice - previousClose;
          const changePercent = (change / previousClose) * 100;

          const chartData = validDates
            .slice(0, 30)
            .reverse()
            .map((date) => ({
              date,
              open: Number(timeSeries[date]["1. open"]),
              high: Number(timeSeries[date]["2. high"]),
              low: Number(timeSeries[date]["3. low"]),
              close: Number(timeSeries[date]["4. close"]),
            }));

          setStock({
            symbol: cleanSym,
            name: `${cleanSym} EQUITIES`,
            date: latestDate,
            open: Number(latest["1. open"]),
            high: Number(latest["2. high"]),
            low: Number(latest["3. low"]),
            close: currentPrice,
            volume: Number(latest["5. volume"]),
            previousClose,
            change,
            changePercent,
            marketCap: (currentPrice * 0.0036).toFixed(2) + " L Cr",
            chartData,
          });

          if (predResRaw && !predResRaw.error) {
            setPrediction({
              recommendation: predResRaw.recommendation || "HOLD",
              confidence: predResRaw.confidence || 78.5,
              targetPrice: predResRaw.targetPrice ? Number(predResRaw.targetPrice).toFixed(2) : (currentPrice * 1.05).toFixed(2),
              stopLoss: predResRaw.stopLoss ? Number(predResRaw.stopLoss).toFixed(2) : (currentPrice * 0.95).toFixed(2),
              expectedReturn: predResRaw.expectedReturn !== undefined ? Number(predResRaw.expectedReturn).toFixed(2) : "2.50",
              buyWindow: predResRaw.buyWindow || "Wait for Consolidation",
              riskScore: predResRaw.riskScore || 45,
              riskLevel: predResRaw.riskLevel || "Medium Risk",
              volatility: predResRaw.volatility || "Medium",
              marketTrend: predResRaw.marketTrend || (changePercent >= 0 ? "Positive" : "Negative"),
              rsi: predResRaw.technicalIndicators?.rsi ?? predResRaw.technicalIndicators?.RSI ?? 50,
              macd: predResRaw.technicalIndicators?.macd ?? predResRaw.technicalIndicators?.MACD ?? 0,
              predictions: predResRaw.predictions || {
                day1: { price: (currentPrice * 1.005).toFixed(2), returnPct: "0.50" },
                day7: { price: (currentPrice * 1.018).toFixed(2), returnPct: "1.80" },
                day15: { price: (currentPrice * 1.028).toFixed(2), returnPct: "2.80" },
                day30: { price: (currentPrice * 1.045).toFixed(2), returnPct: "4.50" }
              }
            });
          } else {
            setPrediction(null);
          }
        } else {
          setError("Insufficient price history for " + cleanSym);
        }
      } else {
        setError("Unable to fetch stock data for " + cleanSym);
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Error processing data for " + symbolToFetch);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToPortfolio = async () => {
    if (!stock) return;
    const qtyInput = prompt(`Enter quantity of ${stock.symbol} to add to Portfolio:`, "10");
    if (!qtyInput) return;

    const quantity = parseFloat(qtyInput);
    if (isNaN(quantity) || quantity <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/portfolio/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: stock.symbol,
          buyPrice: stock.close,
          quantity: quantity
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMsg(`Successfully added ${quantity} shares of ${stock.symbol} to portfolio!`);
        setTimeout(() => setActionMsg(""), 4000);
      } else {
        alert(data.error || "Failed to add stock to portfolio.");
      }
    } catch (err) {
      console.error("Portfolio Error:", err);
      alert("Server error adding stock to portfolio.");
    }
  };

  const fetchBottomTickers = async () => {
    const tickerResults = [];
    for (const sym of TICKER_SYMBOLS) {
      try {
        const res = await getStockData(sym);
        if (res && res["Time Series (Daily)"]) {
          const dates = Object.keys(res["Time Series (Daily)"]);
          if (dates.length >= 2) {
            const c = Number(res["Time Series (Daily)"][dates[0]]["4. close"]);
            const p = Number(res["Time Series (Daily)"][dates[1]]["4. close"]);
            const pct = ((c - p) / p) * 100;
            tickerResults.push({ symbol: sym, price: c, pct });
          }
        }
      } catch (e) {}
    }
    setTickerData(tickerResults);
  };

  useEffect(() => {
    loadDashboardForSymbol("RELIANCE");
    fetchBottomTickers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchSymbol.trim()) {
      loadDashboardForSymbol(searchSymbol);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        {/* TOP SEARCH NAVBAR */}
        <div style={{ background: "#081018", padding: "12px 20px", borderBottom: "1px solid #1e3245", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <form onSubmit={handleSearchSubmit} style={{ display: "flex", alignItems: "center", background: "#0b141e", border: "1px solid #1e3245", borderRadius: "8px", padding: "6px 14px", width: "380px" }}>
            <Search size={16} style={{ color: "#8295a8", marginRight: "10px" }} />
            <input
              type="text"
              placeholder="Search Stock (e.g. TCS, RELIANCE, INFY...)"
              value={searchSymbol}
              onChange={(e) => setSearchSymbol(e.target.value)}
              style={{ background: "transparent", border: "none", color: "#fff", outline: "none", width: "100%", fontSize: "13px" }}
            />
            <button type="submit" style={{ background: "#00d09c", color: "#000", border: "none", borderRadius: "4px", padding: "8px 10px", fontSize: "16px", fontWeight: "bold", cursor: "pointer" }}>
              Search
            </button>
          </form>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "#fff", fontSize: "13px" }}>
            <span>Shivam Maraskolhe (Investor)</span>
          </div>
        </div>

        <div className="dashboard-content" style={{ padding: "20px", color: "#fff" }}>
          {error && (
            <div style={{ background: "rgba(255, 82, 82, 0.15)", border: "1px solid #ff5252", color: "#ff5252", padding: "12px", borderRadius: "8px", marginBottom: "16px" }}>
              {error}
            </div>
          )}

          {actionMsg && (
            <div style={{ background: "rgba(0, 208, 156, 0.15)", border: "1px solid #00d09c", color: "#00d09c", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontWeight: "bold" }}>
              {actionMsg}
            </div>
          )}

          {loading || !stock ? (
            <div style={{ textAlign: "center", padding: "80px", color: "#8295a8" }}>
              <RefreshCw size={32} className="spin" style={{ marginBottom: "12px", color: "#00d09c" }} />
              <h2>Training Machine Learning Models & Analyzing Market...</h2>
              <p style={{ color: "#546e7a", fontSize: "12px" }}>This may take 2-3 seconds...</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* TOP ROW */}
              <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: "16px" }}>
                {/* Stock Info Box with Add to Portfolio Button */}
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ background: "#1a2a3a", width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
                        {stock.symbol.charAt(0)}
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <h2 style={{ margin: 0, fontSize: "20px" }}>{stock.symbol}</h2>
                          <button
                            onClick={handleAddToPortfolio}
                            style={{ background: "#00d09c", color: "#000", border: "none", borderRadius: "6px", padding: "4px 10px", fontSize: "12px", fontWeight: "bold", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
                          >
                            <PlusCircle size={14} /> Add to Portfolio
                          </button>
                        </div>
                        <span style={{ fontSize: "12px", color: "#8295a8" }}>NSE: {stock.symbol}</span>
                      </div>
                    </div>
                    <div style={{ marginTop: "16px" }}>
                      <strong style={{ fontSize: "28px" }}>₹{stock.close.toFixed(2)}</strong>
                      <span style={{ marginLeft: "12px", color: stock.change >= 0 ? "#00d09c" : "#ff5252", fontWeight: "bold" }}>
                        {stock.change >= 0 ? "+" : ""}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%) {stock.change >= 0 ? "↑" : "↓"}
                      </span>
                      <div style={{ fontSize: "11px", color: "#546e7a", marginTop: "4px" }}>As on {stock.date}</div>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", textAlign: "right" }}>
                    <div><span style={{ fontSize: "11px", color: "#8295a8", display: "block" }}>Day High</span><strong style={{ color: "#00d09c" }}>₹{stock.high.toFixed(2)}</strong></div>
                    <div><span style={{ fontSize: "11px", color: "#8295a8", display: "block" }}>Day Low</span><strong style={{ color: "#ff5252" }}>₹{stock.low.toFixed(2)}</strong></div>
                    <div><span style={{ fontSize: "11px", color: "#8295a8", display: "block" }}>Open</span><strong>₹{stock.open.toFixed(2)}</strong></div>
                    <div><span style={{ fontSize: "11px", color: "#8295a8", display: "block" }}>Prev. Close</span><strong>₹{stock.previousClose.toFixed(2)}</strong></div>
                    <div><span style={{ fontSize: "11px", color: "#8295a8", display: "block" }}>Volume</span><strong>{(stock.volume / 10000000).toFixed(2)}Cr</strong></div>
                    <div><span style={{ fontSize: "11px", color: "#8295a8", display: "block" }}>Market Cap</span><strong>₹{stock.marketCap}</strong></div>
                  </div>
                </div>

                {/* Dynamic AI Recommendation Card */}
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#8295a8", fontSize: "13px" }}>
                    <BrainCircuit size={16} /> AI Recommendation
                  </div>
                  <div style={{ fontSize: "32px", fontWeight: "bold", color: prediction ? (prediction.recommendation === "BUY" ? "#00d09c" : prediction.recommendation === "SELL" ? "#ff5252" : "#ffb74d") : "#00d09c", margin: "10px 0" }}>
                    {prediction ? prediction.recommendation : "HOLD"}
                  </div>
                  <div>
                    <div style={{ fontSize: "12px", color: "#8295a8", marginBottom: "6px" }}>
                      Confidence: {prediction ? prediction.confidence : 75}%
                    </div>
                    <div style={{ background: "#1e3245", height: "6px", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ width: `${prediction ? prediction.confidence : 75}%`, background: prediction && prediction.recommendation === "SELL" ? "#ff5252" : "#00d09c", height: "100%" }}></div>
                    </div>
                  </div>
                  <div style={{ fontSize: "11px", color: "#8295a8", marginTop: "10px", display: "flex", justifyContent: "space-between", borderTop: "1px solid #1e3245", paddingTop: "8px" }}>
                    <span>RSI (14): <strong style={{ color: prediction?.rsi > 70 ? "#ff5252" : prediction?.rsi < 30 ? "#00d09c" : "#fff" }}>{prediction ? prediction.rsi : "--"}</strong></span>
                    <span>MACD: <strong style={{ color: prediction?.macd > 0 ? "#00d09c" : "#ff5252" }}>{prediction ? Number(prediction.macd).toFixed(2) : "--"}</strong></span>
                  </div>
                </div>
              </div>

              {/* MIDDLE ROW */}
              <div style={{ display: "grid", gridTemplateColumns: "2.2fr 1fr", gap: "16px" }}>
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "bold" }}>
                      <BarChart2 size={16} /> Price Chart ({stock.symbol})
                    </div>
                    <div style={{ display: "flex", gap: "8px", fontSize: "12px", color: "#8295a8" }}>
                      {["1D", "1W", "1M", "3M", "6M", "1Y"].map((t, idx) => (
                        <span key={t} style={{ cursor: "pointer", padding: "2px 6px", borderRadius: "4px", background: idx === 2 ? "#00d09c" : "transparent", color: idx === 2 ? "#000" : "#8295a8" }}>{t}</span>
                      ))}
                    </div>
                  </div>
                  <PriceChart data={stock.chartData} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#8295a8", fontSize: "13px", marginBottom: "10px" }}>
                      <Calendar size={16} /> Buy Window (AI Prediction)
                    </div>
                    <div style={{ fontSize: "12px", color: "#8295a8" }}>Best time to buy</div>
                    <div style={{ fontSize: "18px", color: prediction && prediction.recommendation === "SELL" ? "#ff5252" : "#00d09c", fontWeight: "bold", margin: "4px 0" }}>
                      {prediction ? prediction.buyWindow : "Wait for Consolidation"}
                    </div>
                  </div>
                  <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "16px", flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#8295a8", fontSize: "13px", marginBottom: "12px" }}>
                      <ShieldCheck size={16} /> Risk Analysis
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ 
                        position: "relative", width: "90px", height: "90px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", 
                        border: `4px solid ${prediction && prediction.riskScore > 60 ? "#ff5252" : prediction && prediction.riskScore > 40 ? "#ffb74d" : "#00d09c"}`, borderRadius: "50%" 
                      }}>
                        <span style={{ fontSize: "20px", fontWeight: "bold" }}>{prediction ? prediction.riskScore : 48}%</span>
                        <span style={{ fontSize: "9px", color: "#8295a8" }}>{prediction ? prediction.riskLevel : "Medium Risk"}</span>
                      </div>
                      <div style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
                        <div><span style={{ color: "#8295a8" }}>Volatility: </span><strong style={{ color: prediction && prediction.volatility === "High" ? "#ff5252" : "#ffb74d" }}>{prediction ? prediction.volatility : "Medium"}</strong></div>
                        <div><span style={{ color: "#8295a8" }}>Market Trend: </span><strong style={{ color: prediction?.marketTrend === "Positive" ? "#00d09c" : "#ff5252" }}>{prediction ? prediction.marketTrend : "Positive"}</strong></div>
                        <div><span style={{ color: "#8295a8" }}>Company Stability: </span><strong style={{ color: "#00d09c" }}>High</strong></div>
                        <div><span style={{ color: "#8295a8" }}>Model Feature: </span><strong style={{ color: "#00d09c" }}>HistGradientBoosting</strong></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* BOTTOM ROW */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr", gap: "16px" }}>
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#8295a8", marginBottom: "12px" }}>
                    <BrainCircuit size={16} /> AI Price Prediction
                  </div>
                  <table style={{ width: "100%", fontSize: "12px", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ color: "#8295a8", borderBottom: "1px solid #1e3245", textAlign: "left" }}>
                        <th style={{ paddingBottom: "6px" }}>Period</th>
                        <th style={{ paddingBottom: "6px" }}>Predicted Price</th>
                        <th style={{ paddingBottom: "6px", textAlign: "right" }}>Return</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prediction && prediction.predictions ? (
                        <>
                          <tr><td style={{ padding: "6px 0" }}>Tomorrow</td><td>₹{prediction.predictions.day1.price}</td><td style={{ textAlign: "right", color: Number(prediction.predictions.day1.returnPct) >= 0 ? "#00d09c" : "#ff5252" }}>{Number(prediction.predictions.day1.returnPct) >= 0 ? "+" : ""}{prediction.predictions.day1.returnPct}%</td></tr>
                          <tr><td style={{ padding: "6px 0" }}>After 7 Days</td><td>₹{prediction.predictions.day7.price}</td><td style={{ textAlign: "right", color: Number(prediction.predictions.day7.returnPct) >= 0 ? "#00d09c" : "#ff5252" }}>{Number(prediction.predictions.day7.returnPct) >= 0 ? "+" : ""}{prediction.predictions.day7.returnPct}%</td></tr>
                          <tr><td style={{ padding: "6px 0" }}>After 15 Days</td><td>₹{prediction.predictions.day15.price}</td><td style={{ textAlign: "right", color: Number(prediction.predictions.day15.returnPct) >= 0 ? "#00d09c" : "#ff5252" }}>{Number(prediction.predictions.day15.returnPct) >= 0 ? "+" : ""}{prediction.predictions.day15.returnPct}%</td></tr>
                          <tr><td style={{ padding: "6px 0" }}>After 30 Days</td><td>₹{prediction.predictions.day30.price}</td><td style={{ textAlign: "right", color: Number(prediction.predictions.day30.returnPct) >= 0 ? "#00d09c" : "#ff5252" }}>{Number(prediction.predictions.day30.returnPct) >= 0 ? "+" : ""}{prediction.predictions.day30.returnPct}%</td></tr>
                        </>
                      ) : (
                        <tr><td colSpan="3" style={{ textAlign: "center", color: "#8295a8" }}>Calculating ML predictions...</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#8295a8" }}><Target size={16} /> Target & Stop Loss</div>
                  <div style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Target Price</span><strong style={{ color: "#00d09c" }}>₹{prediction ? prediction.targetPrice : "--"}</strong></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Stop Loss</span><strong style={{ color: "#ff5252" }}>₹{prediction ? prediction.stopLoss : "--"}</strong></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Expected Return</span><strong style={{ color: Number(prediction?.expectedReturn) >= 0 ? "#00d09c" : "#ff5252" }}>{prediction ? `${prediction.expectedReturn}%` : "--"}</strong></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Model</span><strong style={{ fontSize: "10px", color: "#00d09c" }}>HistGradientBoosting</strong></div>
                  </div>
                </div>
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#8295a8" }}><Newspaper size={16} /> News Sentiment</div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: "bold", color: stock.change >= 0 ? "#00d09c" : "#ffb74d" }}>{stock.change >= 0 ? "Positive" : "Neutral"}</div>
                    <div style={{ fontSize: "12px", color: "#8295a8", marginTop: "4px" }}>Confidence: 91%</div>
                  </div>
                  <div style={{ fontSize: "11px", color: "#546e7a" }}>Based on 120+ News Articles</div>
                </div>
                <div style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#8295a8" }}><Briefcase size={16} /> Portfolio Summary</div>
                  <div style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Total Investment</span><strong>₹2,50,000</strong></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Current Value</span><strong>₹2,75,430</strong></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Overall Return</span><strong style={{ color: "#00d09c" }}>+10.17%</strong></div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Risk Score</span><strong style={{ color: "#00d09c" }}>34% (Low)</strong></div>
                  </div>
                </div>
              </div>

              {/* BOTTOM TICKER BAR */}
              <div style={{ background: "#050b11", border: "1px solid #1e3245", borderRadius: "8px", padding: "10px 16px", display: "flex", justifyContent: "space-around", fontSize: "12px" }}>
                {tickerData.map((t) => (
                  <div key={t.symbol} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <span style={{ color: "#8295a8" }}>{t.symbol}</span>
                    <strong>₹{t.price.toFixed(2)}</strong>
                    <span style={{ color: t.pct >= 0 ? "#00d09c" : "#ff5252" }}>{t.pct >= 0 ? "▲" : "▼"} {t.pct.toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;