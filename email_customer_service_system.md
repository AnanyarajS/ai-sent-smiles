# Email-Based Customer Service Management System

## Abstract
The Email-Based Customer Service Management System is designed to efficiently manage and track customer support emails using a centralized database.

All incoming emails are stored in a common pool and assigned to customer service agents. If an email belongs to an ongoing conversation, the system ensures continuity by routing it to the same agent who handled previous replies.

The system maintains complete email history, allowing agents to review past interactions before responding. This project demonstrates the application of SQL/MySQL concepts for handling real-world customer support workflows.

---

## Introduction
Customer service departments often handle a large volume of emails daily, making manual tracking of conversations inefficient and error-prone.

This project focuses on designing a database-driven system to manage customer service emails in an organized and structured manner. Incoming emails are stored in a common pool and assigned to available agents.

Emails that are part of an ongoing conversation are preferably handled by the same agent using the in-reply-to reference. The system stores complete email and reply history, enabling agents to understand previous customer interactions before responding.

The project highlights the use of relational database design and SQL queries to support real-world customer service operations.

---

## Problem Statement
Customer service teams receive a large number of emails daily, making it difficult to manage, track, and respond efficiently using manual or unstructured systems.

Lack of conversation tracking can lead to:
- Repeated responses
- Delayed replies
- Poor service continuity when different agents handle the same customer

There is a need for a centralized database system that can:
- Store incoming emails
- Track reply history
- Assign emails to appropriate agents
- Maintain continuity in customer communication

---

## Methodology
The system is designed using a relational database approach with SQL/MySQL.

- Incoming emails are stored in a common database pool
- Customer and message details are recorded
- Each email is assigned to a customer service agent
- Emails in ongoing conversations are identified using the in-reply-to field
- Such emails are routed to the same agent

The database maintains complete email and reply history, allowing agents to view past interactions before responding.

SQL queries are used for:
- Data insertion
- Retrieval
- Updating
- Reporting

---

## Objectives
- Track incoming emails and agent replies efficiently
- Maintain email history for better customer support

---

## Database Schema

### Customer
```
Customer(
  CustomerID,
  Name,
  Email,
  Phone,
  Company,
  CreatedAt
)
```

### Agent
```
Agent(
  AgentID,
  Name,
  Email,
  Department,
  Status
)
```

### Ticket
```
Ticket(
  TicketID,
  CustomerID (FK),
  AgentID (FK),
  Subject,
  Description,
  Status,
  Priority,
  CreatedAt,
  ClosedAt
)
```

### EmailMessage
```
EmailMessage(
  EmailID,
  TicketID (FK),
  SenderType,
  MessageBody,
  Timestamp,
  AttachmentPath
)
```

### StatusHistory
```
StatusHistory(
  HistoryID,
  TicketID (FK),
  OldStatus,
  NewStatus,
  ChangedBy,
  ChangeAt
)
```

---

## Relationships
- Customer → Ticket
- Agent → Ticket
- Ticket → EmailMessage
- Ticket → StatusHistory

---

## Acknowledgement
We sincerely thank our Database Systems Laboratory faculty for their guidance and continuous support during the development of this mini project.

We also acknowledge our institution for providing the required lab facilities. Finally, we thank our peers for their valuable feedback and encouragement throughout the project.

---

## References
1. Silberschatz, A., Korth, H. F., & Sudarshan, S., Database System Concepts, 7th Edition, McGraw-Hill
2. MySQL Official Documentation – https://dev.mysql.com/doc/
3. Oracle PL/SQL Documentation – https://docs.oracle.com/database/
4. DBS Lab Notes and Course Material
