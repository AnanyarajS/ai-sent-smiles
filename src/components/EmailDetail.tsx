import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ticket, getCustomerById, getAgentById, getMessagesForTicket, getAiRecommendations, EmailMessage } from "@/data/emails";
import { Send, Sparkles, Paperclip, Smile, Clock, Bot, Building, Mail as MailIcon, Phone } from "lucide-react";
import AiPanel from "./AiPanel";

interface ChatMessage {
  id: string;
  sender: "customer" | "agent" | "system";
  name: string;
  avatar: string;
  content: string;
  timestamp: string;
}

interface EmailDetailProps {
  ticket: Ticket | null;
}

const EmailDetail = ({ ticket }: EmailDetailProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ticket) {
      const ticketMessages = getMessagesForTicket(ticket.ticketID);
      const customer = getCustomerById(ticket.customerID);
      const chatMsgs: ChatMessage[] = ticketMessages.map((m) => ({
        id: m.emailID,
        sender: m.senderType === "customer" ? "customer" : "agent",
        name: m.senderName,
        avatar: m.senderType === "customer"
          ? (customer?.name.split(" ").map(n => n[0]).join("") ?? "??")
          : "AG",
        content: m.messageBody,
        timestamp: m.timestamp,
      }));
      setMessages(chatMsgs);
      setInputValue("");
    }
  }, [ticket?.ticketID]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || !ticket) return;
    const agent = getAgentById(ticket.agentID);

    const agentMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "agent",
      name: agent?.name ?? "You",
      avatar: "AG",
      content: inputValue.trim(),
      timestamp: "Just now",
    };
    setMessages((prev) => [...prev, agentMsg]);
    setInputValue("");

    const customer = getCustomerById(ticket.customerID);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: "customer",
          name: customer?.name ?? "Customer",
          avatar: customer?.name.split(" ").map(n => n[0]).join("") ?? "??",
          content: "Thank you for the quick response! That's really helpful. I appreciate you looking into this.",
          timestamp: "Just now",
        },
      ]);
    }, 2500);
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

  if (!ticket) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Select a ticket</h3>
          <p className="text-sm text-muted-foreground">Choose a ticket to start chatting with AI recommendations</p>
        </div>
      </div>
    );
  }

  const customer = getCustomerById(ticket.customerID);
  const agent = getAgentById(ticket.agentID);
  const recommendations = getAiRecommendations(ticket);
  const customerAvatar = customer?.name.split(" ").map(n => n[0]).join("") ?? "??";

  return (
    <div className="flex-1 flex h-screen">
      {/* Chat Area */}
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
          <div className="flex items-center gap-2">
            {customer && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Building className="w-3 h-3" />
                {customer.company}
              </span>
            )}
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{ticket.category}</span>
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                ticket.priority === "critical"
                  ? "bg-destructive/10 text-destructive"
                  : ticket.priority === "high"
                  ? "bg-destructive/10 text-destructive"
                  : ticket.priority === "medium"
                  ? "bg-status-received/10 text-status-received"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
            </span>
            {agent && (
              <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                Agent: {agent.name}
              </span>
            )}
            <button
              onClick={() => setShowAiPanel(!showAiPanel)}
              className={`p-2 rounded-lg transition-colors ${
                showAiPanel ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
              }`}
              title="Toggle AI Panel"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.sender === "agent" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                    msg.sender === "agent"
                      ? "bg-primary text-primary-foreground"
                      : msg.sender === "system"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {msg.sender === "system" ? <Bot className="w-4 h-4" /> : msg.avatar}
                </div>
                <div className={`max-w-[70%] ${msg.sender === "agent" ? "items-end" : ""}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-foreground">{msg.name}</span>
                    <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {msg.timestamp}
                    </span>
                  </div>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.sender === "agent"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : msg.sender === "system"
                        ? "bg-accent/10 text-foreground border border-accent/20 rounded-tl-sm"
                        : "bg-card border border-border text-foreground rounded-tl-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[11px] font-bold text-secondary-foreground">
                {customerAvatar}
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-border bg-card shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={handleQuickReply}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              AI Quick Reply
            </button>
          </div>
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
              placeholder="Type your reply..."
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none py-2 max-h-32"
              style={{ minHeight: "36px" }}
            />
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Smile className="w-4 h-4" />
            </button>
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Side Panel */}
      <AnimatePresence>
        {showAiPanel && (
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
