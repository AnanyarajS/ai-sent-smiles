const express = require("express");
const router = express.Router();
const pool = require("../db");

// ── GET /api/tickets/:id/history ─────────────────────────────────────────
router.get("/:id/history", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        HistoryID  AS historyID,
        TicketID   AS ticketID,
        OldStatus  AS oldStatus,
        NewStatus  AS newStatus,
        ChangedBy  AS changedBy,
        ChangeAt   AS changeAt
      FROM StatusHistory
      WHERE TicketID = ?
      ORDER BY ChangeAt ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
