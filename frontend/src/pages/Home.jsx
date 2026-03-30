import { useEffect, useState } from "react";
import * as api from "../services/springApi";

export default function Home() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    activeEvents: 0,
    upcomingEvents: 0,
    openSpots: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [events, upcoming] = await Promise.all([api.getEvents(), api.getUpcomingEvents()]);
        const totalEvents = events.length;
        const activeEvents = events.filter((event) => event.active).length;
        const openSpots = events.reduce((acc, event) => {
          const attendeeCount = event.attendeeCount || 0;
          return acc + Math.max((event.capacity || 0) - attendeeCount, 0);
        }, 0);

        setStats({
          totalEvents,
          activeEvents,
          upcomingEvents: upcoming.length,
          openSpots,
        });
      } catch {
        // Keep fallback zeros if analytics loading fails.
      }
    };

    loadStats();
  }, []);

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <div style={styles.heroCopy}>
          <p style={styles.eyebrow}>EventZen</p>
          <h1 style={styles.heroTitle}>Make every event feel full before it even begins.</h1>
          <p style={styles.heroText}>
            EventZen helps teams publish, promote, manage, and track events in one polished workflow. Launch faster, fill seats earlier, and keep attendees informed from announcement to check-in.
          </p>
          <p style={styles.heroText}>
            Whether you are running campus meetups, workshops, concerts, or community sessions, the platform gives you clean publishing tools, capacity visibility, and a dashboard that keeps operations simple.
          </p>
        </div>
        <div style={styles.featurePanel}>
          <p style={styles.featureTitle}>Why EventZen works</p>
          <p style={styles.featureItem}>Real-time event visibility and status control</p>
          <p style={styles.featureItem}>Fast attendee registration with instant confirmation</p>
          <p style={styles.featureItem}>Clear vacancy tracking so users know what is still open</p>
        </div>
      </section>
      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Total Events</h3>
          <p style={styles.number}>{stats.totalEvents}</p>
        </div>
        <div style={styles.card}>
          <h3>Active Events</h3>
          <p style={styles.number}>{stats.activeEvents}</p>
        </div>
        <div style={styles.card}>
          <h3>Upcoming Events</h3>
          <p style={styles.number}>{stats.upcomingEvents}</p>
        </div>
        <div style={styles.card}>
          <h3>Open Spots</h3>
          <p style={styles.number}>{stats.openSpots}</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "1200px",
    margin: "0 auto",
    color: "#1c2733",
  },
  hero: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.8fr) minmax(280px, 1fr)",
    gap: "1.2rem",
    alignItems: "stretch",
    marginBottom: "1.6rem",
  },
  heroCopy: {
    borderRadius: "28px",
    padding: "1.7rem",
    background: "linear-gradient(135deg, #f7ede2 0%, #eef5ff 100%)",
    border: "1px solid #d9e3ef",
  },
  eyebrow: {
    margin: "0 0 0.4rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#8c5b2d",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  heroTitle: {
    margin: "0 0 0.7rem",
    fontSize: "2.7rem",
    lineHeight: 1.02,
  },
  heroText: {
    margin: "0.65rem 0 0",
    color: "#576474",
    lineHeight: 1.6,
    maxWidth: "720px",
  },
  featurePanel: {
    borderRadius: "28px",
    padding: "1.5rem",
    background: "#22313f",
    color: "#fff",
    boxShadow: "0 18px 45px rgba(29, 44, 60, 0.14)",
  },
  featureTitle: {
    margin: "0 0 1rem",
    fontWeight: 700,
    fontSize: "1.15rem",
  },
  featureItem: {
    margin: "0 0 0.9rem",
    color: "#d7e4f1",
    lineHeight: 1.5,
  },
  grid: {
    marginTop: "1.5rem",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1rem",
  },
  card: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    border: "1px solid #dde6ef",
    borderRadius: "22px",
    padding: "1.2rem",
    boxShadow: "0 14px 28px rgba(29, 44, 60, 0.06)",
  },
  number: {
    margin: "0.4rem 0 0",
    fontSize: "1.8rem",
    fontWeight: 700,
    color: "#2c3e50",
  },
};
