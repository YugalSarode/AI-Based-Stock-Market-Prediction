import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  ShieldCheck,
  Activity,
  TrendingUp,
  Building2,
  Newspaper,
  BarChart3,
  AlertTriangle,
  Search,
  RefreshCw
} from "lucide-react";

function RiskAnalysis() {
  const [searchSymbol, setSearchSymbol] = useState("TCS");
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Function to fetch real risk data from Python Backend
  const fetchRiskAnalysis = async (symbol) => {
    if (!symbol) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: symbol.toUpperCase() })
      });
      const data = await response.json();

      if (data.error) {
        setError(data.error);
        setRiskData(null);
      } else {
        setRiskData(data);
      }
    } catch (err) {
      setError("Failed to connect to AI Risk Engine. Is Python running?");
    } finally {
      setLoading(false);
    }
  };

  // Fetch TCS on initial load
  React.useEffect(() => {
    fetchRiskAnalysis("TCS");
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRiskAnalysis(searchSymbol);
  };

  // Dynamic Risk Colors
  const getRiskColor = (score) => {
    if (score > 65) return "#ff5252"; // High
    if (score > 35) return "#ffb74d"; // Medium
    return "#00d09c"; // Low
  };

  const getRiskLabel = (score) => {
    if (score > 65) return "High Risk";
    if (score > 35) return "Medium Risk";
    return "Low Risk";
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Navbar />
        <div className="risk-page" style={{ padding: "20px", color: "#fff" }}>
          
          {/* HEADER & SEARCH */}
          <div className="risk-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "20px" }}>
            <div>
              <p className="page-label" style={{ color: "#8295a8", fontSize: "12px", margin: 0 }}>RISK ANALYSIS</p>
              <h1 style={{ margin: "5px 0", fontSize: "25px" }}>Stock Risk Analysis</h1>
              <p style={{ margin: 0, color: "#718095", fontSize: "12px" }}>
                AI-based analysis of market and stock risk factors using Random Forest.
              </p>
            </div>
            
            {/* NEW: Search Box */}
            <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", background: "#0b141e", border: "1px solid #1e3245", borderRadius: "8px", padding: "6px 14px", width: "300px" }}>
                <Search size={16} style={{ color: "#8295a8", marginRight: "10px" }} />
                <input
                  type="text"
                  placeholder="Enter Symbol (e.g. RELIANCE, INFY)"
                  value={searchSymbol}
                  onChange={(e) => setSearchSymbol(e.target.value)}
                  style={{ background: "transparent", border: "none", color: "#fff", outline: "none", width: "100%", fontSize: "13px" }}
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                style={{ 
                  background: "#00d09c", color: "#000", border: "none", borderRadius: "8px", 
                  padding: "0 20px", fontWeight: "bold", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" 
                }}
              >
                {loading ? <RefreshCw size={16} className="spin" /> : "Analyze Risk"}
              </button>
            </form>
          </div>

          {error && (
            <div style={{ background: "rgba(255, 82, 82, 0.15)", border: "1px solid #ff5252", color: "#ff5252", padding: "12px", borderRadius: "8px", marginBottom: "20px" }}>
              {error}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px", color: "#8295a8" }}>
              <RefreshCw size={32} className="spin" style={{ marginBottom: "12px", color: "#00d09c" }} />
              <h3>Calculating Volatility & RSI Risk Factors...</h3>
            </div>
          ) : riskData ? (
            <>
              {/* Main Risk Score */}
              <div className="risk-overview-grid" style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <section className="risk-score-card" style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px" }}>
                  <div className="risk-card-heading" style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "16px" }}>Overall Risk Score</h3>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>AI calculated risk assessment for {riskData.symbol}</span>
                    </div>
                    <ShieldCheck size={22} style={{ color: "#8b6cff" }} />
                  </div>
                  
                  <div className="large-risk-score" style={{ display: "flex", alignItems: "center", gap: "25px" }}>
                    <div className="large-risk-circle" style={{ 
                      width: "125px", height: "125px", borderRadius: "50%", 
                      border: `11px solid ${getRiskColor(riskData.riskScore)}`, 
                      borderRightColor: "#21364b",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
                    }}>
                      <strong style={{ fontSize: "27px", color: "#fff" }}>{riskData.riskScore}%</strong>
                      <span style={{ color: getRiskColor(riskData.riskScore), fontSize: "10px", marginTop: "3px" }}>{riskData.riskLevel}</span>
                    </div>
                    <div className="risk-score-description">
                      <strong style={{ fontSize: "17px", color: getRiskColor(riskData.riskScore) }}>{riskData.riskLevel}</strong>
                      <p style={{ color: "#6d7e91", fontSize: "12px", lineHeight: "1.6", marginTop: "8px" }}>
                        Based on {riskData.volatility} volatility and an RSI of {riskData.technicalIndicators?.RSI || 50}. 
                        Market trend is currently <strong style={{ color: riskData.marketTrend === "Positive" ? "#00d09c" : "#ff5252" }}>{riskData.marketTrend}</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="risk-scale" style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "20px" }}>
                    <span style={{ color: "#64768a", fontSize: "9px" }}>Low</span>
                    <div className="risk-scale-bar" style={{ flex: 1, height: "7px", background: "linear-gradient(to right, #00d09c, #ffb74d, #ff5252)", borderRadius: "5px" }}>
                      <div style={{ height: "100%", background: "#0b141e", marginLeft: `${riskData.riskScore}%` }}></div>
                    </div>
                    <span style={{ color: "#64768a", fontSize: "9px" }}>High</span>
                  </div>
                </section>

                {/* Risk Summary */}
                <section className="risk-summary-card" style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px" }}>
                  <div className="risk-card-heading" style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "16px" }}>Risk Summary</h3>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>Current assessment</span>
                    </div>
                    <AlertTriangle size={21} style={{ color: "#ffb74d" }} />
                  </div>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="risk-summary-row" style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1e3245", paddingBottom: "8px" }}>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>Overall Risk</span>
                      <strong style={{ color: getRiskColor(riskData.riskScore), fontSize: "12px" }}>{riskData.riskLevel}</strong>
                    </div>
                    <div className="risk-summary-row" style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1e3245", paddingBottom: "8px" }}>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>Volatility Level</span>
                      <strong style={{ color: riskData.volatility === "High" ? "#ff5252" : "#ffb74d", fontSize: "12px" }}>{riskData.volatility}</strong>
                    </div>
                    <div className="risk-summary-row" style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1e3245", paddingBottom: "8px" }}>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>Market Trend</span>
                      <strong style={{ color: riskData.marketTrend === "Positive" ? "#00d09c" : "#ff5252", fontSize: "12px" }}>{riskData.marketTrend}</strong>
                    </div>
                    <div className="risk-summary-row" style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1e3245", paddingBottom: "8px" }}>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>RSI (14)</span>
                      <strong style={{ color: "#fff", fontSize: "12px" }}>{riskData.technicalIndicators?.RSI || 50}</strong>
                    </div>
                    <div className="risk-summary-row" style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#8295a8", fontSize: "12px" }}>Model Confidence</span>
                      <strong style={{ color: "#00d09c", fontSize: "12px" }}>{riskData.confidence}%</strong>
                    </div>
                  </div>
                </section>
              </div>

              {/* Risk Factors */}
              <section className="risk-factors-card" style={{ background: "#0b141e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
                <div className="risk-section-header" style={{ marginBottom: "18px" }}>
                  <h3 style={{ margin: 0, fontSize: "16px" }}>Risk Factors</h3>
                  <p style={{ margin: "4px 0 0", color: "#8295a8", fontSize: "12px" }}>Individual factors contributing to the overall score</p>
                </div>
                
                <div className="risk-factor-list" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {/* Factor 1: Market Volatility */}
                  <div className="risk-factor-item" style={{ display: "grid", gridTemplateColumns: "1.2fr 2fr", alignItems: "center", gap: "25px", padding: "12px", background: "#0d1d2c", border: "1px solid #182e42", borderRadius: "8px" }}>
                    <div className="risk-factor-name" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="risk-factor-icon" style={{ width: "35px", height: "35px", borderRadius: "8px", background: "#14283a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Activity size={18} style={{ color: "#8b6cff" }} />
                      </div>
                      <div>
                        <strong style={{ fontSize: "11px", color: "#fff", display: "block" }}>Market Volatility</strong>
                        <span style={{ color: "#617388", fontSize: "8px" }}>Annualized Std Dev</span>
                      </div>
                    </div>
                    <div className="factor-progress">
                      <div className="factor-progress-top" style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ color: riskData.volatility === "High" ? "#ff5252" : "#ffb74d", fontSize: "9px" }}>{riskData.volatility}</span>
                        <strong style={{ color: "#738499", fontSize: "9px" }}>{Math.min(95, riskData.riskScore + 10)}%</strong>
                      </div>
                      <div className="factor-bar" style={{ height: "5px", background: "#182b3c", borderRadius: "5px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${Math.min(95, riskData.riskScore + 10)}%`, background: riskData.volatility === "High" ? "#ff5252" : "#ffb74d", borderRadius: "inherit" }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Factor 2: Price Volatility */}
                  <div className="risk-factor-item" style={{ display: "grid", gridTemplateColumns: "1.2fr 2fr", alignItems: "center", gap: "25px", padding: "12px", background: "#0d1d2c", border: "1px solid #182e42", borderRadius: "8px" }}>
                    <div className="risk-factor-name" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="risk-factor-icon" style={{ width: "35px", height: "35px", borderRadius: "8px", background: "#14283a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <BarChart3 size={18} style={{ color: "#8b6cff" }} />
                      </div>
                      <div>
                        <strong style={{ fontSize: "11px", color: "#fff", display: "block" }}>Price Momentum (RSI)</strong>
                        <span style={{ color: "#617388", fontSize: "8px" }}>Overbought/Oversold</span>
                      </div>
                    </div>
                    <div className="factor-progress">
                      <div className="factor-progress-top" style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ color: riskData.technicalIndicators?.RSI > 70 ? "#ff5252" : "#00d09c", fontSize: "9px" }}>
                          {riskData.technicalIndicators?.RSI > 70 ? "Overbought" : riskData.technicalIndicators?.RSI < 30 ? "Oversold" : "Neutral"}
                        </span>
                        <strong style={{ color: "#738499", fontSize: "9px" }}>{riskData.technicalIndicators?.RSI || 50}%</strong>
                      </div>
                      <div className="factor-bar" style={{ height: "5px", background: "#182b3c", borderRadius: "5px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${riskData.technicalIndicators?.RSI || 50}%`, background: riskData.technicalIndicators?.RSI > 70 ? "#ff5252" : "#00d09c", borderRadius: "inherit" }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Factor 3: Market Trend */}
                  <div className="risk-factor-item" style={{ display: "grid", gridTemplateColumns: "1.2fr 2fr", alignItems: "center", gap: "25px", padding: "12px", background: "#0d1d2c", border: "1px solid #182e42", borderRadius: "8px" }}>
                    <div className="risk-factor-name" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="risk-factor-icon" style={{ width: "35px", height: "35px", borderRadius: "8px", background: "#14283a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <TrendingUp size={18} style={{ color: "#8b6cff" }} />
                      </div>
                      <div>
                        <strong style={{ fontSize: "11px", color: "#fff", display: "block" }}>Market Trend</strong>
                        <span style={{ color: "#617388", fontSize: "8px" }}>7-Day Forecast Direction</span>
                      </div>
                    </div>
                    <div className="factor-progress">
                      <div className="factor-progress-top" style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ color: riskData.marketTrend === "Positive" ? "#00d09c" : "#ff5252", fontSize: "9px" }}>{riskData.marketTrend}</span>
                        <strong style={{ color: "#738499", fontSize: "9px" }}>{Math.abs(riskData.expectedReturn)}% Return</strong>
                      </div>
                      <div className="factor-bar" style={{ height: "5px", background: "#182b3c", borderRadius: "5px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${Math.min(100, Math.abs(riskData.expectedReturn) * 10)}%`, background: riskData.marketTrend === "Positive" ? "#00d09c" : "#ff5252", borderRadius: "inherit" }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Disclaimer */}
              <div className="dashboard-disclaimer" style={{ padding: "13px 16px", borderRadius: "8px", background: "#171b20", border: "1px solid #303640", color: "#7f8998", fontSize: "11px" }}>
                {/* <strong>Educational / informational use:</strong> Risk scores shown here are calculated dynamically using Random Forest ML models. They are not guaranteed predictions of future market risk. */}
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "40px", color: "#8295a8" }}>
              <h3>No risk data available. Please search for a stock.</h3>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default RiskAnalysis;