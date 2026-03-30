import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as api from "../services/springApi";
import { AuthContext } from "../context/AuthContext";
import { FlashContext } from "../context/FlashContext";

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useContext(AuthContext);
  const { addFlash } = useContext(FlashContext);
  const [attendees, setAttendees] = useState([]);
  const [attendeeError, setAttendeeError] = useState("");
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
    try {
      await api.joinEvent(id);
      addFlash("Successfully joined event!", "success");
      fetchEvent();
    } catch (err) {
      addFlash(err.response?.data?.message || "Failed to join event", "error");
    }
  };

  if (loading) return <div style={{ padding: "2rem", textAlign: "center" }}>Loading...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>{error}</div>;
  if (!event) return <div style={{ padding: "2rem" }}>Event not found</div>;

  const isOwner = user?.email === event.createdByEmail;
  const canViewAttendees = user && (user.role === "ADMIN" || isOwner);

  return (
    <div style={styles.container}>
      <h1>{event.name}</h1>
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
        <p><strong>Date:</strong> {event.date}</p>
        <p><strong>Capacity:</strong> {event.capacity}</p>
        <p><strong>Vacancy:</strong> ({event.attendeeCount || 0}/{event.capacity})</p>
        <p><strong>Status:</strong> {event.active ? "Active" : "Inactive"}</p>
        <p><strong>Description:</strong> {event.description}</p>
      </div>
      {user && !isOwner && (
        <button onClick={handleJoin} style={styles.button}>
          Join Event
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
    maxWidth: "600px",
    margin: "0 auto",
    padding: "2rem",
  },
  details: {
    backgroundColor: "#f9f9f9",
    padding: "1.5rem",
    borderRadius: "8px",
    marginBottom: "2rem",
  },
  image: {
    width: "100%",
    maxHeight: "260px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "1rem",
    backgroundColor: "#fff",
  },
  button: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#3498db",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    marginRight: "1rem",
  },
  backBtn: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#95a5a6",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  ownerNote: {
    color: "#2c3e50",
    backgroundColor: "#eef3f8",
    padding: "0.6rem",
    borderRadius: "6px",
    marginBottom: "1rem",
  },
  attendeesBox: {
    marginBottom: "1.4rem",
    backgroundColor: "#f9f9f9",
    padding: "1rem",
    borderRadius: "8px",
  },
  attendeeItem: {
    padding: "0.5rem 0",
    borderBottom: "1px solid #e8e8e8",
  },
  error: {
    color: "#b03a2e",
  },
};
