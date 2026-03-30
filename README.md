# EventZen — Event Management System

**Platform** &nbsp;|&nbsp; Frontend &nbsp;|&nbsp; Backend &nbsp;|&nbsp; Database

A full-stack event management system with admin and user roles, built as a Capstone Project. EventZen lets admins create and manage events while users browse, book, and receive email notifications — all backed by a polyglot service architecture.

---

## Architecture Overview

| Service | Technology | Responsibility |
|---|---|---|
| Spring Boot API | Java 17, Spring Boot 3, Spring Security | Auth, event CRUD, attendee/booking management, user management |
| Node.js Mail Service | Node.js, Express, Nodemailer | Invitation emails, booking confirmations, event reminders |
| Frontend | React 19, Vite 8, React Router 7 | Role-based UI, all user-facing pages, API integration |
| Database | MySQL 8 | Persistent storage for users, events, and attendees |

---

## Features

- **Authentication** — Signup, login, JWT sessions, BCrypt password hashing, role-based access (`ADMIN` / `USER`)
- **Event Management** — Create, browse, search, and manage events with capacity and active/inactive state
- **Booking Flow** — Dedicated checkout page, order history, and attendee opt-out
- **Email Notifications** — Send invitations and batch reminders via the Node mail service
- **Notification Inbox** — Persistent in-app notification feed with read-state tracking
- **Admin Controls** — User listing, event analytics (`/admin/reports`), manage all events
- **Organizer Tools** — Create events, send invites to guests, send reminders to registered attendees

---

## Repository Structure

```
capstoneproject/
├── docker-compose.yml          # Compose file — all 4 services
├── Frontend/                   # React + Vite application
│   ├── Dockerfile
│   └── .env.example
├── Backend/
│   ├── spring-backend/         # Spring Boot REST API (port 8080)
│   │   ├── Dockerfile
│   │   └── .env.example
│   └── node-backend/           # Node.js email service (port 5000)
│       ├── Dockerfile
│       └── .env.example
├── Database/                   # SQL scripts and schema files
├── Docs/
│   ├── Diagrams/               # HLD.png, ER.png
│   ├── User Flows/             # User flow diagrams (1-10.png)
│   ├── Screenshots/            # App screenshots
│   ├── Wireframes/             # UI wireframes
│   ├── openapi/                # OpenAPI YAML specs
│   ├── Postman/                # Postman collection + environment
│   ├── documentation.md        # Full technical documentation
│   └── testing.md              # Testing strategy and results
└── package.json                # Root scripts
```

---

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router DOM 7, Axios, Lucide React, React Toastify |
| Backend (API) | Java 17, Spring Boot 3, Spring Security, Spring Data JPA, Lombok |
| Backend (Mail) | Node.js, Express 5, Nodemailer, dotenv |
| Database | MySQL 8 |
| Auth | JWT (java-jwt / jjwt), BCrypt |
| API Docs | OpenAPI 3.0 (YAML) |
| API Testing | Postman |
| Deployment | Docker, Docker Compose |
| Version Control | Git |
| IDE | VS Code |

---

## Prerequisites

Verify the following are installed before setup:

```bash
node -v            # Node.js 18+
npm -v             # npm 9+
java -version      # Java 17+
mvn -v             # Maven 3.8+
mysql --version    # MySQL 8+
```

---

## Database Setup

1. Start MySQL and open a client:
   ```bash
   mysql -u root -p
   ```
2. Create the database:
   ```sql
   CREATE DATABASE eventzen;
   ```
3. Spring Boot will auto-create tables on first run via `spring.jpa.hibernate.ddl-auto=update`.

---

## Quick Start (Manual)

### 1 — Spring Boot API

```bash
cd Backend/spring-backend
mvn clean install
mvn spring-boot:run
```

Spring connects to `jdbc:mysql://localhost:3306/eventzen` with credentials `root` / `jaggi` by default.  
Override via environment variables: `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`.

Service available at: **http://localhost:8080/api**

---

### 2 — Node Mail Service

```bash
cd Backend/node-backend
npm install
```

Create a `.env` file in `Backend/node-backend/`:

```env
PORT=5000
EMAIL=your-gmail@gmail.com
PASSWORD=your-gmail-app-password
```

