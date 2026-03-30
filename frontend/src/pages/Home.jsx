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
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <h1>Welcome to EventZen</h1>
      <p>Discover and manage amazing events</p>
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
  grid: {
    marginTop: "1.5rem",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1rem",
  },
  card: {
    backgroundColor: "#f8f9fb",
    border: "1px solid #ddd",
    borderRadius: "10px",
    padding: "1rem",
  },
  number: {
    margin: "0.4rem 0 0",
    fontSize: "1.8rem",
    fontWeight: 700,
    color: "#2c3e50",
  },
};
