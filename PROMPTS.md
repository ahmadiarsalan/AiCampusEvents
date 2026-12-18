# Campus Events – Full Stack Web Application

Act as a senior full-stack software engineer and UI/UX designer. Build a complete, production-quality university event management platform called "Campus Events".

The application must have a modern, premium, responsive design and a secure, maintainable backend architecture.

## 1\. Technology Stack

### Backend

* Node.js
* Express.js as the main backend framework and HTTP request handler.
* SQLite as the relational database.
* Redis for session storage.
* express-session for authentication and session management.
* MVC + Service Layer architecture.

### Frontend

* React
* Bootstrap 5
* React Router
* Axios for API requests.
* Lucide React for icons.

## 2\. Project Architecture

Use a clean MVC + Service Layer architecture.

Separate the backend into:

* Routes
* Controllers
* Services
* Models
* Middleware
* Database
* Config
* Validators
* Utilities

Keep business logic inside service classes or modules, not inside controllers.

The frontend should have a modular component-based architecture with separate pages, reusable components, API services and hooks.

## 3\. Authentication and Security

Replace JWT authentication completely with Redis-backed express-session.

Requirements:

* Secure session management using Redis.
* HttpOnly cookies.
* Secure cookie configuration in production.
* SameSite cookie protection.
* Session regeneration after login.
* Session destruction on logout.
* Configurable session expiration.
* Password hashing using bcrypt.
* Role-based access control.
* Authentication and authorization middleware.
* Input validation and sanitization.
* Protection against CSRF, XSS and SQL injection.
* Users must only access their own registrations and notifications unless they have admin privileges.

Implement two main roles:

* Student
* Administrator

## 4\. Event Management

Students must be able to:

* Browse all available events.
* Search events by title.
* Filter events by category and date.
* View event details.
* Register for events.
* Cancel their registrations.
* View their registered events.
* View their waitlist status.

Administrators must be able to:

* Create events.
* Edit events.
* Delete events.
* Set event capacity.
* Set event date, time and location.
* Add event descriptions and images.
* View participants.
* Monitor waitlists.
* Manage registrations.

## 5\. Capacity and FIFO Waitlist System

Implement a reliable event registration system.

Business rules:

1. Each event has a maximum capacity.
2. Students can register while seats are available.
3. When an event is full, new registrations enter the waitlist.
4. Waitlist order must follow FIFO (First In, First Out).
5. Prevent duplicate registrations for the same user and event.
6. When a confirmed participant cancels, automatically promote the first eligible student from the waitlist.
7. Update registration statuses consistently.
8. Enforce ownership checks and database constraints.

Use SQLite transactions to protect data integrity.

Handle concurrent registration and cancellation requests safely. Use appropriate transaction locking and retry handling where necessary.

## 6\. Notification System

Build an in-app notification system.

Automatically notify users about registration status changes.

Required notifications:

* When a student successfully registers, notify them.
* When a student joins the waitlist, notify them.
* When a student cancels registration, send a cancellation confirmation.
* When a student is promoted from the waitlist, send a successful registration confirmation.
* When an event is cancelled by an administrator, notify all affected participants.

Notification requirements:

* Store notifications in SQLite.
* Display notifications in a notification center.
* Show unread notification counts.
* Display notification timestamps.
* Allow users to mark notifications as read.
* Prevent duplicate notifications.
* Create notifications only after the corresponding database transaction succeeds.
* Ensure users can only access their own notifications.

Use modern toast messages for immediate feedback.

## 7\. Student Dashboard

Create a modern student dashboard containing:

* Welcome section.
* Upcoming events.
* Registered events.
* Waitlist status.
* Registration history.
* Notification center.
* Quick access to event browsing.
* Profile information.

Display event registration statuses clearly:

* Confirmed
* Waitlisted
* Cancelled

## 8\. Administrator Dashboard

Create a comprehensive admin dashboard containing:

* Total events.
* Total registered students.
* Available seats.
* Full events.
* Waitlisted students.
* Recent registrations.
* Event management.
* Participant management.
* Waitlist monitoring.
* User management.
* Notification management.

Include modern statistics cards and useful data visualizations.

## 9\. Modern UI/UX Design

Create a premium, modern interface inspired by contemporary SaaS platforms.

