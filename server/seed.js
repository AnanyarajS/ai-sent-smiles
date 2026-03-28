/**
 * seed.js — Creates the MySQL database tables and populates them with demo data.
 * Run: node seed.js
 */

const mysql = require("mysql2/promise");
require("dotenv").config();

async function seed() {
  // Connect WITHOUT specifying a database first so we can CREATE it
  const raw = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "adminpassword",
    timezone: "+00:00",
  });

  const DB = process.env.DB_NAME || "cms-dbs";

  console.log(`\n📦  Creating database "${DB}" if it doesn't exist...`);
  await raw.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await raw.query(`USE \`${DB}\``);

  // ── DROP existing tables (reverse dependency order) ──────────────────────
  console.log("🗑️   Dropping old tables...");
  await raw.query(`DROP TABLE IF EXISTS StatusHistory`);
  await raw.query(`DROP TABLE IF EXISTS EmailMessage`);
  await raw.query(`DROP TABLE IF EXISTS Ticket`);
  await raw.query(`DROP TABLE IF EXISTS Agent`);
  await raw.query(`DROP TABLE IF EXISTS Customer`);

  // ── CREATE tables ─────────────────────────────────────────────────────────
  console.log("🏗️   Creating tables...");

  await raw.query(`
    CREATE TABLE Customer (
      CustomerID  VARCHAR(10)  NOT NULL PRIMARY KEY,
      Name        VARCHAR(100) NOT NULL,
      Email       VARCHAR(150) NOT NULL UNIQUE,
      Phone       VARCHAR(30),
      Company     VARCHAR(100),
      CreatedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await raw.query(`
    CREATE TABLE Agent (
      AgentID    VARCHAR(10)  NOT NULL PRIMARY KEY,
      Name       VARCHAR(100) NOT NULL,
      Email      VARCHAR(150) NOT NULL UNIQUE,
      Department VARCHAR(80),
      Status     ENUM('online','offline','busy') NOT NULL DEFAULT 'offline'
    )
  `);

  await raw.query(`
    CREATE TABLE Ticket (
      TicketID    VARCHAR(10)  NOT NULL PRIMARY KEY,
      CustomerID  VARCHAR(10)  NOT NULL,
      AgentID     VARCHAR(10),
      Subject     VARCHAR(250) NOT NULL,
      Description TEXT,
      Status      ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
      Priority    ENUM('low','medium','high','critical')         NOT NULL DEFAULT 'medium',
      Category    VARCHAR(80),
      CreatedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      ClosedAt    DATETIME     NULL,
      FOREIGN KEY (CustomerID) REFERENCES Customer(CustomerID) ON DELETE CASCADE,
      FOREIGN KEY (AgentID)    REFERENCES Agent(AgentID) ON DELETE SET NULL
    )
  `);

  await raw.query(`
    CREATE TABLE EmailMessage (
      EmailID        VARCHAR(36)  NOT NULL PRIMARY KEY,
      TicketID       VARCHAR(10)  NOT NULL,
      SenderType     ENUM('customer','agent','system') NOT NULL,
      SenderName     VARCHAR(100),
      MessageBody    TEXT         NOT NULL,
      Timestamp      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      AttachmentPath VARCHAR(500) NULL,
      FOREIGN KEY (TicketID) REFERENCES Ticket(TicketID) ON DELETE CASCADE
    )
  `);

  await raw.query(`
    CREATE TABLE StatusHistory (
      HistoryID  VARCHAR(36)  NOT NULL PRIMARY KEY,
      TicketID   VARCHAR(10)  NOT NULL,
      OldStatus  ENUM('open','in_progress','resolved','closed') NOT NULL,
      NewStatus  ENUM('open','in_progress','resolved','closed') NOT NULL,
      ChangedBy  VARCHAR(100),
      ChangeAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (TicketID) REFERENCES Ticket(TicketID) ON DELETE CASCADE
    )
  `);

  // ── SEED data ─────────────────────────────────────────────────────────────
  console.log("🌱  Inserting seed data...");

  // Customers
  await raw.query(`
    INSERT INTO Customer (CustomerID, Name, Email, Phone, Company, CreatedAt) VALUES
      ('C1', 'Sarah Mitchell',  'sarah.m@techcorp.io',           '+1-555-0101', 'TechCorp',              '2024-01-15'),
      ('C2', 'James Rodriguez', 'j.rodriguez@startup.co',        '+1-555-0102', 'Startup Co',            '2024-02-10'),
      ('C3', 'Emily Chen',      'emily.chen@globalretail.com',   '+1-555-0103', 'Global Retail Inc.',    '2023-11-20'),
      ('C4', 'David Park',      'd.park@designstudio.net',       '+1-555-0104', 'Design Studio',         '2024-03-01'),
      ('C5', 'Lisa Thompson',   'lisa.t@healthcare.org',         '+1-555-0105', 'HealthCare Org',        '2024-01-28'),
      ('C6', 'Marco Rossi',     'marco@financeapp.eu',           '+39-555-0106','FinanceApp EU',          '2023-12-05'),
      ('C7', 'Aisha Patel',     'aisha@cloudservices.in',        '+91-555-0107','CloudServices India',    '2024-02-22')
  `);

  // Agents
  await raw.query(`
    INSERT INTO Agent (AgentID, Name, Email, Department, Status) VALUES
      ('A1', 'Alex Johnson', 'alex.j@maildesk.io',  'Billing',   'online'),
      ('A2', 'Priya Sharma', 'priya.s@maildesk.io', 'Technical', 'online'),
      ('A3', 'Mike Chen',    'mike.c@maildesk.io',  'Sales',     'busy')
  `);

  // Tickets
  await raw.query(`
    INSERT INTO Ticket (TicketID, CustomerID, AgentID, Subject, Description, Status, Priority, Category, CreatedAt) VALUES
      ('T1','C1','A1','Billing discrepancy on invoice #4821',       'Customer reports overcharge on latest invoice',              'open',        'high',     'Billing',         NOW() - INTERVAL 2 MINUTE),
      ('T2','C2','A2','Re: Feature request - Dark mode',            'Follow-up on dark mode feature request',                    'in_progress', 'low',      'Feature Request', NOW() - INTERVAL 15 MINUTE),
      ('T3','C3','A2','Urgent: API integration failing since update','API returning 500 errors after platform update',            'open',        'critical', 'Technical',       NOW() - INTERVAL 32 MINUTE),
      ('T4','C4','A1','Account upgrade confirmation',               'Customer needs Enterprise plan upgrade verification',       'in_progress', 'medium',   'Account',         NOW() - INTERVAL 60 MINUTE),
      ('T5','C5','A2','Data export taking too long',                'Export timing out on large datasets',                       'open',        'medium',   'Technical',       NOW() - INTERVAL 120 MINUTE),
      ('T6','C6','A1','Re: GDPR data deletion request',             'GDPR Article 17 deletion follow-up',                       'in_progress', 'high',     'Legal',           NOW() - INTERVAL 180 MINUTE),
      ('T7','C7','A3','New partnership inquiry',                    'Reseller partnership inquiry for APAC',                     'open',        'medium',   'Sales',           NOW() - INTERVAL 300 MINUTE)
  `);

  // Email Messages
  await raw.query(`
    INSERT INTO EmailMessage (EmailID, TicketID, SenderType, SenderName, MessageBody, Timestamp) VALUES
      ('E1','T1','customer','Sarah Mitchell',
       'Hi Support Team,\n\nI noticed an overcharge on my latest invoice #4821. The amount billed was $349.99 but my subscription plan is $249.99/month. Could you please review this and issue a correction?\n\nI''ve attached screenshots of both the invoice and my plan details for reference.\n\nThank you for your prompt attention to this matter.\n\nBest regards,\nSarah Mitchell',
       NOW() - INTERVAL 2 MINUTE),

      ('E2','T2','customer','James Rodriguez',
       'Thank you for the update! I''m glad to hear dark mode is on the roadmap for Q2.\n\nWould it be possible to get early access to the beta version? Our team works late hours and this feature would be incredibly helpful.\n\nLooking forward to hearing back.\n\nBest,\nJames',
       NOW() - INTERVAL 15 MINUTE),

      ('E3','T2','agent','Priya Sharma',
       'Hi James! We''re excited about dark mode too. I''ve added you to the beta waitlist and you should receive an invite within 48 hours.',
       NOW() - INTERVAL 10 MINUTE),

      ('E4','T3','customer','Emily Chen',
       'Dear Support,\n\nSince the platform update deployed at 3:00 AM UTC today, our API integration has been returning 500 errors on all POST requests to the /orders endpoint.\n\nThis is critically impacting our order processing pipeline. We process approximately 2,000 orders per hour and currently none are going through.\n\nError details:\n- Endpoint: POST /api/v2/orders\n- Status: 500 Internal Server Error\n- Error ID: ERR-7829-XK\n\nPlease escalate this immediately.\n\nEmily Chen\nCTO, Global Retail Inc.',
       NOW() - INTERVAL 32 MINUTE),

      ('E5','T4','customer','David Park',
       'Hello,\n\nI completed the upgrade to the Enterprise plan yesterday but I still see the Pro plan features in my dashboard. Could you confirm the upgrade went through successfully?\n\nAlso, I''d like to add 5 additional team seats. What''s the process for that?\n\nThanks,\nDavid Park',
       NOW() - INTERVAL 60 MINUTE),

      ('E6','T5','customer','Lisa Thompson',
       'Hi there,\n\nI''ve been trying to export our analytics data for Q3 2024 but the export process keeps timing out after about 10 minutes. The dataset is approximately 2.5 million rows.\n\nIs there a way to export in batches or increase the timeout limit? We need this data for our quarterly compliance report due next Friday.\n\nThanks for your help!\nLisa Thompson',
       NOW() - INTERVAL 120 MINUTE),

      ('E7','T6','customer','Marco Rossi',
       'Hi,\n\nFollowing up on my previous request (ticket #3847) for complete data deletion under GDPR Article 17. It''s been 25 days and I haven''t received confirmation that all my data has been erased.\n\nPlease note that the legal deadline is 30 days and we''re approaching that limit.\n\nRegards,\nMarco Rossi',
       NOW() - INTERVAL 180 MINUTE),

      ('E8','T6','agent','Alex Johnson',
       'Hi Marco, I sincerely apologize for the delay. I''ve escalated this to our data protection officer and the deletion process is now underway. You''ll receive formal confirmation within 48 hours.',
       NOW() - INTERVAL 120 MINUTE),

      ('E9','T7','customer','Aisha Patel',
       'Dear Business Development Team,\n\nCloudServices India is interested in exploring a reseller partnership for the APAC region. We currently serve over 500 enterprise clients and believe your platform would be an excellent addition to our portfolio.\n\nCould we schedule a call to discuss partnership terms and volume pricing?\n\nBest regards,\nAisha Patel\nVP of Partnerships, CloudServices India',
       NOW() - INTERVAL 300 MINUTE)
  `);

  // Status History
  await raw.query(`
    INSERT INTO StatusHistory (HistoryID, TicketID, OldStatus, NewStatus, ChangedBy, ChangeAt) VALUES
      ('H1','T2','open','in_progress','A2', NOW() - INTERVAL 12 MINUTE),
      ('H2','T4','open','in_progress','A1', NOW() - INTERVAL 45 MINUTE),
      ('H3','T6','open','in_progress','A1', NOW() - INTERVAL 150 MINUTE)
  `);

  await raw.end();
  console.log("\n✅  Database seeded successfully!\n");
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
