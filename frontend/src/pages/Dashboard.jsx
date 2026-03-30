import { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import AdminReports from "./AdminReports";
import * as api from "../services/springApi";
import { resolveEventImageUrl } from "../utils/eventImages";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [myEvents, setMyEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [editingEventId, setEditingEventId] = useState(null);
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
  const activeTab =
    rawTab === "upcoming" || rawTab === "reports" || rawTab === "owned" ? rawTab : "owned";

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
    }
  };

  const toggleActive = async (event) => {
    try {
      await api.setEventActive(event.id, !event.active);
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update event status");
    }
  };

  const changeTab = (tab) => {
    setSearchParams({ tab });
  };

  const renderOwnedEvents = () => {
    if (loading) {
      return <p>Loading your events...</p>;
    }

    if (myEvents.length === 0) {
      return <p>You have not created any events yet.</p>;
    }

    return myEvents.map((event) => (
      <div key={event.id} style={styles.card}>
        {editingEventId === event.id ? (
          <>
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
              style={{ ...styles.input, minHeight: "80px", resize: "vertical" }}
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
              <button style={styles.saveBtn} onClick={() => saveEdit(event.id)}>Save</button>
              <button style={styles.cancelBtn} onClick={() => setEditingEventId(null)}>Cancel</button>
            </div>
          </>
        ) : (
          <>
            <h3>{event.name}</h3>
            <img
              src={event.imageLink || "/event_image.svg"}
              alt={event.name}
              style={styles.image}
              onError={(e) => {
                e.currentTarget.src = "/event_image.svg";
              }}
            />
            <p><strong>Location:</strong> {event.location}</p>
            <p><strong>Date:</strong> {event.date}</p>
            <p><strong>Capacity:</strong> {event.capacity}</p>
            <p><strong>Vacancy:</strong> ({event.attendeeCount || 0}/{event.capacity})</p>
            <p><strong>Description:</strong> {event.description}</p>
            <p><strong>Status:</strong> {event.active ? "Active" : "Inactive"}</p>
            <div style={styles.actionsRow}>
              <button style={styles.editBtn} onClick={() => startEdit(event)}>Edit</button>
              <button style={styles.toggleBtn} onClick={() => toggleActive(event)}>
                Mark {event.active ? "Inactive" : "Active"}
              </button>
            </div>
          </>
        )}
      </div>
    ));
  };

  const renderUpcomingList = () => {
    if (loading) {
      return <p>Loading upcoming events...</p>;
    }

    if (upcomingEvents.length === 0) {
      return <p>No upcoming events right now.</p>;
    }

    return (
      <div style={styles.listWrap}>
        {upcomingEvents.slice(0, 12).map((event) => (
          <div key={event.id} style={styles.listRow}>
            <div style={styles.listMain}>
              <p style={styles.listTitle}>{event.name}</p>
              <p style={styles.listMeta}>{event.location}</p>
            </div>
            <div style={styles.listSide}>
              <p style={styles.listMeta}>{event.date}</p>
              <p style={styles.listMeta}>{event.active ? "Active" : "Inactive"}</p>
              <p style={styles.listMeta}>Vacancy ({event.attendeeCount || 0}/{event.capacity})</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <h1>Dashboard</h1>
      {error && <p style={styles.error}>{error}</p>}
      {user && (
        <div style={styles.userInfo}>
          <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role || "User"}</p>
        </div>
      )}
      <div style={styles.section}>
        <h2>
          {activeTab === "owned"
            ? "Your Events"
            : activeTab === "upcoming"
              ? "Upcoming Events"
              : "Reports"}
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
  },
  userInfo: {
    backgroundColor: "#f9f9f9",
    padding: "1.5rem",
    borderRadius: "8px",
    marginBottom: "2rem",
  },
  section: {
    backgroundColor: "#f9f9f9",
    padding: "1.5rem",
    borderRadius: "8px",
    marginBottom: "2rem",
  },
  card: {
    border: "1px solid #e4e4e4",
    borderRadius: "8px",
    padding: "1rem",
    marginTop: "1rem",
    backgroundColor: "#fff",
  },
  listWrap: {
    backgroundColor: "#fff",
    borderRadius: "10px",
    overflow: "hidden",
    border: "1px solid #dfe6ee",
  },
  listRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    padding: "0.9rem 1rem",
    borderBottom: "1px solid #edf1f5",
  },
  listMain: {
    minWidth: 0,
  },
  listSide: {
    textAlign: "right",
    whiteSpace: "nowrap",
  },
  listTitle: {
    margin: 0,
    fontWeight: 700,
  },
  listMeta: {
    margin: "0.2rem 0",
    color: "#5b6875",
  },
  image: {
    width: "100%",
    height: "160px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "0.7rem",
    backgroundColor: "#fff",
  },
  input: {
    width: "100%",
    padding: "0.6rem",
    marginBottom: "0.6rem",
    border: "1px solid #ddd",
    borderRadius: "4px",
  },
  actionsRow: {
    display: "flex",
    gap: "0.6rem",
    marginTop: "0.5rem",
  },
  editBtn: {
    backgroundColor: "#2980b9",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.9rem",
    borderRadius: "4px",
    cursor: "pointer",
  },
  toggleBtn: {
    backgroundColor: "#8e44ad",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.9rem",
    borderRadius: "4px",
    cursor: "pointer",
  },
  saveBtn: {
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.9rem",
    borderRadius: "4px",
    cursor: "pointer",
  },
  cancelBtn: {
    backgroundColor: "#7f8c8d",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.9rem",
    borderRadius: "4px",
    cursor: "pointer",
  },
  error: {
    color: "#b03a2e",
    backgroundColor: "#f9d6d5",
    padding: "0.6rem",
    borderRadius: "6px",
    marginBottom: "1rem",
  },
};
