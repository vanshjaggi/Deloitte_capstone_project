import { createContext, useCallback, useEffect, useMemo, useState } from "react";

export const FlashContext = createContext({
  addFlash: () => {},
  removeFlash: () => {},
});

export function FlashProvider({ children }) {
  const [messages, setMessages] = useState([]);

  const removeFlash = useCallback((id) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  }, []);

  const addFlash = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setMessages((current) => [...current, { id, message, type }]);
    return id;
  }, []);

  useEffect(() => {
    if (messages.length === 0) {
      return undefined;
    }

    const timers = messages.map((message) =>
      setTimeout(() => {
        removeFlash(message.id);
      }, 5000)
    );

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [messages, removeFlash]);

  const value = useMemo(
    () => ({ addFlash, removeFlash }),
    [addFlash, removeFlash]
  );

  return (
    <FlashContext.Provider value={value}>
      {children}
      <div style={styles.viewport}>
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              ...styles.toast,
              ...(message.type === "error" ? styles.errorToast : styles.successToast),
            }}
          >
            <div style={styles.toastBody}>{message.message}</div>
            <button style={styles.closeBtn} onClick={() => removeFlash(message.id)} aria-label="Close alert">
              x
            </button>
          </div>
        ))}
      </div>
    </FlashContext.Provider>
  );
}

const styles = {
  viewport: {
    position: "fixed",
    top: "1rem",
    right: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    zIndex: 2000,
    pointerEvents: "none",
  },
  toast: {
    minWidth: "280px",
    maxWidth: "360px",
    padding: "0.9rem 1rem",
    borderRadius: "10px",
    color: "#fff",
    boxShadow: "0 10px 24px rgba(0, 0, 0, 0.18)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "0.75rem",
    pointerEvents: "auto",
  },
  successToast: {
    backgroundColor: "#1f7a4d",
  },
  errorToast: {
    backgroundColor: "#b23a30",
  },
  toastBody: {
    lineHeight: 1.4,
    fontWeight: 600,
  },
  closeBtn: {
    background: "transparent",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "1rem",
    lineHeight: 1,
    padding: 0,
  },
};
