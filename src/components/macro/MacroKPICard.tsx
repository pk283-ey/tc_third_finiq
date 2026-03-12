import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { MacroKPI } from "@/data/macroSimulatorData";

interface Props {
  kpi: MacroKPI;
  index: number;
  isShimmering?: boolean;
}

const confidenceColor: Record<string, string> = {
  High: "bg-emerald-500/15 text-emerald-500",
  Medium: "bg-amber-500/15 text-amber-500",
  Low: "bg-red-500/15 text-red-500",
};

const MacroKPICard = ({ kpi, index, isShimmering }: Props) => {
  const delta = kpi.projected - kpi.actual;
  const deltaPct = kpi.actual !== 0 ? (delta / kpi.actual) * 100 : 0;
  const isPositive = delta >= 0;

  const formatVal = (v: number) => {
    if (kpi.unit === "%" || kpi.unit === "x") return v.toFixed(1);
    if (kpi.unit === "Days" || kpi.unit === "weeks") return v.toFixed(0);
    if (Math.abs(v) >= 10000) return v.toLocaleString("en-IN");
    if (Math.abs(v) >= 100) return v.toLocaleString("en-IN");
    return v.toFixed(1);
  };

  const showCurrency = kpi.unit === "₹ Cr" || kpi.unit === "₹" || kpi.unit.includes("₹");

  // Sparkline
  const allVals = [...kpi.trend, ...kpi.projTrend];
  const min = Math.min(...allVals);
  const max = Math.max(...allVals);
  const range = max - min || 1;
  const sparkW = 120;
  const sparkH = 24;
  const step = sparkW / (allVals.length - 1);

  const toY = (v: number) => sparkH - ((v - min) / range) * (sparkH - 4) - 2;
  const actualPath = kpi.trend.map((v, i) => `${i === 0 ? "M" : "L"}${i * step},${toY(v)}`).join(" ");
  const projStart = kpi.trend.length - 1;
  const projPath = [kpi.trend[kpi.trend.length - 1], ...kpi.projTrend]
    .map((v, i) => `${i === 0 ? "M" : "L"}${(projStart + i) * step},${toY(v)}`)
    .join(" ");

  // P10-P90 bar
  const p10p90Range = kpi.p90 - kpi.p10;
  const p50Pos = p10p90Range > 0 ? ((kpi.p50 - kpi.p10) / p10p90Range) * 100 : 50;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={`bg-card rounded-lg border border-border/60 p-3 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer animate-fade-in-up relative overflow-hidden ${
            isShimmering ? "after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-gold/10 after:to-transparent after:animate-pulse" : ""
          }`}
          style={{ animationDelay: `${index * 60}ms`, animationFillMode: "both" }}
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground leading-tight block max-w-[70%]">
              {kpi.name}
            </span>
            <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded ${confidenceColor[kpi.confidence]}`}>
              {kpi.confidence}
            </span>
          </div>

          {kpi.industrySpecific && (
            <span className="text-[8px] text-amber-500 block mt-0.5">Industry-Specific Metric</span>
          )}

          {/* Actual */}
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="font-mono text-lg font-bold text-foreground leading-none">
              {showCurrency && "₹"}{formatVal(kpi.actual)}
            </span>
            <span className="text-[10px] text-muted-foreground">{kpi.unit.replace("₹ ", "").replace("₹", "")}</span>
          </div>

          {/* Projected */}
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`font-mono text-sm font-semibold ${isPositive ? "text-emerald-500" : "text-red-500"}`}>
              →{showCurrency && "₹"}{formatVal(kpi.projected)}
            </span>
            <span className={`text-[10px] font-mono font-semibold flex items-center gap-0.5 ${isPositive ? "text-emerald-500" : "text-red-500"}`}>
              {isPositive ? "▲" : "▼"}{Math.abs(deltaPct).toFixed(1)}%
            </span>
          </div>

          {/* P10-P90 bar */}
          <div className="mt-2">
            <div className="h-1.5 bg-muted rounded-full relative">
              <div
                className="absolute h-full bg-gold/30 rounded-full"
                style={{ left: "0%", width: "100%" }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-gold rounded-full"
                style={{ left: `${p50Pos}%`, transform: `translateX(-50%) translateY(-50%)` }}
              />
            </div>
            <div className="flex justify-between mt-0.5">
              <span className="text-[8px] text-muted-foreground font-mono">P10: {formatVal(kpi.p10)}</span>
              <span className="text-[8px] text-muted-foreground font-mono">P90: {formatVal(kpi.p90)}</span>
            </div>
          </div>

          {/* Sparkline */}
          <svg width={sparkW} height={sparkH} className="mt-1.5">
            <path d={actualPath} fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.5" opacity="0.6" />
            <path d={projPath} fill="none" stroke="hsl(var(--gold))" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.8" />
          </svg>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[260px] bg-navy text-white border-gold/40 p-3">
        <p className="text-xs font-bold text-gold mb-1">{kpi.name}</p>
        <div className="space-y-0.5 font-mono text-[11px]">
          <p>P10: {showCurrency && "₹"}{formatVal(kpi.p10)} <span className="text-muted-foreground">(downside)</span></p>
          <p>P50: {showCurrency && "₹"}{formatVal(kpi.p50)} <span className="text-muted-foreground">(base)</span></p>
          <p>P90: {showCurrency && "₹"}{formatVal(kpi.p90)} <span className="text-muted-foreground">(upside)</span></p>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5 italic">Top driver: {kpi.topDriver} contributing {kpi.topDriverImpact} impact</p>
      </TooltipContent>
    </Tooltip>
  );
};

export default MacroKPICard;
