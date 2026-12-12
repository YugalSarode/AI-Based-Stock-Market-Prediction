import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Search,
  Sparkles,
  ShieldAlert,
  Star,
  Briefcase,
  Newspaper,
  Bell,
  User,
  LogOut,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Market Overview",
    path: "/market-overview",
    icon: BarChart3,
  },
  {
    name: "Stock Search",
    path: "/stock-search",
    icon: Search,
  },
  {
    name: "AI Recommendations",
    path: "/ai-recommendations",
    icon: Sparkles,
  },
  {
    name: "Risk Analysis",
    path: "/risk-analysis",
    icon: ShieldAlert,
  },
  {
    name: "Watchlist",
    path: "/watchlist",
    icon: Star,
  },
  {
    name: "Portfolio",
    path: "/portfolio",
    icon: Briefcase,
  },
  {
    name: "News Sentiment",
    path: "/news-sentiment",
    icon: Newspaper,
  },
  {
    name: "Alerts",
    path: "/alerts",
    icon: Bell,
  },
  {
    name: "Profile",
    path: "/profile",
    icon: User,
  },
];

function Sidebar() {
  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          AI
        </div>

        <div>
          <h2>StockAI</h2>
          <span>Smart Decisions</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">

        <p className="menu-title">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

      </nav>

      {/* Bottom */}
      <div className="sidebar-bottom">

        <NavLink to="/login" className="sidebar-link logout">
          <LogOut size={19} />
          <span>Logout</span>
        </NavLink>

      </div>

    </aside>
  );
}

export default Sidebar;