const express = require("express");
const router = express.Router();

const { poolPromise } = require("../db");

router.get("/", async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        stop_id,
        stop_name,
        latitude,
        longitude,
        campus_zone
      FROM STOPS
      ORDER BY stop_id;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/stops error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load stops from database"
    });
  }
});

module.exports = router;
