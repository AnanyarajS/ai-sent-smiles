import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Email, getAiRecommendations } from "@/data/emails";
import { Send, Sparkles, Paperclip, Smile, Clock, Bot } from "lucide-react";
import AiPanel from "./AiPanel";

interface ChatMessage {
  id: string;
  sender: "customer" | "agent" | "ai";
  name: string;
  avatar: string;
  content: string;
  timestamp: string;
}

interface EmailDetailProps {
  email: Email | null;
}

const buildInitialMessages = (email: Email): ChatMessage[] => [
  {
    id: "msg-1",
    sender: "customer",
    name: email.from,
    avatar: email.avatar,
    content: email.body,
    timestamp: email.date,
  },
];

const agentResponses: Record<string, string> = {
  "1": "Hi Sarah, thanks for reaching out! I've checked your account and I can see the discrepancy on invoice #4821. Let me escalate this to our billing team right away. In the meantime, I've applied a $100 credit to your account as a goodwill gesture.",
  "2": "Hey James! Great news — I can actually get you early beta access right now. I'll send over the opt-in link shortly. Would love to hear your team's feedback once you try it out!",
  "3": "Emily, I understand the urgency. I've escalated this to our engineering team as P0. We've identified the issue is related to deployment v2.14.3. A rollback is in progress and should be complete within the next 15 minutes.",
  "4": "Hi David! I can confirm your Enterprise upgrade went through successfully. There was a brief caching delay — could you try logging out and back in? For the 5 additional seats, I'll provision them right now and send invite links to your email.",
  "5": "Hi Lisa! For datasets of that size, I'd recommend using our batch export API. You can export in chunks of 500K rows. Alternatively, I can trigger a server-side async export and email you the CSV directly — which would you prefer?",
  "6": "Marco, I sincerely apologize for the delay. I've flagged this as urgent with our data protection team. The deletion process has been initiated and you should receive a formal confirmation within 48 hours, well within the GDPR deadline.",
  "7": "Aisha, thank you for your interest! Our APAC reseller program is a great fit for your client base. I'll connect you with our partnerships team and share our reseller deck. Are you available for a call this Thursday or Friday?",
};

const EmailDetail = ({ email }: EmailDetailProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (email) {
      setMessages(buildInitialMessages(email));
      setInputValue("");
    }
  }, [email?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || !email) return;

    const agentMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "agent",
      name: "You",
      avatar: "AG",
      content: inputValue.trim(),
      timestamp: "Just now",
    };
    setMessages((prev) => [...prev, agentMsg]);
    setInputValue("");

    // Simulate customer reply
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: "customer",
          name: email.from,
          avatar: email.avatar,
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
    if (!email) return;
    const reply = agentResponses[email.id] || "Thank you for contacting us. Let me look into this and get back to you shortly.";
    setInputValue(reply);
    inputRef.current?.focus();
  };

  if (!email) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Select a conversation</h3>
          <p className="text-sm text-muted-foreground">Choose an email to start chatting with AI recommendations</p>
        </div>
      </div>
    );
  }

  const recommendations = getAiRecommendations(email);

  return (
    <div className="flex-1 flex h-screen">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-card flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground">
              {email.avatar}
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{email.from}</h2>
              <p className="text-xs text-muted-foreground">{email.subject}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{email.category}</span>
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                email.priority === "high"
                  ? "bg-destructive/10 text-destructive"
                  : email.priority === "medium"
                  ? "bg-status-received/10 text-status-received"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {email.priority.charAt(0).toUpperCase() + email.priority.slice(1)}
            </span>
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
                      : msg.sender === "ai"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {msg.sender === "ai" ? <Bot className="w-4 h-4" /> : msg.avatar}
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
                        : msg.sender === "ai"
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
                {email.avatar}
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
