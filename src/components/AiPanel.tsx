import { motion } from "framer-motion";
import { AiRecommendation } from "@/data/emails";
import { Sparkles, MessageSquare, Zap, Lightbulb } from "lucide-react";

interface AiPanelProps {
  recommendations: AiRecommendation[];
}

const typeConfig: Record<string, { icon: typeof Sparkles; color: string; bg: string }> = {
  reply: { icon: MessageSquare, color: "text-primary", bg: "bg-primary/10" },
  action: { icon: Zap, color: "text-accent", bg: "bg-accent/10" },
  insight: { icon: Lightbulb, color: "text-status-received", bg: "bg-status-received/10" },
};

const AiPanel = ({ recommendations }: AiPanelProps) => {
  if (recommendations.length === 0) return null;

  return (
    <div className="border-t border-border bg-muted/30 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: "var(--ai-gradient)" }}>
          <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <h3 className="text-sm font-bold text-foreground">AI Recommendations</h3>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
          {recommendations.length} suggestions
        </span>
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
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-xl p-4 border border-border hover:border-primary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      {rec.title}
                    </h4>
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-12 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${rec.confidence}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">{rec.confidence}%</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{rec.description}</p>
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
