import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import AdminReports from "./AdminReports";
import * as api from "../services/springApi";
import { resolveEventImageUrl } from "../utils/eventImages";
import { formatEventDate, formatVacancyText, getVacancyStats } from "../utils/eventDisplay";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [myEvents, setMyEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [editingEventId, setEditingEventId] = useState(null);
  const [savingEventId, setSavingEventId] = useState(null);
  const [togglingEventId, setTogglingEventId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    location: "",
    date: "",
    capacity: "",
    description: "",
    imageLink: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const rawTab = searchParams.get("tab");
  const activeTab = rawTab === "upcoming" || rawTab === "reports" || rawTab === "owned" ? rawTab : "owned";
  const showDashboardHeader = activeTab !== "upcoming";

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const [mine, upcoming] = await Promise.all([api.getMyEvents(), api.getUpcomingEvents()]);
      setMyEvents(mine);
      setUpcomingEvents(upcoming);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (event) => {
    setEditingEventId(event.id);
    setEditForm({
      name: event.name,
      location: event.location,
      date: event.date,
      capacity: event.capacity,
      description: event.description || "",
      imageLink: event.imageLink || "",
    });
  };

  const saveEdit = async (eventId) => {
    setSavingEventId(eventId);
    try {
      await api.updateEvent(eventId, {
        ...editForm,
        capacity: Number(editForm.capacity),
        imageLink: resolveEventImageUrl(editForm.imageLink),
      });
      setEditingEventId(null);
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update event");
    } finally {
      setSavingEventId(null);
    }
  };

  const toggleActive = async (event) => {
    setTogglingEventId(event.id);
    try {
      await api.setEventActive(event.id, !event.active);
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update event status");
    } finally {
      setTogglingEventId(null);
    }
  };

  const filterEvents = (items) => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return items;
    }

    return items.filter((event) => {
      const name = (event.name || "").toLowerCase();
      const location = (event.location || "").toLowerCase();
      const date = event.date || "";

      return name.includes(query) || location.includes(query) || date.includes(search.trim());
    });
  };

  const renderVacancy = (event) => {
    const stats = getVacancyStats(event);

    return (
      <div style={styles.vacancyBlock}>
        <div style={styles.vacancyHeader}>
          <span style={styles.vacancyLabel}>Vacancy</span>
          <span style={styles.vacancyText}>{formatVacancyText(event)}</span>
        </div>
        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${stats.filledPercent}%`,
              ...(stats.remaining === 0 ? styles.progressFull : {}),
            }}
          />
        </div>
      </div>
    );
  };

  const renderOwnedEvents = () => {
    const visibleEvents = filterEvents(myEvents);

    if (loading) {
      return <p>Loading your events...</p>;
    }

    if (visibleEvents.length === 0) {
      return <p>You have not created any events yet.</p>;
    }

    return (
      <div style={styles.cardGrid}>
        {visibleEvents.map((event) => (
          <div key={event.id} style={styles.card}>
            {editingEventId === event.id ? (
              <>
                <div style={styles.cardTop}>
                  <span style={{ ...styles.statusBadge, ...(event.active ? styles.statusActive : styles.statusInactive) }}>
                    {event.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <input
                  style={styles.input}
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Event Name"
                />
                <input
                  style={styles.input}
                  value={editForm.location}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  placeholder="Location"
                />
                <input
                  style={styles.input}
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  placeholder="Date"
                />
                <input
                  type="number"
                  style={styles.input}
                  value={editForm.capacity}
                  onChange={(e) => setEditForm({ ...editForm, capacity: e.target.value })}
                  placeholder="Capacity"
                />
                <textarea
                  style={{ ...styles.input, minHeight: "90px", resize: "vertical" }}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Description"
                />
                <input
                  style={styles.input}
                  value={editForm.imageLink}
                  onChange={(e) => setEditForm({ ...editForm, imageLink: e.target.value })}
                  placeholder="Image URL"
                />
                <div style={styles.actionsRow}>
                  <button style={styles.saveBtn} disabled={savingEventId === event.id} onClick={() => saveEdit(event.id)}>
                    {savingEventId === event.id ? "Saving..." : "Save"}
                  </button>
                  <button style={styles.cancelBtn} onClick={() => setEditingEventId(null)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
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
                <h3 style={styles.cardTitle}>{event.name}</h3>
                <p style={styles.metaLine}>📍 {event.location}</p>
                <p style={styles.metaLine}>🗓 {formatEventDate(event.date)}</p>
                <p style={styles.description}>{event.description}</p>
                {renderVacancy(event)}
                <div style={styles.actionsRow}>
                  <button style={styles.editBtn} onClick={() => startEdit(event)}>Edit</button>
                  <button style={styles.toggleBtn} disabled={togglingEventId === event.id} onClick={() => toggleActive(event)}>
                    {togglingEventId === event.id ? "Updating..." : `Mark ${event.active ? "Inactive" : "Active"}`}
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderUpcomingList = () => {
    const visibleEvents = filterEvents(upcomingEvents);

    if (loading) {
      return <p>Loading upcoming events...</p>;
    }

    if (visibleEvents.length === 0) {
      return <p>No upcoming events right now.</p>;
    }

    return (
      <div style={styles.listWrap}>
        {visibleEvents.slice(0, 12).map((event) => (
          <div key={event.id} style={styles.listRow}>
            <div style={styles.listMain}>
              <p style={styles.listTitle}>{event.name}</p>
              <p style={styles.listMeta}>{event.location}</p>
              <p style={styles.listMeta}>{formatEventDate(event.date)}</p>
              {renderVacancy(event)}
            </div>
            <div style={styles.listSide}>
              <span style={{ ...styles.statusBadge, ...styles.statusActive }}>Active</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={styles.container}>
      {showDashboardHeader && <h1 style={styles.pageTitle}>Dashboard</h1>}
      {error && <p style={styles.error}>{error}</p>}
      {user && showDashboardHeader && (
        <div style={styles.userInfo}>
          <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role || "User"}</p>
        </div>
      )}
      <div style={styles.section}>
        {(activeTab === "owned" || activeTab === "upcoming") && (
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
        )}
        <h2 style={styles.sectionTitle}>
          {activeTab === "owned" ? "Your Events" : activeTab === "upcoming" ? "Upcoming Events" : "Reports"}
        </h2>
        {activeTab === "owned" && renderOwnedEvents()}
        {activeTab === "upcoming" && renderUpcomingList()}
        {activeTab === "reports" && user?.role === "ADMIN" && <AdminReports embedded />}
      </div>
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
  pageTitle: {
    margin: "0 0 1rem",
    fontSize: "2.2rem",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.75rem",
  },
  userInfo: {
    background: "linear-gradient(135deg, #f7ede2 0%, #eef6ff 100%)",
    padding: "1.5rem",
    borderRadius: "22px",
    marginBottom: "2rem",
    border: "1px solid #d9e3ef",
  },
  section: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    padding: "1.5rem",
    borderRadius: "24px",
    marginBottom: "2rem",
    border: "1px solid #dde6ef",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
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
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "1.4rem",
    marginTop: "1rem",
  },
  card: {
    border: "1px solid #dbe3ec",
    borderRadius: "22px",
    padding: "16px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
    display: "flex",
    flexDirection: "column",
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
    marginBottom: "0.7rem",
    backgroundColor: "#fff",
  },
  cardTitle: {
    margin: "0 0 0.35rem",
    fontSize: "1.2rem",
  },
  metaLine: {
    margin: "0.15rem 0",
    color: "#5c6978",
  },
  description: {
    color: "#4c5a69",
    margin: "0.4rem 0 0",
    lineHeight: 1.5,
    minHeight: "66px",
  },
  listWrap: {
    backgroundColor: "#fff",
    borderRadius: "18px",
    overflow: "hidden",
    border: "1px solid #dfe6ee",
    marginTop: "1rem",
  },
  listRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    padding: "1rem 1.1rem",
    borderBottom: "1px solid #edf1f5",
    alignItems: "flex-start",
  },
  listMain: {
    minWidth: 0,
    flex: 1,
  },
  listSide: {
    textAlign: "right",
    whiteSpace: "nowrap",
  },
  listTitle: {
    margin: 0,
    fontWeight: 700,
    fontSize: "1.05rem",
  },
  listMeta: {
    margin: "0.2rem 0",
    color: "#5b6875",
  },
  input: {
    width: "100%",
    padding: "0.78rem 0.85rem",
    marginBottom: "0.6rem",
    border: "1px solid #d7e0ea",
    borderRadius: "12px",
    boxSizing: "border-box",
  },
  actionsRow: {
    display: "flex",
    gap: "0.8rem",
    marginTop: "auto",
    paddingTop: "0.9rem",
    flexWrap: "wrap",
  },
  editBtn: {
    backgroundColor: "#22313f",
    color: "#fff",
    border: "none",
    padding: "0.72rem 1rem",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 600,
  },
  toggleBtn: {
    backgroundColor: "#ecf3fb",
    color: "#22313f",
    border: "1px solid #c9d6e5",
    padding: "0.72rem 1rem",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 600,
  },
  saveBtn: {
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    padding: "0.72rem 1rem",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 600,
  },
  cancelBtn: {
    backgroundColor: "#fff",
    color: "#5d6874",
    border: "1px solid #d5dee8",
    padding: "0.72rem 1rem",
    borderRadius: "12px",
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
    marginTop: "0.6rem",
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
  error: {
    color: "#b03a2e",
    backgroundColor: "#f9d6d5",
    padding: "0.6rem",
    borderRadius: "12px",
    marginBottom: "1rem",
  },
};
