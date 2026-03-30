import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../services/springApi";
import { AuthContext } from "../context/AuthContext";

export default function Events() {
  const { user } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const eventsData = await api.getEvents();
      setEvents(eventsData);
    } catch (err) {
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const sortedEvents = useMemo(() => {
    const safeEvents = Array.isArray(events) ? events : [];
    return [...safeEvents].sort((a, b) => {
      const activeDelta = Number(Boolean(b.active)) - Number(Boolean(a.active));
      if (activeDelta !== 0) {
        return activeDelta;
      }

      const dateA = Date.parse(a.date) || 0;
      const dateB = Date.parse(b.date) || 0;
      if (dateB !== dateA) {
        return dateB - dateA;
      }

      return (b.id || 0) - (a.id || 0);
    });
  }, [events]);

  const handleAdminToggleActive = async (event) => {
    setError("");
    try {
      await api.setEventActive(event.id, !event.active);
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update event status");
    }
  };

  if (loading) return <div style={{ padding: "2rem", textAlign: "center" }}>Loading events...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>{error}</div>;

  return (
    <div style={styles.container}>
      <h1>Events</h1>
      <Link to="/create" style={styles.createBtn}>
        Create Event
      </Link>

      {sortedEvents.length === 0 ? (
        <p>No events found</p>
      ) : (
        <div style={styles.grid}>
          {sortedEvents.map((event) => (
            <div
              key={event.id}
              style={{ ...styles.card, opacity: event.active ? 1 : 0.55 }}
            >
              <h3>{event.name}</h3>
              <img
                src={event.imageLink || "/event_image.svg"}
                alt={event.name}
                style={styles.image}
                onError={(e) => {
                  e.currentTarget.src = "/event_image.svg";
                }}
              />
              <p>📍 {event.location}</p>
              <p>📅 {event.date}</p>
              <p><strong>Vacancy:</strong> ({event.attendeeCount || 0}/{event.capacity})</p>
              <p style={styles.description}>{event.description}</p>
              <p>
                <strong>Status:</strong> {event.active ? "Active" : "Inactive"}
              </p>
              <Link to={`/events/${event.id}`} style={styles.link}>
                View Details
              </Link>
              {user?.role === "ADMIN" && (
                <button
                  style={styles.adminToggleBtn}
                  onClick={() => handleAdminToggleActive(event)}
                >
                  Mark {event.active ? "Inactive" : "Active"}
                </button>
              )}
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
  createBtn: {
    display: "inline-block",
    padding: "0.8rem 1.5rem",
    backgroundColor: "#27ae60",
    color: "#fff",
    textDecoration: "none",
    borderRadius: "4px",
    marginBottom: "2rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "2rem",
  },
  card: {
    border: "1px solid #ddd",
    padding: "1.5rem",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
  },
  image: {
    width: "100%",
    height: "160px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "0.8rem",
    backgroundColor: "#fff",
  },
  description: {
    color: "#555",
    marginTop: "0.4rem",
  },
  link: {
    color: "#3498db",
    textDecoration: "none",
    cursor: "pointer",
  },
  adminToggleBtn: {
    marginTop: "0.8rem",
    display: "inline-block",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    padding: "0.45rem 0.75rem",
    cursor: "pointer",
  },
};
