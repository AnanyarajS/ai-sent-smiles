// src/data/emails.ts
// Type definitions only — all data now comes from the MySQL backend API.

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
  agentID: string | null;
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

// AI recommendations are still local (no AI API integration in scope)
export const getAiRecommendations = (ticketID: string): AiRecommendation[] => {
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
  return recommendations[ticketID] || [];
};
