# Nirapod

![CI](https://github.com/tanvirreza06/Nirapod-Application/actions/workflows/ci.yml/badge.svg)

An SOS and live location sharing app for women's safety, built for Bangladesh (emergency number: 999). It runs in the browser and as an Android app.

One tap sends an alert with a live tracking link to trusted contacts. Contacts open the link and watch her move on a map in real time. No login is needed to view the link.

## Live demo

- App: https://nirapod-application.vercel.app
- API docs (Swagger): https://nirapod-application.onrender.com/api/docs
- Android app (APK): https://github.com/tanvirreza06/Nirapod-Application/releases/latest/download/Nirapod.apk

The backend runs on a free plan, so the first request after a long idle time can take up to a minute.

## How a visitor uses it

1. The landing page explains what Nirapod is, how it works step by step, what each feature does and where it stops working.
2. The visitor creates an account, adds trusted contacts and sets a safety PIN.
3. In an emergency, one SOS press (or a shake, or an expired safety timer) alerts the contacts.

## Features

- Sign up and login with JWT, passwords and PIN stored as bcrypt hashes
- Editable profile: change name, email and phone, change password (needs the current password) and change safety PIN (needs the current PIN)
- Trusted contacts (up to 5) with phone, email and Telegram. A contact can join Telegram alerts with an invite link, no ID needed
- SOS button: starts an event and sends a unique tracking link to contacts by Telegram and by email
- Live GPS: the phone sends its location every 5 seconds, the tracking page updates on the map and draws the route
- End an SOS only with the safety PIN
- Shake detection: 3 hard shakes start a 10 second countdown, and only the correct PIN cancels it. In the Android app this also works when the screen is locked
- Safety timer (dead man's switch): if she does not confirm with her PIN in time, the server alerts her contacts with the place where the timer was started
- Heartbeat monitoring: if location signals stop for 60 seconds during an SOS, the server alerts contacts with her last known location
- Call 999 button on the SOS page
- Tracking links expire after 24 hours
- Light and dark theme, remembered in the browser

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React (Vite), React Router, Leaflet, OpenStreetMap |
| Android | Capacitor 8, native foreground service (Java) for shake detection, background geolocation plugin |
| Backend | Node.js, Express, JWT, bcryptjs |
| Database | MySQL 8 (local and Docker), TiDB Cloud Starter (deployed) |
| Alerts | Telegram Bot API (with webhook for invite links), Brevo email API (HTTPS) |
| Testing | Jest, Supertest |
| Code quality | ESLint |
| API docs | Swagger (OpenAPI 3) |
| DevOps | Git, GitHub Actions, Docker, docker-compose |
| Hosting | Vercel (frontend), Render (backend), TiDB Cloud (database), UptimeRobot (keep-alive) |

## Architecture

```
Browser / Android app -> Vercel (React app)
                            |  /api/*  (rewrite)
                            v
                        Render (Express API) -> TiDB Cloud (MySQL)
                            |
                            +-> Telegram Bot API, Brevo email API
                            ^
Telegram (contact presses Start) -> /api/telegram/webhook

UptimeRobot -> Render /api/health every 5 minutes
```

The frontend calls relative `/api/...` paths. In development, Vite proxies them to the backend. On Vercel, a rewrite in `frontend/vercel.json` forwards them to the Render backend.

The Android app is a Capacitor wrapper that loads the live site, plus a native part: `ShakeService` reads the accelerometer in a foreground service, and `ShakePlugin` connects it to the web page.

## Project structure

```
backend/     Express API, routes, middleware, tests, Dockerfile
frontend/    React app, Dockerfile, vercel.json, android/ (Capacitor project)
database/    schema.sql (all tables)
.github/     GitHub Actions workflow (CI)
docker-compose.yml
```

## Run locally

You need Node.js 22, MySQL 8 and Git.

### 1. Database

Open MySQL and run:

```sql
CREATE DATABASE nirapod;
```

Then run `database/schema.sql` to create the tables.

### 2. Backend

```
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your own values:

- `DB_PASSWORD`: your MySQL password
- `JWT_SECRET`: any long random text
- `TELEGRAM_BOT_TOKEN`: create a bot with BotFather on Telegram
- `TELEGRAM_WEBHOOK_SECRET`: any long random text, used to check that webhook requests really come from Telegram
- `TELEGRAM_BOT_USERNAME`: optional, the bot username without `@`
- `BREVO_API_KEY` and `EMAIL_FROM`: a Brevo API key (free plan) and the sender email you verified in Brevo
- `FRONTEND_URL`: the address contacts open from alerts (`http://localhost:5173` locally)
- `DB_PORT` and `DB_SSL`: only change these for a cloud database (for example `4000` and `true`)

Start the server:

```
npm run dev
```

The API runs on http://localhost:5000.

### 3. Frontend

```
cd frontend
npm install
npm run dev
```

The app runs on http://localhost:5173. Vite proxies `/api` to http://localhost:5000.

### 4. Telegram alerts

Telegram does not allow a bot to message someone who has not started it, so each contact must connect once. There are two ways:

- **Invite link (recommended):** in Contacts, tick "Invite this person on Telegram" and send the link to the contact. When they open it and press Start, the bot saves their chat ID automatically. The Contacts page updates by itself.
- **Manual ID:** the contact presses Start on the bot, then finds their numeric ID with @userinfobot, and you type it into the Telegram ID box.

The invite link needs a webhook, so the backend must be reachable from the internet (the deployed Render address works). After you deploy the backend and set `TELEGRAM_WEBHOOK_SECRET`, register the webhook once:

```
cd backend
node scripts/setTelegramWebhook.js https://your-backend-address
```

It should print `Webhook was set`. Locally, use the manual ID method, or a tunnel such as ngrok.

### 5. Email alerts

Emails are sent through the Brevo HTTPS API, so they work on the free Render plan (which blocks SMTP). Create a Brevo account, make an API key with "Transactional email" access, and verify your sender email. Brevo blocks unknown IP addresses by default; Render has no fixed IP, so turn off "Authorised IPs" blocking for API keys in Brevo security settings. The first alert email can land in the spam folder.

## Run with Docker

Create a `.env` file in the main folder (next to `docker-compose.yml`) with:

```
DB_PASSWORD=your_mysql_password
```

Make sure `backend/.env` exists too, then run:

```
docker compose up --build
```

This starts MySQL, the backend (port 5000) and the frontend (port 5173). The database tables are created automatically from `database/schema.sql`.

## Build the Android app

You need Android Studio and a phone with USB debugging.

```
cd frontend
npm install
npx cap sync android
```

Open `frontend/android` in Android Studio and press Run. On the phone, open Settings, Apps, Nirapod and:

1. Allow notifications.
2. Set battery to Unrestricted (some phones, such as Xiaomi, Oppo and Vivo, also need Autostart).
3. Allow location all the time.

Then log in, press "Turn on shake protection" and shake the phone three times, even with the screen locked.

To share the app, build a release APK, name the file `Nirapod.apk` and attach it to a new GitHub Release. The download link above always points to the latest release.

## Deployment

1. Database: create a free TiDB Cloud Starter instance, then run `database/schema.sql` in its SQL editor.
2. Backend: create a Render web service from this repo with Root Directory `backend` (it uses the Dockerfile). Set the environment variables from `backend/.env.example`, with `DB_SSL=true`, `DB_PORT=4000` and `FRONTEND_URL` set to the Vercel address.
3. Telegram webhook: run `node scripts/setTelegramWebhook.js https://your-render-address` once, from the `backend` folder with the same `.env` values.
4. Frontend: import the repo in Vercel with Root Directory `frontend`. Put the Render address in `frontend/vercel.json`.
5. Keep-alive: add an UptimeRobot HTTP monitor for `/api/health` with a 5 minute interval, so the free Render service does not sleep and the safety timer and heartbeat checks keep running.

## Tests and code quality

```
cd backend
npm test
npm run lint
```

The tests check that every protected route (contacts, contact invite, SOS, profile and others) refuses requests without a login token, that the Telegram webhook refuses requests without the secret, and that sign up and login validate their input.

GitHub Actions runs lint and tests for the backend, and lint and build for the frontend, on every push to `main` and on pull requests.

## API documentation

Open `/api/docs` on the backend (http://localhost:5000/api/docs locally). Log in from the page, copy the token, press Authorize, and you can try every endpoint, including the profile endpoints (`/api/profile`, `/api/profile/password`, `/api/profile/pin`) and the Telegram invite endpoint (`/api/contacts/{id}/invite`).

## Limitations

- Shake detection while the screen is locked works only in the Android app, and needs notification permission, "Unrestricted" battery and location "all the time". Some phone makers stop background apps anyway, so test on the phone you will use. In a browser, shake detection needs the screen open.
- There is no iPhone app.
- No app can stop someone from switching off a phone. Nirapod handles this by detecting the lost signal and alerting contacts, not by blocking the power button.
- Phone motion sensors need HTTPS in the browser, so browser shake detection works on the deployed app but not on plain `http://` addresses.
- The free Render plan puts the server to sleep after 15 minutes without requests. The keep-alive monitor handles this, but the first request after a deploy can be slow.
- Brevo's free plan allows 300 emails a day, and the first alert email can go to the spam folder. Telegram alerts are the fastest channel.
- A contact must press Start on the Telegram bot once (the invite link makes this one tap). Without it, Telegram does not let the bot message them.
- Updates need an internet connection. If the signal drops, contacts see the last known place.
- SMS is not free, so Telegram and email are the alert channels.
- Nirapod supports emergency services and does not replace them. In danger, call 999.

## Privacy

- Passwords and PINs are stored only as bcrypt hashes
- The public tracking API returns only a name, status and locations, never contact details
- Tracking links are random, hard to guess, and expire after 24 hours
- Telegram invite codes are random and hard to guess
- Location is shared only while an SOS or a safety-timer alert is active
- The database removes a user's contacts, SOS events and locations when the user is deleted (`ON DELETE CASCADE`); an account deletion button in the app is future work

## Future work

- Lock the PIN after repeated wrong attempts
- Account deletion button in the app
- iPhone app
- SMS alerts through a local gateway
- Community map of unsafe areas
- Smartwatch or wearable button

## Team

| Name | Role | Responsibilities |
| --- | --- | --- |
| Tanvir Reza | Full-Stack Developer | React frontend, Express API, Android wrapper and shake service, TiDB database, CI/CD and deployment |