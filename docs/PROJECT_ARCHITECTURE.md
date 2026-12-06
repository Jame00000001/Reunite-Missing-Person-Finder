# Reunite — Project Architecture and Technology

This document describes the architecture currently wired into the repository. It also marks older or incomplete paths so the diagram does not imply they are active.

## System overview

```mermaid
flowchart LR
  person[Guardian, volunteer, or administrator]

  subgraph browser[Browser]
    react[React 19 + TypeScript UI]
    pages[Home, Search, User Dashboard, Admin Dashboard]
    dialogs[Auth, Report, Edit, Person Detail, Poster, Location Alerts]
    maps[Leaflet location picker and report map]
    authCtx[AuthContext]
    fsClient[Firestore service]
    apiClient[API client]
    pushClient[Browser Geolocation and Push APIs]
  end

  subgraph runtime[Application runtime]
    vite[Vite dev server :3000]
    express[Express API]
    prod[Production Express server :5000]
    dist[Built frontend in dist/]
    mapsApi[/api/maps]
    notificationApi[/api/notifications]
  end

  subgraph firebase[Firebase project]
    firebaseAuth[Firebase Authentication]
    firestore[(Cloud Firestore)]
    rules[Firestore Security Rules]
  end

  subgraph external[External services]
    nominatim[Nominatim geocoding]
    osm[OpenStreetMap tiles]
    webpush[Browser Web Push endpoints]
  end

  person --> react
  react --> pages
  react --> dialogs
  pages --> maps
  react --> authCtx
  authCtx <--> firebaseAuth
  authCtx --> fsClient
  fsClient <--> rules
  rules <--> firestore
  apiClient --> mapsApi
  apiClient --> notificationApi
  maps --> apiClient
  maps --> osm
  maps --> pushClient
  pushClient --> apiClient

  vite --> react
  vite -->|Express middleware plugin in development| express
  express --> mapsApi
  express --> notificationApi
  prod --> dist
  prod --> express
  mapsApi --> nominatim
  notificationApi -->|verify Firebase ID token; Admin SDK reads and writes| firestore
  notificationApi -->|VAPID delivery| webpush
```

### Development and production entry points

| Mode | Entry point | What runs |
|---|---|---|
| Development | `npm run dev` | Vite serves the React app on port 3000. `vite.config.ts` attaches the Express app as Vite middleware, so `/api/*` requests use the same development server. |
| API/server | `npm run server` or `npm start` | `server/index.ts` starts Express on port 5000, serves `dist/`, and provides the API routes. Build the frontend first for production serving. |
| Production build | `npm run build` | Vite writes static frontend assets into `dist/`. |
| Type check | `npm run lint` | Runs `tsc --noEmit`. |

## Main user flows

### Authentication and profile setup

```mermaid
sequenceDiagram
  actor User
  participant UI as React AuthModal / AuthContext
  participant Auth as Firebase Authentication
  participant FS as Cloud Firestore
  participant Rules as Firestore Security Rules

  User->>UI: Register with email and password
  UI->>Auth: Create account and send verification email
  Auth-->>User: Verification link
  User->>Auth: Verify email, then sign in
  UI->>Auth: Sign in with email/password or Google
  Auth-->>UI: Firebase user and ID token
  UI->>FS: Create or load users/{uid} profile
  FS->>Rules: Check signed-in user, verified email, and role
  Rules-->>FS: Allow or deny profile access
  FS-->>UI: User profile
```

The bootstrap administrator email is defined in `src/lib/firebase.ts` and is also referenced in `firestore.rules`. The account must be verified for the bootstrap role to apply.

### Reports and review

1. React pages and modals call `src/services/firestoreService.ts` for report search, detail, creation, updates, and deletion.
2. The Firebase Web SDK reads and writes Firestore directly from the browser.
3. Firestore Rules enforce access. Public report listing filters out pending cases; pending reports are restricted to the owner and administrator.
4. Admin Dashboard actions update moderation status and review reports from Firestore.

### Maps and location lookup

