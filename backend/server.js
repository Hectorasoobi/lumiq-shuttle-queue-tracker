const express = require("express");
const cors = require("cors");
require("dotenv").config();

const stopsRoutes = require("./routes/stops");
const routesRoutes = require("./routes/routes");
const schedulesRoutes = require("./routes/schedules");
const feedbackRoutes = require("./routes/feedback");
const ratingsRoutes = require("./routes/ratings");
const liveStatusRoutes = require("./routes/liveStatus");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "LumiQ backend is running"
  });
});

app.get("/api/notifications", async (req, res) => {
  try {
    const { poolPromise } = require("./db");
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT *
      FROM NOTIFICATIONS;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/notifications error:");
    console.error(err);
    res.status(500).json({ error: "Failed to load notifications" });
  }
});

app.post("/api/notifications", async (req, res) => {
  try {
    const { sql, poolPromise } = require("./db");
    const pool = await poolPromise;

    const { user_id, shuttle_id, message } = req.body;

    const result = await pool.request()
      .input("user_id", sql.Int, user_id || null)
      .input("shuttle_id", sql.Int, shuttle_id || 1)
      .input("message", sql.NVarChar(500), message || "LumiQ queue notification triggered.")
      .query(`
        INSERT INTO NOTIFICATIONS
        (user_id, shuttle_id, message)
        OUTPUT INSERTED.*
        VALUES
        (@user_id, @shuttle_id, @message);
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("POST /api/notifications error:");
    console.error(err);
    res.status(500).json({ error: "Failed to create notification" });
  }
});

app.get("/api/analytics/summary", async (req, res) => {
  try {
    const { poolPromise } = require("./db");
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM CAMERAS WHERE status = 'active') AS active_cameras,
        (SELECT COUNT(*) FROM SENSORS WHERE status = 'active') AS active_sensors,
        (SELECT ISNULL(AVG(CAST(detected_count AS FLOAT)), 0) FROM CAMERA_DATA) AS avg_camera_count,
        (SELECT ISNULL(AVG(CAST(queue_count AS FLOAT)), 0) FROM SENSOR_DATA) AS avg_sensor_count,
        (SELECT ISNULL(AVG(CAST(confidence AS FLOAT)), 0) FROM SENSOR_DATA) AS avg_sensor_confidence,
        (SELECT ISNULL(AVG(CAST(avg_queue AS FLOAT)), 0) FROM HISTORICAL_DATA) AS avg_historical_queue;
    `);

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("GET /api/analytics/summary error:");
    console.error(err);
    res.status(500).json({ error: "Failed to load analytics summary" });
  }
});

app.get("/api/analytics/sources", async (req, res) => {
  try {
    const { poolPromise } = require("./db");
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT
        'camera' AS source_type,
        c.camera_id AS source_id,
        c.location AS source_name,
        st.stop_name,
        c.camera_type AS source_detail,
        c.model,
        c.status
      FROM CAMERAS c
      LEFT JOIN STOPS st ON c.stop_id = st.stop_id

      UNION ALL

      SELECT
        'sensor' AS source_type,
        s.sensor_id AS source_id,
        s.sensor_type AS source_name,
        st.stop_name,
        s.sensor_type AS source_detail,
        NULL AS model,
        s.status
      FROM SENSORS s
      LEFT JOIN STOPS st ON s.stop_id = st.stop_id

      ORDER BY source_type, source_id;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/analytics/sources error:");
    console.error(err);
    res.status(500).json({ error: "Failed to load data sources" });
  }
});

app.get("/api/analytics/camera-data", async (req, res) => {
  try {
    const { poolPromise } = require("./db");
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT
        cd.*,
        c.location,
        sh.shuttle_name
      FROM CAMERA_DATA cd
      LEFT JOIN CAMERAS c ON cd.camera_id = c.camera_id
      LEFT JOIN SHUTTLES sh ON cd.shuttle_id = sh.shuttle_id
      ORDER BY cd.camera_id DESC;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/analytics/camera-data error:");
    console.error(err);
    res.status(500).json({ error: "Failed to load camera data" });
  }
});

app.get("/api/analytics/sensor-data", async (req, res) => {
  try {
    const { poolPromise } = require("./db");
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT
        sd.*,
        s.sensor_type,
        st.stop_name
      FROM SENSOR_DATA sd
      LEFT JOIN SENSORS s ON sd.sensor_id = s.sensor_id
      LEFT JOIN STOPS st ON s.stop_id = st.stop_id
      ORDER BY sd.sensor_id DESC;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/analytics/sensor-data error:");
    console.error(err);
    res.status(500).json({ error: "Failed to load sensor data" });
  }
});

app.get("/api/analytics/historical-data", async (req, res) => {
  try {
    const { poolPromise } = require("./db");
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT
        hd.history_id,
        hd.shuttle_id,
        sh.shuttle_name,
        hd.stop_id,
        st.stop_name,
        hd.route_id,
        r.route_name,
        hd.avg_queue,
        hd.peak_hour,
        hd.time_slot,
        hd.day_type
      FROM HISTORICAL_DATA hd
      LEFT JOIN SHUTTLES sh ON hd.shuttle_id = sh.shuttle_id
      LEFT JOIN STOPS st ON hd.stop_id = st.stop_id
      LEFT JOIN ROUTES r ON hd.route_id = r.route_id
      ORDER BY hd.history_id DESC;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/analytics/historical-data error:");
    console.error(err);
    res.status(500).json({ error: "Failed to load historical data" });
  }
});

app.use("/api/stops", stopsRoutes);
app.use("/api/routes", routesRoutes);
app.use("/api/schedules", schedulesRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/ratings", ratingsRoutes);
app.use("/api/live-status", liveStatusRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`LumiQ backend running on http://localhost:${PORT}`);
});