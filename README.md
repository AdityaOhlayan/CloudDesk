# CloudDesk

CloudDesk is a MERN stack IT helpdesk ticketing application built as an internship assessment for **Frigga Cloud Labs**. It provides a small support team with a dashboard to review incoming requests, prioritize work, and track each ticket through resolution.

## Problem and proposed solution

IT support requests can be difficult to track when they arrive through informal messages or disconnected channels. Important details, ownership, and progress can be missed.

CloudDesk provides a shared ticket queue with structured request details, category and priority, and a clear status lifecycle. The React dashboard reads and manages tickets through an Express API backed by MongoDB.

## Features

- Dashboard totals for all, open, in-progress, resolved, and critical tickets.
- Recent ticket activity and a searchable ticket table.
- Create, view, edit, and delete tickets.
- Change ticket status from the table or edit form.
- Search by ticket title or description; filter by status, priority, and category.
- Color-coded priority and status indicators.
- Required-field and length validation, loading and empty states, and success/error notifications.
- Responsive layout for desktop and mobile screens.

All ticket content is loaded from the backend API. The frontend does not contain sample or fallback ticket data.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, CSS, Axios, Lucide React |
| Backend | Node.js, Express, Mongoose, CommonJS |
| Database | MongoDB Atlas (MongoDB-compatible local URI can also be used) |
| Configuration | dotenv |
| Development and checks | Nodemon, Node.js test runner, ESLint, Vite production build |

## Architecture and data flow

```text
Browser (React + Vite)
  └── Axios service (VITE_API_BASE_URL)
        └── Express REST API (/api)
              ├── Routes and request validation
              ├── Controllers
              └── Mongoose Ticket model
                    └── MongoDB Atlas
```

The backend loads its local configuration, connects to MongoDB, and then starts Express on the configured port. The frontend requests the ticket collection from the API, derives dashboard counts from that response, and displays the tickets. Create, edit, status-change, and delete actions send API requests; the frontend reloads the collection after a successful change. The dashboard search and filters operate on the fetched ticket collection. The API also supports equivalent query filters for direct API clients.

## Project structure

```text
CloudDesk/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/db.js
│   │   ├── controllers/ticketController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   ├── notFound.js
│   │   │   └── validateTicket.js
│   │   ├── models/Ticket.js
│   │   └── routes/ticketRoutes.js
│   └── test/ticketModel.test.js
├── docs/
│   └── screenshots/
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── Modal.jsx
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx
│       │   ├── TicketDetailsModal.jsx
│       │   ├── TicketFormModal.jsx
│       │   ├── TicketTable.jsx
│       │   └── Toast.jsx
│       └── services/ticketApi.js
└── (node_modules and build output are generated locally)
```

## Prerequisites

- Node.js compatible with the installed Vite version and npm.
- MongoDB Atlas account and a database user, or another reachable MongoDB instance.
- Git.
- Windows PowerShell for the commands below (use `npm.cmd`).

## Installation and environment configuration

Run commands from the CloudDesk repository root. Install dependencies for each application:

```powershell
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
```

Create local environment files from the safe examples:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Edit the new local files in your editor. Never commit or share the real backend `.env`.

### MongoDB Atlas configuration

1. Create a MongoDB Atlas project and cluster.
2. Create a database user with a strong password. This is separate from your Atlas account login.
3. In Atlas Network Access, allow the IP address from which the backend will connect.
4. Choose **Connect** → **Drivers**, select Node.js, and copy the connection string.
5. Put the URI in `backend/.env`, replacing the placeholders with your database username, password, and cluster host:

   ```dotenv
   MONGODB_URI=mongodb+srv://<DB_USER>:<DB_PASSWORD>@<CLUSTER_HOST>/clouddesk?retryWrites=true&w=majority&appName=CloudDesk
   PORT=5000
   ```

   The example values above are placeholders, not working credentials. URL-encode special characters in the username or password as required by MongoDB URI syntax. Do not paste credentials into source code, this README, or the frontend environment file.

### Environment variables

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `MONGODB_URI` | MongoDB connection URI. Required to start the backend. |
| `backend/.env` | `PORT` | Express listening port; defaults to `5000` if omitted. |
| `frontend/.env` | `VITE_API_BASE_URL` | API base URL, normally `http://localhost:5000/api`. |

The frontend example is safe to use as-is for local development. Vite exposes `VITE_` variables to browser code, so never put secrets in them.

## Run locally

Start the backend in one PowerShell terminal:

```powershell
npm.cmd --prefix backend run dev
```

Start the frontend in a second terminal:

```powershell
npm.cmd --prefix frontend run dev
```

