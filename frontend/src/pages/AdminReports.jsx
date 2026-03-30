import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import * as api from "../services/springApi";

export default function AdminReports({ embedded = false }) {
  const { user } = useContext(AuthContext);
  const [analytics, setAnalytics] = useState({ totalEvents: 0, upcomingEvents: 0, pastEvents: 0 });
  const [users, setUsers] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role === "ADMIN") {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    setError("");
    try {
      const [analyticsData, usersData, attendeesData] = await Promise.all([
        api.getAnalytics(),
        api.getAllUsers(),
        api.getAllAttendees(),
      ]);
      setAnalytics(analyticsData);
      setUsers(usersData);
      setAttendees(attendeesData);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin data");
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.updateUserRole(userId, role);
      fetchAdminData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role");
    }
  };

  // Only allow admins to view this page
  if (user?.role !== "ADMIN") {
    return (
      <div style={embedded ? undefined : styles.container}>
        <p style={{ color: "red" }}>Access Denied. Admin only.</p>
      </div>
    );
  }

  return (
    <div style={embedded ? undefined : styles.container}>
      {!embedded && <h1>Admin Reports</h1>}
      {error && <p style={styles.error}>{error}</p>}
      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Total Events</h3>
          <p style={styles.number}>{analytics.totalEvents}</p>
        </div>
        <div style={styles.card}>
          <h3>Upcoming Events</h3>
          <p style={styles.number}>{analytics.upcomingEvents}</p>
        </div>
        <div style={styles.card}>
          <h3>Total Users</h3>
          <p style={styles.number}>{users.length}</p>
        </div>
      </div>

      <div style={styles.usersPanel}>
        <h2>User Role Management</h2>
        {users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          users.map((account) => (
            <div key={account.id} style={styles.userRow}>
              <div>
                <p style={styles.userName}>{account.firstName} {account.lastName}</p>
                <p style={styles.userMeta}>{account.email}</p>
              </div>
              <div style={styles.roleActions}>
                <span style={styles.roleBadge}>{account.role}</span>
                <button
                  style={styles.promoteBtn}
                  onClick={() => handleRoleChange(account.id, account.role === "ADMIN" ? "USER" : "ADMIN")}
                >
                  Make {account.role === "ADMIN" ? "USER" : "ADMIN"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div style={styles.usersPanel}>
        <h2>All Event Attendees</h2>
        {attendees.length === 0 ? (
          <p>No attendees found.</p>
        ) : (
          attendees.map((attendee) => (
            <div key={attendee.id} style={styles.userRow}>
              <div>
                <p style={styles.userName}>{attendee.name}</p>
                <p style={styles.userMeta}>{attendee.email}</p>
              </div>
              <div style={styles.roleActions}>
                <span style={styles.roleBadge}>{attendee.eventName}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "2rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "2rem",
  },
  card: {
    border: "1px solid #ddd",
    padding: "2rem",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
    textAlign: "center",
  },
  number: {
    fontSize: "2.5rem",
    fontWeight: "bold",
    color: "#3498db",
  },
  usersPanel: {
    marginTop: "2rem",
    backgroundColor: "#fff",
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "1.5rem",
  },
  userRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #eee",
    padding: "0.8rem 0",
  },
  userName: {
    margin: 0,
    fontWeight: "bold",
  },
  userMeta: {
    margin: "0.2rem 0 0",
    color: "#555",
    fontSize: "0.9rem",
  },
  roleActions: {
    display: "flex",
    alignItems: "center",
    gap: "0.8rem",
  },
  roleBadge: {
    backgroundColor: "#ecf0f1",
    padding: "0.35rem 0.65rem",
    borderRadius: "999px",
    fontSize: "0.85rem",
  },
  promoteBtn: {
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    padding: "0.45rem 0.8rem",
    cursor: "pointer",
  },
  error: {
    color: "#b03a2e",
    backgroundColor: "#f9d6d5",
    padding: "0.6rem",
    borderRadius: "6px",
    marginBottom: "1rem",
  },
};
