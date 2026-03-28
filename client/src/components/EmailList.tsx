import { motion, AnimatePresence } from "framer-motion";
import { TicketStatus } from "@/data/emails";
import { TicketWithRelations } from "@/lib/api";
import { AlertCircle, ArrowUpRight, Loader2 } from "lucide-react";

interface EmailListProps {
  tickets: TicketWithRelations[];
  selectedId: string | null;
  onSelect: (ticket: TicketWithRelations) => void;
  filter: TicketStatus | "all";
  isLoading?: boolean;
}

const statusConfig: Record<TicketStatus, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-status-new/15 text-status-new" },
  in_progress: { label: "In Progress", className: "bg-status-replied/15 text-status-replied" },
  resolved: { label: "Resolved", className: "bg-status-received/15 text-status-received" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground" },
};

const EmailList = ({ tickets, selectedId, onSelect, filter, isLoading }: EmailListProps) => {
  const label =
    filter === "all" ? "All Tickets" : `${statusConfig[filter]?.label} Tickets`;

  return (
    <div className="w-96 shrink-0 border-r border-border bg-card flex flex-col h-screen">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-foreground">{label}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {isLoading ? "Loading…" : `${tickets.length} tickets`}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && (
          <div className="flex items-center justify-center h-32 text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading tickets…</span>
          </div>
        )}

        {!isLoading && tickets.length === 0 && (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            No tickets found.
          </div>
        )}

        <AnimatePresence>
          {tickets.map((ticket, i) => {
            const { customer, agent } = ticket;
            const avatar =
              customer?.name
                .split(" ")
                .map((n) => n[0])
                .join("") ?? "??";

            return (
              <motion.button
                key={ticket.ticketID}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => onSelect(ticket)}
                className={`w-full text-left p-4 border-b border-border transition-all group ${
                  selectedId === ticket.ticketID
                    ? "bg-primary/5 border-l-2 border-l-primary"
                    : "hover:bg-muted/50 border-l-2 border-l-transparent"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground shrink-0">
                    {avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {customer?.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground shrink-0 ml-2">
                        {ticket.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80 truncate mb-1">{ticket.subject}</p>
                    <p className="text-xs text-muted-foreground truncate">{ticket.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          statusConfig[ticket.status].className
                        }`}
                      >
                        {statusConfig[ticket.status].label}
                      </span>
                      {(ticket.priority === "high" || ticket.priority === "critical") && (
                        <span className="flex items-center gap-0.5 text-[10px] font-semibold text-destructive">
                          <AlertCircle className="w-3 h-3" />
                          {ticket.priority === "critical" ? "Critical" : "Urgent"}
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
                        {ticket.category}
                      </span>
                      {agent && (
                        <span className="text-[10px] text-muted-foreground ml-auto truncate">
                          → {agent.name.split(" ")[0]}
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground/0 group-hover:text-muted-foreground transition-all shrink-0 mt-1" />
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EmailList;