Open the Vite URL shown in the terminal (typically <http://localhost:5173>). The API defaults to <http://localhost:5000>; its health endpoint is <http://localhost:5000/api/health>. For a production frontend build, run `npm.cmd --prefix frontend run build`.

## Ticket model

| Field | Type | Constraints / defaults |
| --- | --- | --- |
| `title` | String | Required, trimmed, maximum 100 characters |
| `description` | String | Required, trimmed, maximum 1,000 characters |
| `requestedBy` | String | Required, trimmed |
| `category` | String | `Hardware`, `Software`, `Network`, `Access`, or `Other`; defaults to `Other` |
| `priority` | String | `Low`, `Medium`, `High`, or `Critical`; defaults to `Medium` |
| `status` | String | `Open`, `In Progress`, `Resolved`, or `Closed`; defaults to `Open` |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose timestamps |

## REST API

Base URL: `http://localhost:5000/api`

| Method and path | Parameters / body | Description and response |
| --- | --- | --- |
| `GET /health` | None | Backend/database health. Returns `200` with `{ "status": "ok", "database": "connected" }`, or `503` when disconnected. |
| `GET /tickets` | Optional query parameters: `status`, `priority`, `category`, `search` | Returns an array of tickets, newest first. `search` matches title, description, or requester. Filters can be combined. |
| `GET /tickets/:id` | `id`: MongoDB ObjectId | Returns one ticket; `404` if no ticket exists. |
| `POST /tickets` | JSON ticket fields | Creates a ticket and returns it with `201`. |
| `PUT /tickets/:id` | `id`; JSON object containing one or more ticket fields | Updates supplied fields and returns the updated ticket. |
| `DELETE /tickets/:id` | `id`: MongoDB ObjectId | Deletes a ticket and returns a confirmation message. |

Ticket body example:

```json
{
  "title": "Laptop will not connect to Wi-Fi",
  "description": "The office laptop cannot connect to the company network.",
  "requestedBy": "Alex Morgan",
  "category": "Network",
  "priority": "High",
  "status": "Open"
}
```

Example requests from PowerShell:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod "http://localhost:5000/api/tickets?status=Open&priority=High"
```

For create or update requests, send a JSON body with the `Content-Type: application/json` header. The API accepts partial fields on `PUT`; only the supplied fields are changed.

## Validation and error handling

- Ticket input must be a JSON object and may contain only the supported ticket fields.
- `title`, `description`, and `requestedBy` are required for creation; string values are trimmed. Title and description have the model limits listed above.
- Category, priority, and status must match their enumerated values. The model supplies defaults when category, priority, or status is omitted during creation.
- Updates must provide at least one valid field. Invalid MongoDB IDs return `400`; a syntactically valid ID with no matching ticket returns `404`.
- Unknown routes return `404`. Validation and cast errors return `400`; MongoDB connection errors return `503`; unexpected server failures return `500`.
- Error responses use `{ "error": "..." }`. Health indicates whether the database connection is currently ready.

## Testing and verification

Run the backend model tests and syntax check:

```powershell
npm.cmd --prefix backend test
npm.cmd --prefix backend run check
```

Run the frontend production build and lint:

```powershell
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
```

The backend unit tests cover required fields, defaults and timestamp schema configuration, title/description length limits, and allowed enum values.

### Verification reported for this assessment

The following results were independently verified during the assessment and supplied for this submission. They are reported here, not claimed as rerun while preparing this README:

- MongoDB Atlas connection succeeded.
- Express backend ran on port `5000`; React frontend ran on port `5173`.
- All four backend unit tests passed.
- Frontend production build passed and ESLint passed.
- Browser verification covered ticket creation, retrieval, title editing, and status updates.

Other operations are documented from the implementation but are not claimed as independently browser-tested here.

## Screenshots

Screenshots are intentionally not fabricated or included yet. Capture them manually and save the image files at these paths to display them in the GitHub README:

- Dashboard overview: `docs/screenshots/dashboard.png`
- Ticket list and filters: `docs/screenshots/tickets.png`
- Ticket creation form: `docs/screenshots/ticket-form.png`
- Ticket details: `docs/screenshots/ticket-details.png`

## Known limitations and future improvements

- Authentication, user accounts, and role-based permissions are not implemented.
- The dashboard loads the ticket collection as a whole; pagination and large-queue optimizations are not included.
- Dashboard search and filters run on the currently loaded data in the browser, although the API also supports query filters.
- Attachments, ticket comments/history, assignment workflows, and email notifications are not implemented.
- Automated frontend component/integration tests are not included.

Possible future work includes authentication and roles, paginated API responses, ticket assignment and activity history, attachments, and automated frontend tests.

## Windows DNS resolution note

During MongoDB Atlas setup, Node.js on the development machine encountered a DNS resolution problem reaching the cluster hostname. The current backend connection configuration uses Node's DNS module to set Google Public DNS resolvers (`8.8.8.8` and `8.8.4.4`) before connecting to MongoDB. This is an environment-specific workaround; it may not be appropriate on every network. If DNS resolution fails elsewhere, check the machine's network/DNS policy and use an approved resolver rather than assuming these servers are universally reachable.

## Code0 usage and project activity

Code0 was used as the coding assistant in VS Code to inspect the project, plan changes, implement approved work, and run project checks. Feature work followed a plan-and-approval workflow, with implementation and verification recorded as separate tasks.

Activities completed for this project:

1. Planned the beginner-friendly backend architecture.
2. Implemented the Express/Mongoose backend and ticket API.
3. Debugged the model tests, correcting the unsaved timestamp expectation and switching model validation tests to the asynchronous API.
4. Implemented and integrated the React/Vite frontend with the ticket API.
5. Prepared this final documentation and submission checklist.

Code0 assisted with code and verification workflows; it did not push this project to GitHub. Review the final changes and capture the screenshots before submitting the repository.

## Git and credential safety

The root `.gitignore` excludes local `.env` variants, dependency folders, build output, and common private key/credential files while keeping `.env.example` files trackable. Before pushing, review the staged changes and confirm no real connection strings, passwords, or other credentials are included.
