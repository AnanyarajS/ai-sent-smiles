import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import EmailSidebar from "@/components/EmailSidebar";
import EmailList from "@/components/EmailList";
import EmailDetail from "@/components/EmailDetail";
import IdentityModal from "@/components/IdentityModal";
import CreateTicketModal from "@/components/CreateTicketModal";
import { api, TicketWithRelations, TicketCounts } from "@/lib/api";
import { TicketStatus } from "@/data/emails";
import { useSession } from "@/context/SessionContext";

const Index = () => {
  const { session } = useSession();
  const [filter, setFilter] = useState<TicketStatus | "all">("all");
  const [selectedTicket, setSelectedTicket] = useState<TicketWithRelations | null>(null);
  const [showCreateTicket, setShowCreateTicket] = useState(false);

  const isCustomer = session?.type === "customer";
  const customerID = isCustomer ? session.data.customerID : undefined;

  // Fetch tickets — filtered by customerID when in customer mode
  const { data: tickets = [], isLoading: ticketsLoading } = useQuery({
    queryKey: ["tickets", filter, customerID],
    queryFn: () => api.getTickets(filter, customerID),
    enabled: !!session,
    refetchInterval: 30000,
  });

  // Counts — agent mode uses API, customer mode derives from the fetched tickets
  const { data: apiCounts } = useQuery({
    queryKey: ["ticket-counts"],
    queryFn: api.getTicketCounts,
    enabled: !!session && !isCustomer,
    refetchInterval: 30000,
  });

  const counts: TicketCounts = isCustomer
    ? {
        all: tickets.length,
        open: tickets.filter((t) => t.status === "open").length,
        in_progress: tickets.filter((t) => t.status === "in_progress").length,
        resolved: tickets.filter((t) => t.status === "resolved").length,
        closed: tickets.filter((t) => t.status === "closed").length,
      }
    : apiCounts ?? { all: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 };

  return (
    <>
      {/* Identity modal shown until user picks an identity */}
      {!session && <IdentityModal />}

      <div className="flex h-screen overflow-hidden bg-background">
        <EmailSidebar
          activeFilter={filter}
          onFilterChange={setFilter}
          counts={counts}
          onNewTicket={isCustomer ? () => setShowCreateTicket(true) : undefined}
        />
        <EmailList
          tickets={tickets}
          selectedId={selectedTicket?.ticketID ?? null}
          onSelect={setSelectedTicket}
          filter={filter}
          isLoading={ticketsLoading && !!session}
        />
        <EmailDetail
          ticket={selectedTicket}
          onNewTicket={isCustomer ? () => setShowCreateTicket(true) : undefined}
        />
      </div>

      {/* Create ticket modal for customer mode */}
      <AnimatePresence>
        {showCreateTicket && (
          <CreateTicketModal onClose={() => setShowCreateTicket(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default Index;
