# EventZen — Node.js Mail Service

Express 5 micro-service responsible for sending transactional emails in the EventZen platform. Used by the frontend and the Spring Boot API to deliver event invitations, booking confirmations, and bulk attendee reminders via Gmail SMTP through Nodemailer.

Runs at **http://localhost:5000**

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js 18+ | Runtime |
| Express 5 | HTTP server / routing |
| Nodemailer | Email delivery via SMTP |
| dotenv | Environment variable loading |
| nodemon | Dev-time auto-restart |

---

## Prerequisites

```bash
node -v   # 18+
npm -v    # 9+
```

---

## Setup

```bash
cd Backend/node-backend
npm install
```

### Environment File

A `.env.example` is included. Copy it to `.env` and fill in your credentials:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Mac / Linux:**
```bash
cp .env.example .env
```

Then open `.env` and set your values:

```env
PORT=5000
EMAIL=your-gmail-address@gmail.com
PASSWORD=your-gmail-app-password
```

> **Gmail App Password:** Regular Gmail passwords will not work if 2-Step Verification is enabled. Generate an App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) and use that value for `PASSWORD`.

---

## Running the Service

```bash
# Production
npm start           # node app.js

# Development (auto-restarts on file changes)
npm run dev         # nodemon app.js
```

Verify the service is running:

```bash
curl http://localhost:5000/
# Response: up
```

---

## Project Structure

```
node-backend/
├── app.js                  # Entry point — Express app setup, port binding
├── package.json
├── .env                    # (not committed) EMAIL, PASSWORD, PORT
├── config/
│   └── mailConfig.js       # Nodemailer transporter (Gmail SMTP)
├── routes/
│   └── emailRoutes.js      # Route definitions for /api/email
├── controllers/
│   └── emailController.js  # Request handling, input validation, response shaping
└── services/
    └── emailService.js     # Email composition and transporter.sendMail() calls
```

---

## API Endpoints

Base path: `/api/email`

### Send Email

```
POST /api/email/send
```

**Request body (JSON):**

```json
{
  "to": "recipient@example.com",
  "subject": "You're invited to EventZen!",
  "body": "Hi there, you have been invited to attend <Event Name>..."
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `to` | string | Yes | Recipient email address (single address or comma-separated for batch) |
| `subject` | string | Yes | Email subject line |
| `body` | string | Yes | Plain-text or HTML email body |

**Success response — 200:**

```json
{ "message": "Email sent successfully" }
```

**Error response — 500:**

```json
{ "error": "Failed to send email", "details": "..." }
```

---

## Usage in the Frontend

The frontend calls this service via `src/services/mailApi.js`. Two scenarios trigger an email:

| Action | Where | Description |
|---|---|---|
| Send invitation | `EventDetails.jsx` (owner/admin) | Sends a personal invite to a specified guest email |
| Send reminder | `EventDetails.jsx` (owner/admin) | Batch-sends a reminder to all current attendees of the event |

---

## Configuration Reference

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the service listens on | `5000` |
| `EMAIL` | Gmail address used as the sender | `eventzen@gmail.com` |
| `PASSWORD` | Gmail App Password for authentication | `xxxx xxxx xxxx xxxx` |

The SMTP transport is created once in `config/mailConfig.js` and shared across all requests.

---

## Docker

This service is included in the root `docker-compose.yml`. It reads credentials from `Backend/node-backend/.env` via `env_file`.

```bash
# From project root — start only this service
docker compose up -d node-backend

# View logs
docker compose logs -f node-backend

# Rebuild after code changes
docker compose up -d --build node-backend
```

---

## OpenAPI Documentation

See [`Docs/openapi/node-notifications.openapi.yaml`](../../Docs/openapi/node-notifications.openapi.yaml) for the full OpenAPI 3.0 specification.
