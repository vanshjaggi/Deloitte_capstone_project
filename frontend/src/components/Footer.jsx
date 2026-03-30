export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.inner}>
        <p style={styles.brand}>EventZen</p>
        <p style={styles.copy}>Plan, manage, and attend events with a single workflow.</p>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    marginTop: "auto",
    borderTop: "1px solid #d9e1ea",
    backgroundColor: "#f7f9fc",
  },
  inner: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "1.25rem 1rem 1.5rem",
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    flexWrap: "wrap",
    color: "#44515e",
  },
  brand: {
    margin: 0,
    fontWeight: 700,
    color: "#22313f",
  },
  copy: {
    margin: 0,
  },
};
