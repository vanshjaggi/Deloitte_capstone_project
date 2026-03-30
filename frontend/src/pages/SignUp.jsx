import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import * as api from "../services/springApi";

export default function SignUp() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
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

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError("All fields are required");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      await api.register(formData);
      await login(formData);
      navigate("/dashboard");
    } catch (err) {
      const apiError = err.response?.data;
      let message = "Registration failed";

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
        <p style={styles.eyebrow}>Create your account</p>
        <h2 style={styles.title}>Sign Up</h2>
        <p style={styles.copy}>Join EventZen to publish events, manage bookings, and keep your schedule in sync.</p>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
            required
            style={styles.input}
          />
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
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        <p>
          Already have an account? <Link to="/login">Login</Link>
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