1. `LocationPickerMap` and `ReportLocationMap` render Leaflet maps in React.
2. Map tiles load from OpenStreetMap.
3. Address search and reverse geocoding go through `/api/maps/search` and `/api/maps/reverse`.
4. Express forwards those requests to the OpenStreetMap Nominatim service. Browser GPS coordinates come from the Geolocation API.

### Nearby alerts

1. A user saves an alert location, enables nearby alerts, and may opt in to browser push on each device.
2. An administrator changes a pending missing-person report to `Missing` in the Admin Dashboard.
3. The browser calls the authenticated `/api/notifications/dispatch-nearby` endpoint with only the report ID. Express verifies the Firebase ID token and admin role, then loads the approved report directly from Firestore.
4. The server validates and uses the approved report's saved latitude and longitude; it does not substitute a default city. It finds opted-in user profiles with valid saved coordinates inside `NOTIFICATION_RADIUS_KM` (default 10 km, clamped to 5–10 km). Profiles with no explicit alert preference remain opted in unless they explicitly disabled alerts.
5. It records a detailed inbox alert, sends Web Push to each saved subscription, and creates one Firebase Trigger Email (`firestore-send-email`) queue document per registered profile with a deliverable email address. Email recipients do not need saved coordinates; profiles that explicitly disabled alerts and reserved test/example email domains are skipped.
6. Each report has an idempotent dispatch record, inbox records use report/user IDs, successful push endpoints are recorded, and email queue documents use deterministic IDs to prevent duplicate delivery on retries.
7. `public/service-worker.js` displays background notifications and opens the report when a user selects one. Inbox alerts remain available even when a device has not enabled Web Push.

Install `firebase/firestore-send-email` for the Firebase project (for example, `firebase ext:install firebase/firestore-send-email --project=<project-id>`), configure its watched collection as `mail`, and provide a working SMTP connection and default sender address in the extension setup. Keep SMTP credentials in the extension's secret configuration, not in source control. The API reports emails as queued; delivery status is recorded by the extension on each mail document. The `mail` collection is denied to browser clients by Firestore Rules.

The repository includes `scripts/seed-demo-notification-users.ts`, which creates 20 verified demo Firebase Auth users around coordinates supplied through `DEMO_CENTER_LATITUDE` and `DEMO_CENTER_LONGITUDE`. It does not assume a default city.

## Data and security

| Firestore path | Purpose | Access pattern |
|---|---|---|
| `users/{uid}` | User profile, contact information, saved alert coordinates, alert preference | Owner and verified administrator rules |
| `reports/{reportId}` | Missing/found person report and moderation status | Public after review; pending cases are restricted |
| `notificationLogs/{notificationId}` | Nearby-alert inbox entries and read state | Written by the server; scoped to the recipient in notification endpoints |
| `notificationDispatches/{reportId}` | Idempotent status and delivery summary for each approved report | Server-side Firebase Admin SDK only |
| `users/{uid}/pushSubscriptions/{endpoint}` | Browser push subscription for a user's device | Managed by authenticated notification endpoints |
| `mail/{messageId}` | Missing-person poster email queue consumed by Firebase Trigger Email | Server-side Firebase Admin SDK only |
| `admins/{uid}` | Additional administrator registry | Restricted by Firestore Rules |

`firestore.rules` is deployed through Firebase CLI. Browser requests use the Firebase Web SDK and are checked by those rules. Notification endpoints verify Firebase ID tokens and use the Firebase Admin SDK, which accesses Firestore from the server.

### Active Express endpoints

| Method and path | Purpose |
|---|---|
| `GET /api/health` | API health and runtime status |
| `GET /api/maps/search?q=...` | Search addresses via Nominatim |
| `GET /api/maps/reverse?lat=...&lon=...` | Reverse geocode coordinates via Nominatim |
| `GET /api/notifications/vapid-public-key` | Return the configured public VAPID key |
| `GET /api/notifications/status` | Read current user's alert preferences and counts |
| `GET /api/notifications/history` | Read the current user's nearby-alert inbox |
| `GET /api/notifications/reports/:id` | Fetch a report preview from an alert |
| `POST /api/notifications/location-preferences` | Save notification coordinates and preferences |
| `POST /api/notifications/subscribe` / `DELETE /api/notifications/subscribe` | Add or remove a browser push subscription |
| `PATCH /api/notifications/read-all` / `PATCH /api/notifications/:id/read` | Mark inbox entries as read |
| `POST /api/notifications/dispatch-nearby` | Admin-only; load an approved missing report and notify nearby users in the configured 5–10 km radius |

