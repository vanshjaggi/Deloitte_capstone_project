import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { FlashContext } from "../context/FlashContext";
import { NotificationContext } from "../context/NotificationContext";
import * as api from "../services/springApi";
import { formatEventDate, formatVacancyText, getVacancyStats } from "../utils/eventDisplay";

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addFlash } = useContext(FlashContext);
  const { addNotification } = useContext(NotificationContext);

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await api.getEventById(id);
        setEvent(result);
      } catch {
        setError("Could not load this event.");
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  const handleConfirmBooking = async () => {
    if (!event) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await api.joinEvent(event.id);
      addNotification({
        type: "success",
        title: "Booking confirmed",
        message: `${event.name} is now in your bookings for ${formatEventDate(event.date)}.`,
        link: "/my-orders",
      });
      addFlash("Booking confirmed. Check My Bookings for the details.", "success");
      navigate("/my-orders");
    } catch (err) {
      const message = err.response?.data?.message || "Booking could not be completed.";
      setError(message);
      addFlash(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={styles.state}>Loading checkout...</div>;
  }

  if (error && !event) {
    return <div style={styles.stateError}>{error}</div>;
  }

  if (!event) {
    return <div style={styles.state}>This event is not available.</div>;
  }

  const vacancy = getVacancyStats(event);
  const isOwner = user?.email === event.createdByEmail;

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <div>
          <p style={styles.eyebrow}>Checkout</p>
          <h1 style={styles.title}>Confirm your booking</h1>
          <p style={styles.copy}>
            Review the event once, lock in your seat, and keep the receipt inside your bookings.
          </p>
        </div>
      </section>

      <div style={styles.layout}>
        <div style={styles.summaryCard}>
          <img
            src={event.imageLink || "/event_image.svg"}
            alt={event.name}
            style={styles.image}
            onError={(eventTarget) => {
              eventTarget.currentTarget.src = "/event_image.svg";
            }}
          />
          <div style={styles.cardBody}>
            <span style={styles.bookingChip}>Seat reservation</span>
            <h2 style={styles.eventName}>{event.name}</h2>
            <p style={styles.meta}><strong>Date:</strong> {formatEventDate(event.date)}</p>
            <p style={styles.meta}><strong>Location:</strong> {event.location}</p>
            <p style={styles.meta}><strong>Availability:</strong> {formatVacancyText(event)}</p>
            <div style={styles.progressTrack}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${vacancy.filledPercent}%`,
                  ...(vacancy.remaining === 0 ? styles.progressFull : {}),
                }}
              />
            </div>
            <p style={styles.description}>{event.description || "No extra notes were added for this event."}</p>
          </div>
        </div>

        <aside style={styles.sideCard}>
          <div style={styles.sideBlock}>
            <p style={styles.sideLabel}>Booking for</p>
            <h3 style={styles.sideValue}>{user?.firstName} {user?.lastName}</h3>
            <p style={styles.sideSubtle}>{user?.email}</p>
          </div>

          <div style={styles.sideBlock}>
            <p style={styles.sideLabel}>What happens next</p>
            <ul style={styles.list}>
              <li>Your spot is saved instantly.</li>
              <li>You will see the event in My Bookings.</li>
              <li>A confirmation email is sent when the mail service is configured.</li>
            </ul>
          </div>

          {isOwner ? (
            <div style={styles.ownerBanner}>You created this event, so you cannot book it as an attendee.</div>
          ) : (
            <button onClick={handleConfirmBooking} style={styles.primaryBtn} disabled={submitting}>
              {submitting ? "Booking..." : "Confirm booking"}
            </button>
          )}

          {error && event ? <p style={styles.inlineError}>{error}</p> : null}

          <button onClick={() => navigate(`/events/${event.id}`)} style={styles.secondaryBtn}>
            Back to event
          </button>
        </aside>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1180px",
    margin: "0 auto",
    padding: "2rem",
    color: "#1c2733",
  },
  hero: {
    marginBottom: "1.5rem",
    padding: "1.5rem 1.6rem",
    borderRadius: "26px",
    background: "linear-gradient(135deg, #f7ede2 0%, #eef6ff 100%)",
    border: "1px solid #d9e3ef",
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
    fontSize: "2.3rem",
    lineHeight: 1.05,
  },
  copy: {
    margin: 0,
    color: "#5b6776",
    maxWidth: "720px",
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.4fr) minmax(300px, 0.9fr)",
    gap: "1.4rem",
    alignItems: "start",
  },
  summaryCard: {
    border: "1px solid #dde6ef",
    borderRadius: "24px",
    overflow: "hidden",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
  },
  image: {
    width: "100%",
    height: "320px",
    objectFit: "cover",
    backgroundColor: "#f5f7fb",
  },
  cardBody: {
    padding: "1.4rem",
  },
  bookingChip: {
    display: "inline-flex",
    alignItems: "center",
    padding: "0.35rem 0.75rem",
    borderRadius: "999px",
    backgroundColor: "#eef3f8",
    border: "1px solid #d8e1eb",
    color: "#314355",
    fontWeight: 700,
    fontSize: "0.82rem",
  },
  eventName: {
    margin: "0.8rem 0 0.65rem",
    fontSize: "1.9rem",
  },
  meta: {
    margin: "0.35rem 0",
    color: "#556271",
  },
  progressTrack: {
    width: "100%",
    height: "10px",
    borderRadius: "999px",
    backgroundColor: "#ebf0f6",
    overflow: "hidden",
    margin: "0.9rem 0 1rem",
  },
  progressFill: {
    height: "100%",
    borderRadius: "999px",
    background: "linear-gradient(90deg, #2cb670 0%, #76dca7 100%)",
  },
  progressFull: {
    background: "linear-gradient(90deg, #d96b6b 0%, #eea2a2 100%)",
  },
  description: {
    margin: 0,
    color: "#586575",
    lineHeight: 1.55,
  },
  sideCard: {
    border: "1px solid #dde6ef",
    borderRadius: "24px",
    padding: "1.3rem",
    background: "#fffdfb",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  sideBlock: {
    paddingBottom: "0.9rem",
    borderBottom: "1px solid #ebf0f5",
  },
  sideLabel: {
    margin: "0 0 0.35rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "#8c5b2d",
  },
  sideValue: {
    margin: 0,
    fontSize: "1.2rem",
  },
  sideSubtle: {
    margin: "0.25rem 0 0",
    color: "#5b6776",
  },
  list: {
    margin: "0.4rem 0 0",
    paddingLeft: "1.15rem",
    color: "#556271",
    lineHeight: 1.6,
  },
  ownerBanner: {
    padding: "0.95rem 1rem",
    borderRadius: "14px",
    backgroundColor: "#eef3f8",
    color: "#314355",
    fontWeight: 600,
  },
  primaryBtn: {
    width: "100%",
    padding: "0.9rem 1rem",
    borderRadius: "14px",
    border: "none",
    backgroundColor: "#22313f",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryBtn: {
    width: "100%",
    padding: "0.85rem 1rem",
    borderRadius: "14px",
    border: "1px solid #d5dee8",
    backgroundColor: "#fff",
    color: "#22313f",
    fontWeight: 700,
    cursor: "pointer",
  },
  inlineError: {
    margin: 0,
    color: "#b83636",
    fontWeight: 600,
  },
  state: {
    padding: "2rem",
    textAlign: "center",
  },
  stateError: {
    padding: "2rem",
    textAlign: "center",
    color: "#b83636",
  },
};