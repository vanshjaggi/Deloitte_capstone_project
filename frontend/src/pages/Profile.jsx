import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Profile() {
  const { user } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);

  return (
    <div style={styles.container}>
      <h1>Profile</h1>
      {user && (
        <div style={styles.profileCard}>
          <h2>{user.firstName} {user.lastName}</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role || "User"}</p>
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
    maxWidth: "600px",
    margin: "0 auto",
    padding: "2rem",
  },
  profileCard: {
    border: "1px solid #ddd",
    padding: "2rem",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
  },
  form: {
    marginTop: "1rem",
  },
  input: {
    width: "100%",
    padding: "0.8rem",
    marginBottom: "1rem",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  editBtn: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#3498db",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  submitBtn: {
    width: "100%",
    padding: "0.8rem",
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
};
