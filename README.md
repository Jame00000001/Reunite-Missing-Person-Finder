Reunite – Missing Person Finder 🔍

University Software Engineering Project

A full-stack web application designed to help families and guardians report, search, track, and locate missing children and elderly people, with emergency helpline integration and administrator verification.

⸻

⚡ Quick Start in 1 Minute

You do not need XAMPP or MySQL for the app. The application stores accounts and reports in Firebase, so configure the Firebase project before starting it.

Run the project with these steps:

# 1. Install the project dependencies
npm install
# 2. Create and configure the environment file
# Windows PowerShell
Copy-Item .env.example .env
# Git Bash / macOS / Linux
cp .env.example .env
# Edit .env with the Firebase Web App values described below.
# 3. Start the application
npm run dev

Then open your browser and go to:

http://localhost:3000

⸻

📋 Table of Contents

1. Quick Start
2. Login Credentials
3. Firebase Setup
4. Step-by-Step VS Code Guide
5. Optional MySQL / XAMPP Setup
6. Troubleshooting

⸻

🔑 1. Login Credentials

The app uses Firebase Authentication. Create an account with **Register** before signing in, then verify your email from the link Firebase sends. You can also choose **Continue with Google**. The legacy MySQL demo accounts (`admin@reunite.org`, `user@example.com`, and `sarah@example.com`) are not automatically created in Firebase Authentication and cannot be used unless an administrator provisions them in the Firebase project.

The verified bootstrap administrator email is configured in `src/lib/firebase.ts` and `firestore.rules`. Update both if you use a different administrator account.

⸻

🔥 2. Firebase Setup

### 1. Create a Firebase project and web app

