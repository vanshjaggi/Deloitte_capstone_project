import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as api from "../services/springApi";
import { AuthContext } from "../context/AuthContext";
import { FlashContext } from "../context/FlashContext";
import { formatEventDate, formatVacancyText, getVacancyStats } from "../utils/eventDisplay";

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useContext(AuthContext);
  const { addFlash } = useContext(FlashContext);
  const [attendees, setAttendees] = useState([]);
  const [attendeeError, setAttendeeError] = useState("");
  const [joining, setJoining] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvent();
  }, [id, user]);

  const fetchEvent = async () => {
    setAttendeeError("");
    try {
      const eventData = await api.getEventById(id);
      setEvent(eventData);

      const canViewAttendees =
        user && (user.role === "ADMIN" || user.email === eventData.createdByEmail);

      if (canViewAttendees) {
        try {
          const attendeeList = await api.getEventAttendees(id);
          setAttendees(attendeeList);
        } catch (attendeeErr) {
          setAttendeeError(attendeeErr.response?.data?.message || "Failed to load attendees");
        }
      } else {
        setAttendees([]);
      }
    } catch (err) {
      setError("Event not found");
      setAttendeeError("");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    setJoining(true);
    try {
      await api.joinEvent(id);
      addFlash("Successfully joined event!", "success");
      fetchEvent();
    } catch (err) {
      addFlash(err.response?.data?.message || "Failed to join event", "error");
    } finally {
      setJoining(false);
    }
  };

  if (loading) return <div style={{ padding: "2rem", textAlign: "center" }}>Loading...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>{error}</div>;
  if (!event) return <div style={{ padding: "2rem" }}>Event not found</div>;

  const isOwner = user?.email === event.createdByEmail;
  const canViewAttendees = user && (user.role === "ADMIN" || isOwner);

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <div>
          <p style={styles.eyebrow}>Event overview</p>
          <h1 style={styles.title}>{event.name}</h1>
        </div>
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
      <div style={styles.details}>
        <p><strong>Location:</strong> {event.location}</p>
        <p><strong>Date:</strong> {formatEventDate(event.date)}</p>
        <p><strong>Capacity:</strong> {event.capacity}</p>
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
        <p><strong>Description:</strong> {event.description}</p>
      </div>
      {user && !isOwner && (
        <button onClick={handleJoin} style={styles.button} disabled={joining}>
          {joining ? "Processing..." : "Join Event"}
        </button>
      )}
      {user && isOwner && <p style={styles.ownerNote}>You are the owner of this event and cannot join it.</p>}

      {canViewAttendees && (
        <div style={styles.attendeesBox}>
          <h3>Attendees</h3>
          {attendeeError && <p style={styles.error}>{attendeeError}</p>}
          {attendees.length === 0 ? (
            <p>No attendees yet.</p>
          ) : (
            attendees.map((attendee) => (
              <div key={attendee.id} style={styles.attendeeItem}>
                <p style={{ margin: 0 }}><strong>{attendee.name}</strong></p>
                <p style={{ margin: 0 }}>{attendee.email}</p>
              </div>
            ))
          )}
        </div>
      )}

      <button onClick={() => navigate("/events")} style={styles.backBtn}>
        Back to Events
      </button>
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
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "1rem",
    marginBottom: "0.8rem",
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
  title: {
    margin: 0,
    fontSize: "2.2rem",
  },
  details: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    padding: "1.5rem",
    borderRadius: "22px",
    marginBottom: "2rem",
    border: "1px solid #dde6ef",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
  },
  image: {
    width: "100%",
    maxHeight: "320px",
    objectFit: "cover",
    borderRadius: "20px",
    marginBottom: "1rem",
    backgroundColor: "#fff",
  },
  button: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#22313f",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    marginRight: "1rem",
    fontWeight: 700,
  },
  backBtn: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#fff",
    color: "#22313f",
    border: "1px solid #d5dee8",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 700,
  },
  ownerNote: {
    color: "#2c3e50",
    backgroundColor: "#eef3f8",
    padding: "0.6rem",
    borderRadius: "12px",
    marginBottom: "1rem",
  },
  attendeesBox: {
    marginBottom: "1.4rem",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    padding: "1rem",
    borderRadius: "18px",
    border: "1px solid #dde6ef",
  },
  attendeeItem: {
    padding: "0.5rem 0",
    borderBottom: "1px solid #e8e8e8",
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
    margin: "0.8rem 0",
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
  },
};
