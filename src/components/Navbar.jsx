
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const axiosInstance = axios.create({
  baseURL: "https://letsmeet-t85e.onrender.com/api/v1/users",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const Navbar = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axiosInstance.get("/auth-check");
        setAuthenticated(Boolean(res.data.authenticated));
      } catch (error) {
        console.error("Auth check failed:", error);
        setAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await axiosInstance.get("/logout");
      toast.success(res.data.message || "Logged out successfully");
      setAuthenticated(false);
      setMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  const handleJoinCallAsGuest = () => {
    const roomId = Math.random()
      .toString(36)
      .substring(2, 10)
      .toUpperCase();

    setMenuOpen(false);
    navigate(`/${roomId}`);
  };

  return (
    <>
      <nav className="navbar-wrapper sticky top-0 z-50 w-full px-4 sm:px-6">
        <div className="navbar-inner max-w-7xl mx-auto flex items-center justify-between">

          {/* Logo */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="logo-group flex items-center gap-2.5"
          >
            <div className="logo-icon">
              <span>LM</span>
            </div>

            <div className="flex flex-col">
              <span className="logo-text">
                Lets<span>Meet</span>
              </span>
              <span className="logo-caption">
                MEET THE WORLD
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="nav-link">
              Home
            </Link>

            <button
              onClick={handleJoinCallAsGuest}
              className="nav-link"
            >
              Join as guest
              <span className="guest-indicator" />
            </button>
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-4">
            {loading ? (
              <div className="auth-loading" />
            ) : authenticated ? (
              <button
                onClick={handleLogout}
                className="auth-button logout-button"
              >
                Logout <span>↗</span>
              </button>
            ) : (
              <Link to="/auth" className="auth-button login-button">
                Login / Register <span>→</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`mobile-toggle md:hidden ${menuOpen ? "active" : ""}`}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu md:hidden ${menuOpen ? "menu-open" : ""}`}>
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="mobile-link"
          >
            Home
          </Link>

          <button
            onClick={handleJoinCallAsGuest}
            className="mobile-link text-left"
          >
            Join as guest <span>✦</span>
          </button>

          {!loading && (
            authenticated ? (
              <button
                onClick={handleLogout}
                className="mobile-auth logout-button"
              >
                Logout ↗
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMenuOpen(false)}
                className="mobile-auth login-button"
              >
                Login / Register →
              </Link>
            )
          )}
        </div>
      </nav>

      <style>{`
        .navbar-wrapper {
          background: rgba(17, 17, 17, 0.94);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .navbar-inner {
          height: 76px;
        }

        .logo-group {
          text-decoration: none;
          transition: transform .3s ease;
        }

        .logo-group:hover {
          transform: translateY(-2px);
        }

        .logo-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          background: #FFE600;
          color: #111;
          border: 2px solid #fff;
          border-radius: 12px;
          font-weight: 1000;
          font-size: 14px;
          transform: rotate(-7deg);
          box-shadow: 3px 3px 0 #FF3EA5;
          transition: transform .3s ease;
        }

        .logo-group:hover .logo-icon {
          transform: rotate(5deg) scale(1.08);
        }

        .logo-text {
          font-size: 23px;
          font-weight: 900;
          line-height: 1;
          color: white;
          letter-spacing: -1px;
        }

        .logo-text span {
          color: #FF3EA5;
        }

        .logo-caption {
          font-size: 8px;
          color: #aaa;
          letter-spacing: 3px;
          margin-top: 5px;
          font-weight: 800;
        }

        .nav-link {
          position: relative;
          color: #ddd;
          font-size: 14px;
          font-weight: 700;
          transition: color .25s ease;
          background: none;
          border: none;
          cursor: pointer;
        }

        .nav-link:hover {
          color: #FFE600;
        }

        .nav-link::after {
          content: "";
          position: absolute;
          bottom: -8px;
          left: 0;
          width: 0;
          height: 2px;
          background: #FFE600;
          transition: width .3s ease;
        }

        .nav-link:hover::after {
          width: 100%;
        }

        .guest-indicator {
          display: inline-block;
          width: 7px;
          height: 7px;
          margin-left: 8px;
          border-radius: 50%;
          background: #3FE0B5;
          box-shadow: 0 0 10px #3FE0B5;
          animation: statusPulse 1.8s infinite;
        }

        .auth-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 11px 19px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 900;
          text-decoration: none;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all .3s ease;
        }

        .login-button {
          background: #FFE600;
          color: #111;
          box-shadow: 3px 3px 0 #FF3EA5;
        }

        .login-button:hover {
          background: #fff;
          transform: translateY(-3px);
          box-shadow: 5px 5px 0 #FF3EA5;
        }

        .logout-button {
          color: #FF6B82;
          background: rgba(255,45,85,.1);
          border-color: rgba(255,45,85,.35);
        }

        .logout-button:hover {
          background: #FF2D55;
          color: white;
          transform: translateY(-2px);
        }

        .auth-button span {
          transition: transform .3s ease;
        }

        .auth-button:hover span {
          transform: translateX(4px);
        }

        .auth-loading {
          width: 130px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(
            90deg,
            #292929 25%,
            #404040 50%,
            #292929 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        .mobile-toggle {
          width: 43px;
          height: 43px;
          border: 1px solid #444;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          background: #222;
          cursor: pointer;
        }

        .mobile-toggle span {
          width: 19px;
          height: 2px;
          border-radius: 5px;
          background: #FFE600;
          transition: all .3s ease;
        }

        .mobile-toggle.active span:first-child {
          transform: translateY(7px) rotate(45deg);
        }

        .mobile-toggle.active span:nth-child(2) {
          opacity: 0;
        }

        .mobile-toggle.active span:last-child {
          transform: translateY(-7px) rotate(-45deg);
        }

        .mobile-menu {
          display: flex;
          flex-direction: column;
          gap: 5px;
          max-height: 0;
          overflow: hidden;
          opacity: 0;
          transition: max-height .35s ease, opacity .3s ease, padding .3s ease;
          padding: 0 0;
        }

        .mobile-menu.menu-open {
          max-height: 300px;
          opacity: 1;
          padding: 8px 0 18px;
        }

        .mobile-link {
          padding: 12px 14px;
          border-radius: 9px;
          color: white;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: background .2s ease, color .2s ease;
        }

        .mobile-link:hover {
          background: #292929;
          color: #FFE600;
        }

        .mobile-auth {
          display: block;
          text-align: center;
          padding: 13px;
          border-radius: 9px;
          margin-top: 7px;
          font-size: 13px;
          font-weight: 900;
          text-decoration: none;
          border: none;
          cursor: pointer;
        }

        @keyframes statusPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .35; }
        }

        @keyframes shimmer {
          from { background-position: 100% 0; }
          to { background-position: -100% 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;
