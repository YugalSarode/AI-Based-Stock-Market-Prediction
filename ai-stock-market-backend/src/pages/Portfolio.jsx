import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getHoldings, getStockData } from "../services/api";
import { Briefcase, TrendingUp, TrendingDown, RefreshCw, PieChart, DollarSign } from "lucide-react";

function Portfolio() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    totalInvested: 0,
    currentValue: 0,
    totalPnl: 0,
    pnlPercentage: 0,
  });

  const fetchPortfolioData = async () => {
    try {
      setRefreshing(true);
      // 1. Fetch user holdings from Spring Boot / MongoDB
      const savedHoldings = await getHoldings();

      if (Array.isArray(savedHoldings) && savedHoldings.length > 0) {
        let totalInv = 0;
        let totalCur = 0;

        // 2. Fetch live market price for each holding to compute dynamic P&L
        const updatedHoldings = await Promise.all(
          savedHoldings.map(async (item) => {
            let livePrice = item.buyPrice || 0;
            try {
              const res = await getStockData(item.symbol);
              const timeSeries = res ? res["Time Series (Daily)"] : null;

              if (timeSeries) {
                const validDates = Object.keys(timeSeries).filter(
                  (d) => timeSeries[d] && timeSeries[d]["4. close"] !== "0.00"
                );
                if (validDates.length > 0) {
                  livePrice = Number(timeSeries[validDates[0]]["4. close"]);
                }
              }
            } catch (e) {
              console.error(`Error fetching price for holding ${item.symbol}:`, e);
            }

            const quantity = Number(item.quantity) || 0;
            const buyPrice = Number(item.buyPrice) || 0;
            const investedVal = quantity * buyPrice;
            const currentVal = quantity * livePrice;
            const pnl = currentVal - investedVal;
            const pnlPct = investedVal > 0 ? (pnl / investedVal) * 100 : 0;

            totalInv += investedVal;
            totalCur += currentVal;

            return {
              ...item,
              livePrice,
              investedVal,
              currentVal,
              pnl,
              pnlPct,
            };
          })
        );

        const totalPnl = totalCur - totalInv;
        const overallPnlPct = totalInv > 0 ? (totalPnl / totalInv) * 100 : 0;

        setHoldings(updatedHoldings);
        setSummary({
          totalInvested: totalInv,
          currentValue: totalCur,
          totalPnl,
          pnlPercentage: overallPnlPct,
        });
      } else {
        setHoldings([]);
        setSummary({ totalInvested: 0, currentValue: 0, totalPnl: 0, pnlPercentage: 0 });
      }
    } catch (err) {
      console.error("Portfolio fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Navbar />
        <div className="portfolio-page">
          <div className="portfolio-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p className="page-label">ASSET MANAGEMENT</p>
              <h1>My Holdings & Portfolio</h1>
              <p>Real-time positions and return metrics backed by MongoDB persistence</p>
            </div>
            <button
              onClick={fetchPortfolioData}
              disabled={refreshing}
              className="ai-status"
              style={{ border: "none", cursor: "pointer", background: "rgba(0,208,156,0.1)", color: "#00d09c", padding: "10px 16px", borderRadius: "8px" }}
            >
              <RefreshCw size={16} className={refreshing ? "spin" : ""} />
              {refreshing ? "Recalculating..." : "Refresh Positions"}
            </button>
          </div>

          {/* PORTFOLIO METRICS SUMMARY */}
          <div className="portfolio-summary-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "24px" }}>
            <div style={{ background: "#111f2e", padding: "20px", borderRadius: "12px", border: "1px solid #1e3245" }}>
              <span style={{ fontSize: "12px", color: "#8295a8", display: "block" }}>TOTAL INVESTED</span>
              <strong style={{ fontSize: "22px", color: "#fff" }}>₹{summary.totalInvested.toFixed(2)}</strong>
            </div>

            <div style={{ background: "#111f2e", padding: "20px", borderRadius: "12px", border: "1px solid #1e3245" }}>
              <span style={{ fontSize: "12px", color: "#8295a8", display: "block" }}>CURRENT VALUE</span>
              <strong style={{ fontSize: "22px", color: "#fff" }}>₹{summary.currentValue.toFixed(2)}</strong>
            </div>

            <div style={{ background: "#111f2e", padding: "20px", borderRadius: "12px", border: "1px solid #1e3245" }}>
              <span style={{ fontSize: "12px", color: "#8295a8", display: "block" }}>TOTAL RETURN (P&L)</span>
              <strong style={{ fontSize: "22px", color: summary.totalPnl >= 0 ? "#00d09c" : "#ff5252" }}>
                {summary.totalPnl >= 0 ? "+" : ""}₹{summary.totalPnl.toFixed(2)} ({summary.pnlPercentage.toFixed(2)}%)
              </strong>
            </div>
          </div>

          {/* HOLDINGS TABLE */}
          <div style={{ marginTop: "24px", background: "#111f2e", borderRadius: "12px", border: "1px solid #1e3245", padding: "20px" }}>
            <h3 style={{ color: "#fff", marginBottom: "16px" }}>Open Positions</h3>

            {loading ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#8295a8" }}>
                <h3>Computing Portfolio Positions & Real-Time Quotes...</h3>
              </div>
            ) : holdings.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#8295a8" }}>
                <Briefcase size={36} style={{ marginBottom: "10px" }} />
                <h3>No Active Holdings Found</h3>
                <p>Your portfolio database is currently empty.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", color: "#fff", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #1e3245", color: "#8295a8", fontSize: "13px" }}>
                      <th style={{ padding: "12px" }}>SYMBOL</th>
                      <th style={{ padding: "12px" }}>QTY</th>
                      <th style={{ padding: "12px" }}>AVG. BUY PRICE</th>
                      <th style={{ padding: "12px" }}>LIVE PRICE</th>
                      <th style={{ padding: "12px" }}>INVESTED</th>
                      <th style={{ padding: "12px" }}>CURRENT VAL</th>
                      <th style={{ padding: "12px", textAlign: "right" }}>P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h) => (
                      <tr key={h.id || h._id || h.symbol} style={{ borderBottom: "1px solid #1a2a3a" }}>
                        <td style={{ padding: "12px", fontWeight: "bold" }}>{h.symbol}</td>
                        <td style={{ padding: "12px" }}>{h.quantity}</td>
                        <td style={{ padding: "12px" }}>₹{Number(h.buyPrice).toFixed(2)}</td>
                        <td style={{ padding: "12px" }}>₹{Number(h.livePrice).toFixed(2)}</td>
                        <td style={{ padding: "12px" }}>₹{Number(h.investedVal).toFixed(2)}</td>
                        <td style={{ padding: "12px" }}>₹{Number(h.currentVal).toFixed(2)}</td>
                        <td style={{ padding: "12px", textAlign: "right", fontWeight: "bold", color: h.pnl >= 0 ? "#00d09c" : "#ff5252" }}>
                          {h.pnl >= 0 ? "+" : ""}₹{Number(h.pnl).toFixed(2)} ({Number(h.pnlPct).toFixed(2)}%)
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Portfolio;