1. Open [Firebase Console](https://console.firebase.google.com/) and create or select a project.
2. In **Project settings → General → Your apps**, add a **Web app** and copy its configuration values.
3. In **Project settings → General**, note the Firebase project ID.

### 2. Enable sign-in providers

In **Build → Authentication → Get started → Sign-in method**, enable:

- **Email/Password** (the Email/Password option, not Email link) for registration and password sign-in. See [Firebase email/password setup](https://firebase.google.com/docs/auth/web/password-auth).
- **Google**, and select a support email, for the Google sign-in button. See [Firebase Google sign-in setup](https://firebase.google.com/docs/auth/web/google-signin).

Save the settings. Email/password accounts must verify their email before the app creates their Firestore profile. Add `localhost` and your deployed site domain under **Authentication → Settings → Authorized domains** if they are not listed. Add the hostname only, without `http://` or a port; if you open the app using `127.0.0.1`, add that hostname too. Newer Firebase projects may not include `localhost` automatically.

### 3. Configure the Firestore database

1. In **Build → Firestore Database**, create the database used by the app.
2. Copy its database ID. For the default database, use `(default)`.
3. Set the same ID in `.env` as `VITE_FIRESTORE_DATABASE_ID` and `FIRESTORE_DATABASE_ID`, and in `firebase.json` as `firestore.database`.
4. From the project root, deploy the included Firestore rules:

```bash
npx firebase-tools login
npx firebase-tools deploy --only auth,firestore:rules --project reunite-missing-person-finder
```

When prompted, choose the same Firebase project configured below. The deployment enables Email/Password and Google providers and installs rules that protect pending reports and require verified accounts.

### 4. Copy the Firebase Web App configuration into `.env`

Copy `.env.example` to `.env` if you have not already:

```bash
cp .env.example .env
```

In Firebase Console, open **Project settings → General → Your apps → your Web app → SDK setup and configuration → Config**. Copy values from the `firebaseConfig` object into the matching `.env` variables:

| Firebase config property | `.env` variable |
|---|---|
| `apiKey` | `VITE_FIREBASE_API_KEY` |
| `authDomain` | `VITE_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `VITE_FIREBASE_PROJECT_ID` and `FIREBASE_PROJECT_ID` |
| `appId` | `VITE_FIREBASE_APP_ID` |
| `messagingSenderId` | `VITE_FIREBASE_MESSAGING_SENDER_ID` |
| `storageBucket` | `VITE_FIREBASE_STORAGE_BUCKET` |
| `measurementId` (if shown) | `VITE_FIREBASE_MEASUREMENT_ID` |

Do not paste the whole JavaScript object into one variable. Copy each value separately and keep the quote marks. Firebase's web config is intended for the browser; the Admin service account below is a separate, private credential. See [Firebase's web setup guide](https://firebase.google.com/docs/web/setup).

For this repository, `firebase.json` selects the `(default)` Firestore database. Set both database variables to that exact value:

```dotenv
VITE_FIRESTORE_DATABASE_ID="(default)"
FIRESTORE_DATABASE_ID="(default)"
```

If you deliberately created a named Firestore database, put its exact database ID in both variables and update `firebase.json` to match.

### 5. Download the Firebase Admin service account for the server

This project’s Express API verifies Firebase login tokens and sends/stores nearby notifications with the Firebase Admin SDK. The Web App config above is not sufficient for those server operations.

1. In Firebase Console open **Project settings → Service accounts**.
2. Select **Firebase Admin SDK**, click **Generate new private key**, and confirm the download.
3. Move the downloaded JSON file outside the repository, for example to `~/.config/reunite/firebase-admin.json`.
4. Add its absolute path to `.env` (use your actual username and file location):

```dotenv
GOOGLE_APPLICATION_CREDENTIALS="/Users/your-mac-username/.config/reunite/firebase-admin.json"
```

Keep this JSON file private. Do not paste its contents into `.env`, do not place it in a `VITE_` variable, and do not commit it. The `.env` file is git-ignored. On Google-hosted deployments, use the host's Application Default Credentials instead of downloading a key. See [Firebase Admin SDK setup](https://firebase.google.com/docs/admin/setup).

### 6. Configure browser push and the nearby radius

VAPID keys are **not copied from Firebase** in this project. They are generated for the `web-push` library. In the project terminal run:

```bash
npx web-push generate-vapid-keys
```

Copy the generated **Public Key** and **Private Key** into `.env`; set the subject to an email address you control:

```dotenv
VAPID_PUBLIC_KEY="paste-the-generated-public-key"
VAPID_PRIVATE_KEY="paste-the-generated-private-key"
VAPID_SUBJECT="mailto:your-email@example.com"
NOTIFICATION_RADIUS_KM="10"
```

Use the same key pair for this app. Never publish or share `VAPID_PRIVATE_KEY`. `NOTIFICATION_RADIUS_KM` can be set from `5` to `10`; it defaults to `10` and the server clamps out-of-range values. Users must save an alert location and enable notifications; background push also requires browser permission and an HTTPS site (localhost is allowed for development).

Your existing `.env` already has the Firebase Web App values and VAPID variables. Add `NOTIFICATION_RADIUS_KM="10"`. The Firebase Admin credential path is currently missing: add `GOOGLE_APPLICATION_CREDENTIALS` after downloading the service-account JSON as described above. Restart the development server after editing `.env`.

### Nearby approved-report notifications

When an administrator approves a **missing** report, Reunite adds a detailed alert to every opted-in user inbox whose saved location is within the configured radius. The alert includes the person’s photo, age, gender, last-seen location and time, clothing description, and distance. Browser push also shows the photo when the user has enabled push on a device. The notification history remains available in the app even when browser push is not configured.

To create 20 demo Firebase Authentication accounts and matching Firestore location profiles around Dhaka, add a temporary demo-only password to `.env` (at least six characters):

```dotenv
DEMO_USER_PASSWORD="choose-a-temporary-demo-password"
```

Then run:

```bash
npm run seed:demo-users
```

The demo logins are `demo.neighbor01@reunite.test` through `demo.neighbor20@reunite.test`; all use the password supplied in `DEMO_USER_PASSWORD`. The script requires the Firebase Admin credentials described above. These are test accounts, not real community members. They receive in-app alerts based on their saved sample locations. To test background push, sign in to a demo account on a browser, set a location, enable browser push, and configure `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` in `.env`. Push requires localhost or HTTPS and browser notification permission.

Restart `npm run dev` after changing `.env`. The Firebase project ID and Firestore database ID must match between the web app and Express server.

⸻

💻 3. Step-by-Step VS Code Guide

Step 1: Open the Project in VS Code

1. Download the project folder.
2. Extract/unzip the project folder if necessary.
3. Open VS Code.
4. Select File → Open Folder…
5. Select the Reunite-Missing-Person-Finder project folder.
6. Open the VS Code terminal by using:

Ctrl + ~

Or select:

Terminal → New Terminal

⸻

Step 2: Install Dependencies

Run the following command in the terminal:

npm install

This installs all required packages and dependencies for the project.

⸻

Step 3: Create the .env File

For Windows PowerShell:

Copy-Item .env.example .env

For Git Bash, macOS, or Linux:

cp .env.example .env

This creates the local .env configuration file from .env.example.

Fill in the Firebase values as described in [Firebase Setup](#-2-firebase-setup). Keep the Firebase Admin service-account key out of `.env` values prefixed with `VITE_` and never commit it.

⸻

Step 4: Start the Application

Run:

npm run dev

The development server will start.

Open your browser and visit:

http://localhost:3000

⸻

🗄️ 4. Optional MySQL / XAMPP Setup

If you want to connect the project to MySQL for university demonstration, follow these steps.

Step 1: Start XAMPP

Open the XAMPP Control Panel and start:

* Apache
* MySQL

⸻

Step 2: Open phpMyAdmin

Open your browser and visit:

http://localhost/phpmyadmin

⸻

Step 3: Create the Database

1. Click New from the left sidebar.
2. Enter the database name:

reunite_db

3. Click Create.

⸻

Step 4: Import the Database Schema

1. Select the reunite_db database.
2. Click the Import tab.
3. Click Choose File.
4. Select:

database/schema.sql

from the project folder.
5. Scroll down and click Import.

⸻

Step 5: Configure the Database

Open the project’s .env file and configure the database settings:

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=reunite_db

⸻

Step 6: Start the Application

After configuring MySQL, run:

npm run dev

The application should connect to the MySQL database using the configured environment variables.

⸻

🛠️ 5. Troubleshooting

### Firebase `auth/unauthorized-domain`

Open **Firebase Console → Authentication → Settings → Authorized domains** and add the hostname shown in your browser address bar (usually `localhost`). Do not include the protocol or port. This is required for Google popup/redirect authentication.

### Firebase sign-up or sign-in returns HTTP 400

Confirm **Email/Password** is enabled under **Authentication → Sign-in method** for the same project used by the app. If `.env` has no `VITE_FIREBASE_PROJECT_ID`, the app uses the project in `firebase-applet-config.json`. The Authentication request's Network response contains the specific Firebase error code.

PowerShell Script Disabled Error

If PowerShell shows a script execution policy error, run:

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

Then run:

npm run dev

again.

⸻

Port 3000 Is Already in Use

If port 3000 is already being used by another application:

1. Close the application using port 3000, or
2. Change the development server port in the project’s configuration.

Depending on the project configuration, this may be located in:

package.json

or:

vite.config.ts

After changing the port, start the application again:

npm run dev

⸻

📌 Project Overview

Reunite – Missing Person Finder is a university Software Engineering project focused on helping families, guardians, and volunteers report and track missing-person cases.

The system provides functionality for:

* Reporting missing persons
* Reporting found persons
* Searching for cases
* Tracking reports
* Administrator verification
* Case status management
* User management
* Reuniting a missing person with their family or guardian
* Emergency helpline integration

The application is designed to provide a centralized platform where users can submit and manage missing-person information while administrators verify and manage reported cases.

⸻

👥 User Roles

System Admin

The administrator can:

* Review pending reports
* Approve reports
* Reject reports
* Change case status
* View users
* Manage reported cases

Guardian / User

A guardian or regular user can:

* Submit missing-person reports
* Submit found-person reports
* Edit reports
* Track cases
* Mark a person as reunited

Volunteer

A volunteer can:

* Submit reports
* Track reported cases
* Help provide information about missing or found persons

⸻

🔐 Security and Configuration

Environment variables should be stored in the .env file and should not be committed to GitHub.

Make sure .env is included in .gitignore:

.env

The .env.example file can be committed to GitHub because it is intended to provide the required configuration structure without exposing private credentials.

⸻

📁 Recommended Project Structure

A typical project structure should look similar to:

Reunite-Missing-Person-Finder/
│
├── database/
│   └── schema.sql
│
├── public/
│
├── src/
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── vite.config.ts

The exact structure may vary depending on the implementation.

⸻

🚀 Running the Project

For a quick demonstration:

npm install

Then configure Firebase using the [Firebase Setup](#-2-firebase-setup) steps and create `.env`:

cp .env.example .env

or, on Windows PowerShell:

Copy-Item .env.example .env

Finally:

npm run dev

Open:

http://localhost:3000

and register a Firebase account, verify its email, then sign in. You can also use **Continue with Google** if Google sign-in is enabled.

⸻

🎯 Project Goal

The main goal of Reunite – Missing Person Finder is to provide a simple and organized web-based platform that can help families, guardians, volunteers, and administrators manage missing-person cases and support the process of safely reuniting missing people with their families.

---

## 🎞️ Claude Brief: Create a Feature Demonstration Presentation

Give Claude this complete README together with every image in `presentation_screenshots/`, then ask it to create a polished PowerPoint presentation about this project. The screenshots are genuine captures from the running application and should be used as the visual reference for the presentation.

### Instructions for Claude

```text
Create a professional PowerPoint feature demonstration for Reunite – Missing Person Finder using this README and the supplied images from presentation_screenshots/.

Organize the presentation in this sequence:
1. Project overview
2. Main user-facing features
3. Core user workflows
4. Advanced location and notification features
5. Administrator features
6. Technology and architecture
7. Conclusion

Keep slide text concise and presentation-friendly. For each major feature, include a short description, its user benefit, and a brief presenter note. Use the supplied real screenshots wherever they match the feature.

Some application screens could not be captured because a signed-in user or administrator session was unavailable. For those remaining slides, infer a visual treatment from the supplied real screenshots and the feature descriptions in this README. Any inferred screen must be clearly labeled “Conceptual mockup” or “Illustration”; do not describe it as an actual application screenshot. Do not invent additional working features, data, integrations, or completed workflows.

Verified screenshots supplied:
- 01-home.png: public home page and current report summary
- 02-search.png: public case directory and search filters
- 03-sign-in.png: account sign-in dialog
- 04-registration.png: account registration dialog
- 07-admin-sign-in.png: administrator sign-in screen
- 08-case-details.png: public case details and report location map
- 09-printable-poster.png: printable missing-person poster

Verified major features:
- Public home page with recent reports, case counts, quick search, and missing/found report entry points
- Public case directory with text and location search, and filters for report type, status, gender, and age group
- Case detail view with photo, report details, contact information, and a map when coordinates are available
- Printable missing-person poster
- Firebase user registration/sign-in with email verification, Google sign-in, and password reset; administrator access is role-checked separately
- Missing/found report submission, with missing reports requiring map coordinates and administrator review
- User dashboard for viewing and tracking the signed-in user's own reports
- Saved location preferences using map selection, address lookup, or browser GPS
- Nearby in-app alerts after an administrator approves a missing-person report; opted-in users within the configured 5–10 km radius are matched
- Optional browser push through Web Push/VAPID when configured and enabled by the user
- Admin tools for reviewing pending reports, approving or rejecting cases, changing report status, viewing reports and users, and viewing Firebase system configuration
- OpenStreetMap maps and Nominatim address lookup through the Express API

Technology facts:
- Frontend: React 19, TypeScript, Vite, Tailwind CSS
- Active identity and primary data store: Firebase Authentication and Cloud Firestore, protected with Firestore Rules
- Server: Node.js and Express, using Firebase Admin SDK for verified server-side notification operations
- Maps: Leaflet/React Leaflet, OpenStreetMap tiles, Nominatim geocoding
- Optional background notifications: Web Push, VAPID, browser Push API, and a service worker

Accuracy notes:
- The active application uses Firebase Authentication and Cloud Firestore. MySQL schema and SQL/JWT controllers are legacy project files, not the active report/authentication path.
- There is no separate Volunteer account role in the active role model; the active roles are user and admin.
- The edit-report interface is present, but its save action calls an Express route that is not mounted in the active server. Do not present editing as a verified working feature.
- The screenshots show the Firebase project's data as it appeared during capture. Do not invent more realistic case data or silently alter the supplied screenshots.
```

### Screenshot files

The genuine application screenshots are in [`presentation_screenshots/`](presentation_screenshots/). Use the filenames listed above to identify each image. Screens that were not captured may be represented with clearly labeled conceptual illustrations in the PowerPoint, based on the verified feature descriptions above.
