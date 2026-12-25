const express = require("express");
const router = express.Router();

const { sql, poolPromise } = require("../db");

function getDensityState(queueCount) {
  if (queueCount <= 5) return "very low";
  if (queueCount <= 15) return "low";
  if (queueCount <= 30) return "medium";
  if (queueCount <= 50) return "high";
  return "very high";
}

// GET /api/live-status
// Tüm canlı shuttle durumlarını getirir.
router.get("/", async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        ls.status_id,
        ls.shuttle_id,
        sh.shuttle_name,
        sh.capacity,
        ls.queue_count,
        ls.available_seats,
        ls.density_state,
        ls.updated_at
      FROM LIVE_STATUS ls
      INNER JOIN SHUTTLES sh ON ls.shuttle_id = sh.shuttle_id
      ORDER BY ls.updated_at DESC;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/live-status error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load live status"
    });
  }
});

// GET /api/live-status/:shuttleId
// Belirli shuttle'ın canlı durumunu getirir.
router.get("/:shuttleId", async (req, res) => {
  try {
    const shuttleId = Number(req.params.shuttleId);

    const pool = await poolPromise;

    const result = await pool.request()
      .input("shuttleId", sql.Int, shuttleId)
      .query(`
        SELECT 
          ls.status_id,
          ls.shuttle_id,
          sh.shuttle_name,
          sh.capacity,
          ls.queue_count,
          ls.available_seats,
          ls.density_state,
          ls.updated_at
        FROM LIVE_STATUS ls
        INNER JOIN SHUTTLES sh ON ls.shuttle_id = sh.shuttle_id
        WHERE ls.shuttle_id = @shuttleId;
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        error: "Live status not found"
      });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("GET /api/live-status/:shuttleId error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load live status"
    });
  }
});

// POST /api/live-status/:shuttleId
// Admin panelden queue değerini günceller.
router.post("/:shuttleId", async (req, res) => {
  try {
    const shuttleId = Number(req.params.shuttleId);
    const { queue_count, capacity } = req.body;

    if (queue_count === undefined) {
      return res.status(400).json({
        error: "queue_count is required"
      });
    }

    const queueCount = Number(queue_count);
    const shuttleCapacity = Number(capacity || 40);
    const availableSeats = Math.max(0, shuttleCapacity - queueCount);
    const densityState = getDensityState(queueCount);

    const pool = await poolPromise;

    await pool.request()
      .input("shuttleId", sql.Int, shuttleId)
      .input("queueCount", sql.Int, queueCount)
      .input("availableSeats", sql.Int, availableSeats)
      .input("densityState", sql.NVarChar(20), densityState)
      .query(`
        IF EXISTS (SELECT 1 FROM LIVE_STATUS WHERE shuttle_id = @shuttleId)
        BEGIN
          UPDATE LIVE_STATUS
          SET 
            queue_count = @queueCount,
            available_seats = @availableSeats,
            density_state = @densityState,
            updated_at = GETDATE()
          WHERE shuttle_id = @shuttleId;
        END
        ELSE
        BEGIN
          INSERT INTO LIVE_STATUS
          (shuttle_id, queue_count, available_seats, density_state)
          VALUES
          (@shuttleId, @queueCount, @availableSeats, @densityState);
        END
      `);

    res.json({
      shuttle_id: shuttleId,
      queue_count: queueCount,
      available_seats: availableSeats,
      density_state: densityState
    });
  } catch (err) {
    console.error("POST /api/live-status/:shuttleId error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to update live status"
    });
  }
});

module.exports = router;