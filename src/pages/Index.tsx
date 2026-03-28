import { useState } from "react";
import EmailSidebar from "@/components/EmailSidebar";
import EmailList from "@/components/EmailList";
import EmailDetail from "@/components/EmailDetail";
import { tickets, Ticket, TicketStatus } from "@/data/emails";

const Index = () => {
  const [filter, setFilter] = useState<TicketStatus | "all">("all");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    in_progress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <EmailSidebar activeFilter={filter} onFilterChange={setFilter} counts={counts} />
      <EmailList tickets={tickets} selectedId={selectedTicket?.ticketID ?? null} onSelect={setSelectedTicket} filter={filter} />
      <EmailDetail ticket={selectedTicket} />
    </div>
  );
};

export default Index;
