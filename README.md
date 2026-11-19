# LumiQ — Campus Shuttle Queue Tracker

System architecture and engineering specification for a real-time campus shuttle queue monitoring mobile application integrating live camera stream processing, relational SQL database design, and commuter-focused UI/UX workflows.

---

## 1. System Architecture Overview

```mermaid
flowchart LR
  A["Station Live Camera Feed"] --> B["Queue Detection & Density Estimator"]
  B --> C["SQL Server Backend & Telemetry API"]
  C --> D["LumiQ Mobile Client (iOS / Android)"]
```

- **Edge / Video Ingestion:** Captures real-time frame snapshots from designated shuttle stop cameras without storing personally identifiable rider data.
- **Backend & Persistence:** Logs timestamped queue metrics, shuttle dispatch intervals, and station capacity status in a normalized relational SQL database.
- **Mobile Presentation Layer:** Delivers live wait-time estimates, occupancy indicators, and route schedules to commuters.

---

## 2. Live Camera Stream Queue Detection Workflow

1. **Stream Acquisition:** Connects to station-mounted IP camera feeds over campus network transport.
2. **Region-of-Interest (ROI) Filtering:** Restricts frame analysis strictly to the boarding lane queue zone.
3. **Count & Wait-Time Estimation:** Computes estimated passenger count and boarding wait time against shuttle seating capacity.
4. **Status Publication:** Pushes low-latency queue state updates (`Low`, `Moderate`, `High`) to connected mobile clients.

---

## 3. Relational Database Schema Overview

| Table | Key Columns | Purpose |
| :--- | :--- | :--- |
| `Stations` | `station_id`, `name`, `camera_stream_url`, `capacity_threshold` | Defines campus shuttle stops and camera endpoints |
| `Shuttles` | `shuttle_id`, `route_code`, `seat_capacity`, `active_status` | Tracks active fleet vehicles and capacity |
| `QueueSnapshots` | `snapshot_id`, `station_id`, `estimated_count`, `wait_minutes`, `captured_at` | Stores time-series queue density and wait estimates |
| `Schedules` | `schedule_id`, `route_code`, `departure_time`, `day_type` | Maintains weekday/weekend shuttle departure timetables |

---

## 4. Mobile UI/UX Modules

- **Live Queue Dashboard:** Displays real-time queue length badges, estimated wait minutes, and next shuttle arrival countdown.
- **Camera Preview Card:** Optional privacy-safe station status view with live congestion level indicators.
- **Route & Timetable Explorer:** Filterable schedule view by campus stop, departure window, and peak-hour alerts.
