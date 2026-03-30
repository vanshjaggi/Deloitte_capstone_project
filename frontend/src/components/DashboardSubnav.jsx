import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { NotificationContext } from "../context/NotificationContext";

export default function DashboardSubnav() {
  const { user } = useContext(AuthContext);
  const { unreadCount } = useContext(NotificationContext);
  const location = useLocation();

  if (!user) {
    return null;
  }

  const current = `${location.pathname}${location.search}`;
  const isActive = (target) => current === target || current.startsWith(`${target}&`) || current.startsWith(`${target}?`);

  return (
    <div style={styles.wrap}>
      <div style={styles.inner}>
        <Link to="/dashboard?tab=owned" style={{ ...styles.link, ...(isActive("/dashboard?tab=owned") ? styles.linkActive : {}) }}>
          Owned Events
        </Link>
        <Link to="/dashboard?tab=upcoming" style={{ ...styles.link, ...(isActive("/dashboard?tab=upcoming") ? styles.linkActive : {}) }}>
          Upcoming
        </Link>
        <Link to="/my-orders" style={{ ...styles.link, ...(location.pathname === "/my-orders" ? styles.linkActive : {}) }}>
          Your Bookings
        </Link>
        <Link to="/notifications" style={{ ...styles.link, ...(location.pathname === "/notifications" ? styles.linkActive : {}) }}>
          Inbox
          {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
        </Link>
        <Link to="/profile" style={{ ...styles.link, ...(location.pathname === "/profile" ? styles.linkActive : {}) }}>
          Profile
        </Link>
        {user.role === "ADMIN" && (
          <>
            <Link to="/admin-users" style={{ ...styles.link, ...(location.pathname === "/admin-users" ? styles.linkActive : {}) }}>
              Users
            </Link>
            <Link to="/dashboard?tab=reports" style={{ ...styles.link, ...(isActive("/dashboard?tab=reports") ? styles.linkActive : {}) }}>
              Reports
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    position: "sticky",
    top: "4.5rem",
    zIndex: 90,
    backgroundColor: "#f5f7fb",
    borderBottom: "1px solid #d9e1ea",
  },
  inner: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0.75rem 1rem",
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
  },
  link: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.45rem",
    textDecoration: "none",
    color: "#22313f",
    backgroundColor: "#e9eef5",
    border: "1px solid #cfd9e4",
    borderRadius: "999px",
    padding: "0.65rem 0.95rem",
    fontWeight: 600,
  },
  linkActive: {
    backgroundColor: "#22313f",
    color: "#fff",
    borderColor: "#22313f",
  },
  badge: {
    minWidth: "1.35rem",
    height: "1.35rem",
    borderRadius: "999px",
    backgroundColor: "#b83636",
    color: "#fff",
    fontSize: "0.75rem",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 0.3rem",
  },
};
