# EventZen — Spring Boot API

Java 17 / Spring Boot 3 REST API serving as the core backend for the EventZen event management system. Handles authentication, event management, attendee (booking) management, and user administration.

Runs at **http://localhost:8080/api**

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Java 17 | Language |
| Spring Boot 3 | Application framework |
| Spring Security | JWT authentication, role-based access control |
| Spring Data JPA | Database access via Hibernate ORM |
| MySQL 8 | Persistent data store |
| Lombok | Boilerplate reduction (getters, constructors) |
| jjwt / java-jwt | JWT token generation and validation |
| BCrypt | Password hashing |
| Maven | Build and dependency management |

---

## Prerequisites

```bash
java -version    # Java 17+
mvn -v           # Maven 3.8+
mysql --version  # MySQL 8+
```

---

## Database Setup

1. Create the MySQL database:
   ```sql
   CREATE DATABASE eventzen;
   ```
2. The application uses `spring.jpa.hibernate.ddl-auto=update` — tables are created/updated automatically on startup. No manual schema migration is required.

---

## Configuration

A `.env.example` is included. For local development, copy it and update any values you want to override:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Mac / Linux:**
```bash
cp .env.example .env
```

Default values are set in `src/main/resources/application.properties`.  
Override any property via environment variables:

| Property | Env Variable | Default |
|---|---|---|
| DB URL | `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/eventzen` |
| DB Username | `SPRING_DATASOURCE_USERNAME` | `root` |
| DB Password | `SPRING_DATASOURCE_PASSWORD` | `jaggi` |
| JWT Secret | `JWT_SECRET` | `mySuperSecretKey1234567890ABCDEFghiJKL` |
| JWT Expiration (ms) | `JWT_EXPIRATION` | `86400000` (24 hours) |
| Mail service URL | `EMAIL_SERVICE_URL` | `http://node-backend:5000` |
| CORS allowed origins | `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:5173` |

> Change `JWT_SECRET` and database credentials before running in any shared or production-like environment.

---

## Running Locally

```bash
cd Backend/spring-backend

# Install dependencies and compile
mvn clean install

# Start the application
mvn spring-boot:run
```

To build a standalone JAR:

```bash
mvn -DskipTests package
java -jar target/backend-*.jar
```

---

## Project Structure

```
spring-backend/
└── src/main/java/com/eventzen/backend/
    ├── BackendApplication.java       # Entry point
    ├── config/
    │   └── SecurityConfig.java       # Spring Security filter chain, CORS, public/private routes
    ├── controller/
    │   ├── AuthController.java       # POST /api/auth/register, POST /api/auth/login
    │   ├── EventController.java      # CRUD /api/events/**
    │   ├── AttendeeController.java   # POST/DELETE /api/attendees/**, GET /api/attendees/me
    │   └── UserController.java       # GET /api/users/me, GET /api/users (admin), DELETE /api/users/:id
    ├── dto/
    │   ├── request/                  # Request body DTOs (LoginRequest, RegisterRequest, etc.)
    │   └── response/                 # Response DTOs (AuthResponse, EventResponse, etc.)
    ├── entity/
    │   ├── User.java                 # id, firstName, lastName, email, password, role
    │   ├── Event.java                # id, name, location, date, capacity, description, imageLink, active, createdByEmail
    │   └── Attendee.java             # id, name, email, event (ManyToOne → Event)
    ├── exception/                    # Global exception handler, custom exceptions
    ├── repository/                   # Spring Data JPA interfaces (UserRepository, EventRepository, AttendeeRepository)
    ├── security/
    │   ├── JwtUtil.java              # Token generation, validation, claim extraction
    │   ├── JwtFilter.java            # OncePerRequestFilter — attaches authentication to SecurityContext
    │   ├── CustomUserDetails.java    # UserDetails wrapper
    │   └── CustomUserDetailsService.java  # Loads user by email
    └── service/                      # Business logic layer
```

---

## API Endpoints

### Auth — `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and receive JWT |

### Events — `/api/events`

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/events` | No | List all active events |
| GET | `/api/events/:id` | No | Get a single event |
| POST | `/api/events` | ADMIN | Create an event |
| PUT | `/api/events/:id` | ADMIN | Update an event |
| DELETE | `/api/events/:id` | ADMIN | Delete an event |

### Attendees / Bookings — `/api/attendees`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/attendees/:eventId` | USER / ADMIN | Book (join) an event |
| DELETE | `/api/attendees/:eventId` | USER / ADMIN | Cancel booking (leave event) |
| GET | `/api/attendees/me` | USER / ADMIN | Get current user's bookings |
| GET | `/api/attendees/event/:eventId` | ADMIN | Get all attendees for an event |

### Users — `/api/users`

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/users/me` | USER / ADMIN | Get current user's profile |
| PUT | `/api/users/me` | USER / ADMIN | Update current user's profile |
| GET | `/api/users` | ADMIN | List all users |
| DELETE | `/api/users/:id` | ADMIN | Delete a user |

---

## Authentication

All protected routes require a bearer token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

Tokens are returned by `/api/auth/login`. Default expiry: 24 hours.

---

## Roles

| Role | Access |
|---|---|
| `USER` | Own profile, browse events, book/cancel bookings, view own orders |
| `ADMIN` | All USER access + create/edit/delete events, manage all users, view all attendees |

---

## Docker

This service is included in the root `docker-compose.yml`. Environment variables are passed directly in the Compose file — no `.env` is required for Docker.

```bash
# From project root — start only this service (and its MySQL dependency)
docker compose up -d spring-backend

# View logs
docker compose logs -f spring-backend

# Rebuild after code changes
docker compose up -d --build spring-backend
```

> Spring depends on the MySQL health check in Compose. If it fails to start, wait 30 seconds and run `docker compose restart spring-backend`.

---

## OpenAPI Documentation

See [`Docs/openapi/spring-api.openapi.yaml`](../../Docs/openapi/spring-api.openapi.yaml) for the full OpenAPI 3.0 specification.
