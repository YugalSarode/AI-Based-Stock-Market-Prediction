import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { BrainCircuit, RefreshCw, Trophy, Activity } from "lucide-react";

const STOCKS_TO_SHOW = ["TCS", "RELIANCE", "INFY", "HDFCBANK", "ICICIBANK"];

function AIRecommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [bestPick, setBestPick] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAllRecommendations = async () => {
    setLoading(true);
    const results = [];
    for (const sym of STOCKS_TO_SHOW) {
      try {
        const response = await fetch("http://localhost:5000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbol: sym })
        });
        const predRes = await response.json();
        
        if (predRes && !predRes.error) {
          const conf = predRes.confidence || 50;
          const expRet = predRes.expectedReturn || 0;
          
          // Fallback dynamic score calculation just in case backend misses it
          const dynamicPickScore = predRes.pickScore || ((conf * 0.8) + (Math.max(0, expRet) * 12));

          results.push({
            symbol: predRes.symbol,
            price: predRes.currentPrice,
            recommendation: predRes.recommendation,
            confidence: conf,
            pickScore: dynamicPickScore,
            expectedReturn: expRet,
            targetPrice: predRes.targetPrice,
            stopLoss: predRes.stopLoss,
            rsi: predRes.technicalIndicators?.RSI || 50,
            macd: predRes.technicalIndicators?.MACD || 0
          });
        }
      } catch (err) {
        console.error(`Error connecting to Python ML for ${sym}:`, err);
      }
    }
    
    results.sort((a, b) => b.pickScore - a.pickScore);
    if (results.length > 0) setBestPick(results[0]);
    setRecommendations(results);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllRecommendations();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <div style={{ background: "#081018", padding: "16px 24px", borderBottom: "1px solid #1e3245", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "20px", color: "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
              <BrainCircuit style={{ color: "#00d09c" }} size={22} /> AI Recommendations
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#8295a8" }}>
              Powered by Random Forest Regressor (100 Trees) & Technical Indicators (RSI, MACD)
            </p>
          </div>
          <button
            onClick={fetchAllRecommendations}
            style={{
              background: "#0b141e", border: "1px solid #1e3245", color: "#00d09c", borderRadius: "6px",
              padding: "8px 14px", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600"
            }}
          >
            <RefreshCw size={14} className={loading ? "spin" : ""} /> Evaluate Random Forest
          </button>
        </div>

        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#8295a8" }}>
              <RefreshCw size={32} className="spin" style={{ marginBottom: "12px", color: "#00d09c" }} />
              <h2>Evaluating 5 Equities via Random Forest...</h2>
              <p style={{ color: "#546e7a", fontSize: "12px" }}>Running 100 Decision Trees per stock...</p>
            </div>
          ) : (
            <>
              {bestPick && (
                <div style={{ background: "linear-gradient(135deg, rgba(0,208,156,0.15), rgba(11,20,30,0.95))", border: "1px solid #00d09c", borderRadius: "12px", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#00d09c", fontWeight: "bold", fontSize: "13px", marginBottom: "6px" }}>
                      <Trophy size={18} /> TODAY'S BEST ML PICK
                    </div>
                    <h2 style={{ margin: 0, fontSize: "24px", color: "#fff" }}>
                      {bestPick.symbol} <span style={{ fontSize: "14px", color: "#8295a8", fontWeight: "normal" }}>(Target: ₹{bestPick.targetPrice})</span>
                    </h2>
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#b0c4de" }}>
                      Model Confidence: <strong>{bestPick.confidence}%</strong> | Expected 7D Return: <strong>{bestPick.expectedReturn > 0 ? "+" : ""}{bestPick.expectedReturn}%</strong>
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ background: "#00d09c", color: "#000", fontWeight: "bold", padding: "6px 16px", borderRadius: "20px", fontSize: "13px", display: "inline-block" }}>
                      STRONG {bestPick.recommendation}
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {recommendations.map((item) => {
                  const isTop = bestPick && bestPick.symbol === item.symbol;
                  return (
                    <div
                      key={item.symbol}
                      style={{
                        background: isTop ? "#0f1c29" : "#0b141e",
                        border: `1px solid ${isTop ? "#00d09c" : "#1e3245"}`,
                        borderRadius: "10px", padding: "18px 24px", display: "flex", flexDirection: "column", gap: "12px"
                      }}
                    >
                      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 2fr 1.2fr", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div style={{ background: isTop ? "#00d09c" : "#1a2a3a", color: isTop ? "#000" : "#fff", width: "40px", height: "40px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
                            {item.symbol.charAt(0)}
                          </div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <strong style={{ fontSize: "16px", color: "#fff" }}>{item.symbol}</strong>
                              {isTop && (<span style={{ background: "rgba(0,208,156,0.2)", color: "#00d09c", fontSize: "10px", padding: "2px 6px", borderRadius: "4px", fontWeight: "bold" }}>TOP PICK</span>)}
                            </div>
                            <span style={{ fontSize: "11px", color: "#8295a8" }}>Random Forest</span>
                          </div>
                        </div>
                        <div>
                          <span style={{ fontSize: "11px", color: "#8295a8", display: "block", marginBottom: "2px" }}>Live Price</span>
                          <strong style={{ fontSize: "16px", color: "#fff" }}>₹{Number(item.price).toFixed(2)}</strong>
                        </div>
                        <div>
                          <span style={{ fontSize: "11px", color: "#8295a8", display: "block", marginBottom: "2px" }}>AI Signal</span>
                          <strong style={{ fontSize: "15px", color: item.recommendation === "BUY" ? "#00d09c" : item.recommendation === "SELL" ? "#ff5252" : "#ffb74d" }}>
                            {item.recommendation}
                          </strong>
                        </div>
                        <div style={{ paddingRight: "30px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#8295a8", marginBottom: "6px" }}>
                            <span>RF Confidence Score</span>
                            <strong style={{ color: "#00d09c" }}>{item.confidence}%</strong>
                          </div>
                          <div style={{ background: "#1e3245", height: "6px", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{ width: `${item.confidence}%`, background: item.recommendation === "SELL" ? "#ff5252" : "#00d09c", height: "100%" }}></div>
                          </div>
                        </div>
                        <div style={{ textAlign: "right", fontSize: "12px" }}>
                          <div style={{ color: "#8295a8", marginBottom: "2px", fontSize: "11px" }}>Target / Stop Loss</div>
                          <div style={{ color: "#00d09c", fontWeight: "bold" }}>Target: ₹{item.targetPrice}</div>
                          <div style={{ color: "#ff5252", fontWeight: "bold" }}>SL: ₹{item.stopLoss}</div>
                        </div>
                      </div>
                      
                      {/* Technical Indicators Row */}
                      <div style={{ borderTop: "1px solid #152433", paddingTop: "10px", display: "flex", alignItems: "center", gap: "16px", fontSize: "11px" }}>
                        <span style={{ color: "#8295a8", display: "flex", alignItems: "center", gap: "4px" }}>
                          <Activity size={13} /> Model Features:
                        </span>
                        <span style={{ color: item.rsi > 70 ? "#ff5252" : item.rsi < 30 ? "#00d09c" : "#b0c4de" }}>
                          <strong>RSI (14):</strong> {item.rsi} {item.rsi > 70 ? "(Overbought)" : item.rsi < 30 ? "(Oversold)" : "(Neutral)"}
                        </span>
                        <span style={{ color: item.macd > 0 ? "#00d09c" : "#ff5252" }}>
                          <strong>MACD:</strong> {item.macd}
                        </span>
                        <span style={{ color: item.expectedReturn > 0 ? "#00d09c" : "#ff5252" }}>
                          <strong>7D Forecast:</strong> {item.expectedReturn > 0 ? "+" : ""}{item.expectedReturn}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default AIRecommendations;