# EventZen — Frontend

React 19 + Vite 8 single-page application for the EventZen event management system. Provides role-based UI for both regular users and admins, integrated with the Spring Boot API and the Node.js mail service.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI component framework |
| Vite | 8 | Build tool and dev server |
| React Router DOM | 7 | Client-side routing |
| Axios | 1.x | HTTP client for API calls |
| Lucide React | 1.x | Icon library |
| React Toastify | 11.x | Toast/flash notifications |

---

## Prerequisites

```bash
node -v   # 18+
npm -v    # 9+
```

---

## Setup and Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Application runs at **http://localhost:5173**

Ensure the Spring Boot API is running on port 8080 and the Node mail service on port 5000 before using the full feature set.

---

## Environment Variables

A `.env.example` is included. Copy it to `.env` to override default API URLs:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Mac / Linux:**
```bash
cp .env.example .env
```

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_MAIL_BASE_URL=http://localhost:5000
```

If not provided, the app defaults to `http://localhost:8080/api` for the Spring API and infers the mail service URL from `window.location.hostname:5000`.

---

## Available Scripts

| Script | Command | Description |
|---|---|---|
| Dev server | `npm run dev` | Start Vite dev server with HMR |
| Production build | `npm run build` | Build optimised output to `dist/` |
| Preview | `npm run preview` | Serve the production build locally |
| Lint | `npm run lint` | Run ESLint |

---

## Project Structure

```
Frontend/
├── public/                 # Static assets
├── src/
│   ├── main.jsx            # Entry point — mounts App with context providers
│   ├── App.jsx             # Route definitions
│   ├── components/
│   │   ├── Navbar.jsx          # Top navigation with unread notification badge
│   │   ├── DashboardSubnav.jsx # Secondary nav for dashboard section
│   │   └── ProtectedRoute.jsx  # Guards routes by auth/role
│   ├── context/
│   │   ├── AuthContext.jsx          # User session, login, logout
│   │   └── NotificationContext.jsx  # Persistent notification inbox (localStorage)
│   ├── pages/
│   │   ├── Home.jsx            # Landing page
│   │   ├── Login.jsx           # Login form
│   │   ├── SignUp.jsx          # Registration form
│   │   ├── Events.jsx          # Browse / search events
│   │   ├── EventDetails.jsx    # Single event view, booking CTA, invite/reminder actions
│   │   ├── Checkout.jsx        # Booking confirmation page (/checkout/:id)
│   │   ├── MyOrders.jsx        # User's booked events with opt-out
│   │   ├── Notifications.jsx   # In-app notification inbox (tabbed, mark read)
│   │   ├── Profile.jsx         # User profile management
│   │   ├── Dashboard.jsx       # Admin/organiser dashboard overview
│   │   ├── CreateEvent.jsx     # Create or edit an event
│   │   ├── AdminReports.jsx    # Admin analytics and KPI view
│   │   ├── AdminUsers.jsx      # Admin user management
│   │   └── NotFound.jsx        # 404 page
│   └── services/
│       ├── apiClient.js        # Axios instance with JWT interceptor → Spring API
│       ├── springApi.js        # Named functions for all Spring endpoints
│       └── mailApi.js          # Axios instance → Node mail service
├── index.html
├── vite.config.js
├── eslint.config.js
└── package.json
```

---

## Routing

| Path | Page | Auth Required | Role |
|---|---|---|---|
| `/` | Home | No | — |
| `/login` | Login | No | — |
| `/signup` | SignUp | No | — |
| `/events` | Events | No | — |
| `/events/:id` | EventDetails | No (booking requires auth) | — |
| `/checkout/:id` | Checkout | Yes | USER / ADMIN |
| `/my-orders` | MyOrders | Yes | USER / ADMIN |
| `/notifications` | Notifications | Yes | USER / ADMIN |
| `/profile` | Profile | Yes | USER / ADMIN |
| `/dashboard` | Dashboard | Yes | ADMIN |
| `/create-event` | CreateEvent | Yes | ADMIN |
| `/create-event/:id` | CreateEvent (edit) | Yes | ADMIN |
| `/admin/reports` | AdminReports | Yes | ADMIN |
| `/admin/users` | AdminUsers | Yes | ADMIN |

---

## Key Behaviours

- **Auth** — JWT token stored in `localStorage` via `AuthContext`. Axios interceptor attaches `Authorization: Bearer <token>` to every Spring API request.
- **Notifications** — Up to 50 notifications persisted in `localStorage` under key `eventzen.notifications`. Unread count shown as badge on Navbar and DashboardSubnav links.
- **Booking flow** — `EventDetails` → "Continue to checkout" → `Checkout` page calls `joinEvent` → redirects to `MyOrders`.
- **Email actions** — Invite (single email) and Send Reminder (batch to all attendees) buttons on `EventDetails`, visible to event owner and admins. Calls the Node mail service via `mailApi.js`.
- **Protected routes** — `ProtectedRoute` checks `AuthContext`; redirects unauthenticated users to `/login` and unauthorised roles to `/`.

---

## Docker

This service is included in the root `docker-compose.yml`. The Vite build is run inside the container and served via the `serve` package on port 5173.

```bash
# From project root — start only the frontend
docker compose up -d frontend

# View logs
docker compose logs -f frontend

# Rebuild after code changes
docker compose up -d --build frontend
```

> `VITE_API_BASE_URL` is passed as a build argument in the Compose file. If you need a different URL, update the `args` section in `docker-compose.yml`.

---

## Production Build

```bash
npm run build
```

Output written to `dist/`. Serve with any static host or the Vite preview server:

```bash
npm run preview

