import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TicketWithRelations, api } from "@/lib/api";
import { TicketStatus, getAiRecommendations } from "@/data/emails";
import { useSession } from "@/context/SessionContext";
import {
  Send, Sparkles, Paperclip, Smile, Clock, Bot, Building,
  ChevronDown, Loader2, Plus,
} from "lucide-react";
import AiPanel from "./AiPanel";
import { toast } from "@/hooks/use-toast";

interface ChatMessage {
  id: string;
  sender: "customer" | "agent" | "system";
  name: string;
  avatar: string;
  content: string;
  timestamp: string;
}

interface EmailDetailProps {
  ticket: TicketWithRelations | null;
  onNewTicket?: () => void;
}

const STATUS_OPTIONS: { value: TicketStatus; label: string; color: string }[] = [
  { value: "open",        label: "Open",        color: "text-status-new" },
  { value: "in_progress", label: "In Progress", color: "text-status-replied" },
  { value: "resolved",    label: "Resolved",    color: "text-status-received" },
  { value: "closed",      label: "Closed",      color: "text-muted-foreground" },
];

const EmailDetail = ({ ticket, onNewTicket }: EmailDetailProps) => {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const isCustomer = session?.type === "customer";
  const isAgent = session?.type === "agent";

  const [inputValue, setInputValue] = useState("");
  const [showAiPanel, setShowAiPanel] = useState(!isCustomer);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ── Fetch messages ────────────────────────────────────────────────────────
  const { data: rawMessages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["messages", ticket?.ticketID],
    queryFn: () => api.getMessages(ticket!.ticketID),
    enabled: !!ticket,
    refetchInterval: 10000, // poll every 10s for new replies
  });

  const messages: ChatMessage[] = rawMessages.map((m) => ({
    id: m.emailID,
    sender: m.senderType === "customer" ? "customer" : m.senderType === "system" ? "system" : "agent",
    name: m.senderName,
    avatar:
      m.senderType === "customer"
        ? (ticket?.customer?.name.split(" ").map((n) => n[0]).join("") ?? "??")
        : "AG",
    content: m.messageBody,
    timestamp: new Date(m.timestamp).toLocaleDateString(undefined, {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    }),
  }));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    setInputValue("");
    setShowStatusMenu(false);
  }, [ticket?.ticketID]);

  // ── Mutations ─────────────────────────────────────────────────────────────
  const sendMutation = useMutation({
    mutationFn: (messageBody: string) => {
      const senderName = session?.data
        ? (session.data as any).name
        : isCustomer ? ticket?.customer?.name ?? "Customer" : ticket?.agent?.name ?? "Agent";
      return api.sendMessage(ticket!.ticketID, {
        senderType: isCustomer ? "customer" : "agent",
        senderName,
        messageBody,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", ticket?.ticketID] });
      setInputValue("");
    },
    onError: (err: Error) => {
      toast({ title: "Failed to send", description: err.message, variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: TicketStatus) =>
      api.updateTicketStatus(ticket!.ticketID, newStatus, (session?.data as any)?.agentID),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["ticket-counts"] });
      setShowStatusMenu(false);
      toast({ title: "Status updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to update status", description: err.message, variant: "destructive" });
    },
  });

  const handleSend = () => {
    if (!inputValue.trim() || !ticket) return;
    sendMutation.mutate(inputValue.trim());
  };

  const handleUseAiSuggestion = (text: string) => {
    setInputValue(text);
    inputRef.current?.focus();
  };

  const handleQuickReply = () => {
    if (!ticket) return;
    setInputValue("Thank you for contacting us. Let me look into this and get back to you shortly.");
    inputRef.current?.focus();
  };

  // ── Empty state ───────────────────────────────────────────────────────────
  if (!ticket) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">
            {isCustomer ? "Your tickets" : "Select a ticket"}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {isCustomer
              ? "Choose a ticket to view the conversation"
              : "Choose a ticket to start chatting with AI recommendations"}
          </p>
          {isCustomer && onNewTicket && (
            <button
              onClick={onNewTicket}
              className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Open a new ticket
            </button>
          )}
        </div>
      </div>
    );
  }

  const { customer, agent } = ticket;
  const recommendations = getAiRecommendations(ticket.ticketID);
  const customerAvatar = customer?.name.split(" ").map((n) => n[0]).join("") ?? "??";
  const currentStatusLabel = STATUS_OPTIONS.find((s) => s.value === ticket.status)?.label ?? ticket.status;

  return (
    <div className="flex-1 flex h-screen">
      {/* ── Chat Area ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-card flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground">
              {customerAvatar}
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{customer?.name}</h2>
              <p className="text-xs text-muted-foreground">{ticket.subject}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {customer && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Building className="w-3 h-3" />
                {customer.company}
              </span>
            )}
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
              {ticket.category}
            </span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              ticket.priority === "critical" || ticket.priority === "high"
                ? "bg-destructive/10 text-destructive"
                : ticket.priority === "medium"
                ? "bg-status-received/10 text-status-received"
                : "bg-muted text-muted-foreground"
            }`}>
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
            </span>
            {agent && (
              <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                Agent: {agent.name}
              </span>
            )}

            {/* Status dropdown — agents only */}
            {isAgent && (
              <div className="relative">
                <button
                  onClick={() => setShowStatusMenu((v) => !v)}
                  className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border border-border hover:bg-muted transition-colors"
                  disabled={statusMutation.isPending}
                >
                  {statusMutation.isPending
                    ? <Loader2 className="w-3 h-3 animate-spin" />
                    : <>{currentStatusLabel}<ChevronDown className="w-3 h-3" /></>
                  }
                </button>
                <AnimatePresence>
                  {showStatusMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-lg py-1 min-w-[140px]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => statusMutation.mutate(opt.value)}
                          className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-muted transition-colors ${opt.color} ${
                            ticket.status === opt.value ? "opacity-40 cursor-default" : ""
                          }`}
                          disabled={ticket.status === opt.value}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Customer: simple status badge */}
            {isCustomer && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                {currentStatusLabel}
              </span>
            )}

            {/* AI panel toggle — agents only */}
            {isAgent && (
              <button
                onClick={() => setShowAiPanel(!showAiPanel)}
                className={`p-2 rounded-lg transition-colors ${
                  showAiPanel ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
                }`}
                title="Toggle AI Panel"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messagesLoading && (
            <div className="flex items-center justify-center h-24 text-muted-foreground gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Loading messages…</span>
            </div>
          )}

          <AnimatePresence>
            {messages.map((msg) => {
              const isMine = isCustomer
                ? msg.sender === "customer"
                : msg.sender === "agent";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isMine ? "flex-row-reverse" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                    isMine
                      ? "bg-primary text-primary-foreground"
                      : msg.sender === "system"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}>
                    {msg.sender === "system" ? <Bot className="w-4 h-4" /> : msg.avatar}
                  </div>
                  <div className={`max-w-[70%] ${isMine ? "items-end" : ""}`}>
                    <div className={`flex items-center gap-2 mb-1 ${isMine ? "flex-row-reverse" : ""}`}>
                      <span className="text-xs font-semibold text-foreground">{msg.name}</span>
                      <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {msg.timestamp}
                      </span>
                    </div>
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isMine
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : msg.sender === "system"
                        ? "bg-accent/10 text-foreground border border-accent/20 rounded-tl-sm"
                        : "bg-card border border-border text-foreground rounded-tl-sm"
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {sendMutation.isPending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 flex-row-reverse">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-[11px] font-bold text-primary-foreground">
                {isCustomer ? customerAvatar : "AG"}
              </div>
              <div className="bg-primary/20 border border-primary/20 rounded-2xl rounded-tr-sm px-4 py-3">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-border bg-card shrink-0">
          {/* Agent-only quick reply */}
          {isAgent && (
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={handleQuickReply}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                AI Quick Reply
              </button>
            </div>
          )}
          <div className="flex items-end gap-2 bg-background rounded-xl border border-border p-2">
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Paperclip className="w-4 h-4" />
            </button>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={isCustomer ? "Write a message to support…" : "Type your reply…"}
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none py-2 max-h-32"
              style={{ minHeight: "36px" }}
            />
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Smile className="w-4 h-4" />
            </button>
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || sendMutation.isPending}
              className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {sendMutation.isPending
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Send className="w-4 h-4" />
              }
            </button>
          </div>
        </div>
      </div>

      {/* ── AI Side Panel (agent only) ─────────────────────────────────────── */}
      <AnimatePresence>
        {isAgent && showAiPanel && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="border-l border-border bg-muted/30 overflow-y-auto overflow-x-hidden shrink-0 h-screen"
          >
            <div className="w-[340px]">
              <AiPanel recommendations={recommendations} onUseSuggestion={handleUseAiSuggestion} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmailDetail;
