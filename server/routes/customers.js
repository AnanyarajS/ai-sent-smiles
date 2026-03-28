const express = require("express");
const router = express.Router();
const pool = require("../db");

const mapCustomer = (r) => ({
  customerID: r.CustomerID,
  name: r.Name,
  email: r.Email,
  phone: r.Phone,
  company: r.Company,
  createdAt: r.CreatedAt,
});

// GET /api/customers
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT CustomerID, Name, Email, Phone, Company, CreatedAt FROM Customer ORDER BY Name"
    );
    res.json(rows.map(mapCustomer));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT CustomerID, Name, Email, Phone, Company, CreatedAt FROM Customer WHERE CustomerID = ?",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Customer not found" });
    res.json(mapCustomer(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/customers
router.post("/", async (req, res) => {
  const { name, email, phone, company } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  try {
    const customerID = `C${String(Date.now()).slice(-7)}`;
    await pool.query(
      "INSERT INTO Customer (CustomerID, Name, Email, Phone, Company) VALUES (?, ?, ?, ?, ?)",
      [customerID, name.trim(), email.trim().toLowerCase(), phone || null, company || null]
    );
    const [rows] = await pool.query(
      "SELECT CustomerID, Name, Email, Phone, Company, CreatedAt FROM Customer WHERE CustomerID = ?",
      [customerID]
    );
    res.status(201).json(mapCustomer(rows[0]));
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "A customer with that email already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
