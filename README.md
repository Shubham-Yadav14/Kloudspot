# Crowd Management System

A web dashboard for venue operators to review live occupancy, visitor trends, demographics, and entry/exit activity. This project implements the frontend described in the Crowd Management System assignment and consumes the supplied backend APIs.

**Live application:** [kloudspotassignment.netlify.app](https://kloudspotassignment.netlify.app/)

## Features

- **Authentication:** Email/login ID and password sign-in, with inline validation and error feedback.
- **Overview dashboard:** Live occupancy, today's footfall, average dwell time, occupancy trends, demographic breakdowns and trends, and recent alerts.
- **Live updates:** Socket.IO events update occupancy and surface entry/exit alerts without repeated polling.
- **Crowd entries:** Paginated visitor records with entry time, exit time, gender, and dwell time.
- **Site selection:** View data for the selected site.
- **Responsive interface:** Dashboard and records pages designed for common desktop and mobile viewports.

## Technology

- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS
- TanStack Query for API data
- Recharts for analytics visualizations
- Socket.IO client for live updates
- React Hook Form and Zod for login form handling and validation

## Getting Started

### Requirements

- Node.js 20.9 or later
- npm
- Access to the backend API and Socket.IO service

### Install and run locally

```bash
npm install
```

Create a `.env.local` file in the project root and configure the server-side service URLs:

```dotenv
API_BASE_URL=https://your-backend-host
SOCKET_URL=https://your-socket-host
```

Replace the example hosts with the URLs supplied for your environment. `API_BASE_URL` should be the backend origin; the application appends paths such as `/api/auth/login`. `SOCKET_URL` should be the Socket.IO server URL. Do not add credentials or tokens to these values, and do not commit `.env.local`.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with an account provided by the backend team.

## Pages

| Route | Description |
| --- | --- |
| `/login` | Sign-in form |
| `/dashboard` | Occupancy, footfall, dwell time, demographics, trends, and alerts |
| `/crowd-entries` | Paginated visitor entry and exit records |

Protected dashboard routes require authentication.

## Backend Integration

The browser calls this application's same-origin Next.js API routes. Those routes communicate with the backend using `API_BASE_URL`, keeping the backend origin out of client-side build configuration.

The backend endpoints consumed by the application are:

| Method | Backend endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Authenticate a user |
| `GET` | `/api/sites` | Load available sites |
| `POST` | `/api/analytics/dwell` | Average dwell-time data |
| `POST` | `/api/analytics/footfall` | Today's footfall |
| `POST` | `/api/analytics/occupancy` | Occupancy time-series data |
| `POST` | `/api/analytics/demographics` | Demographic breakdown and trends |
| `POST` | `/api/analytics/entry-exit` | Paginated visitor records |

The frontend also exposes `/api/config/socket` to provide the authenticated client with its Socket.IO connection configuration. The client listens for `alert` and `live_occupancy` events. Refer to the assignment's Swagger documentation for the authoritative request and response schemas.

## Deployment

The application is hosted on Netlify: [https://kloudspotassignment.netlify.app](https://kloudspotassignment.netlify.app).

For another deployment, configure `API_BASE_URL` and `SOCKET_URL` as server-side environment variables available to the deployed functions/runtime. Do not use a `NEXT_PUBLIC_` prefix for these variables. After changing environment values, rebuild and redeploy the application.

## Available Scripts

```bash
npm run dev    # Start the local development server
npm run build  # Create a production build
npm run start  # Serve the production build
npm run lint   # Run ESLint
```

## Security Notes

- The login token is stored in an HTTP-only cookie; protected API requests are authenticated by the server.
- The authenticated socket configuration route supplies the token to the browser's Socket.IO client at runtime.
- Credentials and tokens should never be logged.
- Keep service URLs and credentials out of source control; configure deployment values through the hosting provider.
- The Socket.IO URL is provided to the authenticated browser at runtime because the browser connects to that service directly.
