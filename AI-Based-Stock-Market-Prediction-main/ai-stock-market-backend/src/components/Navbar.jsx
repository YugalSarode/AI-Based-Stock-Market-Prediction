import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, ChevronDown } from "lucide-react";

function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault(); // Prevent page reload
    if (searchQuery.trim()) {
      // Navigate to Stock Search page and pass the symbol via state
      navigate("/stock-search", { 
        state: { initialSymbol: searchQuery.trim().toUpperCase() } 
      });
      setSearchQuery(""); // Clear the input after searching
    }
  };

  return (
    <header className="navbar">
      {/* Search Form */}
      {/* <form onSubmit={handleSearch} className="navbar-search">
        <button 
          type="submit" 
          style={{ background: "transparent", border: "none", cursor: "pointer", color: "#6f7b8e", display: "flex", alignItems: "center", padding: 0 }}
          title="Search Stock"
        >
          <Search size={19} />
        </button>
        <input
          type="text"
          placeholder="Search stocks, companies..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <span className="search-shortcut">Ctrl K</span>
      </form> */}

      {/* Right Side */}
      <div className="navbar-right">
        {/* Notification */}
        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>
        {/* User */}
        <div className="navbar-user">
          <div className="user-avatar">S</div>
          <div className="user-info">
            <strong>Shivam</strong>
            <span>Investor</span>
          </div>
          <ChevronDown size={17} />
        </div>
      </div>
    </header>
  );
}

export default Navbar;