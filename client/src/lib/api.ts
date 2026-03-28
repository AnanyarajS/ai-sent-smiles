// src/lib/api.ts
// Typed HTTP client for the MailDesk backend API.

import type { Ticket, Customer, Agent, EmailMessage, StatusHistory, TicketStatus } from "@/data/emails";

const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json() as Promise<T>;
}

// ── Tickets ───────────────────────────────────────────────────────────────

export interface TicketWithRelations extends Ticket {
  customer: Customer;
  agent: Agent | null;
}

export interface TicketCounts {
  all: number;
  open: number;
  in_progress: number;
  resolved: number;
  closed: number;
}

export const api = {
  // Tickets
  getTickets: (status?: TicketStatus | "all", customerID?: string) => {
    const params = new URLSearchParams();
    if (status && status !== "all") params.set("status", status);
    if (customerID) params.set("customerID", customerID);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return request<TicketWithRelations[]>(`/tickets${qs}`);
  },

  getTicketCounts: () => request<TicketCounts>("/tickets/counts"),

  getTicket: (id: string) => request<TicketWithRelations>(`/tickets/${id}`),

  createTicket: (data: {
    customerID: string;
    subject: string;
    description?: string;
    priority?: string;
    category?: string;
    agentID?: string;
  }) => request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(data) }),

  updateTicketStatus: (id: string, status: TicketStatus, changedBy?: string) =>
    request<Ticket>(`/tickets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, changedBy }),
    }),

  // Messages
  getMessages: (ticketID: string) =>
    request<EmailMessage[]>(`/tickets/${ticketID}/messages`),

  sendMessage: (
    ticketID: string,
    data: { senderType: "agent" | "customer" | "system"; senderName: string; messageBody: string }
  ) =>
    request<EmailMessage>(`/tickets/${ticketID}/messages`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Status history
  getStatusHistory: (ticketID: string) =>
    request<StatusHistory[]>(`/tickets/${ticketID}/history`),

  // Customers
  getCustomers: () => request<Customer[]>("/customers"),
  getCustomer: (id: string) => request<Customer>(`/customers/${id}`),
  createCustomer: (data: { name: string; email: string; phone?: string; company?: string }) =>
    request<Customer>("/customers", { method: "POST", body: JSON.stringify(data) }),

  // Agents
  getAgents: () => request<Agent[]>("/agents"),
  getAgent: (id: string) => request<Agent>(`/agents/${id}`),
  createAgent: (data: { name: string; email: string; department?: string }) =>
    request<Agent>("/agents", { method: "POST", body: JSON.stringify(data) }),
  updateAgentStatus: (id: string, status: "online" | "offline" | "busy") =>
    request<Agent>(`/agents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
