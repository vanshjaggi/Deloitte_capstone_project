import axios from "axios";

const inferredBaseUrl =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:5000`
    : "http://localhost:5000";

const client = axios.create({
  baseURL: import.meta.env.VITE_MAIL_BASE_URL || inferredBaseUrl,
});

export const sendMail = (payload) => client.post("/api/email/send", payload).then((response) => response.data);
