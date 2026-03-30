# Testing Summary

## 1) Functional Testing

#### What was tested:

- User registration, login, and protected route access
- Event browsing, search, event detail view, and status visibility
- Event create, edit, activate/deactivate, and delete
- Checkout-style booking flow from event details to booking confirmation
- My Bookings flow, including opt-out and booking state updates
- Invitation and reminder sending from the event owner/admin side
- Notification inbox updates after booking, opt-out, invite sends, and reminder sends
- Admin reports and admin user management

#### Coverage style used:

- Positive tests (valid user flow)
- Negative tests (invalid input, unauthorized access, duplicate booking, owner cannot join own event)
- Boundary tests (capacity limits, past-date validation, empty attendee lists)

#### Result:

- Completed and documented with screenshots and user-flow evidence

---

## 2) API Testing

#### What was tested:

- Spring Boot endpoints for auth, events, users, and attendees
- Node email service endpoints for service check and email send
- Booking-related event endpoints used by checkout and My Bookings

#### Checklist points covered:

- Correct status codes returned by the current implementation
- Error response structure
- Bearer token protected endpoints
- Email send behavior for booking confirmation, invitations, and reminders

#### Result:

- Completed with Postman collection

---

## 3) UI Testing

#### What was tested:

- Form validation for login, signup, and create-event
- Navigation and protected route behavior
- Checkout page flow and booking confirmation UX
- Role-based access for admin-only pages (`/admin-reports`, `/admin-users`)
- Notifications inbox behavior, unread state, and clear/read actions
- Error and success feedback (flash messages, inline errors)

#### Result:

- Completed with screenshot evidence and route-level behavior checks

---

## 4) Unit and Integration Testing

#### Automated test suites in code:

- Spring unit tests:
  - `Backend/spring-backend/src/test/java/com/eventzen/backend/service/AuthServiceTest.java`

#### Latest run results:

- Spring: 5 passed, 0 failures, 0 errors
- Frontend: production build passed after checkout and notification updates

#### Result:

- Unit testing is implemented for auth logic, and the updated frontend flow compiles cleanly

---

## 5) Testing Artifacts Used

- OpenAPI:
  - `Docs/openapi/`
- Postman:
  - `Docs/Postman/`
- Database setup script:
  - `Database/queries.sql`
- Screenshots and flow evidence:
  - `Docs/Screenshots/`
  - `Docs/User Flows/`
