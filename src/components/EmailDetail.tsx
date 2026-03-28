import { motion } from "framer-motion";
import { Email, getAiRecommendations } from "@/data/emails";
import { Reply, Forward, MoreHorizontal, Paperclip, Tag, Clock } from "lucide-react";
import AiPanel from "./AiPanel";

interface EmailDetailProps {
  email: Email | null;
}

const EmailDetail = ({ email }: EmailDetailProps) => {
  if (!email) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Reply className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Select a conversation</h3>
          <p className="text-sm text-muted-foreground">Choose an email to view details and AI recommendations</p>
        </div>
      </div>
    );
  }

  const recommendations = getAiRecommendations(email);

  return (
    <motion.div
      key={email.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col h-screen bg-background overflow-y-auto"
    >
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">{email.subject}</h2>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{email.from}</span>
              <span>·</span>
              <span>{email.fromEmail}</span>
              <span>·</span>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{email.date}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Reply className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Forward className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Tag className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
            {email.category}
          </span>
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              email.priority === "high"
                ? "bg-destructive/10 text-destructive"
                : email.priority === "medium"
                ? "bg-status-received/10 text-status-received"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {email.priority.charAt(0).toUpperCase() + email.priority.slice(1)} Priority
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex-1">
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-secondary-foreground">
              {email.avatar}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{email.from}</p>
              <p className="text-xs text-muted-foreground">to me · {email.date}</p>
            </div>
          </div>
          <div className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">{email.body}</div>
        </div>
      </div>

      {/* AI Recommendations */}
      <AiPanel recommendations={recommendations} />
    </motion.div>
  );
};

export default EmailDetail;
