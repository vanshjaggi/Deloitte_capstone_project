import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import * as api from "../services/springApi";

export default function AdminUsers() {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const usersData = await api.getAllUsers();
      setUsers(usersData);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = async (account) => {
    setError("");
    try {
      const nextRole = account.role === "ADMIN" ? "USER" : "ADMIN";
      await api.updateUserRole(account.id, nextRole);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role");
    }
  };

  if (user?.role !== "ADMIN") {
    return (
      <div style={styles.container}>
        <p style={styles.error}>Access denied. Admin only.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1>Users</h1>
      {error && <p style={styles.error}>{error}</p>}
      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <div style={styles.grid}>
          {users.map((account) => (
            <div key={account.id} style={styles.card}>
              <h3 style={styles.name}>{account.firstName} {account.lastName}</h3>
              <p style={styles.meta}>{account.email}</p>
              <p style={styles.meta}>Current role: <strong>{account.role}</strong></p>
              <button style={styles.toggleBtn} onClick={() => handleRoleToggle(account)}>
                Make {account.role === "ADMIN" ? "USER" : "ADMIN"}
              </button>
            </div>
          ))}
        </div>
      )}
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
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "1rem",
  },
  card: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "1rem",
    backgroundColor: "#fff",
  },
  name: {
    margin: "0 0 0.4rem",
  },
  meta: {
    margin: "0.25rem 0",
    color: "#444",
  },
  toggleBtn: {
    marginTop: "0.8rem",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    padding: "0.5rem 0.8rem",
    cursor: "pointer",
  },
  error: {
    color: "#b03a2e",
    backgroundColor: "#f9d6d5",
    padding: "0.6rem",
    borderRadius: "6px",
  },
};
