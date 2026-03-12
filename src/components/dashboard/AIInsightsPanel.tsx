import { useState } from "react";
import { X, Sparkles, TrendingUp, AlertTriangle, Lightbulb, Send } from "lucide-react";
import { insightCards as mockInsightCards } from "@/data/mockDashboardData";
import type { ParsedFinancialData } from "@/lib/excelParser";
import type { InsightCard } from "@/lib/dashboardDataTransformer";
import { getAIResponseFromData } from "@/lib/dashboardDataTransformer";

interface Props {
  open: boolean;
  onClose: () => void;
  parsedData?: ParsedFinancialData | null;
  insightCards?: InsightCard[];
}

const iconMap = {
  trend: TrendingUp,
  alert: AlertTriangle,
  opportunity: Lightbulb,
};

interface ChatMessage {
  role: "user" | "ai";
  text: string;
  source?: string;
  table?: { headers: string[]; rows: string[][] };
}

const AIInsightsPanel = ({ open, onClose, parsedData, insightCards }: Props) => {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  const cards = insightCards ?? mockInsightCards;

  const suggestedPrompts = parsedData
    ? [
        "Show me the revenue trend across all periods",
        "What is the margin breakdown?",
        "Give me a cost breakdown for the latest period",
        "How has EBITDA changed over time?",
      ]
    : [
        "What drove margin decline in the last quarter?",
        "Show me a cost breakdown table for Q3 FY24",
        "How has ROCE trended over the last 7 quarters?",
      ];

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { role: "user", text };

    let aiMsg: ChatMessage;
    if (parsedData && Object.keys(parsedData.lineItems).length > 0) {
      const response = getAIResponseFromData(text, parsedData);
      aiMsg = { role: "ai", ...response };
    } else {
      aiMsg = {
        role: "ai",
        text: "No parsed financial data available. Please upload an Excel file with your P&L statement to get data-driven insights.",
      };
    }

    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput("");
  };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />}

      <div
        className={`fixed top-0 right-0 bottom-0 w-[420px] bg-navy z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" />
            <div>
              <h2 className="text-white font-bold text-base">AI Insights</h2>
              <p className="text-white/40 text-[10px]">Analysis based solely on your uploaded data</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Key Findings */}
          <div className="p-4">
            <span className="text-[9px] font-bold text-gold uppercase tracking-[0.15em]">Key Findings</span>
            <div className="flex flex-col gap-2.5 mt-2">
              {cards.map((card, i) => {
                const Icon = iconMap[card.icon] || AlertTriangle;
                return (
                  <div
                    key={i}
                    className="bg-white rounded-lg p-3 animate-fade-in-up"
                    style={{ animationDelay: `${i * 80}ms`, animationFillMode: "both" }}
                  >
                    <div className="flex items-start gap-2">
                      <Icon className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-[9px] font-bold text-gold uppercase tracking-wider">{card.category}</span>
                        <p className="text-xs text-navy mt-0.5 leading-relaxed">{card.text}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="inline-block px-1.5 py-0.5 rounded-full text-[9px] font-mono font-medium bg-gold/10 text-gold border border-gold/20">
                            {card.dataPoint}
                          </span>
                        </div>
                        <p className="text-[8px] text-gold/60 mt-1 font-mono">Source: {card.source}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-white/10 mx-4" />

          {/* Chat */}
          <div className="p-4">
            <span className="text-[9px] font-bold text-gold uppercase tracking-[0.15em]">Ask Your Data</span>
            <p className="text-white/40 text-[10px] mt-0.5 mb-2">
              Ask anything — answers are derived only from your uploaded files.
            </p>

            {chatMessages.length > 0 && (
              <div className="flex flex-col gap-2 mb-3 max-h-72 overflow-y-auto">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-white text-navy self-end ml-8"
                        : "bg-white/10 text-white/90 self-start mr-4"
                    }`}
                  >
                    {msg.text}
                    {msg.table && (
                      <div className="mt-2 overflow-x-auto rounded border border-white/10">
                        <table className="w-full text-[10px]">
                          <thead>
                            <tr className={msg.role === "ai" ? "bg-white/5" : "bg-navy/5"}>
                              {msg.table.headers.map((h, hi) => (
                                <th key={hi} className={`py-1 px-2 text-left font-semibold whitespace-nowrap ${
                                  msg.role === "ai" ? "text-gold" : "text-navy"
                                }`}>
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {msg.table.rows.map((row, ri) => (
                              <tr key={ri} className={ri % 2 === 0 ? (msg.role === "ai" ? "bg-white/5" : "bg-navy/5") : ""}>
                                {row.map((cell, ci) => (
                                  <td key={ci} className="py-0.5 px-2 font-mono whitespace-nowrap">{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {msg.source && (
                      <p className={`text-[9px] mt-1.5 font-mono ${msg.role === "ai" ? "text-gold/70" : "text-gold"}`}>
                        Source: {msg.source}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Suggested prompts */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 scrollbar-none">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 text-[10px] px-2.5 py-1 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
                placeholder="Ask about your financials..."
                className="flex-1 bg-white text-navy rounded-lg px-3 py-2 text-xs placeholder:text-navy/40 outline-none focus:ring-2 focus:ring-gold"
              />
              <button
                onClick={() => sendMessage(input)}
                className="p-2 bg-gold rounded-lg text-navy hover:bg-gold/90 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AIInsightsPanel;
