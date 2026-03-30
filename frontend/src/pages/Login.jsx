import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import * as api from "../services/springApi";

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      await login(formData);
      navigate("/dashboard");
    } catch (err) {
      const apiError = err.response?.data;
      let message = "Login failed";

      if (apiError?.message) {
        message = apiError.message;
      }

      if (apiError?.data && typeof apiError.data === "object") {
        message = Object.values(apiError.data).join(" ");
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.form}>
        <p style={styles.eyebrow}>Welcome back</p>
        <h2 style={styles.title}>Login</h2>
        <p style={styles.copy}>Access your dashboard, bookings, and event controls from one place.</p>
        <div style={styles.demoBox}>
          <p style={styles.demoTitle}>Default accounts</p>
          <p style={styles.demoLine}><strong>Admin:</strong> admin@eventzen.com / admin123</p>
          <p style={styles.demoLine}><strong>User:</strong> user@eventzen.com / user123</p>
        </div>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "80vh",
    padding: "2rem",
    background: "linear-gradient(180deg, #fff9f3 0%, #f5f9ff 100%)",
  },
  form: {
    width: "100%",
    maxWidth: "460px",
    padding: "2rem",
    border: "1px solid #dde6ef",
    borderRadius: "24px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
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
    fontSize: "2rem",
  },
  copy: {
    margin: "0 0 1.1rem",
    color: "#586575",
  },
  demoBox: {
    border: "1px dashed #cfd9e5",
    borderRadius: "12px",
    padding: "0.75rem 0.85rem",
    marginBottom: "1rem",
    backgroundColor: "#f7fbff",
  },
  demoTitle: {
    margin: "0 0 0.35rem",
    fontWeight: 700,
    color: "#22313f",
    fontSize: "0.9rem",
  },
  demoLine: {
    margin: "0.2rem 0",
    color: "#4f5d6c",
    fontSize: "0.9rem",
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
  button: {
    width: "100%",
    padding: "0.8rem",
    backgroundColor: "#22313f",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    fontSize: "1rem",
    cursor: "pointer",
    transition: "background 0.2s",
    fontWeight: 700,
  },
  error: {
    color: "#e74c3c",
    marginBottom: "1rem",
    padding: "0.5rem",
    backgroundColor: "#fadbd8",
    borderRadius: "12px",
  },
};
