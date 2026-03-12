import { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, Info, RotateCcw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { MacroFactor } from "@/data/macroSimulatorData";

interface Props {
  factors: MacroFactor[];
  onToggleFactor: (id: string) => void;
  overrides: Record<string, number>;
  onOverrideChange: (id: string, value: number) => void;
  onResetFactor: (id: string) => void;
  projectionHorizon: number;
  onHorizonChange: (h: number) => void;
  hasPending: boolean;
}

const FactorPanel = ({
  factors, onToggleFactor, overrides, onOverrideChange,
  onResetFactor, projectionHorizon, onHorizonChange, hasPending,
}: Props) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const activeFactors = factors.filter(f => f.enabled);
  const totalDefaultWt = factors.reduce((s, f) => s + f.defaultWeightage, 0);
  const activeDefaultWt = activeFactors.reduce((s, f) => s + f.defaultWeightage, 0);

  const getWeightage = (f: MacroFactor) => {
    if (!f.enabled) return 0;
    return Math.round((f.defaultWeightage / activeDefaultWt) * 100);
  };

  // category colors for the bar
  const barSegments = activeFactors.map(f => ({
    pct: getWeightage(f),
    color: f.categoryColor,
  }));

  return (
    <div className="w-[340px] shrink-0 h-full overflow-y-auto bg-navy border-r border-sidebar-border px-5 py-5 flex flex-col gap-5">
      {/* Header */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-widest text-gold">Macroeconomic Factors</h3>
        <p className="text-muted-foreground text-xs mt-1">
          Toggle factors on/off. Disabled factors redistribute their weightage proportionally across active ones.
        </p>
      </div>

      {/* Weightage bar */}
      <div>
        <div className="flex h-2 rounded-full overflow-hidden bg-sidebar-accent">
          {barSegments.map((s, i) => (
            <div key={i} style={{ width: `${s.pct}%`, background: s.color }} className="transition-all duration-400" />
          ))}
        </div>
        <p className="text-xs font-mono text-white mt-1.5">
          Total Weightage: <span className="text-gold">100%</span>
        </p>
      </div>

      {/* Factor cards */}
      <div className="flex flex-col gap-3">
        {factors.map(f => {
          const isExpanded = expanded[f.id] ?? false;
          const wt = getWeightage(f);
          const overrideVal = overrides[f.id];
          const currentVal = overrideVal ?? f.liveNumeric;
          const min = f.liveNumeric * 0.6;
          const max = f.liveNumeric * 1.4;

          return (
            <div
              key={f.id}
              className={`rounded-lg border border-sidebar-border transition-opacity duration-300 ${
                f.enabled ? "opacity-100" : "opacity-40"
              }`}
              style={{ borderLeft: `4px solid ${f.categoryColor}` }}
            >
              <div className="px-3 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-[13px] font-bold leading-tight truncate">{f.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{f.category}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono font-semibold text-gold bg-gold/15 px-1.5 py-0.5 rounded">{wt}%</span>
                    <Switch
                      checked={f.enabled}
                      onCheckedChange={() => onToggleFactor(f.id)}
                      className="data-[state=checked]:bg-gold"
                    />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="font-mono text-[15px] font-semibold text-gold">{f.liveValue}</span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">{f.freshness}</p>

                {/* Expand toggle */}
                {f.enabled && (
                  <button
                    onClick={() => setExpanded(p => ({ ...p, [f.id]: !p[f.id] }))}
                    className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-gold mt-2 transition-colors"
                  >
                    {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    {isExpanded ? "Collapse" : "Adjust value"}
                  </button>
                )}
              </div>

              {/* Expanded slider */}
              {f.enabled && isExpanded && (
                <div className="px-3 pb-3 pt-1 border-t border-sidebar-border">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-muted-foreground">{min.toFixed(1)}</span>
                    <span className="font-mono text-xs text-gold font-bold">{currentVal.toFixed(1)} {f.unit}</span>
                    <span className="text-[10px] text-muted-foreground">{max.toFixed(1)}</span>
                  </div>
                  <Slider
                    value={[currentVal]}
                    min={min}
                    max={max}
                    step={(max - min) / 100}
                    onValueChange={([v]) => onOverrideChange(f.id, v)}
                    className="[&_[data-slider-track]]:bg-sidebar-accent [&_[data-slider-range]]:bg-gold [&_[data-slider-thumb]]:border-gold"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-[11px] text-muted-foreground italic leading-tight max-w-[220px]">{f.correlation}</p>
                    {overrideVal !== undefined && (
                      <button onClick={() => onResetFactor(f.id)} className="text-gold text-[10px] font-medium flex items-center gap-0.5 hover:underline">
                        <RotateCcw className="w-2.5 h-2.5" /> Reset
                      </button>
                    )}
                  </div>
                  {hasPending && overrideVal !== undefined && (
                    <p className="text-[10px] text-amber-400 mt-1.5">Changes pending — click Run Projection to update.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer: Model info */}
      <div className="mt-auto pt-4 border-t border-sidebar-border">
        <div className="rounded-lg border border-sidebar-border p-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-widest text-gold mb-2">Active Model</h4>
          <p className="text-xs text-white">Primary: XGBoost Regression</p>
          <p className="text-xs text-white mt-0.5">Simulation: Monte Carlo (2,000 runs)</p>
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            Fallback: OLS Elasticity Coefficients
            <Tooltip>
              <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
              <TooltipContent side="right" className="max-w-[240px] text-xs">
                XGBoost captures non-linear relationships between macro variables and KPIs. Monte Carlo generates probabilistic P10/P50/P90 output bands. OLS is used where data is insufficient for XGBoost.
              </TooltipContent>
            </Tooltip>
          </p>
        </div>

        <div className="mt-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-widest text-gold mb-2">Projection Horizon</h4>
          <div className="flex gap-1">
            {[1, 3, 6].map(h => (
              <button
                key={h}
                onClick={() => onHorizonChange(h)}
                className={`flex-1 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  projectionHorizon === h
                    ? "bg-gold text-navy"
                    : "bg-sidebar-accent text-muted-foreground hover:text-white"
                }`}
              >
                {h} Month{h > 1 ? "s" : ""}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FactorPanel;
