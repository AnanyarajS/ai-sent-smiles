export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "critical";
export type SenderType = "customer" | "agent" | "system";

export interface Customer {
  customerID: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  createdAt: string;
}

export interface Agent {
  agentID: string;
  name: string;
  email: string;
  department: string;
  status: "online" | "offline" | "busy";
}

export interface Ticket {
  ticketID: string;
  customerID: string;
  agentID: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  createdAt: string;
  closedAt: string | null;
}

export interface EmailMessage {
  emailID: string;
  ticketID: string;
  senderType: SenderType;
  senderName: string;
  messageBody: string;
  timestamp: string;
  attachmentPath: string | null;
}

export interface StatusHistory {
  historyID: string;
  ticketID: string;
  oldStatus: TicketStatus;
  newStatus: TicketStatus;
  changedBy: string;
  changeAt: string;
}

export interface AiRecommendation {
  id: string;
  type: "reply" | "action" | "insight";
  title: string;
  description: string;
  confidence: number;
}

// --- Mock Data ---

export const customers: Customer[] = [
  { customerID: "C1", name: "Sarah Mitchell", email: "sarah.m@techcorp.io", phone: "+1-555-0101", company: "TechCorp", createdAt: "2024-01-15" },
  { customerID: "C2", name: "James Rodriguez", email: "j.rodriguez@startup.co", phone: "+1-555-0102", company: "Startup Co", createdAt: "2024-02-10" },
  { customerID: "C3", name: "Emily Chen", email: "emily.chen@globalretail.com", phone: "+1-555-0103", company: "Global Retail Inc.", createdAt: "2023-11-20" },
  { customerID: "C4", name: "David Park", email: "d.park@designstudio.net", phone: "+1-555-0104", company: "Design Studio", createdAt: "2024-03-01" },
  { customerID: "C5", name: "Lisa Thompson", email: "lisa.t@healthcare.org", phone: "+1-555-0105", company: "HealthCare Org", createdAt: "2024-01-28" },
  { customerID: "C6", name: "Marco Rossi", email: "marco@financeapp.eu", phone: "+39-555-0106", company: "FinanceApp EU", createdAt: "2023-12-05" },
  { customerID: "C7", name: "Aisha Patel", email: "aisha@cloudservices.in", phone: "+91-555-0107", company: "CloudServices India", createdAt: "2024-02-22" },
];

export const agents: Agent[] = [
  { agentID: "A1", name: "Alex Johnson", email: "alex.j@maildesk.io", department: "Billing", status: "online" },
  { agentID: "A2", name: "Priya Sharma", email: "priya.s@maildesk.io", department: "Technical", status: "online" },
  { agentID: "A3", name: "Mike Chen", email: "mike.c@maildesk.io", department: "Sales", status: "busy" },
];

export const tickets: Ticket[] = [
  { ticketID: "T1", customerID: "C1", agentID: "A1", subject: "Billing discrepancy on invoice #4821", description: "Customer reports overcharge on latest invoice", status: "open", priority: "high", category: "Billing", createdAt: "2 min ago", closedAt: null },
  { ticketID: "T2", customerID: "C2", agentID: "A2", subject: "Re: Feature request - Dark mode", description: "Follow-up on dark mode feature request", status: "in_progress", priority: "low", category: "Feature Request", createdAt: "15 min ago", closedAt: null },
  { ticketID: "T3", customerID: "C3", agentID: "A2", subject: "Urgent: API integration failing since update", description: "API returning 500 errors after platform update", status: "open", priority: "critical", category: "Technical", createdAt: "32 min ago", closedAt: null },
  { ticketID: "T4", customerID: "C4", agentID: "A1", subject: "Account upgrade confirmation", description: "Customer needs Enterprise plan upgrade verification", status: "in_progress", priority: "medium", category: "Account", createdAt: "1 hour ago", closedAt: null },
  { ticketID: "T5", customerID: "C5", agentID: "A2", subject: "Data export taking too long", description: "Export timing out on large datasets", status: "open", priority: "medium", category: "Technical", createdAt: "2 hours ago", closedAt: null },
  { ticketID: "T6", customerID: "C6", agentID: "A1", subject: "Re: GDPR data deletion request", description: "GDPR Article 17 deletion follow-up", status: "in_progress", priority: "high", category: "Legal", createdAt: "3 hours ago", closedAt: null },
  { ticketID: "T7", customerID: "C7", agentID: "A3", subject: "New partnership inquiry", description: "Reseller partnership inquiry for APAC", status: "open", priority: "medium", category: "Sales", createdAt: "5 hours ago", closedAt: null },
];

