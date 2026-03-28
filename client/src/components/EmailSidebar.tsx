import { Mail, Inbox, CheckCircle, XCircle, Clock, BarChart3, Star, LogOut, Plus, Shield, UserCircle } from "lucide-react";
import { TicketStatus } from "@/data/emails";
import { TicketCounts } from "@/lib/api";
import { useSession } from "@/context/SessionContext";

interface EmailSidebarProps {
  activeFilter: TicketStatus | "all";
  onFilterChange: (filter: TicketStatus | "all") => void;
  counts: TicketCounts;
  onNewTicket?: () => void;
}

const navItems = [
  { id: "all" as const,         label: "All Tickets", icon: Mail },
  { id: "open" as const,        label: "Open",        icon: Inbox },
  { id: "in_progress" as const, label: "In Progress", icon: Clock },
  { id: "resolved" as const,    label: "Resolved",    icon: CheckCircle },
  { id: "closed" as const,      label: "Closed",      icon: XCircle },
];

const EmailSidebar = ({ activeFilter, onFilterChange, counts, onNewTicket }: EmailSidebarProps) => {
  const { session, clearSession } = useSession();
  const isCustomer = session?.type === "customer";

  const person = session?.data as any;
  const initials = person
    ? person.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <aside className="w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col h-screen border-r border-sidebar-border">
      {/* Logo */}
      <div className="p-6 pb-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
          <Mail className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-base text-sidebar-foreground">MailDesk</h1>
          <p className="text-xs text-sidebar-foreground/50">AI-Powered Support</p>
        </div>
      </div>

      {/* Current identity card */}
      {session && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-sidebar-accent border border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground truncate">{person?.name}</p>
              <p className="text-[10px] text-sidebar-foreground/50 flex items-center gap-1 truncate">
                {isCustomer
                  ? <><UserCircle className="w-2.5 h-2.5" /> {person?.company || "Customer"}</>
                  : <><Shield className="w-2.5 h-2.5" /> {person?.department || "Agent"}</>
                }
              </p>
            </div>
            {!isCustomer && (
              <div className={`w-2 h-2 rounded-full shrink-0 ${
                person?.status === "online" ? "bg-green-400" : person?.status === "busy" ? "bg-amber-400" : "bg-muted-foreground/40"
              }`} />
            )}
          </div>
        </div>
      )}

      {/* New ticket button (customer mode) */}
      {onNewTicket && (
        <div className="px-3 mb-2">
          <button
            onClick={onNewTicket}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            New Ticket
          </button>
        </div>
      )}

      <nav className="flex-1 px-3 mt-1 overflow-y-auto">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/40 px-3 mb-2">
          {isCustomer ? "My Tickets" : "Tickets"}
        </p>
        {navItems.map((item) => {
          const isActive = activeFilter === item.id;
          const count = counts[item.id as keyof TicketCounts] ?? 0;
          return (
            <button
              key={item.id}
              onClick={() => onFilterChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all mb-0.5 ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span className="flex-1 text-left">{item.label}</span>
              {count > 0 && (
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-sidebar-primary/20 text-sidebar-primary"
                      : "bg-sidebar-accent text-sidebar-foreground/60"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}

        {/* Agent-only section */}
        {!isCustomer && (
          <div className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/40 px-3 mb-2">
              Insights
            </p>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all">
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all">
              <Star className="w-4 h-4" />
              <span>Starred</span>
            </button>
          </div>
        )}
      </nav>

      {/* Footer: live stats + switch identity */}
      <div className="p-3 space-y-2">
        <div className="p-3 rounded-xl bg-sidebar-accent border border-sidebar-border">
          <div className="flex items-center gap-2 mb-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-sidebar-foreground">Live Stats</span>
          </div>
          <p className="text-[11px] text-sidebar-foreground/60 leading-relaxed">
            {counts.open} open · {counts.in_progress} in progress · {counts.resolved} resolved
          </p>
        </div>

        <button
          onClick={clearSession}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Switch Identity</span>
        </button>
      </div>
    </aside>
  );
};

export default EmailSidebar;
