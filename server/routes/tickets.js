const express = require("express");
const router = express.Router();
const pool = require("../db");

// ── Helper: format relative time ──────────────────────────────────────────
function relativeTime(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

// ── GET /api/tickets ──────────────────────────────────────────────────────
// Optional query params: ?status=open|in_progress|resolved|closed
router.get("/", async (req, res) => {
  try {
    const { status, customerID } = req.query;
    const allowed = ["open", "in_progress", "resolved", "closed"];

    const conditions = [];
    const params = [];

    if (status && allowed.includes(status)) {
      conditions.push("t.Status = ?");
      params.push(status);
    }
    if (customerID) {
      conditions.push("t.CustomerID = ?");
      params.push(customerID);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `
      SELECT
        t.TicketID    AS ticketID,
        t.CustomerID  AS customerID,
        t.AgentID     AS agentID,
        t.Subject     AS subject,
        t.Description AS description,
        t.Status      AS status,
        t.Priority    AS priority,
        t.Category    AS category,
        t.CreatedAt   AS createdAt,
        t.ClosedAt    AS closedAt,
        c.Name        AS customerName,
        c.Email       AS customerEmail,
        c.Company     AS customerCompany,
        c.Phone       AS customerPhone,
        a.Name        AS agentName,
        a.Email       AS agentEmail,
        a.Department  AS agentDepartment,
        a.Status      AS agentStatus
      FROM Ticket t
      JOIN Customer c ON t.CustomerID = c.CustomerID
      LEFT JOIN Agent a ON t.AgentID = a.AgentID
      ${whereClause}
      ORDER BY t.CreatedAt DESC
    `;
    const [rows] = await pool.query(sql, params);

    const tickets = rows.map((r) => ({
      ticketID: r.ticketID,
      customerID: r.customerID,
      agentID: r.agentID,
      subject: r.subject,
      description: r.description,
      status: r.status,
      priority: r.priority,
      category: r.category,
      createdAt: relativeTime(r.createdAt),
      closedAt: r.closedAt ? relativeTime(r.closedAt) : null,
      customer: {
        customerID: r.customerID,
        name: r.customerName,
        email: r.customerEmail,
        company: r.customerCompany,
        phone: r.customerPhone,
      },
      agent: r.agentID
        ? {
            agentID: r.agentID,
            name: r.agentName,
            email: r.agentEmail,
            department: r.agentDepartment,
            status: r.agentStatus,
          }
        : null,
    }));

    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/tickets/counts ───────────────────────────────────────────────
router.get("/counts", async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        COUNT(*)                                             AS all_count,
        SUM(Status = 'open')                                AS open_count,
        SUM(Status = 'in_progress')                         AS in_progress_count,
        SUM(Status = 'resolved')                            AS resolved_count,
        SUM(Status = 'closed')                              AS closed_count
      FROM Ticket
    `);
    const r = rows[0];
    res.json({
      all: Number(r.all_count),
      open: Number(r.open_count),
      in_progress: Number(r.in_progress_count),
      resolved: Number(r.resolved_count),
      closed: Number(r.closed_count),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/tickets/:id ──────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        t.TicketID    AS ticketID,
        t.CustomerID  AS customerID,
        t.AgentID     AS agentID,
        t.Subject     AS subject,
        t.Description AS description,
        t.Status      AS status,
        t.Priority    AS priority,
        t.Category    AS category,
        t.CreatedAt   AS createdAt,
        t.ClosedAt    AS closedAt,
        c.Name        AS customerName,
        c.Email       AS customerEmail,
        c.Company     AS customerCompany,
        c.Phone       AS customerPhone,
        a.Name        AS agentName,
        a.Email       AS agentEmail,
        a.Department  AS agentDepartment,
        a.Status      AS agentStatus
      FROM Ticket t
      JOIN Customer c ON t.CustomerID = c.CustomerID
      LEFT JOIN Agent a ON t.AgentID = a.AgentID
      WHERE t.TicketID = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Ticket not found" });
    const r = rows[0];
    res.json({
      ticketID: r.ticketID,
      customerID: r.customerID,
      agentID: r.agentID,
      subject: r.subject,
      description: r.description,
      status: r.status,
      priority: r.priority,
      category: r.category,
      createdAt: relativeTime(r.createdAt),
      closedAt: r.closedAt ? relativeTime(r.closedAt) : null,
      customer: {
        customerID: r.customerID,
        name: r.customerName,
        email: r.customerEmail,
        company: r.customerCompany,
        phone: r.customerPhone,
      },
      agent: r.agentID
        ? {
            agentID: r.agentID,
            name: r.agentName,
            email: r.agentEmail,
            department: r.agentDepartment,
            status: r.agentStatus,
          }
        : null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/tickets ─────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  const {
    customerID,
    agentID,
    subject,
    description = "",
    status = "open",
    priority = "medium",
    category = "General",
  } = req.body;

  if (!customerID || !subject) {
    return res.status(400).json({ error: "customerID and subject are required" });
  }

  try {
    // Auto-generate TicketID
    const ticketID = `T${String(Date.now()).slice(-7)}`;

    // Auto-assign agent if none provided: pick a random online agent
    let assignedAgent = agentID || null;
    if (!assignedAgent) {
      const [agents] = await pool.query(
        "SELECT AgentID FROM Agent WHERE Status = 'online' ORDER BY RAND() LIMIT 1"
      );
      if (agents.length) assignedAgent = agents[0].AgentID;
    }

    await pool.query(
      `INSERT INTO Ticket (TicketID, CustomerID, AgentID, Subject, Description, Status, Priority, Category)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [ticketID, customerID, assignedAgent, subject, description, status, priority, category]
    );
    const [rows] = await pool.query("SELECT * FROM Ticket WHERE TicketID = ?", [ticketID]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/tickets/:id/status ────────────────────────────────────────
router.patch("/:id/status", async (req, res) => {
  const { status, changedBy } = req.body;
  const allowed = ["open", "in_progress", "resolved", "closed"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${allowed.join(", ")}` });
  }
  try {
    // Get current status for history
    const [current] = await pool.query(
      "SELECT Status FROM Ticket WHERE TicketID = ?",
      [req.params.id]
    );
    if (!current.length) return res.status(404).json({ error: "Ticket not found" });

    const oldStatus = current[0].Status;
    if (oldStatus === status) {
      return res.json({ message: "Status unchanged" });
    }

    // Update ticket
    const closedAt = status === "closed" ? new Date() : null;
    await pool.query(
      "UPDATE Ticket SET Status = ?, ClosedAt = ? WHERE TicketID = ?",
      [status, closedAt, req.params.id]
    );

    // Insert status history
    const [uuidRow] = await pool.query("SELECT UUID() AS id");
    const historyID = uuidRow[0].id;
    await pool.query(
      `INSERT INTO StatusHistory (HistoryID, TicketID, OldStatus, NewStatus, ChangedBy)
       VALUES (?, ?, ?, ?, ?)`,
      [historyID, req.params.id, oldStatus, status, changedBy || "agent"]
    );

    const [rows] = await pool.query("SELECT * FROM Ticket WHERE TicketID = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
