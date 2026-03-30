import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate("/");
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <img src="/LOGO.png" alt="EventZen" style={styles.logoImage} />
          <span style={styles.logoText}>EventZen</span>
        </Link>

        <button
          style={styles.hamburger}
          onClick={() => setIsOpen(!isOpen)}
        >
          ☰
        </button>

        <div style={{ ...styles.menu, ...(isOpen && styles.menuOpen) }}>
          <Link to="/" style={styles.link}>
            Home
          </Link>
          <Link to="/events" style={styles.link}>
            Events
          </Link>

          {user ? (
            <>
              <Link to="/dashboard" style={styles.link}>
                Dashboard
              </Link>
              <button onClick={handleLogout} style={{ ...styles.link, ...styles.logoutBtn }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>
                Login
              </Link>
              <Link to="/signup" style={styles.link}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    backgroundColor: "#333",
    padding: "1rem 0",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 1rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "1.5rem",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: "0.7rem",
  },
  logoImage: {
    width: "42px",
    height: "42px",
    objectFit: "contain",
    borderRadius: "10px",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    padding: "0.2rem",
  },
  logoText: {
    color: "#fff",
  },
  hamburger: {
    display: "none",
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "1.5rem",
    cursor: "pointer",
    "@media (max-width: 768px)": {
      display: "block",
    },
  },
  menu: {
    display: "flex",
    gap: "2rem",
    alignItems: "center",
    "@media (max-width: 768px)": {
      display: "none",
    },
  },
  menuOpen: {
    display: "flex",
    flexDirection: "column",
    position: "absolute",
    top: "60px",
    left: 0,
    right: 0,
    backgroundColor: "#222",
    padding: "1rem",
    gap: "1rem",
  },
  link: {
    color: "#fff",
    textDecoration: "none",
    cursor: "pointer",
    transition: "color 0.2s",
  },
  logoutBtn: {
    backgroundColor: "#e74c3c",
    border: "none",
    borderRadius: "4px",
    padding: "0.55rem 0.9rem",
  },
};
