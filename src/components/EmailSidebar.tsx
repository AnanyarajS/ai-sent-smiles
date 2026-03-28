import { Mail, Inbox, Send, CheckCircle, XCircle, Clock, BarChart3, Star } from "lucide-react";
import { TicketStatus } from "@/data/emails";

interface EmailSidebarProps {
  activeFilter: TicketStatus | "all";
  onFilterChange: (filter: TicketStatus | "all") => void;
  counts: Record<string, number>;
}

const navItems = [
  { id: "all" as const, label: "All Tickets", icon: Mail },
  { id: "open" as const, label: "Open", icon: Inbox },
  { id: "in_progress" as const, label: "In Progress", icon: Clock },
  { id: "resolved" as const, label: "Resolved", icon: CheckCircle },
  { id: "closed" as const, label: "Closed", icon: XCircle },
];

const EmailSidebar = ({ activeFilter, onFilterChange, counts }: EmailSidebarProps) => {
  return (
    <aside className="w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col h-screen border-r border-sidebar-border">
      <div className="p-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
          <Mail className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-base text-sidebar-foreground">MailDesk</h1>
          <p className="text-xs text-sidebar-foreground/50">AI-Powered Support</p>
        </div>
      </div>

      <nav className="flex-1 px-3 mt-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/40 px-3 mb-2">
          Tickets
        </p>
        {navItems.map((item) => {
          const isActive = activeFilter === item.id;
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
              {(counts[item.id] ?? 0) > 0 && (
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-sidebar-primary/20 text-sidebar-primary"
                      : "bg-sidebar-accent text-sidebar-foreground/60"
                  }`}
                >
                  {counts[item.id]}
                </span>
              )}
            </button>
          );
        })}

        <div className="mt-8">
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
      </nav>

      <div className="p-4 m-3 rounded-xl bg-sidebar-accent border border-sidebar-border">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
            <BarChart3 className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-sidebar-foreground">AI Summary</span>
        </div>
        <p className="text-[11px] text-sidebar-foreground/60 leading-relaxed">
          3 high-priority tickets today. Average response time: 12 min. AI resolved 68% of queries automatically.
        </p>
      </div>
    </aside>
  );
};

export default EmailSidebar;
