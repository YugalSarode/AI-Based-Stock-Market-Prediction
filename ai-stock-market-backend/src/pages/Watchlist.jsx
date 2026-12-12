import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getWatchlist, removeFromWatchlist, getStockData } from "../services/api";
import { Bookmark, Trash2, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

function Watchlist() {
  const [watchlistItems, setWatchlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWatchlistData = async () => {
    try {
      setRefreshing(true);
      // 1. Fetch saved watchlist entries from MongoDB via Spring Boot
      const savedItems = await getWatchlist();

      if (Array.isArray(savedItems) && savedItems.length > 0) {
        // 2. Hydrate each watchlisted symbol with real-time market data
        const updatedList = await Promise.all(
          savedItems.map(async (item) => {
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

                  return {
                    ...item,
                    currentPrice: close,
                    change,
                    changePct,
                    high: Number(latest["2. high"]),
                    low: Number(latest["3. low"]),
                    volume: Number(latest["5. volume"]),
                  };
                }
              }
            } catch (e) {
              console.error(`Error updating price for ${item.symbol}:`, e);
            }
            return {
              ...item,
              currentPrice: item.addedPrice || 0,
              change: 0,
              changePct: 0,
            };
          })
        );
        setWatchlistItems(updatedList);
      } else {
        setWatchlistItems([]);
      }
    } catch (err) {
      console.error("Watchlist fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWatchlistData();
  }, []);

  const handleRemove = async (id) => {
    try {
      await removeFromWatchlist(id);
      setWatchlistItems((prev) => prev.filter((item) => item.id !== id && item._id !== id));
    } catch (err) {
      console.error("Failed to remove item from watchlist:", err);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Navbar />
        <div className="watchlist-page">
          <div className="watchlist-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p className="page-label">PORTFOLIO TRACKING</p>
              <h1>My Watchlist</h1>
              <p>Real-time tracked equities stored in MongoDB</p>
            </div>
            <button
              onClick={fetchWatchlistData}
              disabled={refreshing}
              className="ai-status"
              style={{ border: "none", cursor: "pointer", background: "rgba(0,208,156,0.1)", color: "#00d09c", padding: "10px 16px", borderRadius: "8px" }}
            >
              <RefreshCw size={16} className={refreshing ? "spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh Quotes"}
            </button>
          </div>

          <div className="watchlist-content" style={{ marginTop: "24px" }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "50px", color: "#8295a8" }}>
                <h3>Loading Watchlist from Database & Fetching Quotes...</h3>
              </div>
            ) : watchlistItems.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px", background: "#111f2e", borderRadius: "12px", border: "1px solid #1e3245" }}>
                <Bookmark size={40} style={{ color: "#8295a8", marginBottom: "12px" }} />
                <h3>Your Watchlist is Empty</h3>
                <p style={{ color: "#8295a8", marginTop: "8px" }}>Search for stocks in the <strong>Stock Search</strong> tab and click <em>"+ Add to Watchlist"</em> to start tracking.</p>
              </div>
            ) : (
              <div className="watchlist-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
                {watchlistItems.map((stock) => (
                  <div
                    key={stock.id || stock._id || stock.symbol}
                    className="watchlist-card"
                    style={{ background: "#111f2e", border: "1px solid #1e3245", borderRadius: "12px", padding: "20px" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <h3 style={{ margin: 0, color: "#fff", fontSize: "18px" }}>{stock.symbol}</h3>
                        <span style={{ fontSize: "12px", color: "#8295a8" }}>{stock.companyName || `${stock.symbol} (NSE)`}</span>
                      </div>
                      <button
                        onClick={() => handleRemove(stock.id || stock._id)}
                        style={{ background: "transparent", border: "none", color: "#ff5252", cursor: "pointer", padding: "4px" }}
                        title="Remove from Watchlist"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div style={{ marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <div>
                        <span style={{ display: "block", fontSize: "11px", color: "#8295a8" }}>LIVE PRICE</span>
                        <strong style={{ fontSize: "20px", color: "#fff" }}>
                          ₹{stock.currentPrice ? Number(stock.currentPrice).toFixed(2) : "0.00"}
                        </strong>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <span style={{ display: "block", fontSize: "11px", color: "#8295a8" }}>24H CHANGE</span>
                        <strong
                          style={{
                            fontSize: "14px",
                            color: stock.change >= 0 ? "#00d09c" : "#ff5252",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px"
                          }}
                        >
                          {stock.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          {stock.change >= 0 ? "+" : ""}
                          {Number(stock.change).toFixed(2)} ({Number(stock.changePct).toFixed(2)}%)
                        </strong>
                      </div>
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

export default Watchlist;