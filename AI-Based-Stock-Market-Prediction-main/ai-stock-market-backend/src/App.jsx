import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";

import MarketOverview from "./pages/MarketOverview.jsx";
import StockSearch from "./pages/StockSearch.jsx";
import AIRecommendations from "./pages/AIRecommendations.jsx";
import RiskAnalysis from "./pages/RiskAnalysis.jsx";
import Watchlist from "./pages/Watchlist.jsx";
import Portfolio from "./pages/Portfolio.jsx";
import NewsSentiment from "./pages/NewsSentiment.jsx";
import Alerts from "./pages/Alerts.jsx";
import Profile from "./pages/Profile.jsx";

function App() {
  return (
    <Routes>
      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Main Application */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/market-overview" element={<MarketOverview />} />
      <Route path="/stock-search" element={<StockSearch />} />
      <Route
        path="/ai-recommendations"
        element={<AIRecommendations />}
      />
      <Route path="/risk-analysis" element={<RiskAnalysis />} />
      <Route path="/watchlist" element={<Watchlist />} />
      <Route path="/portfolio" element={<Portfolio />} />
      <Route path="/news-sentiment" element={<NewsSentiment />} />
      <Route path="/alerts" element={<Alerts />} />
      <Route path="/profile" element={<Profile />} />

      {/* Default */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;