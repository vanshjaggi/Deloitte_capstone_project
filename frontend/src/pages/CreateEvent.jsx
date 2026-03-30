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
        <h2>Create Event</h2>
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
  },
  form: {
    width: "100%",
    maxWidth: "500px",
    padding: "2rem",
    border: "1px solid #ddd",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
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
  button: {
    width: "100%",
    padding: "0.8rem",
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "1rem",
    cursor: "pointer",
  },
  error: {
    color: "#e74c3c",
    marginBottom: "1rem",
    padding: "0.5rem",
    backgroundColor: "#fadbd8",
    borderRadius: "4px",
  },
};
