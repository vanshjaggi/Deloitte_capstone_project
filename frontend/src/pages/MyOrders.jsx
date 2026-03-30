import { useEffect, useState } from "react";
import * as api from "../services/springApi";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const ordersData = await api.getMyOrders();
      setOrders(ordersData || []);
    } catch (err) {
      console.error("Failed to load orders", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: "2rem" }}>Loading orders...</div>;

  return (
    <div style={styles.container}>
      <h1>Your Bookings</h1>
      {orders.length === 0 ? (
        <p>No registrations found</p>
      ) : (
        <div style={styles.ordersGrid}>
          {orders.map((order) => (
            <div key={order.id} style={styles.orderCard}>
              <h3>{order.eventName || "Event"}</h3>
              <p>Registration ID: {order.id}</p>
              <p>Email: {order.email}</p>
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
  },
  ordersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "2rem",
  },
  orderCard: {
    border: "1px solid #ddd",
    padding: "1.5rem",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
  },
};
