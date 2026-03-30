import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { NotificationContext } from "../context/NotificationContext";

export default function Notifications() {
  const [tab, setTab] = useState("all");
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification } = useContext(NotificationContext);

  const visibleNotifications = useMemo(() => {
    if (tab === "unread") {
      return notifications.filter((notification) => !notification.read);
    }

    return notifications;
  }, [notifications, tab]);

  const formatTime = (timestamp) => {
    const value = new Date(timestamp);
    if (Number.isNaN(value.getTime())) {
      return "Just now";
    }

    return value.toLocaleString([], {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <div>
          <p style={styles.eyebrow}>Inbox</p>
          <h1 style={styles.title}>Notifications and email activity</h1>
          <p style={styles.copy}>Booking confirmations, reminder batches, and invite activity land here so nothing gets lost.</p>
        </div>
        <div style={styles.heroStats}>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Total</span>
            <strong style={styles.statValue}>{notifications.length}</strong>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Unread</span>
            <strong style={styles.statValue}>{unreadCount}</strong>
          </div>
        </div>
      </section>

      <div style={styles.toolbar}>
        <div style={styles.tabs}>
          <button onClick={() => setTab("all")} style={{ ...styles.tabBtn, ...(tab === "all" ? styles.tabBtnActive : {}) }}>
            All activity
          </button>
          <button onClick={() => setTab("unread")} style={{ ...styles.tabBtn, ...(tab === "unread" ? styles.tabBtnActive : {}) }}>
            Unread only
          </button>
        </div>
        <button onClick={markAllAsRead} style={styles.markAllBtn} disabled={unreadCount === 0}>
          Mark all as read
        </button>
      </div>

      {visibleNotifications.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyTitle}>Nothing new right now.</p>
          <p style={styles.emptyCopy}>When you book an event or send invite and reminder emails, the updates will show up here.</p>
          <Link to="/events" style={styles.emptyAction}>Browse events</Link>
        </div>
      ) : (
        <div style={styles.feed}>
          {visibleNotifications.map((notification) => (
            <div key={notification.id} style={{ ...styles.notification, ...(notification.read ? styles.readItem : styles.unreadItem) }}>
              <div style={styles.notificationMain}>
                <div style={styles.notificationTop}>
                  <span style={{ ...styles.typePill, ...(notification.type === "success" ? styles.successPill : styles.infoPill) }}>
                    {notification.type === "success" ? "Confirmed" : "Update"}
                  </span>
                  <span style={styles.time}>{formatTime(notification.createdAt)}</span>
                </div>
                <h3 style={styles.notificationTitle}>{notification.title}</h3>
                <p style={styles.notificationMessage}>{notification.message}</p>
                <div style={styles.actions}>
                  {!notification.read && (
                    <button style={styles.textBtn} onClick={() => markAsRead(notification.id)}>
                      Mark as read
                    </button>
                  )}
                  {notification.link && (
                    <Link to={notification.link} style={styles.textLink}>
                      Open
                    </Link>
                  )}
                  <button style={styles.textBtnMuted} onClick={() => removeNotification(notification.id)}>
                    Remove
                  </button>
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
    maxWidth: "980px",
    margin: "0 auto",
    padding: "2rem",
    color: "#1c2733",
  },
  hero: {
    marginBottom: "1.5rem",
    padding: "1.5rem 1.6rem",
    borderRadius: "24px",
    background: "linear-gradient(135deg, #eef5ff 0%, #f7ede2 100%)",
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
    margin: "0 0 0.45rem",
    fontSize: "2.2rem",
  },
  copy: {
    margin: 0,
    color: "#586575",
    maxWidth: "620px",
  },
  heroStats: {
    display: "flex",
    gap: "0.8rem",
    flexWrap: "wrap",
  },
  statCard: {
    minWidth: "120px",
    padding: "0.85rem 1rem",
    borderRadius: "16px",
    backgroundColor: "rgba(255,255,255,0.75)",
    border: "1px solid #d9e3ef",
  },
  statLabel: {
    display: "block",
    color: "#5c6877",
    fontSize: "0.82rem",
    marginBottom: "0.25rem",
  },
  statValue: {
    fontSize: "1.3rem",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    flexWrap: "wrap",
    marginBottom: "1rem",
  },
  tabs: {
    display: "flex",
    gap: "0.6rem",
    flexWrap: "wrap",
  },
  tabBtn: {
    padding: "0.75rem 1rem",
    borderRadius: "999px",
    border: "1px solid #d4dde8",
    backgroundColor: "#fff",
    color: "#22313f",
    fontWeight: 700,
    cursor: "pointer",
  },
  tabBtnActive: {
    backgroundColor: "#22313f",
    borderColor: "#22313f",
    color: "#fff",
  },
  markAllBtn: {
    padding: "0.75rem 1rem",
    borderRadius: "12px",
    border: "1px solid #d4dde8",
    backgroundColor: "#fff",
    color: "#22313f",
    fontWeight: 700,
    cursor: "pointer",
  },
  feed: {
    display: "grid",
    gap: "0.9rem",
  },
  notification: {
    border: "1px solid #dbe3ec",
    borderRadius: "20px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.08)",
    padding: "1.1rem 1.15rem",
  },
  unreadItem: {
    borderColor: "#c6d7ea",
  },
  readItem: {
    opacity: 0.78,
  },
  notificationMain: {
    display: "flex",
    flexDirection: "column",
    gap: "0.55rem",
  },
  notificationTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    flexWrap: "wrap",
    alignItems: "center",
  },
  typePill: {
    display: "inline-flex",
    alignItems: "center",
    padding: "0.3rem 0.65rem",
    borderRadius: "999px",
    fontWeight: 700,
    fontSize: "0.78rem",
  },
  successPill: {
    backgroundColor: "#ddf7e7",
    color: "#16794a",
  },
  infoPill: {
    backgroundColor: "#eef3f8",
    color: "#314355",
  },
  time: {
    color: "#667382",
    fontSize: "0.86rem",
  },
  notificationTitle: {
    margin: 0,
    fontSize: "1.05rem",
  },
  notificationMessage: {
    margin: 0,
    color: "#586575",
    lineHeight: 1.55,
  },
  actions: {
    display: "flex",
    gap: "0.9rem",
    flexWrap: "wrap",
  },
  textBtn: {
    border: "none",
    background: "transparent",
    padding: 0,
    color: "#22313f",
    fontWeight: 700,
    cursor: "pointer",
  },
  textBtnMuted: {
    border: "none",
    background: "transparent",
    padding: 0,
    color: "#7b8794",
    fontWeight: 700,
    cursor: "pointer",
  },
  textLink: {
    color: "#8c5b2d",
    textDecoration: "none",
    fontWeight: 700,
  },
  emptyState: {
    borderRadius: "20px",
    border: "1px solid #dbe3ec",
    backgroundColor: "#fff",
    padding: "1.4rem",
  },
  emptyTitle: {
    margin: "0 0 0.35rem",
    fontSize: "1.05rem",
    fontWeight: 700,
  },
  emptyCopy: {
    margin: "0 0 1rem",
    color: "#5d6a79",
  },
  emptyAction: {
    display: "inline-flex",
    padding: "0.75rem 1rem",
    borderRadius: "12px",
    textDecoration: "none",
    backgroundColor: "#22313f",
    color: "#fff",
    fontWeight: 700,
  },
};
