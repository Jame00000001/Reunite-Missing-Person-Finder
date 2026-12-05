# Reunite — Feature Demonstration Presentation

Presentation-ready slide outline based on the implemented application. Screenshots in `presentation_screenshots/` were captured from the running app in headless Chrome. No mockups or generated UI images are used.

## Screenshot and demo notes

- The running Firebase project returned seven public case records during capture. Screenshots show that live project data, including its current sample-like names and contact details; review those records before presenting publicly.
- The screenshots use a 1440 × 1000 desktop viewport.
- The seeded demo account did not complete sign-in in this capture session. User-only screens and the authenticated Admin Console are marked **Not captured** instead of being represented with fabricated screenshots.
- `EditReportModal` exists in the UI, but its save action calls an unmounted legacy API route. Do not present report editing as a verified working capability until that route is connected.

## Presentation sequence

### 1. Project overview

#### Slide 1 — Reunite: A Community Missing-Person Finder

**Feature name:** Public overview and active case summary

- A public landing page introduces the reporting and search workflow.
- Live report counts and recent public cases provide an at-a-glance view.

**Key benefits:** Visitors can quickly understand the service and reach urgent reporting or search actions.

**Screenshot filename:** `presentation_screenshots/01-home.png`

**Presenter notes:** “Reunite brings case reporting and public discovery into one community-facing service. The home screen gives visitors a direct path to report a missing or found person, search the directory, or review recent cases.”

![Reunite home page](presentation_screenshots/01-home.png)

### 2. Main features

#### Slide 2 — Search the Public Case Directory

**Feature name:** Case search and filters

- Search public records by text and location.
- Narrow results by report type, status, gender, and age group.

**Key benefits:** Helps visitors focus on records that match a person or area quickly.

**Screenshot filename:** `presentation_screenshots/02-search.png`

**Presenter notes:** “The directory combines free-text search with filters for case type, status, gender, age, and location. Only reports available to the public appear here.”

![Case directory search](presentation_screenshots/02-search.png)

#### Slide 3 — Review a Case and Its Last-Seen Location

**Feature name:** Person details and map

- The detail view brings together the report photo, age, last-seen or found location, date, time, and contact information.
- When coordinates are present, an OpenStreetMap view shows the marked location.

**Key benefits:** Gives community members the case context and geographic information in one view.

**Screenshot filename:** `presentation_screenshots/08-case-details.png`

**Presenter notes:** “Opening a directory card reveals the full case details. The map is included when the report has coordinates, so the location is easier to understand than a text address alone.”

![Case detail with location map](presentation_screenshots/08-case-details.png)

#### Slide 4 — Create a Printable Case Poster

**Feature name:** Printable missing-person poster

- A poster layout formats the person’s photo, identifying details, last-seen information, and contact details for printing or PDF saving.
- It can be opened from a case detail or report card.

**Key benefits:** Makes a report easier to share through printed notices and downloadable PDFs.

**Screenshot filename:** `presentation_screenshots/09-printable-poster.png`

**Presenter notes:** “The poster view turns a case into a concise, print-ready notice. The print control can be used to print it or save it as a PDF.”

![Printable case poster](presentation_screenshots/09-printable-poster.png)

#### Slide 5 — Account Registration and Sign-In

**Feature name:** Firebase account authentication

- Users can register and sign in with email and password, verify email, reset a password, or use Google sign-in.
- The Admin Portal uses a verified administrator account and role checks.

**Key benefits:** Connects report and alert actions to an account while separating standard-user access from administrator access.

**Screenshot filenames:** `presentation_screenshots/03-sign-in.png`, `presentation_screenshots/04-registration.png`

**Presenter notes:** “Authentication is handled by Firebase. Registration includes account verification, and the interface offers password reset and Google sign-in. Administrator access is checked separately from ordinary user access.”

![Sign-in dialog](presentation_screenshots/03-sign-in.png)

![Registration dialog](presentation_screenshots/04-registration.png)

#### Slide 6 — Submit a Missing or Found Person Report

**Feature name:** Missing/found report submission

- Signed-in users provide person details, a photo, contact information, and the last-seen or found location.
- Missing reports require map coordinates and enter a pending administrator review state.

**Key benefits:** Collects the information needed for public case review and for distance-based alerts after approval.

**Screenshot filename:** **Not captured** — the report form requires a signed-in account; sign-in did not complete in the capture session.

**Presenter notes:** “The submission form supports both missing and found reports. A missing report is held for administrator review before it becomes a public case or triggers nearby alerts.”

### 3. Core user functionality

#### Slide 7 — Manage Personal Reports

**Feature name:** User dashboard

- Users can review their submitted reports and their current statuses.
- The dashboard includes report details, poster access, deletion, and a mark-as-reunited action where applicable.

**Key benefits:** Gives each account a private place to track its own cases and their progress.

**Screenshot filename:** **Not captured** — requires a successful user sign-in.

**Presenter notes:** “The user dashboard focuses on the account owner’s own submissions. It shows each case’s progress and provides actions for eligible reports.”

#### Slide 8 — Save a Location for Nearby Alerts

**Feature name:** Location and notification preferences

- Users can set an alert location by selecting a point on the map, searching an address, or using browser GPS.
- They can save their location and nearby-alert preference; browser push requires a separate device permission and subscription.

**Key benefits:** Lets users receive relevant local alerts based on a location they choose.

**Screenshot filename:** **Not captured** — the preferences dialog requires a successful user sign-in.

**Presenter notes:** “A user chooses the area they want to monitor. The map selection, address lookup, and GPS option all provide ways to save that location.”

#### Slide 9 — Receive Nearby Missing-Person Alerts

**Feature name:** Nearby alert inbox and browser push

