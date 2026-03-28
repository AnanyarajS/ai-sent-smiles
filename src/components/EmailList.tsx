import { motion, AnimatePresence } from "framer-motion";
import { Email, EmailStatus } from "@/data/emails";
import { AlertCircle, ArrowUpRight } from "lucide-react";

interface EmailListProps {
  emails: Email[];
  selectedId: string | null;
  onSelect: (email: Email) => void;
  filter: EmailStatus | "all";
}

const statusConfig: Record<EmailStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-status-new/15 text-status-new" },
  replied: { label: "Replied", className: "bg-status-replied/15 text-status-replied" },
  received: { label: "Received", className: "bg-status-received/15 text-status-received" },
};

const EmailList = ({ emails, selectedId, onSelect, filter }: EmailListProps) => {
  const filtered = filter === "all" ? emails : emails.filter((e) => e.status === filter);

  return (
    <div className="w-96 shrink-0 border-r border-border bg-card flex flex-col h-screen">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-foreground">
          {filter === "all" ? "All Conversations" : `${statusConfig[filter]?.label} Emails`}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">{filtered.length} conversations</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence>
          {filtered.map((email, i) => (
            <motion.button
              key={email.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => onSelect(email)}
              className={`w-full text-left p-4 border-b border-border transition-all group ${
                selectedId === email.id
                  ? "bg-primary/5 border-l-2 border-l-primary"
                  : "hover:bg-muted/50 border-l-2 border-l-transparent"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground shrink-0">
                  {email.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-foreground truncate">{email.from}</span>
                    <span className="text-[11px] text-muted-foreground shrink-0 ml-2">{email.date}</span>
                  </div>
                  <p className="text-sm text-foreground/80 truncate mb-1.5">{email.subject}</p>
                  <p className="text-xs text-muted-foreground truncate">{email.preview}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusConfig[email.status].className}`}>
                      {statusConfig[email.status].label}
                    </span>
                    {email.priority === "high" && (
                      <span className="flex items-center gap-0.5 text-[10px] font-semibold text-destructive">
                        <AlertCircle className="w-3 h-3" />
                        Urgent
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted">{email.category}</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground/0 group-hover:text-muted-foreground transition-all shrink-0 mt-1" />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EmailList;
