import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as api from "../services/springApi";
import { sendMail } from "../services/mailApi";
import { AuthContext } from "../context/AuthContext";
import { FlashContext } from "../context/FlashContext";
import { NotificationContext } from "../context/NotificationContext";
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
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteNote, setInviteNote] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);
  const [sendingReminder, setSendingReminder] = useState(false);
  const navigate = useNavigate();
  const { addNotification } = useContext(NotificationContext);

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

  const handleGoToCheckout = () => {
    navigate(`/checkout/${id}`);
  };

  const handleSendInvite = async () => {
    if (!inviteEmail.trim()) {
      addFlash("Add an email address before sending the invite.", "error");
      return;
    }

    setSendingInvite(true);
    try {
      await sendMail({
        email: inviteEmail.trim(),
        subject: `Invitation: ${event.name}`,
        message:
          inviteNote.trim() ||
          `You have been invited to ${event.name} on ${formatEventDate(event.date)} at ${event.location}. Open EventZen to book your spot.`,
      });
      addNotification({
        type: "info",
        title: "Invitation sent",
        message: `An invite for ${event.name} was sent to ${inviteEmail.trim()}.`,
        link: "/notifications",
      });
      addFlash("Invitation sent.", "success");
      setInviteEmail("");
      setInviteNote("");
    } catch (err) {
      addFlash(err.response?.data?.message || "Invite could not be sent.", "error");
    } finally {
      setSendingInvite(false);
    }
  };

  const handleSendReminder = async () => {
    if (attendees.length === 0) {
      addFlash("There are no attendees to remind yet.", "error");
      return;
    }

    setSendingReminder(true);
    const results = await Promise.allSettled(
      attendees.map((attendee) =>
        sendMail({
          email: attendee.email,
          subject: `Reminder: ${event.name}`,
          message: `Hi ${attendee.name}, this is a reminder for ${event.name} on ${formatEventDate(event.date)} at ${event.location}.`,
        })
      )
    );

    const sentCount = results.filter((result) => result.status === "fulfilled").length;
    const failedCount = results.length - sentCount;

    if (sentCount > 0) {
      addNotification({
        type: "success",
        title: "Reminder batch sent",
        message: `${sentCount} attendee${sentCount === 1 ? "" : "s"} were emailed for ${event.name}.`,
        link: "/notifications",
      });
    }

    addFlash(
      failedCount === 0
        ? `Reminder sent to ${sentCount} attendee${sentCount === 1 ? "" : "s"}.`
        : `Reminder sent to ${sentCount}. ${failedCount} could not be delivered.`,
      failedCount === 0 ? "success" : "error"
    );
    setSendingReminder(false);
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
      {!user && (
        <div style={styles.guestPanel}>
          <p style={styles.guestCopy}>Sign in first if you want to book a seat and receive updates for this event.</p>
          <button onClick={() => navigate("/login")} style={styles.button}>
            Sign in to book
          </button>
        </div>
      )}
      {user && !isOwner && (
        <div style={styles.actionRow}>
          <button onClick={handleGoToCheckout} style={styles.button}>
            Continue to checkout
          </button>
          <button onClick={() => navigate("/my-orders")} style={styles.secondaryActionBtn}>
            View my bookings
          </button>
        </div>
      )}
      {user && isOwner && <p style={styles.ownerNote}>You are the owner of this event and cannot join it.</p>}

      {canViewAttendees && (
        <div style={styles.attendeesBox}>
          <div style={styles.attendeesHeader}>
            <div>
              <h3 style={styles.attendeesTitle}>Attendees</h3>
              <p style={styles.attendeesCopy}>Use this space to invite someone new or remind everyone who already booked.</p>
            </div>
            <button style={styles.reminderBtn} onClick={handleSendReminder} disabled={sendingReminder || attendees.length === 0}>
              {sendingReminder ? "Sending..." : "Send reminder"}
            </button>
          </div>
          <div style={styles.invitePanel}>
            <input
              type="email"
              value={inviteEmail}
              onChange={(eventTarget) => setInviteEmail(eventTarget.target.value)}
              placeholder="guest@example.com"
              style={styles.inviteInput}
            />
            <textarea
              value={inviteNote}
              onChange={(eventTarget) => setInviteNote(eventTarget.target.value)}
              placeholder="Optional note for the invite"
              style={styles.inviteTextarea}
            />
            <button style={styles.inviteBtn} onClick={handleSendInvite} disabled={sendingInvite}>
              {sendingInvite ? "Sending..." : "Send invite"}
            </button>
          </div>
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
  actionRow: {
    display: "flex",
    gap: "0.8rem",
    flexWrap: "wrap",
    marginBottom: "1rem",
  },
  secondaryActionBtn: {
    padding: "0.8rem 1.5rem",
    backgroundColor: "#fff",
    color: "#22313f",
    border: "1px solid #d5dee8",
    borderRadius: "12px",
    cursor: "pointer",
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
  guestPanel: {
    marginBottom: "1rem",
    padding: "1rem",
    borderRadius: "16px",
    backgroundColor: "#fff7ee",
    border: "1px solid #eed9c4",
  },
  guestCopy: {
    margin: "0 0 0.8rem",
    color: "#5f5a53",
  },
  attendeesBox: {
    marginBottom: "1.4rem",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    padding: "1rem",
    borderRadius: "18px",
    border: "1px solid #dde6ef",
  },
  attendeesHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    alignItems: "flex-start",
    flexWrap: "wrap",
    marginBottom: "1rem",
  },
  attendeesTitle: {
    margin: 0,
  },
  attendeesCopy: {
    margin: "0.35rem 0 0",
    color: "#5a6776",
  },
  invitePanel: {
    display: "grid",
    gridTemplateColumns: "minmax(220px, 1fr) minmax(220px, 1.2fr) auto",
    gap: "0.8rem",
    marginBottom: "1rem",
    alignItems: "start",
  },
  inviteInput: {
    border: "1px solid #ccd7e2",
    borderRadius: "12px",
    padding: "0.8rem 0.85rem",
    fontSize: "0.96rem",
  },
  inviteTextarea: {
    minHeight: "46px",
    border: "1px solid #ccd7e2",
    borderRadius: "12px",
    padding: "0.8rem 0.85rem",
    fontSize: "0.96rem",
    resize: "vertical",
    fontFamily: "inherit",
  },
  inviteBtn: {
    padding: "0.85rem 1rem",
    border: "none",
    borderRadius: "12px",
    backgroundColor: "#8c5b2d",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  reminderBtn: {
    padding: "0.78rem 1rem",
    borderRadius: "12px",
    border: "1px solid #d5dee8",
    backgroundColor: "#fff",
    color: "#22313f",
    fontWeight: 700,
    cursor: "pointer",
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
