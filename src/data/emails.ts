export type EmailStatus = "new" | "replied" | "received";

export interface Email {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  body: string;
  status: EmailStatus;
  date: string;
  avatar: string;
  priority: "low" | "medium" | "high";
  category: string;
}

export interface AiRecommendation {
  id: string;
  type: "reply" | "action" | "insight";
  title: string;
  description: string;
  confidence: number;
}

export const mockEmails: Email[] = [
  {
    id: "1",
    from: "Sarah Mitchell",
    fromEmail: "sarah.m@techcorp.io",
    subject: "Billing discrepancy on invoice #4821",
    preview: "Hi, I noticed an overcharge on my latest invoice and would like to request a review...",
    body: "Hi Support Team,\n\nI noticed an overcharge on my latest invoice #4821. The amount billed was $349.99 but my subscription plan is $249.99/month. Could you please review this and issue a correction?\n\nI've attached screenshots of both the invoice and my plan details for reference.\n\nThank you for your prompt attention to this matter.\n\nBest regards,\nSarah Mitchell",
    status: "new",
    date: "2 min ago",
    avatar: "SM",
    priority: "high",
    category: "Billing",
  },
  {
    id: "2",
    from: "James Rodriguez",
    fromEmail: "j.rodriguez@startup.co",
    subject: "Re: Feature request - Dark mode",
    preview: "Thank you for the update! I'm glad to hear dark mode is on the roadmap...",
    body: "Thank you for the update! I'm glad to hear dark mode is on the roadmap for Q2.\n\nWould it be possible to get early access to the beta version? Our team works late hours and this feature would be incredibly helpful.\n\nLooking forward to hearing back.\n\nBest,\nJames",
    status: "replied",
    date: "15 min ago",
    avatar: "JR",
    priority: "low",
    category: "Feature Request",
  },
  {
    id: "3",
    from: "Emily Chen",
    fromEmail: "emily.chen@globalretail.com",
    subject: "Urgent: API integration failing since update",
    preview: "Our API integration has been returning 500 errors since your latest platform update...",
    body: "Dear Support,\n\nSince the platform update deployed at 3:00 AM UTC today, our API integration has been returning 500 errors on all POST requests to the /orders endpoint.\n\nThis is critically impacting our order processing pipeline. We process approximately 2,000 orders per hour and currently none are going through.\n\nError details:\n- Endpoint: POST /api/v2/orders\n- Status: 500 Internal Server Error\n- Error ID: ERR-7829-XK\n\nPlease escalate this immediately.\n\nEmily Chen\nCTO, Global Retail Inc.",
    status: "new",
    date: "32 min ago",
    avatar: "EC",
    priority: "high",
    category: "Technical",
  },
  {
    id: "4",
    from: "David Park",
    fromEmail: "d.park@designstudio.net",
    subject: "Account upgrade confirmation",
    preview: "I'd like to confirm my account has been upgraded to the Enterprise plan...",
    body: "Hello,\n\nI completed the upgrade to the Enterprise plan yesterday but I still see the Pro plan features in my dashboard. Could you confirm the upgrade went through successfully?\n\nAlso, I'd like to add 5 additional team seats. What's the process for that?\n\nThanks,\nDavid Park",
    status: "received",
    date: "1 hour ago",
    avatar: "DP",
    priority: "medium",
    category: "Account",
  },
  {
    id: "5",
    from: "Lisa Thompson",
    fromEmail: "lisa.t@healthcare.org",
    subject: "Data export taking too long",
    preview: "I've been trying to export our analytics data for the past quarter but the export keeps timing out...",
    body: "Hi there,\n\nI've been trying to export our analytics data for Q3 2024 but the export process keeps timing out after about 10 minutes. The dataset is approximately 2.5 million rows.\n\nIs there a way to export in batches or increase the timeout limit? We need this data for our quarterly compliance report due next Friday.\n\nThanks for your help!\nLisa Thompson",
    status: "new",
    date: "2 hours ago",
    avatar: "LT",
    priority: "medium",
    category: "Technical",
  },
  {
    id: "6",
    from: "Marco Rossi",
    fromEmail: "marco@financeapp.eu",
    subject: "Re: GDPR data deletion request",
    preview: "Following up on my previous request for complete data deletion under GDPR Article 17...",
    body: "Hi,\n\nFollowing up on my previous request (ticket #3847) for complete data deletion under GDPR Article 17. It's been 25 days and I haven't received confirmation that all my data has been erased.\n\nPlease note that the legal deadline is 30 days and we're approaching that limit.\n\nRegards,\nMarco Rossi",
    status: "replied",
    date: "3 hours ago",
    avatar: "MR",
    priority: "high",
    category: "Legal",
  },
  {
    id: "7",
    from: "Aisha Patel",
    fromEmail: "aisha@cloudservices.in",
    subject: "New partnership inquiry",
    preview: "We're interested in exploring a reseller partnership for the APAC region...",
    body: "Dear Business Development Team,\n\nCloudServices India is interested in exploring a reseller partnership for the APAC region. We currently serve over 500 enterprise clients and believe your platform would be an excellent addition to our portfolio.\n\nCould we schedule a call to discuss partnership terms and volume pricing?\n\nBest regards,\nAisha Patel\nVP of Partnerships, CloudServices India",
    status: "received",
    date: "5 hours ago",
    avatar: "AP",
    priority: "medium",
    category: "Sales",
  },
];