export const emailMessages: EmailMessage[] = [
  { emailID: "E1", ticketID: "T1", senderType: "customer", senderName: "Sarah Mitchell", messageBody: "Hi Support Team,\n\nI noticed an overcharge on my latest invoice #4821. The amount billed was $349.99 but my subscription plan is $249.99/month. Could you please review this and issue a correction?\n\nI've attached screenshots of both the invoice and my plan details for reference.\n\nThank you for your prompt attention to this matter.\n\nBest regards,\nSarah Mitchell", timestamp: "2 min ago", attachmentPath: null },
  { emailID: "E2", ticketID: "T2", senderType: "customer", senderName: "James Rodriguez", messageBody: "Thank you for the update! I'm glad to hear dark mode is on the roadmap for Q2.\n\nWould it be possible to get early access to the beta version? Our team works late hours and this feature would be incredibly helpful.\n\nLooking forward to hearing back.\n\nBest,\nJames", timestamp: "15 min ago", attachmentPath: null },
  { emailID: "E3", ticketID: "T2", senderType: "agent", senderName: "Priya Sharma", messageBody: "Hi James! We're excited about dark mode too. I've added you to the beta waitlist and you should receive an invite within 48 hours.", timestamp: "10 min ago", attachmentPath: null },
  { emailID: "E4", ticketID: "T3", senderType: "customer", senderName: "Emily Chen", messageBody: "Dear Support,\n\nSince the platform update deployed at 3:00 AM UTC today, our API integration has been returning 500 errors on all POST requests to the /orders endpoint.\n\nThis is critically impacting our order processing pipeline. We process approximately 2,000 orders per hour and currently none are going through.\n\nError details:\n- Endpoint: POST /api/v2/orders\n- Status: 500 Internal Server Error\n- Error ID: ERR-7829-XK\n\nPlease escalate this immediately.\n\nEmily Chen\nCTO, Global Retail Inc.", timestamp: "32 min ago", attachmentPath: null },
  { emailID: "E5", ticketID: "T4", senderType: "customer", senderName: "David Park", messageBody: "Hello,\n\nI completed the upgrade to the Enterprise plan yesterday but I still see the Pro plan features in my dashboard. Could you confirm the upgrade went through successfully?\n\nAlso, I'd like to add 5 additional team seats. What's the process for that?\n\nThanks,\nDavid Park", timestamp: "1 hour ago", attachmentPath: null },
  { emailID: "E6", ticketID: "T5", senderType: "customer", senderName: "Lisa Thompson", messageBody: "Hi there,\n\nI've been trying to export our analytics data for Q3 2024 but the export process keeps timing out after about 10 minutes. The dataset is approximately 2.5 million rows.\n\nIs there a way to export in batches or increase the timeout limit? We need this data for our quarterly compliance report due next Friday.\n\nThanks for your help!\nLisa Thompson", timestamp: "2 hours ago", attachmentPath: null },
  { emailID: "E7", ticketID: "T6", senderType: "customer", senderName: "Marco Rossi", messageBody: "Hi,\n\nFollowing up on my previous request (ticket #3847) for complete data deletion under GDPR Article 17. It's been 25 days and I haven't received confirmation that all my data has been erased.\n\nPlease note that the legal deadline is 30 days and we're approaching that limit.\n\nRegards,\nMarco Rossi", timestamp: "3 hours ago", attachmentPath: null },
  { emailID: "E8", ticketID: "T6", senderType: "agent", senderName: "Alex Johnson", messageBody: "Hi Marco, I sincerely apologize for the delay. I've escalated this to our data protection officer and the deletion process is now underway. You'll receive formal confirmation within 48 hours.", timestamp: "2 hours ago", attachmentPath: null },
  { emailID: "E9", ticketID: "T7", senderType: "customer", senderName: "Aisha Patel", messageBody: "Dear Business Development Team,\n\nCloudServices India is interested in exploring a reseller partnership for the APAC region. We currently serve over 500 enterprise clients and believe your platform would be an excellent addition to our portfolio.\n\nCould we schedule a call to discuss partnership terms and volume pricing?\n\nBest regards,\nAisha Patel\nVP of Partnerships, CloudServices India", timestamp: "5 hours ago", attachmentPath: null },
];

