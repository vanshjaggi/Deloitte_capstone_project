import { useEffect, useState } from "react";

export default function Notifications() {
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Welcome to EventZen!", type: "info" },
  ]);

  return (
    <div style={styles.container}>
      <h1>Notifications</h1>
      {notifications.length === 0 ? (
        <p>No notifications</p>
      ) : (
        <div>
          {notifications.map((notif) => (
            <div key={notif.id} style={styles.notification}>
              <p>{notif.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "2rem",
  },
  notification: {
    border: "1px solid #ddd",
    padding: "1rem",
    marginBottom: "1rem",
    borderRadius: "4px",
    backgroundColor: "#ecf0f1",
  },
};
