import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getAlerts, createAlert, deleteAlert } from "../services/api";
import { Bell, BellRing, Plus, Trash2, CheckCircle2 } from "lucide-react";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [symbol, setSymbol] = useState("");
  const [alertType, setAlertType] = useState("TARGET_REACHED");
  const [message, setMessage] = useState("");
  const [formMsg, setFormMsg] = useState("");

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const data = await getAlerts("default_user");
      setAlerts(data);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    if (!symbol || !message) return;

    try {
      await createAlert({
        userId: "default_user",
        symbol: symbol.toUpperCase(),
        alertType,
        message,
      });

      setSymbol("");
      setMessage("");
      setFormMsg("Alert created successfully!");
      setTimeout(() => setFormMsg(""), 3000);
      fetchAlerts();
    } catch (err) {
      setFormMsg("Failed to create alert.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAlert(id);
      setAlerts(alerts.filter((a) => a.id !== id));
    } catch (err) {
      console.error("Failed to delete alert:", err);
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
              <h1>System Alerts & Notifications</h1>
              <p>Monitor price targets, stop-losses, and AI recommendation triggers.</p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "20px" }}>
            
            {/* Create Alert Form */}
            <div className="ai-detail-card" style={{ alignSelf: "start" }}>
              <div className="ai-detail-title">
                <BellRing size={19} />
                <h3>Set New Alert</h3>
              </div>
              <form onSubmit={handleCreateAlert} style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "15px" }}>
                <div>
                  <label style={{ color: "#8295a8", fontSize: "13px", display: "block", marginBottom: "5px" }}>Stock Symbol</label>
                  <input type="text" value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="e.g. TCS" required style={{ width: "100%", padding: "10px", borderRadius: "6px", background: "#0a1928", border: "1px solid #1e3245", color: "#fff" }} />
                </div>
                <div>
                  <label style={{ color: "#8295a8", fontSize: "13px", display: "block", marginBottom: "5px" }}>Condition Type</label>
                  <select value={alertType} onChange={(e) => setAlertType(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "6px", background: "#0a1928", border: "1px solid #1e3245", color: "#fff" }}>
                    <option value="TARGET_REACHED">Target Price Reached</option>
                    <option value="STOP_LOSS">Stop Loss Trigger</option>
                    <option value="AI_SIGNAL_CHANGE">AI Signal Changed</option>
                    <option value="HIGH_RISK">High Volatility / Risk</option>
                  </select>
                </div>
                <div>
                  <label style={{ color: "#8295a8", fontSize: "13px", display: "block", marginBottom: "5px" }}>Notification Message</label>
                  <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. Notify when price crosses ₹1,900" required rows="3" style={{ width: "100%", padding: "10px", borderRadius: "6px", background: "#0a1928", border: "1px solid #1e3245", color: "#fff", resize: "none" }} />
                </div>
                <button type="submit" style={{ background: "#00d09c", color: "#000", border: "none", padding: "12px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}>
                  Deploy Alert
                </button>
                {formMsg && <div style={{ color: "#00d09c", fontSize: "14px", textAlign: "center" }}>{formMsg}</div>}
              </form>
            </div>

            {/* Active Alerts List */}
            <div className="ai-detail-card">
              <div className="ai-detail-title">
                <Bell size={19} />
                <h3>Active Notifications & Triggers</h3>
              </div>

              {loading ? (
                <div style={{ textAlign: "center", padding: "30px", color: "#8295a8" }}>Loading alerts...</div>
              ) : alerts.length === 0 ? (
                <div style={{ textAlign: "center", padding: "30px", color: "#8295a8" }}>No active alerts configured. Set one on the left.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "15px" }}>
                  {alerts.map((alert) => (
                    <div key={alert.id} style={{
                      background: "#0a1928",
                      padding: "15px",
                      borderRadius: "8px",
                      border: "1px solid #1e3245",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "5px" }}>
                          <span style={{ fontWeight: "bold", color: "#00d09c" }}>{alert.symbol}</span>
                          <span style={{ background: "rgba(0, 208, 156, 0.1)", color: "#00d09c", padding: "2px 6px", borderRadius: "4px", fontSize: "11px" }}>
                            {alert.alertType}
                          </span>
                        </div>
                        <p style={{ color: "#fff", fontSize: "14px", margin: 0 }}>{alert.message}</p>
                      </div>

                      <button onClick={() => handleDelete(alert.id)} style={{ background: "transparent", border: "1px solid #ff5252", color: "#ff5252", padding: "6px", borderRadius: "6px", cursor: "pointer" }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default Alerts;