> Use a [Gmail App Password](https://myaccount.google.com/apppasswords), not your regular Gmail password.

```bash
npm start        # production
npm run dev      # development (nodemon)
```

Service available at: **http://localhost:5000**

---

### 3 — Frontend

```bash
cd Frontend
npm install
npm run dev
```

Optionally create `Frontend/.env` to override API URLs:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_MAIL_BASE_URL=http://localhost:5000
```

Application available at: **http://localhost:5173**

---

## Environment Files

Each service ships a `.env.example` file. Copy it to `.env` and fill in the values before running.

**Windows (PowerShell):**
```powershell
Copy-Item Backend\node-backend\.env.example Backend\node-backend\.env
Copy-Item Backend\spring-backend\.env.example Backend\spring-backend\.env
Copy-Item Frontend\.env.example Frontend\.env
```

**Mac / Linux:**
```bash
cp Backend/node-backend/.env.example Backend/node-backend/.env
cp Backend/spring-backend/.env.example Backend/spring-backend/.env
cp Frontend/.env.example Frontend/.env
```

Then open each `.env` and replace placeholder values:

| File | Key fields to update |
|---|---|
| `Backend/node-backend/.env` | `EMAIL`, `PASSWORD` (Gmail App Password) |
| `Backend/spring-backend/.env` | `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET` |
| `Frontend/.env` | `VITE_API_BASE_URL` (if not using default) |

> **Gmail App Password:** Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), generate a 16-character app password, and use that as `PASSWORD`. Your regular Gmail password will not work.

---

## Docker Setup

Docker Compose starts all four services (MySQL, Spring, Node, Frontend) with a single command — no local Java, Maven, or MySQL installation required.

### Prerequisites

```bash
docker --version          # Docker Desktop 4+ (Windows/Mac) or Docker Engine (Linux)
docker compose --version  # Compose v2
```

### Quick Start

1. Copy and fill in the Node `.env` (Docker reads it via `env_file`):
   ```powershell
   # Windows
   Copy-Item Backend\node-backend\.env.example Backend\node-backend\.env
   ```
   Open `Backend/node-backend/.env` and set your Gmail credentials.

2. Start all services (builds images on first run):
   ```bash
   docker compose up -d
   ```

3. Wait ~30 seconds for the MySQL health check, then verify:
   ```bash
   docker compose ps
   ```
   Expected: `mysql`, `spring-backend`, `node-backend`, `frontend` — all `running`.

4. Access the application:

   | Service | URL |
   |---|---|
   | Frontend | http://localhost:5173 |
   | Spring Boot API | http://localhost:8080/api |
   | Node Mail Service | http://localhost:5000 |

### Docker Commands

```bash
# Real-time logs (all services)
docker compose logs -f

# Logs for a specific service
docker compose logs -f spring-backend
docker compose logs -f node-backend
docker compose logs -f frontend
docker compose logs -f mysql

# Stop all services (data is preserved)
docker compose down

# Stop and remove volumes — WARNING: deletes all database data
docker compose down -v

# Rebuild images after code changes
docker compose up -d --build

# Rebuild only one service
docker compose up -d --build spring-backend
```

### Accessing Containers

```bash
# MySQL shell
docker exec -it capstoneproject-mysql-1 mysql -u root -pjaggi eventzen

# Spring container shell
docker exec -it capstoneproject-spring-backend-1 bash

# Node container shell
docker exec -it capstoneproject-node-backend-1 sh
```

### Troubleshooting

**Spring fails to connect to MySQL:**  
MySQL takes 20–30 seconds to initialise. If Spring starts before the health check passes, restart it:
```bash
docker compose restart spring-backend
```

**Port already in use:**
```powershell
# Windows — find what is using a port
netstat -ano | findstr :8080
```
Ensure ports `3306`, `8080`, `5000`, and `5173` are free before running Compose.

---

## Service Endpoints Summary

| Service | URL | Prefix |
|---|---|---|
| Spring Boot API | http://localhost:8080 | `/api` |
| Node Mail Service | http://localhost:5000 | `/api/email` |
| Frontend | http://localhost:5173 | — |

---

## Roles

| Role | Capabilities |
|---|---|
| `USER` | Browse events, book events, view orders, manage profile, receive invitations |
| `ADMIN` | All USER capabilities + create/edit/delete events, manage users, view reports, send invites and reminders |

---

## Documentation Index

| Document | Location |
|---|---|
| Technical Documentation | [Docs/documentation.md](Docs/documentation.md) |
| Testing Strategy & Results | [Docs/testing.md](Docs/testing.md) |
| High-Level Design Diagram | [Docs/Diagrams/HLD.png](Docs/Diagrams/HLD.png) |
| ER Diagram | [Docs/Diagrams/ER.png](Docs/Diagrams/ER.png) |
| Spring API OpenAPI Spec | [Docs/openapi/spring-api.openapi.yaml](Docs/openapi/spring-api.openapi.yaml) |
| Node Mail API OpenAPI Spec | [Docs/openapi/node-notifications.openapi.yaml](Docs/openapi/node-notifications.openapi.yaml) |
| Postman Collection | [Docs/Postman/All-Services.postman_collection.json](Docs/Postman/All-Services.postman_collection.json) |
| Postman Environment | [Docs/Postman/Local.postman_environment.json](Docs/Postman/Local.postman_environment.json) |
| User Flow Diagrams | [Docs/User Flows/](Docs/User%20Flows/) |
| Screenshots | [Docs/Screenshots/](Docs/Screenshots/) |
| Wireframes | [Docs/Wireframes/](Docs/Wireframes/) |

---

## Build Commands

| Command | Description |
|---|---|
| `cd Frontend && npm run build` | Build frontend for production |
| `cd Backend/spring-backend && mvn -DskipTests package` | Build Spring Boot JAR |
| `cd Backend/node-backend && node --check app.js` | Syntax-check Node service |