export const getAiRecommendations = (email: Email): AiRecommendation[] => {
  const recommendations: Record<string, AiRecommendation[]> = {
    "1": [
      { id: "r1", type: "reply", title: "Acknowledge & Escalate", description: "Send an immediate acknowledgment and escalate to billing team. Suggest issuing a $100 credit while investigation is underway.", confidence: 94 },
      { id: "r2", type: "action", title: "Auto-Generate Refund", description: "System detected the overcharge matches a known billing bug from March update. Auto-refund recommended.", confidence: 89 },
      { id: "r3", type: "insight", title: "Pattern Detected", description: "3 similar billing complaints received this week. Possible systemic issue with Plan B pricing tier.", confidence: 78 },
    ],
    "2": [
      { id: "r4", type: "reply", title: "Share Beta Access Link", description: "Dark mode beta is available internally. Share the opt-in link and collect feedback.", confidence: 91 },
      { id: "r5", type: "insight", title: "Feature Demand Signal", description: "Dark mode is the #2 most requested feature this quarter with 847 votes.", confidence: 96 },
    ],
    "3": [
      { id: "r6", type: "action", title: "Critical: Escalate to Engineering", description: "API 500 errors correlating with deployment v2.14.3. Recommend immediate rollback.", confidence: 97 },
      { id: "r7", type: "reply", title: "Send Status Page Link", description: "Incident already logged on status page. Share direct link and ETA.", confidence: 88 },
      { id: "r8", type: "insight", title: "Revenue Impact", description: "Customer processes ~$180K/hour in orders. Each hour of downtime = significant revenue loss. Priority escalation justified.", confidence: 92 },
    ],
    "4": [
      { id: "r9", type: "reply", title: "Confirm Upgrade + Guide", description: "Verify upgrade status in admin panel and send Enterprise onboarding guide with team seat instructions.", confidence: 90 },
      { id: "r10", type: "action", title: "Provision Team Seats", description: "Pre-provision 5 seats and send invitation links directly.", confidence: 85 },
    ],
    "5": [
      { id: "r11", type: "reply", title: "Suggest Batch Export", description: "Recommend using the batch export API endpoint with pagination (500K rows per batch).", confidence: 93 },
      { id: "r12", type: "action", title: "Trigger Server-Side Export", description: "Initiate async export job and email the CSV when complete.", confidence: 87 },
    ],
    "6": [
      { id: "r13", type: "action", title: "Urgent: Complete Deletion", description: "GDPR deadline approaching in 5 days. Trigger data deletion pipeline immediately.", confidence: 98 },
      { id: "r14", type: "reply", title: "Send Compliance Update", description: "Provide deletion progress report and expected completion date.", confidence: 91 },
      { id: "r15", type: "insight", title: "Legal Risk Alert", description: "Non-compliance with GDPR Article 17 can result in fines up to €20M or 4% of annual revenue.", confidence: 99 },
    ],
    "7": [
      { id: "r16", type: "reply", title: "Send Partnership Deck", description: "Share APAC reseller program details and schedule intro call with partnerships team.", confidence: 88 },
      { id: "r17", type: "insight", title: "Opportunity Score: High", description: "500+ enterprise clients in APAC aligns with Q2 expansion goals. Estimated pipeline value: $2.4M ARR.", confidence: 82 },
    ],
  };
  return recommendations[email.id] || [];
};
