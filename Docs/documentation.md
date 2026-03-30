# Documentation

## Frontend URLs

Base frontend URL: `http://localhost:5173`

| URL | Access | What this page does |
|-----|--------|---------------------|
| `/` | Public | Home page with live event stats |
| `/events` | Public | Browse and search all events |
| `/events/:id` | Public | View event details, attendee list (owner/admin), and invite/reminder actions |
| `/login` | Public | Login page |
| `/signup` | Public | Register a new account |
| `/create` | Logged-in user | Create a new event |
| `/checkout/:id` | Logged-in user | Confirm a booking before joining an event |
| `/dashboard` | Logged-in user | Role-based dashboard (owned events, upcoming, reports) |
| `/profile` | Logged-in user | View account details |
| `/my-orders` | Logged-in user | View bookings, event details, and opt out |
| `/notifications` | Logged-in user | Inbox for booking, invite, reminder, and opt-out updates |
| `/admin-reports` | ADMIN only | Analytics, user list, and attendee overview |
| `/admin-users` | ADMIN only | Manage user roles |
| `*` | Public | 404 not found page |

---

## Main User Flows

### Booking flow

1. Open `/events`
2. Choose an event and open `/events/:id`
3. Continue to `/checkout/:id`
4. Confirm booking
5. Review the saved booking in `/my-orders`
6. Check `/notifications` for the activity entry

### Invite and reminder flow

1. Event owner or admin opens `/events/:id`
2. Use the invite form to send a direct invite email
3. Use the reminder action to message all current attendees
4. Check `/notifications` for invite/reminder activity

---

## Backend Endpoints

### Spring Boot service

Base URL: `http://localhost:8080/api`

For protected routes, send `Authorization: Bearer <token>` header.

#### Auth

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and receive JWT |

#### Users

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/users` | Bearer (ADMIN) | List all users |
| GET | `/users/me` | Bearer | Get current user |
| GET | `/users/:id` | Bearer (ADMIN) | Get user by id |
| PUT | `/users/:id` | Bearer (ADMIN) | Update user details |
| PUT | `/users/:id/role` | Bearer (ADMIN) | Update user role |
| DELETE | `/users/:id` | Bearer (ADMIN) | Delete a user |

#### Events

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/events` | Public | List all events |
| GET | `/events/paginated` | Public | List events with pagination |
| GET | `/events/:id` | Public | Get event by id |
| GET | `/events/mine` | Bearer | Get events created by current user |
| GET | `/events/upcoming` | Public | List upcoming active events |
| GET | `/events/location/:location` | Public | Filter events by location |
| GET | `/events/analytics` | Public in current implementation | Get event analytics totals |
| POST | `/events/create` | Bearer | Create a new event |
| PUT | `/events/:id` | Bearer (owner/ADMIN) | Update event |
| PATCH | `/events/:id/active` | Bearer (owner/ADMIN) | Toggle event active status |
| POST | `/events/:id/join` | Bearer | Complete the booking/join action used by checkout |
| POST | `/events/:id/leave` | Bearer | Remove the current user's booking |
| DELETE | `/events/:id` | Bearer (ADMIN) | Delete event |

#### Attendees

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/attendees` | Bearer | Register as attendee for an event |
| GET | `/attendees` | Bearer (ADMIN) | List all attendees |
| GET | `/attendees/me` | Bearer | Get current user's registrations used by My Bookings |
| GET | `/attendees/event/:eventId` | Bearer (owner/ADMIN) | List attendees for an event |
| GET | `/attendees/:id` | Bearer | Get attendee by id |
| DELETE | `/attendees/:id` | Bearer | Remove attendee registration |

---

### Node email service

Base URL: `http://localhost:5000`

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/` | Public | Health check |
| POST | `/api/email/send` | Internal plus current frontend owner/admin usage | Send booking, invite, reminder, and welcome emails |

---

## Notifications Behavior

Notifications are currently stored in browser local storage through the frontend notification context.

What gets added to the inbox:

- Booking confirmation from checkout
- Booking removal from My Bookings
- Invite send activity from the event detail page
- Reminder batch activity from the event detail page

This means the inbox is persisted per browser session, but it is not yet backed by a database table or shared across devices.

---

## Database Schema

Database name: `eventzen`

### Tables

| Table | Purpose | Primary key |
|-------|---------|-------------|
| `user` | User accounts and roles | `id` |
| `event` | Event details, capacity, and status | `id` |
| `attendee` | Attendee registrations linked to events | `id` |

### Columns

**user**

| Column | Type | Notes |
|--------|------|-------|
| `id` | BIGINT | Auto-increment |
| `first_name` | VARCHAR | |
| `last_name` | VARCHAR | |
| `email` | VARCHAR | Unique |
| `password` | VARCHAR | BCrypt hashed |
| `role` | VARCHAR | `ADMIN` or `USER` |

**event**

| Column | Type | Notes |
|--------|------|-------|
| `id` | BIGINT | Auto-increment |
| `name` | VARCHAR | |
| `location` | VARCHAR | |
| `date` | VARCHAR | Format: `yyyy-MM-dd` |
| `capacity` | INT | Max attendees |
| `description` | VARCHAR | |
| `image_link` | VARCHAR | |
| `active` | BOOLEAN | |
| `created_by_email` | VARCHAR | Logical reference to `user.email` |

**attendee**

| Column | Type | Notes |
|--------|------|-------|
| `id` | BIGINT | Auto-increment |
| `name` | VARCHAR | |
| `email` | VARCHAR | |
| `event_id` | BIGINT | FK → event.id |

### Foreign keys

```text
attendee.event_id -> event.id
event.created_by_email -> user.email (logical reference)
```

### ER relationship summary

- One User -> Many Events (logical relationship through `event.created_by_email`, currently not enforced as a DB foreign key)
- One Event -> Many Attendees (`attendee.event_id` points to one event)
- One Attendee -> One Event (each attendee row belongs to exactly one event)
- One User -> Many Attendee rows (logical via `attendee.email`, not enforced with `user_id`)

### Roles

`user.role`: `ADMIN`, `USER`

Database setup script:

- `Database/queries.sql`

---

## Setup

### With Docker (recommended)

```bash
docker compose up --build -d
```

All four services start automatically: MySQL, Spring Boot, Node email service, and the React frontend.

Default seeded accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eventzen.com | admin123 |
| User | user@eventzen.com | user123 |

### Without Docker

1. Run `Database/queries.sql` if you want a manual schema + sample data setup
2. Start a MySQL instance and create database `eventzen`
3. Copy `.env.example` files and fill in values for each service
4. Start Spring Boot: `./mvnw spring-boot:run` (from `Backend/spring-backend`)
5. Start Node service: `npm start` (from `Backend/node-backend`)
6. Start frontend: `npm run dev` (from `Frontend`)
