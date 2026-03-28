const express = require("express");
const router = express.Router();
const pool = require("../db");

const mapAgent = (r) => ({
  agentID: r.AgentID,
  name: r.Name,
  email: r.Email,
  department: r.Department,
  status: r.Status,
});

// GET /api/agents
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT AgentID, Name, Email, Department, Status FROM Agent ORDER BY Name"
    );
    res.json(rows.map(mapAgent));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/agents/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT AgentID, Name, Email, Department, Status FROM Agent WHERE AgentID = ?",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Agent not found" });
    res.json(mapAgent(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/agents
router.post("/", async (req, res) => {
  const { name, email, department } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  try {
    const agentID = `A${String(Date.now()).slice(-7)}`;
    await pool.query(
      "INSERT INTO Agent (AgentID, Name, Email, Department, Status) VALUES (?, ?, ?, ?, 'online')",
      [agentID, name.trim(), email.trim().toLowerCase(), department || "General"]
    );
    const [rows] = await pool.query(
      "SELECT AgentID, Name, Email, Department, Status FROM Agent WHERE AgentID = ?",
      [agentID]
    );
    res.status(201).json(mapAgent(rows[0]));
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "An agent with that email already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/agents/:id/status
router.patch("/:id/status", async (req, res) => {
  const { status } = req.body;
  const allowed = ["online", "offline", "busy"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${allowed.join(", ")}` });
  }
  try {
    const [result] = await pool.query(
      "UPDATE Agent SET Status = ? WHERE AgentID = ?",
      [status, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: "Agent not found" });
    const [rows] = await pool.query(
      "SELECT AgentID, Name, Email, Department, Status FROM Agent WHERE AgentID = ?",
      [req.params.id]
    );
    res.status(200).json(mapAgent(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
