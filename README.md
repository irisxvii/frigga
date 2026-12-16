# Frigga - Uptime Monitoring and Incident Management

Frigga monitors configured HTTP and HTTPS endpoints, records check results, and tracks service incidents. It gives users a dashboard for service status, uptime, and response-time history.

## Features and Functionality

- Register and sign in with email and password; authenticated API requests use JWT bearer tokens.
- Create, edit, pause or resume, and delete endpoint monitors. Configure check interval (1, 5, or 15 minutes), expected HTTP status, and request timeout.
- View monitor state and last response time, plus dashboard uptime and response-time analytics for the last 24 hours or 7 days.
- Review recent incidents, including active or resolved state, start time, duration, and recorded error.
- The background scheduler checks due, unpaused monitors. A check matching the configured HTTP status marks the monitor operational; failures mark it degraded, then down after three consecutive failures. Down monitors receive an incident, which is resolved after a successful check.


## Technologies Used

- **Frontend:** React, TypeScript, Vite, React Router, Axios, Recharts
- **Backend:** Node.js, Express, Axios, Mongoose, Zod, bcryptjs, jsonwebtoken, node-cron, ipaddr.js
- **Database:** MongoDB.
- **Development tools:** npm, TypeScript, ESLint, Nodemon.

## Application Architecture

The Vite-served React client calls the Express JSON API. Express validates requests, authenticates protected routes, and reads or writes user, monitor, check-result, and incident records through Mongoose. A server-side cron scheduler runs every minute, checks monitors whose configured interval is due, and saves results and incident state in MongoDB.

```mermaid
flowchart LR
  Browser[React and Vite client] -->|HTTP JSON, JWT| API[Express API]
  API --> DB[(MongoDB via Mongoose)]
  Scheduler[Minute scheduler] --> Checker[Monitor check service]
  Checker -->|HTTP or HTTPS probes| Targets[Configured endpoints]
  Checker --> DB
```

## Setup and Installation

Prerequisites: Node.js with npm, and a reachable MongoDB instance.

1. Configure MongoDB and copy its connection URI for the server environment.
2. In `server`, install dependencies and create the environment file:

   ```sh
   cd server
   npm ci
   cp .env.example .env
   ```

3. Set the values in `server/.env`. Use placeholders here and replace them locally:

   | Variable | Value |
   |---|---|
   | `MONGODB_URI` | `<your MongoDB connection URI>` (required) |
   | `JWT_SECRET` | `<your local signing secret>` (required) |
   | `PORT` | `<port>` (optional; defaults to `5000`) |
   | `JWT_EXPIRES_IN` | `<JWT duration>` (optional; defaults to `1d`) |
   | `NODE_ENV` | development |

4. In another terminal, install client dependencies:

   ```sh
   cd client
   npm ci
   ```

The client uses `http://localhost:5000/api` by default. To use a different API base URL, set `VITE_API_URL` in the client environment before starting Vite.

## Running the Application

Start the backend in one terminal:

```sh
cd server
npm run dev
```

Start the frontend in another terminal:

```sh
cd client
npm run dev
```

With the default Vite and backend ports, open the client at `http://localhost:5173`; the API is at `http://localhost:5000/api`. The API health endpoint is `http://localhost:5000/api/health`.

## Screenshots

## AI Development Experience - Code0
