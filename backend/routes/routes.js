const express = require("express");
const router = express.Router();

const { sql, poolPromise } = require("../db");

// GET /api/routes
router.get("/", async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        r.route_id,
        r.route_name,
        r.start_stop_id,
        startStop.stop_name AS start_stop_name,
        r.end_stop_id,
        endStop.stop_name AS end_stop_name,
        r.estimated_duration_min
      FROM ROUTES r
      INNER JOIN STOPS startStop ON r.start_stop_id = startStop.stop_id
      INNER JOIN STOPS endStop ON r.end_stop_id = endStop.stop_id
      ORDER BY r.route_id;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/routes error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load routes from database"
    });
  }
});

// POST /api/routes
router.post("/", async (req, res) => {
  try {
    const {
      route_name,
      start_stop_id,
      end_stop_id,
      estimated_duration_min
    } = req.body;

    if (!route_name || !start_stop_id || !end_stop_id) {
      return res.status(400).json({
        error: "route_name, start_stop_id and end_stop_id are required"
      });
    }

    const pool = await poolPromise;

    const result = await pool.request()
      .input("route_name", sql.NVarChar(100), route_name)
      .input("start_stop_id", sql.Int, start_stop_id)
      .input("end_stop_id", sql.Int, end_stop_id)
      .input("estimated_duration_min", sql.Int, estimated_duration_min || null)
      .query(`
        INSERT INTO ROUTES 
        (route_name, start_stop_id, end_stop_id, estimated_duration_min)
        OUTPUT INSERTED.*
        VALUES 
        (@route_name, @start_stop_id, @end_stop_id, @estimated_duration_min);
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("POST /api/routes error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to create route"
    });
  }
});

module.exports = router;