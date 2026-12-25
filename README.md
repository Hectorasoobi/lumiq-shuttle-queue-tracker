# LumiQ: Campus Shuttle Queue Tracker

LumiQ answers one question for students waiting at a campus shuttle stop: **how long is the queue, and will I get a seat?** It combines three signals (camera, infrared counter and student reports) into one estimate and shows how much that estimate can be trusted.

We built it as a three-person team for the *Database Systems and Applications* course at Işık University in spring 2026.

![The web client: sign-in, live queue on a rainy day, analytics, crowd report and admin panel](docs/web-client.jpg)

## How it works

```mermaid
flowchart LR
  C["Camera count"] --> E["Weighted estimate<br/>+ confidence"]
  S["IR counter"] --> E
  F["Student reports"] --> E
  E --> H["Queue, free seats,<br/>next shuttle"]
  W["Web client"] <--> A["REST API<br/>Node.js + Express"]
  A <--> D[("SQL Server<br/>15 tables")]
```

- **Queue estimate:** `0.45 × camera + 0.35 × sensor + 0.20 × student reports`
- **Confidence:** starts at 98% and drops as the sources disagree, so a broken camera shows up as low confidence and not as a wrong number
- **Density levels:** very low, low, medium, high and very high, each with its own color and icon

## What is in the repository

| Folder | What it is | Built with |
|---|---|---|
| [`mobile/`](mobile) | The app: live queue, route map, analytics, crowd reports, admin screen | React Native, Expo Router, TypeScript |
| [`web/`](web) | A phone-sized web client connected to the API, with dark mode and weather effects | HTML, CSS, JavaScript |
| [`backend/`](backend) | REST API with parameterised queries and connection pooling | Node.js, Express, `mssql` |
| [`database/`](database) | Schema, sample data and the login the API uses | SQL Server (T-SQL) |

![The mobile app: home, analytics and report screens](docs/mobile-app.jpg)

## Database

Fifteen tables cover the network (stops, routes, shuttles, schedules), the devices and their readings, the students' input, and the live and historical queue data.

```mermaid
erDiagram
  STOPS ||--o{ ROUTES : "start / end"
  ROUTES ||--o{ SHUTTLES : serves
  ROUTES ||--o{ SCHEDULES : has
  SHUTTLES ||--o{ SCHEDULES : runs
  STOPS ||--o{ CAMERAS : has
  STOPS ||--o{ SENSORS : has
  CAMERAS ||--o{ CAMERA_DATA : records
  SENSORS ||--o{ SENSOR_DATA : records
  SHUTTLES ||--|| LIVE_STATUS : "current queue"
  SHUTTLES ||--o{ HISTORICAL_DATA : "past queues"
  USERS ||--o{ USER_FEEDBACK : reports
  USERS ||--o{ USER_RATINGS : rates
  USERS ||--o{ NOTIFICATIONS : receives
  SHUTTLES ||--o{ USER_FEEDBACK : about
  SHUTTLES ||--o{ USER_RATINGS : about
```

The 15th table, `ERRORS`, logs device problems and stands on its own.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Is the server up? |
| GET | `/api/stops` | Shuttle stops |
| GET, POST | `/api/routes`, `/api/schedules` | Routes and departure times |
| GET | `/api/live-status`, `/api/live-status/:shuttleId` | Current queue per shuttle |
| POST | `/api/live-status/:shuttleId` | Update the queue from the admin panel |
| GET, POST | `/api/feedback`, `/api/ratings`, `/api/notifications` | Student reports, ratings and alerts |
| GET | `/api/ratings/summary` | Average rating |
| GET | `/api/analytics/...` | `summary`, `sources`, `camera-data`, `sensor-data`, `historical-data` |

## Run it

**Mobile app** (works on its own, no database needed)

```bash
cd mobile
npm install
npx expo start
```

**API, database and web client**

1. In SQL Server, run `database/01_schema.sql` and `database/02_seed.sql`. Set a password in `database/03_app_login.sql` and run it.
2. Copy `backend/.env.example` to `backend/.env` and fill in the same password.
3. Start the API, then open `web/index.html` in a browser:

```bash
cd backend
npm install
npm start
```

## Scope

This is a course prototype. No camera or sensor was installed: the readings come from the sample data, the admin panel or a small simulation in the mobile app. The mobile app keeps its data on the phone and does not call the API yet, and the sign-in screen is a design mock-up without real accounts.

**My part:** interface design, database design, and the budget and feasibility study.