- Admin approval of a missing-person report triggers detailed in-app alerts for opted-in profiles inside the configured 5–10 km radius.
- When configured and enabled on a device, Web Push can deliver a background browser notification; selecting it opens the report.

**Key benefits:** Gets verified case information to opted-in people in the surrounding area.

**Screenshot filename:** **Not captured** — the inbox requires a signed-in user and contains no verified screenshot from this session.

**Presenter notes:** “The server calculates distance from saved user locations after a missing report is approved. Alerts stay available in the in-app inbox even when browser push has not been enabled.”

### 4. Advanced features

#### Slide 10 — Map-Based Location Lookup

**Feature name:** Address search, reverse geocoding, and GPS

- The location picker uses OpenStreetMap tiles and supports map clicks, address search, reverse geocoding, and browser GPS.
- Address lookup is proxied through Express to Nominatim.

**Key benefits:** Helps people attach usable coordinates to reports and alert preferences.

**Screenshot filename:** `presentation_screenshots/08-case-details.png` (shows the report map). **Location-picker screenshot not captured** because its form requires sign-in.

**Presenter notes:** “Maps are used both to display a report location and to choose coordinates in the reporting and alert-preference flows.”

#### Slide 11 — Firebase Data and Access Controls

**Feature name:** Cloud Firestore and role-aware access

- Firebase Authentication manages user identity; Firestore stores profiles, reports, and alert history.
- Firestore Rules protect records, while the Express notification API verifies Firebase ID tokens and administrator access.

**Key benefits:** Keeps user profiles and pending reports protected while allowing reviewed reports to be discoverable.

**Screenshot filename:** `presentation_screenshots/07-admin-sign-in.png` (shows the administrator entry point). **Authenticated system-status view not captured.**

**Presenter notes:** “The browser uses Firestore Rules for data access. Server-side notification actions use the Firebase Admin SDK and verify the caller’s token and role.”

### 5. Admin features

#### Slide 12 — Administrator Review and Moderation

**Feature name:** Admin report verification

- Admins can review pending missing and found reports, approve or reject them, and change case status.
- Approval of a missing report initiates nearby alert dispatch.

**Key benefits:** Adds a review step before a submitted case is publicly listed or used for neighborhood alerts.

**Screenshot filename:** `presentation_screenshots/07-admin-sign-in.png` shows the real Admin Portal sign-in screen. **Pending-review dashboard not captured** because no administrator session was available.

**Presenter notes:** “The Admin Portal separates moderation from public browsing. Once a missing report is approved, the notification service can alert nearby opted-in users.”

#### Slide 13 — Manage Reports, Users, and System Information

**Feature name:** Admin console tools

- The Admin Console includes all reports, registered users, and a database/system information tab.
- Administrators can update report status and delete records.

**Key benefits:** Provides administrators one interface for oversight and basic record management.

**Screenshot filename:** **Not captured** — the console tabs require a successful administrator sign-in.

**Presenter notes:** “Beyond pending review, the console provides broader report and user lists along with project/database configuration information.”

### 6. Conclusion

#### Slide 14 — From Report to Community Response

**Feature name:** End-to-end Reunite workflow

- A user submits a report, an administrator reviews it, and the approved case appears in the public directory.
- Nearby opted-in users can then receive an in-app alert and, when configured, browser push.

**Key benefits:** Connects case intake, moderation, discovery, and local notification in one workflow.

**Screenshot filenames:** `presentation_screenshots/01-home.png`, `presentation_screenshots/02-search.png`, `presentation_screenshots/08-case-details.png`, `presentation_screenshots/07-admin-sign-in.png`

**Presenter notes:** “Reunite connects a family’s report with administrator verification and community discovery. The nearby notification workflow extends that response to opted-in people around the reported location.”

## Verified implementation map

| Feature | Main implementation | Capture status |
|---|---|---|
| Public overview and recent cases | `src/pages/HomePage.tsx`, `src/components/ReportCard.tsx` | Captured |
| Case search and filters | `src/pages/SearchPage.tsx`, `src/components/SearchFilters.tsx` | Captured |
| Case details and map | `src/components/PersonDetailModal.tsx`, `src/components/maps/ReportLocationMap.tsx` | Captured |
| Printable poster | `src/components/MissingPosterModal.tsx` | Captured |
| Sign-in and registration | `src/components/AuthModal.tsx`, `src/context/AuthContext.tsx` | Captured |
| Report submission | `src/components/ReportFormModal.tsx` | Requires user sign-in |
| User dashboard | `src/pages/UserDashboardPage.tsx` | Requires user sign-in |
| Location and push settings | `src/components/LocationNotificationModal.tsx`, `src/components/maps/LocationPickerMap.tsx` | Requires user sign-in |
| Nearby notification APIs | `server/routes/notificationRoutes.ts`, `public/service-worker.js` | Requires signed-in recipient/admin screens |
| Admin verification and reports | `src/pages/AdminDashboardPage.tsx` | Admin sign-in screen captured; console requires admin session |
| Firestore model and authorization | `src/services/firestoreService.ts`, `firestore.rules` | Configuration view requires admin session |

## Screenshot inventory

| File | Actual application view |
|---|---|
| `presentation_screenshots/01-home.png` | Public home page and live report summary |
| `presentation_screenshots/02-search.png` | Search directory with filters and current public records |
| `presentation_screenshots/03-sign-in.png` | Sign-in dialog |
| `presentation_screenshots/04-registration.png` | Registration dialog |
| `presentation_screenshots/07-admin-sign-in.png` | Admin Portal sign-in page |
| `presentation_screenshots/08-case-details.png` | Public case detail dialog and map |
| `presentation_screenshots/09-printable-poster.png` | Printable missing-person poster view |
