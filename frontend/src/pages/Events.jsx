import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../services/springApi";
import { AuthContext } from "../context/AuthContext";
import { formatEventDate, formatVacancyText, getVacancyStats } from "../utils/eventDisplay";

export default function Events() {
  const { user } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [updatingEventId, setUpdatingEventId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setError("");
    try {
      const result = await api.getEvents();
      setEvents(result || []);
    } catch (err) {
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const query = search.trim().toLowerCase();

    const filtered = events.filter((event) => {
      const name = (event.name || "").toLowerCase();
      const location = (event.location || "").toLowerCase();
      const date = event.date || "";

      return (
        name.includes(query) ||
        location.includes(query) ||
        date.includes(search.trim())
      );
    });

    setFilteredEvents(filtered);
  }, [search, events]);

  const sortedEvents = useMemo(() => {
    const safeEvents = Array.isArray(filteredEvents) ? filteredEvents : [];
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
  }, [filteredEvents]);

  const handleAdminToggleActive = async (event) => {
    setError("");
    setUpdatingEventId(event.id);
    try {
      await api.setEventActive(event.id, !event.active);
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update event status");
    } finally {
      setUpdatingEventId(null);
    }
  };

  if (loading) return <div style={{ padding: "2rem", textAlign: "center" }}>Loading events...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>{error}</div>;

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <div>
          <p style={styles.eyebrow}>Explore what is happening next</p>
          <h1 style={styles.pageTitle}>Find events worth leaving the house for</h1>
          <p style={styles.pageCopy}>
            Browse active experiences, compare availability at a glance, and jump into the events that still have room.
          </p>
        </div>
        <Link to="/create" style={styles.createBtn}>
          Create Event
        </Link>
      </section>

      <div style={styles.searchRow}>
        <input
          placeholder="Search events by name, location, or date..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
        <button onClick={() => setSearch(search)} style={styles.searchBtn}>
          Search
        </button>
      </div>

      {sortedEvents.length === 0 ? (
        <div style={styles.emptyState}>No events found for this page.</div>
      ) : (
        <div style={styles.grid}>
          {sortedEvents.map((event) => (
            <div key={event.id} style={{ ...styles.card, opacity: event.active ? 1 : 0.9 }}>
              <div style={styles.cardTop}>
                <span style={{ ...styles.statusBadge, ...(event.active ? styles.statusActive : styles.statusInactive) }}>
                  {event.active ? "Active" : "Inactive"}
                </span>
              </div>
              <img
                src={event.imageLink || "/event_image.svg"}
                alt={event.name}
                style={styles.image}
                onError={(e) => {
                  e.currentTarget.src = "/event_image.svg";
                }}
              />
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{event.name}</h3>
                <p style={styles.metaLine}>📍 {event.location}</p>
                <p style={styles.metaLine}>🗓 {formatEventDate(event.date)}</p>
                <p style={styles.description}>{event.description}</p>
                <div style={styles.vacancyBlock}>
                  <div style={styles.vacancyHeader}>
                    <span style={styles.vacancyLabel}>Vacancy</span>
                    <span style={styles.vacancyText}>{formatVacancyText(event)}</span>
                  </div>
                  <div style={styles.progressTrack}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${getVacancyStats(event).filledPercent}%`,
                        ...(getVacancyStats(event).remaining === 0 ? styles.progressFull : {}),
                      }}
                    />
                  </div>
                </div>
                <div style={styles.cardActions}>
                  <Link to={`/events/${event.id}`} style={styles.link}>
                    View Details
                  </Link>
                  {user?.role === "ADMIN" && (
                    <button
                      style={styles.adminToggleBtn}
                      disabled={updatingEventId === event.id}
                      onClick={() => handleAdminToggleActive(event)}
                    >
                      {updatingEventId === event.id
                        ? "Updating..."
                        : `Mark ${event.active ? "Inactive" : "Active"}`}
                    </button>
                  )}
                </div>
              </div>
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
    color: "#1c2733",
  },
  hero: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: "1.5rem",
    marginBottom: "1.5rem",
    padding: "1.5rem 1.6rem",
    borderRadius: "24px",
    background: "linear-gradient(135deg, #f8efe4 0%, #eef5ff 100%)",
    border: "1px solid #d9e3ef",
    flexWrap: "wrap",
  },
  eyebrow: {
    margin: "0 0 0.35rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#8c5b2d",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  pageTitle: {
    margin: "0 0 0.5rem",
    fontSize: "2.2rem",
    lineHeight: 1.05,
  },
  pageCopy: {
    margin: 0,
    maxWidth: "680px",
    color: "#586575",
  },
  searchRow: {
    display: "flex",
    gap: "0.7rem",
    marginBottom: "1rem",
    alignItems: "center",
    flexWrap: "wrap",
  },
  searchInput: {
    flex: 1,
    minWidth: "280px",
    border: "1px solid #ccd7e2",
    borderRadius: "14px",
    padding: "0.72rem 0.85rem",
    fontSize: "0.98rem",
    backgroundColor: "#fffdfb",
  },
  searchBtn: {
    backgroundColor: "#22313f",
    color: "#fff",
    border: "none",
    borderRadius: "14px",
    padding: "0.72rem 1rem",
    cursor: "pointer",
    fontWeight: 600,
  },
  createBtn: {
    display: "inline-block",
    padding: "0.75rem 1.2rem",
    backgroundColor: "#22313f",
    color: "#fff",
    textDecoration: "none",
    borderRadius: "14px",
    fontWeight: 600,
    boxShadow: "0 14px 30px rgba(34, 49, 63, 0.16)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
    gap: "1.4rem",
    alignItems: "start",
  },
  card: {
    border: "1px solid #dbe3ec",
    padding: "16px",
    borderRadius: "22px",
    margin: 0,
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
    display: "flex",
    flexDirection: "column",
    minHeight: "100%",
    boxSizing: "border-box",
    overflow: "hidden",
  },
  cardTop: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "0.6rem",
  },
  image: {
    width: "100%",
    height: "180px",
    objectFit: "cover",
    borderRadius: "16px",
    marginBottom: "0.8rem",
    backgroundColor: "#fff",
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    gap: "0.55rem",
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.2rem",
  },
  metaLine: {
    margin: 0,
    color: "#5c6978",
    fontSize: "0.96rem",
  },
  description: {
    color: "#4c5a69",
    margin: 0,
    lineHeight: 1.5,
    minHeight: "66px",
    overflowWrap: "anywhere",
  },
  link: {
    color: "#fff",
    backgroundColor: "#22313f",
    textDecoration: "none",
    cursor: "pointer",
    padding: "0.72rem 1rem",
    borderRadius: "12px",
    fontWeight: 600,
    textAlign: "center",
  },
  adminToggleBtn: {
    backgroundColor: "#ecf3fb",
    color: "#22313f",
    border: "1px solid #c9d6e5",
    borderRadius: "12px",
    padding: "0.72rem 1rem",
    cursor: "pointer",
    fontWeight: 600,
  },
  statusBadge: {
    padding: "0.35rem 0.7rem",
    borderRadius: "999px",
    fontSize: "0.8rem",
    fontWeight: 700,
    border: "1px solid transparent",
  },
  statusActive: {
    backgroundColor: "#ddf7e7",
    color: "#16794a",
    borderColor: "#b5e5c8",
  },
  statusInactive: {
    backgroundColor: "rgba(184, 54, 54, 0.08)",
    color: "#b83636",
    borderColor: "rgba(184, 54, 54, 0.35)",
  },
  vacancyBlock: {
    marginTop: "0.15rem",
  },
  vacancyHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "0.8rem",
    alignItems: "center",
    marginBottom: "0.45rem",
    flexWrap: "wrap",
  },
  vacancyLabel: {
    fontWeight: 700,
    color: "#22313f",
  },
  vacancyText: {
    color: "#5a6776",
    fontSize: "0.92rem",
  },
  progressTrack: {
    width: "100%",
    height: "10px",
    borderRadius: "999px",
    backgroundColor: "#ebf0f6",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: "999px",
    background: "linear-gradient(90deg, #2cb670 0%, #76dca7 100%)",
  },
  progressFull: {
    background: "linear-gradient(90deg, #d96b6b 0%, #eea2a2 100%)",
  },
  cardActions: {
    display: "flex",
    gap: "0.8rem",
    marginTop: "auto",
    paddingTop: "0.7rem",
    alignItems: "stretch",
    flexWrap: "wrap",
    width: "100%",
  },
  emptyState: {
    borderRadius: "18px",
    border: "1px solid #dbe3ec",
    backgroundColor: "#fff",
    padding: "1.3rem",
    color: "#5d6a79",
  },
};