## Technology used

| Area | Technology | Use in this project |
|---|---|---|
| UI | React 19 | Pages, modals, stateful components |
| Language | TypeScript | Frontend and Express server code |
| Frontend tooling | Vite 6 | Development server, build, and production assets |
| Styling | Tailwind CSS 4 | Utility-based interface styling through the Vite plugin |
| Icons | Lucide React | Interface icons |
| Authentication | Firebase Authentication | Email/password accounts with verification and Google sign-in |
| Primary database | Cloud Firestore | User profiles, reports, and notification data |
| Data access security | Firestore Security Rules | Browser read/write authorization and report moderation boundaries |
| Backend | Node.js + Express 4 | Maps, notification APIs, health check, and production static-file server |
| Server Firebase access | Firebase Admin SDK | Verify ID tokens and read/write notification data |
| Maps | Leaflet + React Leaflet | Interactive location selection and report maps |
| Map data | OpenStreetMap | Map tile provider and attribution |
| Geocoding | Nominatim | Address search and reverse geocoding through Express |
| Notifications | Web Push + VAPID | Server-side push attempts to saved browser subscriptions |
| Browser capabilities | Geolocation, Service Worker, Push API | GPS, browser push subscription, and background notification display |
| Configuration | dotenv and `.env` | Local server and Firebase project configuration |

## Legacy, unused, or incomplete paths

These items exist in the repository but are not part of the primary runtime described above:

- `server/app.ts` mounts `/api/maps` and `/api/notifications`; it does not mount the old `/api/auth`, `/api/reports`, or `/api/admin` routers.
- Legacy SQL controllers, `server/config/db.ts`, MySQL seed data, JWT, and bcrypt code remain in the tree. They are not the active authentication or report store.
- `src/services/api.ts` still contains legacy auth/report/admin client calls. `EditReportModal` calls the legacy `/api/reports` endpoint, which is not mounted; report edits should use the Firestore service to be fully connected.
- `@supabase/supabase-js`, `@google/genai`, MySQL, bcrypt, JWT, Google Maps React packages, and Motion are present in package dependencies, but current application imports do not use Supabase, Gemini, MySQL-backed active routes, Google Maps React, or Motion.
- Background browser push requires VAPID keys and a user-approved browser subscription; the app registers `public/service-worker.js` for push display and report deep links.
- The demo-user seeder creates test accounts only when explicitly run with Firebase Admin credentials and `DEMO_USER_PASSWORD`.

## Repository areas

```text
src/
  App.tsx                  Application shell and page/modal coordination
  context/AuthContext.tsx  Firebase auth state and account actions
  pages/                   Home, search, user dashboard, admin dashboard
  components/              Reusable UI, forms, maps, and dialogs
  services/                Firestore operations and HTTP API client
  lib/firebase.ts          Firebase Web SDK configuration
  types/                   Frontend data types

public/
  service-worker.js        Background push display and click handling
  reunite-icon.svg         Browser notification icon

scripts/
  seed-demo-notification-users.ts  Create 20 demo notification recipients

server/
  app.ts                   Express middleware and active API mounts
  index.ts                 Production/static server entry point
  middleware/auth.ts       Firebase Admin token verification
  routes/mapsRoutes.ts     Nominatim proxy
  routes/notificationRoutes.ts  Nearby-alert and Web Push endpoints
  controllers/, config/    Legacy SQL/JWT route implementation

firestore.rules            Firestore authorization rules
firebase.json              Firebase CLI Auth and Firestore rules config
.firebaserc                Default Firebase CLI project
database/                  Legacy SQL schema and migration documentation
```
