const express = require("express");
const router = express.Router();

const { sql, poolPromise } = require("../db");

// GET /api/ratings
// Tüm shuttle rating kayıtlarını getirir.
router.get("/", async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        ur.rating_id,
        ur.user_id,
        u.full_name,
        ur.shuttle_id,
        sh.shuttle_name,
        ur.score,
        ur.comment,
        ur.submitted_at
      FROM USER_RATINGS ur
      INNER JOIN USERS u ON ur.user_id = u.user_id
      INNER JOIN SHUTTLES sh ON ur.shuttle_id = sh.shuttle_id
      ORDER BY ur.submitted_at DESC;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/ratings error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load ratings"
    });
  }
});

// GET /api/ratings/summary
// Ortalama puan ve toplam yorum sayısı.
router.get("/summary", async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        ISNULL(AVG(CAST(score AS FLOAT)), 0) AS average_score,
        COUNT(*) AS rating_count
      FROM USER_RATINGS;
    `);

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("GET /api/ratings/summary error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load rating summary"
    });
  }
});

// GET /api/ratings/shuttle/:shuttleId
// Belirli shuttle için rating özeti.
router.get("/shuttle/:shuttleId", async (req, res) => {
  try {
    const shuttleId = Number(req.params.shuttleId);

    const pool = await poolPromise;

    const result = await pool.request()
      .input("shuttleId", sql.Int, shuttleId)
      .query(`
        SELECT 
          shuttle_id,
          ISNULL(AVG(CAST(score AS FLOAT)), 0) AS average_score,
          COUNT(*) AS rating_count
        FROM USER_RATINGS
        WHERE shuttle_id = @shuttleId
        GROUP BY shuttle_id;
      `);

    if (result.recordset.length === 0) {
      return res.json({
        shuttle_id: shuttleId,
        average_score: 0,
        rating_count: 0
      });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("GET /api/ratings/shuttle/:shuttleId error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load shuttle rating"
    });
  }
});

// POST /api/ratings
// Yeni shuttle rating ekler.
router.post("/", async (req, res) => {
  try {
    const {
      user_id,
      shuttle_id,
      score,
      comment
    } = req.body;

    if (!user_id || !shuttle_id || !score) {
      return res.status(400).json({
        error: "user_id, shuttle_id and score are required"
      });
    }

    if (score < 1 || score > 5) {
      return res.status(400).json({
        error: "score must be between 1 and 5"
      });
    }

    const pool = await poolPromise;

    const result = await pool.request()
      .input("user_id", sql.Int, user_id)
      .input("shuttle_id", sql.Int, shuttle_id)
      .input("score", sql.Int, score)
      .input("comment", sql.NVarChar(500), comment || null)
      .query(`
        INSERT INTO USER_RATINGS
        (user_id, shuttle_id, score, comment)
        OUTPUT INSERTED.*
        VALUES
        (@user_id, @shuttle_id, @score, @comment);
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("POST /api/ratings error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to submit rating"
    });
  }
});

module.exports = router;