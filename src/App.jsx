import Keeper from "./Keeper";
import Settings from "./Settings";
import Profile from "./Profile";
import Login from "./Login";
import Journals from "./Journals";
import Signup from "./Signup";
import Home from "./Home";
import Dashboard from "./Dashboard";
import React, { useState, useEffect } from "react";
import { api } from "./api";
import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  PenLine,
  ChartNoAxesColumn,
  Sparkles,
  Settings as SettingsIcon,
  Menu,
  Search,
  Plus,
  Send,
  Moon,
  Sun,
  ChevronRight,
  LibraryBig,
  MessageCircle,
  Feather,
  X,
  LogOut,
  UserRound,
} from "lucide-react";
const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/journals", label: "Echoes", icon: BookOpen },
  { to: "/keeper", label: "Keeper of Echoes", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];
function Shell({ children, user, onLogout }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="app">
      <aside className={`sidebar ${open ? "show" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <Feather size={19} />
          </span>
          <div>
            <b>EchoInk</b>
            <small>THE PERSONAL ARCHIVE</small>
          </div>
          <button className="mobile-close" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <div className="nav-label">YOUR LIBRARY</div>
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              "nav-item " + (isActive ? "active" : "")
            }
          >
            <Icon size={18} />
            <span>{label}</span>
            {label === "Keeper of Echoes" && (
              <span className="tiny-gold">AI</span>
            )}
          </NavLink>
        ))}
        <div className="sidebar-bottom">
          <div className="quote">
            “My heart is at ease knowing that what was meant for me will never
            miss me, and that what misses me was never meant for me.”
            <small>— Imam Al-Shafi'i</small>
          </div>

          <NavLink
            to="/profile"
            className="profile"
            onClick={() => setOpen(false)}
          >
            <div className="avatar">
              {user?.username?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <b>{user?.username || "Your Archive"}</b>
              <small>Personal space</small>
            </div>

            <button
              title="Logout"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onLogout();
              }}
              className="logout-btn"
            >
              <LogOut size={17} />
            </button>
          </NavLink>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(!open)}>
            <Menu />
          </button>
          <div className="crumb">
            <LibraryBig size={16} /> <span>EchoInk</span>
            <ChevronRight size={14} />
            <b>Personal Archive</b>
          </div>
          <div className="top-actions">
            <span className="date-label">A QUIET PLACE TO REFLECT</span>
          </div>
        </header>
        {children}
      </main>
      {open && <div className="overlay" onClick={() => setOpen(false)} />}
    </div>
  );
}
export default function App() {
  const [token, setToken] = useState(localStorage.getItem("jwt"));

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const navigate = useNavigate();
  // Automatically detect JWT expiration
  useEffect(() => {
    if (!token) return;

    let timer;

    try {
      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );

      const expirationTime = payload.exp * 1000;
      const remainingTime = expirationTime - Date.now();

      if (remainingTime <= 0) {
        setSessionExpired(true);
      } else {
        timer = setTimeout(() => {
          setSessionExpired(true);
        }, remainingTime);
      }
    } catch (error) {
      console.error("JWT expiration check failed:", error);
    }

    return () => clearTimeout(timer);
  }, [token]);
  // Verify JWT when application starts
  useEffect(() => {
    async function verifyToken() {
      const jwt = localStorage.getItem("jwt");

      if (!jwt) {
        setToken(null);
        setAuthLoading(false);
        return;
      }

      try {
        const response = await api.get("/User/auth/me");

        setUser(response.data);
        setToken(jwt);
      } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
          setSessionExpired(true);
        } else {
          console.error("Token verification failed:", error);
        }
      } finally {
        setAuthLoading(false);
      }
    }

    verifyToken();
  }, []);
  useEffect(() => {
    const handleSessionExpired = () => {
      setSessionExpired(true);
    };

    window.addEventListener("session:expired", handleSessionExpired);

    return () => {
      window.removeEventListener("session:expired", handleSessionExpired);
    };
  }, []);

  function handleLoginSuccess(jwt) {
    setToken(jwt);
  }
  function handleTokenUpdate(newJwt) {
    localStorage.setItem("jwt", newJwt);
    setToken(newJwt);
  }

  function handleLogout() {
    console.log("1. Manual logout triggered");

    localStorage.removeItem("jwt");
    setToken(null);
    setUser(null);
    setSessionExpired(false);

    console.log("2. JWT:", localStorage.getItem("jwt"));

    window.location.replace("/");

    console.log("3. Navigating to homepage");
  }

  // Wait until JWT verification finishes
  if (authLoading) {
    return <div>Loading EchoInk...</div>;
  }

  return (
    <>
      <Routes>
        {/* Public pages */}
        <Route
          path="/"
          element={token ? <Navigate to="/dashboard" replace /> : <Home />}
        />

        <Route
          path="/login"
          element={
            token ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        <Route
          path="/signup"
          element={token ? <Navigate to="/dashboard" replace /> : <Signup />}
        />

        {/* Protected pages */}
        <Route
          path="/dashboard"
          element={
            token ? (
              <Shell user={user} onLogout={handleLogout}>
                <Dashboard />
              </Shell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/journals"
          element={
            token ? (
              <Shell user={user} onLogout={handleLogout}>
                <Journals />
              </Shell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/keeper"
          element={
            token ? (
              <Shell user={user} onLogout={handleLogout}>
                <Keeper />
              </Shell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/profile"
          element={
            token ? (
              <Shell user={user} onLogout={handleLogout}>
                <Profile onTokenUpdate={handleTokenUpdate} />
              </Shell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/settings"
          element={
            token ? (
              <Shell user={user} onLogout={handleLogout}>
                <Settings />
              </Shell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Session Expired Popup */}
      {sessionExpired && (
        <div className="session-overlay">
          <div className="session-modal">
            <div className="session-icon">!</div>

            <h2>Session Expired</h2>

            <p>Your session has expired! Please login to continue.</p>

            <button
              onClick={() => {
                localStorage.removeItem("jwt");
                setToken(null);
                setUser(null);
                setSessionExpired(false);

                navigate("/", { replace: true });
              }}
            >
              Login Again
            </button>
          </div>
        </div>
      )}
    </>
  );
}
