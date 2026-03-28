const express = require("express");
const router = express.Router();
const pool = require("../db");

// ── GET /api/tickets/:id/messages ────────────────────────────────────────
router.get("/:id/messages", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        EmailID        AS emailID,
        TicketID       AS ticketID,
        SenderType     AS senderType,
        SenderName     AS senderName,
        MessageBody    AS messageBody,
        Timestamp      AS timestamp,
        AttachmentPath AS attachmentPath
      FROM EmailMessage
      WHERE TicketID = ?
      ORDER BY Timestamp ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/tickets/:id/messages ───────────────────────────────────────
router.post("/:id/messages", async (req, res) => {
  const { senderType = "agent", senderName, messageBody, attachmentPath } = req.body;

  if (!messageBody || !messageBody.trim()) {
    return res.status(400).json({ error: "messageBody is required" });
  }

  const allowed = ["customer", "agent", "system"];
  if (!allowed.includes(senderType)) {
    return res.status(400).json({ error: `senderType must be one of: ${allowed.join(", ")}` });
  }

  // Verify ticket exists
  const [ticket] = await pool.query("SELECT TicketID FROM Ticket WHERE TicketID = ?", [req.params.id]);
  if (!ticket.length) return res.status(404).json({ error: "Ticket not found" });

  try {
    const [uuidRow] = await pool.query("SELECT UUID() AS id");
    const emailID = uuidRow[0].id;
    await pool.query(
      `INSERT INTO EmailMessage (EmailID, TicketID, SenderType, SenderName, MessageBody, AttachmentPath)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [emailID, req.params.id, senderType, senderName || "Agent", messageBody.trim(), attachmentPath || null]
    );

    const [rows] = await pool.query(
      `SELECT
        EmailID        AS emailID,
        TicketID       AS ticketID,
        SenderType     AS senderType,
        SenderName     AS senderName,
        MessageBody    AS messageBody,
        Timestamp      AS timestamp,
        AttachmentPath AS attachmentPath
      FROM EmailMessage WHERE EmailID = ?`,
      [emailID]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
