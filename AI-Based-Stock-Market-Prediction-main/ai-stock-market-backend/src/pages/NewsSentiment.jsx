import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getNewsSentiment } from "../services/api";
import { Newspaper, MessageSquare, TrendingUp, AlertCircle } from "lucide-react";

function NewsSentiment() {
  const [search, setSearch] = useState("");
  const [sentimentData, setSentimentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!search.trim()) return;
    try {
      setLoading(true);
      setError("");
      const data = await getNewsSentiment(search);
      if (data.error) {
        setError(data.error);
      } else {
        setSentimentData(data);
      }
    } catch (err) {
      setError("Failed to connect to Python NLP service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="page-header">
            <div>
              <h1>News Sentiment Analysis</h1>
              <p>AI-driven NLP analysis of financial news and market reactions.</p>
            </div>
          </div>

          <div className="search-box">
            <input
              type="text"
              placeholder="Enter stock symbol e.g. TCS, RELIANCE"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />
            <button onClick={handleAnalyze} disabled={loading}>
              {loading ? "Analyzing NLP..." : "Analyze Sentiment"}
            </button>
          </div>

          {error && <div className="error-message" style={{ color: "#ff5252", margin: "15px 0" }}>{error}</div>}

          {sentimentData && (
            <div style={{ marginTop: "30px" }}>
              
              {/* Top Score Cards */}
              <div className="ai-summary-grid">
                <div className="ai-summary-card">
                  <span>Target Asset</span>
                  <strong>{sentimentData.symbol}</strong>
                  <small>Equities / Stock</small>
                </div>
                <div className="ai-summary-card">
                  <span>Overall Market Sentiment</span>
                  <strong className={sentimentData.overallSentiment.includes("Bullish") ? "green" : sentimentData.overallSentiment.includes("Bearish") ? "red" : ""}>
                    {sentimentData.overallSentiment}
                  </strong>
                  <small>Calculated by TextBlob / NLTK</small>
                </div>
                <div className="ai-summary-card">
                  <span>NLP Polarity Score</span>
                  <strong className={sentimentData.averageScore > 0 ? "green" : "red"}>
                    {sentimentData.averageScore > 0 ? "+" : ""}{sentimentData.averageScore}
                  </strong>
                  <small>Scale: -1.0 to +1.0</small>
                </div>
              </div>

              {/* Headlines Analysis Breakdown */}
              <div className="ai-detail-card" style={{ marginTop: "20px" }}>
                <div className="ai-detail-title">
                  <Newspaper size={19} />
                  <h3>Processed Headlines Breakdown</h3>
                </div>
                
                <div style={{ marginTop: "15px" }}>
                  {sentimentData.news.map((item, index) => (
                    <div key={index} style={{
                      background: "#0a1928",
                      padding: "15px",
                      borderRadius: "8px",
                      marginBottom: "10px",
                      border: "1px solid #1e3245",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}>
                      <div style={{ flex: 1 }}>
                        <MessageSquare size={14} style={{ color: "#7a8b9e", display: "inline", marginRight: "8px" }} />
                        <span style={{ color: "#fff", fontSize: "14px" }}>{item.headline}</span>
                      </div>
                      
                      <div style={{ textAlign: "right", minWidth: "120px" }}>
                        <span style={{
                          display: "inline-block",
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          background: item.sentiment === "Positive" ? "rgba(0, 208, 156, 0.1)" : item.sentiment === "Negative" ? "rgba(255, 82, 82, 0.1)" : "rgba(122, 139, 158, 0.1)",
                          color: item.sentiment === "Positive" ? "#00d09c" : item.sentiment === "Negative" ? "#ff5252" : "#7a8b9e"
                        }}>
                          {item.sentiment} ({item.score > 0 ? "+" : ""}{item.score})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="dashboard-disclaimer" style={{ marginTop: "20px" }}>
                  <AlertCircle size={14} style={{ display: "inline", marginRight: "5px" }} />
                  {/* <strong>Academic Project Output:</strong> This sentiment analysis is generated using natural language processing (NLP) models. News noise and semantic limitations apply. */}
                </div>
              </div>
              
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default NewsSentiment;