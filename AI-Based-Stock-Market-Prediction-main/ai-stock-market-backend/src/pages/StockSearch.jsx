import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import PriceChart from "../components/PriceChart";
import { getStockData, addToWatchlist } from "../services/api";
import { BrainCircuit, Clock3, PlusCircle } from "lucide-react";
import { useLocation } from "react-router-dom";

function StockSearch() {
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [stock, setStock] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const handleSearch = async () => {
    const query = search.trim().toUpperCase();
    if (!query) return;

    try {
      setLoading(true);
      setError("");
      setStock(null);
      setPrediction(null);
      setActionMsg("");

      const cleanSymbol = query.replace(".BSE", "").replace(".NSE", "");
      
      const [data, predData] = await Promise.all([
        getStockData(cleanSymbol),
        fetch("http://localhost:5000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbol: cleanSymbol })
        }).then(res => res.json()).catch(() => null)
      ]);

      if (data.error) {
        setError(data.error);
        return;
      }

      const timeSeries = data["Time Series (Daily)"];
      if (!timeSeries) {
        setError("No stock data received from backend.");
        return;
      }

      const validDates = Object.keys(timeSeries).filter((date) => {
        const item = timeSeries[date];
        return item && item["4. close"] !== undefined && item["4. close"] !== "0.00";
      });

      if (validDates.length < 2) {
        setError("Insufficient market data available for this symbol.");
        return;
      }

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
          close: Number(timeSeries[date]["4. close"]),
        }));

      setStock({
        symbol: cleanSymbol,
        name: cleanSymbol + " (NSE / BSE)",
        date: latestDate,
        open: Number(latest["1. open"]),
        high: Number(latest["2. high"]),
        low: Number(latest["3. low"]),
        close: currentPrice,
        volume: Number(latest["5. volume"]),
        previousClose,
        change,
        changePercent,
        chartData,
      });

      if (predData && !predData.error) {
        setPrediction(predData);
      }
    } catch (err) {
      console.error("Search error:", err);
      setError("Unable to fetch stock data or AI prediction from backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToWatchlist = async () => {
    if (!stock) return;
    try {
      const res = await addToWatchlist(stock.symbol, stock.name);
      setActionMsg(res.message || "Added to Watchlist!");
      setTimeout(() => setActionMsg(""), 3000);
    } catch (err) {
      console.error("Watchlist error:", err);
      setActionMsg("Failed to add to watchlist");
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

  useEffect(() => {
    if (location.state?.initialSymbol) {
      setSearch(location.state.initialSymbol);
      setTimeout(() => {
        handleSearch();
      }, 100);
    }
  }, [location.state]);

  const getBuyWindowDays = (pred) => {
    if (!pred) return "Awaiting Data...";
    
    const rsi = pred.technicalIndicators?.rsi ?? pred.technicalIndicators?.RSI ?? 50;
    const rec = pred.recommendation;

    if (rec === "SELL" || rsi > 75) {
      return "Avoid Entry (Overbought / Bearish)";
    }
    if (rec === "BUY" && rsi < 35) {
      return "Immediate Buy (Oversold Dip)";
    }
    if (rec === "BUY") {
      return "Within 1 - 3 Trading Days (Momentum)";
    }
    
    return "Wait for Consolidation (Neutral)";
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-header">
            <div>
              <h1>Stock Search & AI Predictor</h1>
              <p>Search any Indian stock symbol to view live data and Python ML trading signals.</p>
            </div>
          </div>
          
          <div className="search-box">
            <input style={{ background: "#0a1928", color: "#fff", border: "1px solid #294058", padding: "5px", borderRadius: "6px", width: "100%", fontSize: "18px" }}
              type="text"
              placeholder="Enter stock symbol e.g. TCS, SBIN, INFY, RELIANCE"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
            />
            <button onClick={handleSearch} disabled={loading}>
              {loading ? "Training ML Model..." : "Search & Predict"}
            </button>
          </div>

          {error && (
            <div className="error-message" style={{ color: "#ff5252", margin: "15px 0" }}>
              {error}
            </div>
          )}

          {stock && (
            <div className="stock-result-card">
              <div className="stock-result-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2>{stock.name}</h2>
                  <span>Symbol: {stock.symbol}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <button 
                    onClick={handleAddToWatchlist}
                    style={{ background: "#1e3245", color: "#fff", border: "1px solid #294058", padding: "6px 10px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontsize:"14px"}}
                  >
                    + Watchlist
                  </button>
                  <button 
                    onClick={handleAddToPortfolio}
                    style={{ background: "#00d09c", color: "#000", border: "none", padding: "6px 10px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontsize:"14px" }}
                  >
                    <PlusCircle size={16} /> + Portfolio
                  </button>
                  <div className="stock-price">
                    ₹{stock.close.toFixed(2)}
                    <span className={stock.change >= 0 ? "positive" : "negative"}>
                      {stock.change >= 0 ? "+" : ""}
                      {stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>

              {actionMsg && (
                <div style={{ background: "#102a20", color: "#00d09c", border: "1px solid #00d09c", padding: "10px", borderRadius: "6px", margin: "10px 0", fontWeight: "bold" }}>
                  {actionMsg}
                </div>
              )}

              {prediction && (
                <div className="ai-recommendation" style={{ margin: "20px 0", background: "#0a1928", border: "1px solid #294058", padding: "20px", borderRadius: "10px" }}>
                  <div className="dashboard-card-title" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#76d33f" }}>
                    <BrainCircuit size={20} />
                    <h3>AI Decision & Buy Window</h3>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginTop: "15px" }}>
                    <div>
                      <span>AI Signal Condition:</span>
                      <h2 className={prediction.recommendation === "BUY" ? "green" : prediction.recommendation === "SELL" ? "red" : ""} style={{ fontSize: "24px", marginTop: "5px" }}>
                        {prediction.recommendation}
                      </h2>
                    </div>
                    <div>
                      <span>Best Time to Buy / Horizon:</span>
                      <strong style={{ display: "block", fontSize: "16px", marginTop: "8px", color: "#fff" }}>
                        <Clock3 size={16} style={{ display: "inline", marginRight: "5px" }} />
                        {getBuyWindowDays(prediction)}
                      </strong>
                    </div>
                    <div>
                      <span>Expected Return:</span>
                      <strong className="green" style={{ display: "block", fontSize: "18px", marginTop: "5px" }}>
                        {prediction.expectedReturn >= 0 ? "+" : ""}{prediction.expectedReturn}%
                      </strong>
                    </div>
                    <div>
                      <span>Model Confidence:</span>
                      <strong style={{ display: "block", fontSize: "18px", marginTop: "5px", color: "#fff" }}>
                        {prediction.confidence}%
                      </strong>
                    </div>
                  </div>
                  <p style={{ marginTop: "15px", color: "#8295a8", fontSize: "13px" }}>
                    Target Price: <strong>₹{prediction.targetPrice}</strong> | Stop Loss: <strong>₹{prediction.stopLoss}</strong> ({prediction.modelUsed || "HistGradientBoosting"})
                  </p>
                </div>
              )}

              <div className="stock-chart-card">
                <div className="chart-header">
                  <div>
                    <h3>30-Day Price History</h3>
                    <p>{stock.symbol}</p>
                  </div>
                </div>
                <PriceChart data={stock.chartData} />
              </div>

              <div className="stock-data-grid">
                <div><span>Open</span><strong>₹{stock.open.toFixed(2)}</strong></div>
                <div><span>High</span><strong>₹{stock.high.toFixed(2)}</strong></div>
                <div><span>Low</span><strong>₹{stock.low.toFixed(2)}</strong></div>
                <div><span>Previous Close</span><strong>₹{stock.previousClose.toFixed(2)}</strong></div>
                <div><span>Volume</span><strong>{stock.volume.toLocaleString("en-IN")}</strong></div>
                <div><span>Date</span><strong>{stock.date}</strong></div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default StockSearch;