Design requirements:

* Clean and minimal layout.
* Modern typography.
* Deep navy, indigo and white color palette.
* Subtle gradients.
* Rounded cards.
* Soft shadows.
* Smooth transitions and animations.
* Beautiful buttons and form controls.
* Consistent spacing and visual hierarchy.
* Modern navigation and sidebar.
* Lucide icons.
* Responsive layouts for desktop, tablet and mobile.

Create:

* Modern landing page.
* Student dashboard.
* Admin dashboard.
* Events listing page.
* Event details page.
* Login and registration pages.
* Profile page.
* Notification center.
* Registration history page.
* Admin event management pages.

Use Bootstrap 5 as the UI foundation while customizing the visual design.

Support both light mode and dark mode.

Avoid outdated dashboard templates, excessive gradients and cluttered layouts.

## 10\. Database Design

Use SQLite as the primary database.

Create a normalized relational schema containing at least:

* users
* events
* registrations
* notifications
* sessions (managed through Redis, not SQLite)

Add:

* Primary keys.
* Foreign keys.
* Unique constraints.
* Appropriate indexes.
* Created and updated timestamps.
* Registration status fields.

Ensure that database constraints support duplicate prevention and registration integrity.

## 11\. Project Structure

Organize the project into separate backend and frontend directories.

Example:

campus-events/
backend/
src/
config/
controllers/
middleware/
models/
routes/
services/
validators/
utils/
database/
app.js
server.js
tests/
package.json
.env.example

frontend/
src/
components/
pages/
layouts/
hooks/
services/
context/
assets/
styles/
App.jsx
main.jsx
package.json

README.md
.gitignore

## 12\. Testing and Verification

Write automated tests for:

* Authentication.
* Session management.
* Role-based access control.
* Event creation and management.
* Registration.
* Duplicate registration prevention.
* Capacity enforcement.
* FIFO waitlist ordering.
* Automatic waitlist promotion.
* Registration cancellation.
* Notification creation.
* Notification ownership.
* Concurrent registration requests.
* Database transaction consistency.

Use unit tests and integration tests.

Test against the actual configured SQLite and Redis services.

Run:

* Backend tests.
* Frontend production build.
* Database integrity checks.
* API endpoint tests.

Do not claim that a test passed unless it was actually executed.

## 13\. AI-Assisted Development Log

Maintain a development log throughout the implementation.

The log must record:

* Actual prompts used.
* Features implemented.
* Files created and modified.
* Architecture decisions.
* Bugs and errors encountered.
* How errors were resolved.
* Tests executed and their actual results.
* Manual code reviews.
* Remaining issues and limitations.

Never fabricate prompts, test results or manual reviews.

## 14\. Development Workflow

Implement the project in the following phases:

Phase 1:

* Initialize the project.
* Configure Node.js and Express.
* Configure SQLite and Redis.
* Establish MVC + Service Layer architecture.
* Implement database models and migrations.

Phase 2:

* Implement authentication.
* Configure Redis-backed express-session.
* Implement authorization and security middleware.

Phase 3:

* Implement event management.
* Implement registration and cancellation.
* Implement capacity management and FIFO waitlist.
* Implement automatic waitlist promotion.

Phase 4:

* Implement the notification system.
* Implement student dashboard.
* Implement administrator dashboard.

Phase 5:

* Build the complete React frontend.
* Apply the modern UI/UX design.
* Implement responsive layouts and dark mode.
* Connect all frontend pages to backend APIs.

Phase 6:

* Write and execute automated tests.
* Fix bugs.
* Verify database integrity.
* Run the production frontend build.
* Review security and architecture.
* Complete the README and development log.

## 15\. Final Requirements

* Build a fully functional application, not just a UI prototype.
* Implement real database operations.
* Connect all frontend features to working backend APIs.
* Do not use mock data as a substitute for core functionality.
* Do not leave essential features as TODO comments.
* Use clean, reusable and maintainable code.
* Provide clear setup and execution instructions.
* Include environment variable examples.
* Ensure the application can be installed and run locally.

Start by inspecting the project directory. If the project is empty, initialize it. Then implement the application phase by phase.

After each phase, run the relevant tests, report actual results and update the development log before proceeding.

