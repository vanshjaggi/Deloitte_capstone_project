import client, { buildAuthConfig } from "./apiClient";

const unwrap = (response) => response.data.data;

// AUTH
export const login = (data) => client.post("/auth/login", data).then(unwrap);
export const register = (data) => client.post("/auth/register", data).then(unwrap);
export const getCurrentUser = () =>
  client.get("/users/me", buildAuthConfig()).then(unwrap);

// EVENTS
export const getEvents = () => client.get("/events").then(unwrap);
export const getEventById = (id) => client.get(`/events/${id}`).then(unwrap);
export const createEvent = (data) =>
  client.post("/events/create", data, buildAuthConfig()).then(unwrap);
export const updateEvent = (id, data) =>
  client.put(`/events/${id}`, data, buildAuthConfig()).then(unwrap);
export const deleteEvent = (id) =>
  client.delete(`/events/${id}`, buildAuthConfig()).then(unwrap);
export const getUpcomingEvents = () =>
  client.get("/events/upcoming").then(unwrap);
export const getEventsByLocation = (location) =>
  client.get(`/events/location/${encodeURIComponent(location)}`).then(unwrap);
export const getAnalytics = () =>
  client.get("/events/analytics", buildAuthConfig()).then(unwrap);
export const getMyEvents = () =>
  client.get("/events/mine", buildAuthConfig()).then(unwrap);
export const setEventActive = (eventId, active) =>
  client
    .patch(`/events/${eventId}/active?active=${active}`, {}, buildAuthConfig())
    .then(unwrap);

export const joinEvent = (eventId) =>
  client.post(`/events/${eventId}/join`, {}, buildAuthConfig()).then(unwrap);

export const leaveEvent = (eventId) =>
  client.post(`/events/${eventId}/leave`, {}, buildAuthConfig()).then(unwrap);

// ATTENDEES
export const registerAttendee = (data) =>
  client.post("/attendees", data, buildAuthConfig()).then(unwrap);

export const getMyAttendees = () =>
  client.get("/attendees/me", buildAuthConfig()).then(unwrap);

export const getEventAttendees = (eventId) =>
  client.get(`/attendees/event/${eventId}`, buildAuthConfig()).then(unwrap);

export const getAllAttendees = () =>
  client.get("/attendees", buildAuthConfig()).then(unwrap);

export const getMyOrders = () => getMyAttendees();

export const getAllUsers = () =>
  client.get("/users", buildAuthConfig()).then(unwrap);

export const updateUserRole = (userId, role) =>
  client.put(`/users/${userId}/role`, { role }, buildAuthConfig()).then(unwrap);