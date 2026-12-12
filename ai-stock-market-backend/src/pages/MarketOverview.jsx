import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getStockData } from "../services/api";
import { Activity, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

const TRACKED_SYMBOLS = [
  { symbol: "TCS", name: "Tata Consultancy Services" },
  { symbol: "RELIANCE", name: "Reliance Industries Ltd" },
  { symbol: "INFY", name: "Infosys Limited" },
  { symbol: "HDFCBANK", name: "HDFC Bank Limited" },
  { symbol: "ICICIBANK", name: "ICICI Bank Limited" },
  { symbol: "SBIN", name: "State Bank of India" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel Limited" },
  { symbol: "ITC", name: "ITC Limited" }
];

function MarketOverview() {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMarketOverview = async () => {
    try {
      setLoading(true);
      const results = [];

      for (const item of TRACKED_SYMBOLS) {
        try {
          const res = await getStockData(item.symbol);
          const timeSeries = res ? res["Time Series (Daily)"] : null;

          if (timeSeries) {
            const validDates = Object.keys(timeSeries).filter(
              (d) => timeSeries[d] && timeSeries[d]["4. close"] !== "0.00"
            );

            if (validDates.length >= 2) {
              const latest = timeSeries[validDates[0]];
              const previous = timeSeries[validDates[1]];

              const close = Number(latest["4. close"]);
              const prevClose = Number(previous["4. close"]);
              const change = close - prevClose;
              const changePct = (change / prevClose) * 100;

              results.push({
                symbol: item.symbol,
                name: item.name,
                price: close,
                change,
                changePct,
                open: Number(latest["1. open"]),
                high: Number(latest["2. high"]),
                low: Number(latest["3. low"]),
                volume: Number(latest["5. volume"]),
                date: validDates[0]
              });
            }
          }
        } catch (e) {
          console.error(`Error loading market quote for ${item.symbol}:`, e);
        }
      }

      setMarketData(results);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketOverview();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Navbar />
        <div className="market-page">
          <div className="market-page-header">
            <div>
              <p className="page-label">MARKET OVERVIEW</p>
              <h1>Indian Market Equities</h1>
              <p>Live indices and major stock movements from Yahoo Finance API.</p>
            </div>
            <button 
              onClick={fetchMarketOverview} 
              disabled={loading}
              className="ai-status" 
              style={{ border: "none", cursor: "pointer", background: "rgba(0,208,156,0.1)", color: "#00d09c" }}
            >
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              {loading ? "Updating..." : "Refresh Market Data"}
            </button>
          </div>

          <div className="market-card" style={{ marginTop: "20px" }}>
            <div className="market-card-title">
              <Activity size={18} />
              <h3>Live Tracked Equities (NSE)</h3>
            </div>

            {loading ? (
              <div style={{ padding: "40px", color: "#8295a8", textAlign: "center" }}>
                <h3>Fetching live quotes across Indian equities...</h3>
              </div>
            ) : marketData.length === 0 ? (
              <div style={{ padding: "30px", color: "#ff5252", textAlign: "center" }}>
                <h3>Unable to retrieve market data. Please verify Spring Boot connection.</h3>
              </div>
            ) : (
              <div className="stock-list" style={{ marginTop: "15px" }}>
                {marketData.map((s) => (
                  <div 
                    className="market-stock-row" 
                    key={s.symbol} 
                    style={{ 
                      padding: "16px", 
                      borderBottom: "1px solid #1e3245", 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center" 
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "16px", color: "#fff" }}>{s.symbol}</strong>
                      <span style={{ display: "block", fontSize: "13px", color: "#8295a8" }}>{s.name}</span>
                      <small style={{ fontSize: "11px", color: "#546e7a" }}>Vol: {s.volume.toLocaleString("en-IN")}</small>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong style={{ fontSize: "16px", color: "#fff", display: "block" }}>
                        ₹{s.price.toFixed(2)}
                      </strong>
                      <span 
                        style={{ 
                          fontSize: "13px", 
                          fontWeight: "600",
                          color: s.change >= 0 ? "#00d09c" : "#ff5252",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px"
                        }}
                      >
                        {s.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {s.change >= 0 ? "+" : ""}{s.change.toFixed(2)} ({s.changePct.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MarketOverview;