export const statusHistory: StatusHistory[] = [
  { historyID: "H1", ticketID: "T2", oldStatus: "open", newStatus: "in_progress", changedBy: "A2", changeAt: "12 min ago" },
  { historyID: "H2", ticketID: "T4", oldStatus: "open", newStatus: "in_progress", changedBy: "A1", changeAt: "45 min ago" },
  { historyID: "H3", ticketID: "T6", oldStatus: "open", newStatus: "in_progress", changedBy: "A1", changeAt: "2.5 hours ago" },
];

// Helper functions
export const getCustomerById = (id: string) => customers.find(c => c.customerID === id);
export const getAgentById = (id: string) => agents.find(a => a.agentID === id);
export const getMessagesForTicket = (ticketID: string) => emailMessages.filter(m => m.ticketID === ticketID);
export const getHistoryForTicket = (ticketID: string) => statusHistory.filter(h => h.ticketID === ticketID);

export const getAiRecommendations = (ticket: Ticket): AiRecommendation[] => {
  const recommendations: Record<string, AiRecommendation[]> = {
    T1: [
      { id: "r1", type: "reply", title: "Acknowledge & Escalate", description: "Send an immediate acknowledgment and escalate to billing team. Suggest issuing a $100 credit while investigation is underway.", confidence: 94 },
      { id: "r2", type: "action", title: "Auto-Generate Refund", description: "System detected the overcharge matches a known billing bug from March update. Auto-refund recommended.", confidence: 89 },
      { id: "r3", type: "insight", title: "Pattern Detected", description: "3 similar billing complaints received this week. Possible systemic issue with Plan B pricing tier.", confidence: 78 },
    ],
    T2: [
      { id: "r4", type: "reply", title: "Share Beta Access Link", description: "Dark mode beta is available internally. Share the opt-in link and collect feedback.", confidence: 91 },
      { id: "r5", type: "insight", title: "Feature Demand Signal", description: "Dark mode is the #2 most requested feature this quarter with 847 votes.", confidence: 96 },
    ],
    T3: [
      { id: "r6", type: "action", title: "Critical: Escalate to Engineering", description: "API 500 errors correlating with deployment v2.14.3. Recommend immediate rollback.", confidence: 97 },
      { id: "r7", type: "reply", title: "Send Status Page Link", description: "Incident already logged on status page. Share direct link and ETA.", confidence: 88 },
      { id: "r8", type: "insight", title: "Revenue Impact", description: "Customer processes ~$180K/hour in orders. Each hour of downtime = significant revenue loss. Priority escalation justified.", confidence: 92 },
    ],
    T4: [
      { id: "r9", type: "reply", title: "Confirm Upgrade + Guide", description: "Verify upgrade status in admin panel and send Enterprise onboarding guide with team seat instructions.", confidence: 90 },
      { id: "r10", type: "action", title: "Provision Team Seats", description: "Pre-provision 5 seats and send invitation links directly.", confidence: 85 },
    ],
    T5: [
      { id: "r11", type: "reply", title: "Suggest Batch Export", description: "Recommend using the batch export API endpoint with pagination (500K rows per batch).", confidence: 93 },
      { id: "r12", type: "action", title: "Trigger Server-Side Export", description: "Initiate async export job and email the CSV when complete.", confidence: 87 },
    ],
    T6: [
      { id: "r13", type: "action", title: "Urgent: Complete Deletion", description: "GDPR deadline approaching in 5 days. Trigger data deletion pipeline immediately.", confidence: 98 },
      { id: "r14", type: "reply", title: "Send Compliance Update", description: "Provide deletion progress report and expected completion date.", confidence: 91 },
      { id: "r15", type: "insight", title: "Legal Risk Alert", description: "Non-compliance with GDPR Article 17 can result in fines up to €20M or 4% of annual revenue.", confidence: 99 },
    ],
    T7: [
      { id: "r16", type: "reply", title: "Send Partnership Deck", description: "Share APAC reseller program details and schedule intro call with partnerships team.", confidence: 88 },
      { id: "r17", type: "insight", title: "Opportunity Score: High", description: "500+ enterprise clients in APAC aligns with Q2 expansion goals. Estimated pipeline value: $2.4M ARR.", confidence: 82 },
    ],
  };
  return recommendations[ticket.ticketID] || [];
};
