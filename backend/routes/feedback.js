const express = require("express");
const router = express.Router();

const { sql, poolPromise } = require("../db");

// GET /api/feedback
// Tüm kullanıcı feedback kayıtlarını getirir.
router.get("/", async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        uf.feedback_id,
        uf.user_id,
        u.full_name,
        uf.shuttle_id,
        sh.shuttle_name,
        uf.stop_id,
        st.stop_name,
        uf.reported_count,
        uf.comment,
        uf.submitted_at,
        uf.verified
      FROM USER_FEEDBACK uf
      INNER JOIN USERS u ON uf.user_id = u.user_id
      INNER JOIN SHUTTLES sh ON uf.shuttle_id = sh.shuttle_id
      LEFT JOIN STOPS st ON uf.stop_id = st.stop_id
      ORDER BY uf.submitted_at DESC;
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/feedback error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to load feedback"
    });
  }
});

// POST /api/feedback
// Kullanıcıdan yeni sıra bildirimi alır.
router.post("/", async (req, res) => {
  try {
    const {
      user_id,
      shuttle_id,
      stop_id,
      reported_count,
      comment
    } = req.body;

    if (!user_id || !shuttle_id || reported_count === undefined) {
      return res.status(400).json({
        error: "user_id, shuttle_id and reported_count are required"
      });
    }

    const pool = await poolPromise;

    const result = await pool.request()
      .input("user_id", sql.Int, user_id)
      .input("shuttle_id", sql.Int, shuttle_id)
      .input("stop_id", sql.Int, stop_id || null)
      .input("reported_count", sql.Int, reported_count)
      .input("comment", sql.NVarChar(500), comment || null)
      .query(`
        INSERT INTO USER_FEEDBACK
        (user_id, shuttle_id, stop_id, reported_count, comment, verified)
        OUTPUT INSERTED.*
        VALUES
        (@user_id, @shuttle_id, @stop_id, @reported_count, @comment, 0);
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("POST /api/feedback error:");
    console.error(err);

    res.status(500).json({
      error: "Failed to submit feedback"
    });
  }
});

module.exports = router;