import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../services/springApi";
import { AuthContext } from "../context/AuthContext";
import { FlashContext } from "../context/FlashContext";
import { resolveEventImageUrl } from "../utils/eventImages";

export default function CreateEvent() {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    date: "",
    capacity: "",
    description: "",
    imageLink: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addFlash } = useContext(FlashContext);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.date) {
      const message = "Event date is required";
      addFlash(message, "error");
      setError(message);
      return;
    }

    const selectedDate = new Date(formData.date);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (Number.isNaN(selectedDate.getTime()) || selectedDate < todayStart) {
      const message = "Cannot create event in the past";
      addFlash(message, "error");
      setError(message);
      return;
    }

    setLoading(true);

    try {
      await api.createEvent({
        ...formData,
        imageLink: resolveEventImageUrl(formData.imageLink),
      });
      addFlash("Event created successfully!", "success");
      navigate("/dashboard");
    } catch (err) {
      addFlash(err.response?.data?.message || "Failed to create event", "error");
      setError(err.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.form}>
        <p style={styles.eyebrow}>Launch something worth attending</p>
        <h2 style={styles.title}>Create Event</h2>
        <p style={styles.copy}>Publish the essentials, add a strong description, and give attendees a clear visual preview.</p>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Event Name"
            value={formData.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="text"
            name="location"
            placeholder="Location"
            value={formData.location}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="datetime-local"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="number"
            name="capacity"
            placeholder="Capacity"
            value={formData.capacity}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            style={{ ...styles.input, minHeight: "100px", resize: "vertical" }}
          />
          <input
            type="text"
            name="imageLink"
            placeholder="Image URL (optional)"
            value={formData.imageLink}
            onChange={handleChange}
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Creating..." : "Create Event"}
          </button>
        </form>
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
  },
  form: {
    width: "100%",
    maxWidth: "620px",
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
    margin: "0 0 1.2rem",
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
