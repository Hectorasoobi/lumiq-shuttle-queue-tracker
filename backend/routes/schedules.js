const express = require("express");
const router = express.Router();

const { sql, poolPromise } = require("../db");

// GET /api/schedules
router.get("/", async (req, res) => {
  try {
    const { routeId } = req.query;

    const pool = await poolPromise;
    const request = pool.request();

    let whereClause = "WHERE s.is_active = 1";

    if (routeId) {
      request.input("routeId", sql.Int, Number(routeId));
      whereClause += " AND s.route_id = @routeId";
    }

    const result = await request.query(`
      SELECT 
        s.schedule_id,
        s.shuttle_id,
        sh.shuttle_name,
        sh.plate_number,
        sh.capacity,
        sh.is_paid,
        s.route_id,
        r.route_name,
        CONVERT(VARCHAR(5), s.departure_time, 108) AS departure_time,
        s.days_active,
        s.is_active,
        r.estimated_duration_min
      FROM SCHEDULES s
      INNER JOIN SHUTTLES sh ON s.shuttle_id = sh.shuttle_id
      INNER JOIN ROUTES r ON s.route_id = r.route_id
      ${whereClause}
      ORDER BY s.route_id, s.departure_time;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/schedules error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load schedules from database"
    });
  }
});

// POST /api/schedules
router.post("/", async (req, res) => {
  try {
    const {
      shuttle_id,
      route_id,
      departure_time,
      days_active,
      is_active
    } = req.body;

    if (!shuttle_id || !route_id || !departure_time) {
      return res.status(400).json({
        error: "shuttle_id, route_id and departure_time are required"
      });
    }

    const pool = await poolPromise;

    const result = await pool.request()
      .input("shuttle_id", sql.Int, shuttle_id)
      .input("route_id", sql.Int, route_id)
      .input("departure_time", sql.VarChar(8), departure_time)
      .input("days_active", sql.NVarChar(20), days_active || "Mon-Fri")
      .input("is_active", sql.Bit, is_active === undefined ? true : is_active)
      .query(`
        INSERT INTO SCHEDULES 
        (shuttle_id, route_id, departure_time, days_active, is_active)
        OUTPUT INSERTED.*
        VALUES 
        (@shuttle_id, @route_id, CAST(@departure_time AS TIME), @days_active, @is_active);
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("POST /api/schedules error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to create schedule"
    });
  }
});

module.exports = router;