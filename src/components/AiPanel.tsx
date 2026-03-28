import { motion } from "framer-motion";
import { AiRecommendation } from "@/data/emails";
import { Sparkles, MessageSquare, Zap, Lightbulb, Copy, ArrowRight } from "lucide-react";

interface AiPanelProps {
  recommendations: AiRecommendation[];
  onUseSuggestion?: (text: string) => void;
}

const typeConfig: Record<string, { icon: typeof Sparkles; color: string; bg: string }> = {
  reply: { icon: MessageSquare, color: "text-primary", bg: "bg-primary/10" },
  action: { icon: Zap, color: "text-accent", bg: "bg-accent/10" },
  insight: { icon: Lightbulb, color: "text-status-received", bg: "bg-status-received/10" },
};

const AiPanel = ({ recommendations, onUseSuggestion }: AiPanelProps) => {
  if (recommendations.length === 0) return null;

  return (
    <div className="p-5">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--ai-gradient)" }}>
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground">AI Assistant</h3>
          <p className="text-[10px] text-muted-foreground">{recommendations.length} suggestions</p>
        </div>
      </div>

      <div className="grid gap-3">
        {recommendations.map((rec, i) => {
          const config = typeConfig[rec.type];
          const Icon = config.icon;
          return (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-card rounded-xl p-4 border border-border hover:border-primary/30 transition-all group"
            >
              <div className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-semibold text-foreground">{rec.title}</h4>
                    <div className="flex items-center gap-1">
                      <div className="h-1 w-8 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${rec.confidence}%` }} />
                      </div>
                      <span className="text-[9px] font-mono text-muted-foreground">{rec.confidence}%</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{rec.description}</p>
                  {rec.type === "reply" && onUseSuggestion && (
                    <button
                      onClick={() => onUseSuggestion(rec.description)}
                      className="flex items-center gap-1 text-[10px] font-semibold text-primary hover:text-primary/80 transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      Use as reply
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                  {rec.type === "action" && onUseSuggestion && (
                    <button
                      onClick={() => onUseSuggestion(rec.description)}
                      className="flex items-center gap-1 text-[10px] font-semibold text-accent hover:text-accent/80 transition-colors"
                    >
                      <Zap className="w-3 h-3" />
                      Apply action
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AiPanel;
