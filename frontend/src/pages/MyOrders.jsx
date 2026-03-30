import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../services/springApi";
import { FlashContext } from "../context/FlashContext";
import { NotificationContext } from "../context/NotificationContext";
import { formatEventDate, formatVacancyText, getVacancyStats } from "../utils/eventDisplay";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leavingEventId, setLeavingEventId] = useState(null);
  const { addFlash } = useContext(FlashContext);
  const { addNotification } = useContext(NotificationContext);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const ordersData = await api.getMyOrders();
      const safeOrders = ordersData || [];
      const uniqueEventIds = [...new Set(safeOrders.map((order) => order.eventId).filter(Boolean))];

      const eventEntries = await Promise.all(
        uniqueEventIds.map(async (eventId) => {
          try {
            const event = await api.getEventById(eventId);
            return [eventId, event];
          } catch {
            return [eventId, null];
          }
        })
      );

      const eventMap = Object.fromEntries(eventEntries);
      setOrders(safeOrders.map((order) => ({ ...order, event: eventMap[order.eventId] || null })));
    } catch (err) {
      console.error("Failed to load orders", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOptOut = async (order) => {
    setLeavingEventId(order.eventId);
    try {
      await api.leaveEvent(order.eventId);
      addNotification({
        type: "info",
        title: "Booking removed",
        message: `You opted out of ${order.eventName || order.event?.name || "an event"}.`,
        link: "/my-orders",
      });
      addFlash("You have opted out of the event.", "success");
      await fetchOrders();
    } catch (err) {
      addFlash(err.response?.data?.message || "Failed to opt out of the event", "error");
    } finally {
      setLeavingEventId(null);
    }
  };

  if (loading) return <div style={{ padding: "2rem" }}>Loading orders...</div>;

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <div>
          <p style={styles.eyebrow}>Your schedule</p>
          <h1 style={styles.title}>Bookings you can still manage</h1>
          <p style={styles.copy}>Review what you joined, keep track of dates, and opt out when your plans change.</p>
        </div>
        <Link to="/notifications" style={styles.inboxLink}>Open inbox</Link>
      </section>
      {orders.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyTitle}>No bookings yet.</p>
          <p style={styles.emptyCopy}>Once you confirm a seat from checkout, it will show up here with the event details.</p>
          <Link to="/events" style={styles.emptyAction}>Browse events</Link>
        </div>
      ) : (
        <div style={styles.ordersGrid}>
          {orders.map((order) => (
            <div key={order.id} style={styles.orderCard}>
              <div style={styles.cardHeader}>
                <span style={styles.statusBadge}>Booked</span>
              </div>
              <h3 style={styles.cardTitle}>{order.eventName || order.event?.name || "Event"}</h3>
              <p style={styles.meta}>Booking ID: {order.id}</p>
              <p style={styles.meta}>Email: {order.email}</p>
              {order.event && (
                <>
                  <p style={styles.meta}>Location: {order.event.location}</p>
                  <p style={styles.meta}>Date: {formatEventDate(order.event.date)}</p>
                  <div style={styles.vacancyBlock}>
                    <div style={styles.vacancyHeader}>
                      <span style={styles.vacancyLabel}>Vacancy</span>
                      <span style={styles.vacancyText}>{formatVacancyText(order.event)}</span>
                    </div>
                    <div style={styles.progressTrack}>
                      <div
                        style={{
                          ...styles.progressFill,
                          width: `${getVacancyStats(order.event).filledPercent}%`,
                          ...(getVacancyStats(order.event).remaining === 0 ? styles.progressFull : {}),
                        }}
                      />
                    </div>
                  </div>
                </>
              )}
              <button
                style={styles.optOutBtn}
                disabled={leavingEventId === order.eventId}
                onClick={() => handleOptOut(order)}
              >
                {leavingEventId === order.eventId ? "Processing..." : "Opt Out"}
              </button>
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
    marginBottom: "1.5rem",
    padding: "1.5rem 1.6rem",
    borderRadius: "24px",
    background: "linear-gradient(135deg, #eef5ff 0%, #f8efe4 100%)",
    border: "1px solid #d9e3ef",
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    alignItems: "flex-end",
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
    margin: "0 0 0.5rem",
    fontSize: "2.2rem",
    lineHeight: 1.05,
  },
  copy: {
    margin: 0,
    color: "#586575",
  },
  inboxLink: {
    textDecoration: "none",
    padding: "0.75rem 1rem",
    borderRadius: "14px",
    backgroundColor: "#22313f",
    color: "#fff",
    fontWeight: 700,
  },
  ordersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "1.4rem",
  },
  orderCard: {
    border: "1px solid #dbe3ec",
    padding: "1.25rem",
    borderRadius: "22px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "0.7rem",
  },
  statusBadge: {
    padding: "0.35rem 0.7rem",
    borderRadius: "999px",
    fontSize: "0.8rem",
    fontWeight: 700,
    backgroundColor: "#ddf7e7",
    color: "#16794a",
    border: "1px solid #b5e5c8",
  },
  cardTitle: {
    margin: "0 0 0.5rem",
    fontSize: "1.2rem",
  },
  meta: {
    margin: "0.25rem 0",
    color: "#556271",
  },
  vacancyBlock: {
    marginTop: "0.85rem",
    marginBottom: "1rem",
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
  optOutBtn: {
    marginTop: "0.4rem",
    width: "100%",
    padding: "0.78rem 1rem",
    borderRadius: "12px",
    border: "1px solid rgba(184, 54, 54, 0.35)",
    color: "#b83636",
    backgroundColor: "rgba(184, 54, 54, 0.08)",
    cursor: "pointer",
    fontWeight: 700,
  },
  emptyState: {
    borderRadius: "18px",
    border: "1px solid #dbe3ec",
    backgroundColor: "#fff",
    padding: "1.3rem",
    color: "#5d6a79",
  },
  emptyTitle: {
    margin: "0 0 0.35rem",
    fontSize: "1.1rem",
    color: "#22313f",
    fontWeight: 700,
  },
  emptyCopy: {
    margin: "0 0 1rem",
  },
  emptyAction: {
    display: "inline-flex",
    padding: "0.75rem 1rem",
    borderRadius: "12px",
    backgroundColor: "#22313f",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 700,
  },
};
