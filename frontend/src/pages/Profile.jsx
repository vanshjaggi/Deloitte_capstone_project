import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Profile() {
  const { user } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <div>
          <p style={styles.eyebrow}>Account</p>
          <h1 style={styles.title}>Your profile</h1>
          <p style={styles.copy}>Keep your account details visible and organized in one clean place.</p>
        </div>
      </section>
      {user && (
        <div style={styles.profileCard}>
          <div style={styles.identityRow}>
            <div>
              <h2 style={styles.name}>{user.firstName} {user.lastName}</h2>
              <p style={styles.meta}><strong>Email:</strong> {user.email}</p>
              <p style={styles.meta}><strong>Role:</strong> {user.role || "User"}</p>
            </div>
            <span style={styles.roleBadge}>{user.role || "USER"}</span>
          </div>
          <button style={styles.editBtn} onClick={() => setEditing(!editing)}>
            {editing ? "Cancel" : "Edit"}
          </button>
          {editing && (
            <form style={styles.form}>
              <input type="text" placeholder="First Name" style={styles.input} />
              <input type="text" placeholder="Last Name" style={styles.input} />
              <button type="submit" style={styles.submitBtn}>Save Changes</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "760px",
    margin: "0 auto",
    padding: "2rem",
    color: "#1c2733",
  },
  hero: {
    marginBottom: "1.4rem",
    padding: "1.5rem 1.6rem",
    borderRadius: "24px",
    background: "linear-gradient(135deg, #f7ede2 0%, #eef6ff 100%)",
    border: "1px solid #d9e3ef",
  },
  eyebrow: {
    margin: "0 0 0.35rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#8c5b2d",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  title: {
    margin: "0 0 0.45rem",
    fontSize: "2.2rem",
  },
  copy: {
    margin: 0,
    color: "#586575",
  },
  profileCard: {
    border: "1px solid #dde6ef",
    padding: "2rem",
    borderRadius: "22px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
  },
  identityRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "1rem",
    marginBottom: "1rem",
    flexWrap: "wrap",
  },
  name: {
    margin: "0 0 0.35rem",
    fontSize: "1.6rem",
  },
  meta: {
    margin: "0.25rem 0",
    color: "#556271",
  },
  roleBadge: {
    padding: "0.45rem 0.8rem",
    borderRadius: "999px",
    fontSize: "0.82rem",
    fontWeight: 700,
    backgroundColor: "#ecf3fb",
    color: "#22313f",
    border: "1px solid #c9d6e5",
  },
  form: {
    marginTop: "1rem",
  },
  input: {
    width: "100%",
    padding: "0.8rem",
    marginBottom: "1rem",
    border: "1px solid #d7e0ea",
    borderRadius: "12px",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  editBtn: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#22313f",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 700,
  },
  submitBtn: {
    width: "100%",
    padding: "0.8rem",
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 700,
  },
};
