import React, { useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Bell,
  Shield,
  Save,
  Camera,
  Eye,
  EyeOff,
} from "lucide-react";

function Profile() {
  const [profile, setProfile] = useState({
    name: "Shivam Maraskolhe",
    email: "shivam@example.com",
    phone: "+91 98765 43210",
    location: "India",
  });

  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    aiSignals: true,
    newsUpdates: false,
    marketAlerts: true,
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    alert("Profile updated successfully.");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="profile-page">

            {/* Header */}
            <div className="page-header">
              <div>
                <h1>Profile</h1>
                <p>
                  Manage your account, preferences and security settings.
                </p>
              </div>
            </div>

            {/* Profile Header Card */}
            <div className="profile-banner">

              <div className="profile-avatar-large">
                SM
                <button className="camera-button">
                  <Camera size={14} />
                </button>
              </div>

              <div className="profile-user-info">
                <h2>{profile.name}</h2>
                <p>{profile.email}</p>

                <span className="profile-role">
                  Student / Project User
                </span>
              </div>

              <div className="profile-active">
                <span></span>
                Account Active
              </div>

            </div>

            <div className="profile-grid">

              {/* Personal Information */}
              <div className="profile-card">

                <div className="profile-card-header">
                  <div className="profile-card-title-icon">
                    <User size={18} />
                  </div>

                  <div>
                    <h2>Personal Information</h2>
                    <p>Update your basic account information.</p>
                  </div>
                </div>

                <form
                  className="profile-form"
                  onSubmit={handleSave}
                >

                  <div className="profile-form-group">
                    <label>Full Name</label>

                    <div className="profile-input">
                      <User size={15} />

                      <input
                        type="text"
                        name="name"
                        value={profile.name}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="profile-form-group">
                    <label>Email Address</label>

                    <div className="profile-input">
                      <Mail size={15} />

                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="profile-form-group">
                    <label>Phone Number</label>

                    <div className="profile-input">
                      <Phone size={15} />

                      <input
                        type="text"
                        name="phone"
                        value={profile.phone}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="profile-form-group">
                    <label>Location</label>

                    <div className="profile-input">
                      <MapPin size={15} />

                      <input
                        type="text"
                        name="location"
                        value={profile.location}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="save-profile-btn"
                  >
                    <Save size={15} />
                    Save Changes
                  </button>

                </form>
              </div>

              {/* Notification Settings */}
              <div className="profile-card">

                <div className="profile-card-header">
                  <div className="profile-card-title-icon">
                    <Bell size={18} />
                  </div>

                  <div>
                    <h2>Notification Settings</h2>
                    <p>Choose the alerts you want to receive.</p>
                  </div>
                </div>

                <div className="notification-settings">

                  <div className="notification-setting">
                    <div>
                      <strong>Price Alerts</strong>
                      <span>
                        Notify me when stocks reach my target price.
                      </span>
                    </div>

                    <button
                      className={
                        notifications.priceAlerts
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setNotifications({
                          ...notifications,
                          priceAlerts:
                            !notifications.priceAlerts,
                        })
                      }
                    >
                      <span></span>
                    </button>
                  </div>

                  <div className="notification-setting">
                    <div>
                      <strong>AI Signals</strong>
                      <span>
                        Receive important AI stock recommendations.
                      </span>
                    </div>

                    <button
                      className={
                        notifications.aiSignals
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setNotifications({
                          ...notifications,
                          aiSignals:
                            !notifications.aiSignals,
                        })
                      }
                    >
                      <span></span>
                    </button>
                  </div>

                  <div className="notification-setting">
                    <div>
                      <strong>News Updates</strong>
                      <span>
                        Receive important financial news updates.
                      </span>
                    </div>

                    <button
                      className={
                        notifications.newsUpdates
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setNotifications({
                          ...notifications,
                          newsUpdates:
                            !notifications.newsUpdates,
                        })
                      }
                    >
                      <span></span>
                    </button>
                  </div>

                  <div className="notification-setting">
                    <div>
                      <strong>Market Alerts</strong>
                      <span>
                        Notify me about major market movements.
                      </span>
                    </div>

                    <button
                      className={
                        notifications.marketAlerts
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setNotifications({
                          ...notifications,
                          marketAlerts:
                            !notifications.marketAlerts,
                        })
                      }
                    >
                      <span></span>
                    </button>
                  </div>

                </div>
              </div>

            </div>

            {/* Security */}
            <div className="profile-card security-card">

              <div className="profile-card-header">
                <div className="profile-card-title-icon">
                  <Shield size={18} />
                </div>

                <div>
                  <h2>Security</h2>
                  <p>Manage your account security.</p>
                </div>
              </div>

              <div className="security-content">

                <div className="security-info">
                  <div className="security-icon">
                    <Lock size={18} />
                  </div>

                  <div>
                    <strong>Change Password</strong>
                    <span>
                      Keep your account protected with a strong password.
                    </span>
                  </div>
                </div>

                <div className="password-input">
                  <Lock size={15} />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter new password"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>

                <button className="change-password-btn">
                  Update Password
                </button>

              </div>
            </div>

            {/* Account Information */}
            <div className="profile-account-info">

              <div>
                <span>Account Type</span>
                <strong>Academic Project</strong>
              </div>

              <div>
                <span>Member Since</span>
                <strong>September 2026</strong>
              </div>

              <div>
                <span>System Version</span>
                <strong>AI Stock v1.0</strong>
              </div>

              <div>
                <span>Authentication</span>
                <strong className="security-active">
                  Protected
                </strong>
              </div>

            </div>

            <div className="portfolio-disclaimer">
              ⚠️ Profile and authentication features are currently
              implemented as frontend functionality. Database-backed user
              authentication will be connected during backend integration.
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;