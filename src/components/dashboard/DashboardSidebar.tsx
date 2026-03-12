import { useState } from "react";
import { Pin, PinOff, Check } from "lucide-react";
import { kpiCards } from "@/data/mockDashboardData";

const timePeriodOptions = ["Monthly", "Quarterly", "Annual"];

interface Props {
  timePeriod: string;
  onTimePeriodChange: (v: string) => void;
  availablePeriods?: string[];
  selectedPeriods?: string[];
  onSelectedPeriodsChange?: (v: string[]) => void;
}

const DashboardSidebar = ({
  timePeriod,
  onTimePeriodChange,
  availablePeriods = [],
  selectedPeriods = [],
  onSelectedPeriodsChange = () => {},
}: Props) => {
  const [pinnedKpis, setPinnedKpis] = useState<Set<string>>(
    new Set(["Revenue", "EBITDA", "Net Profit", "EBITDA Margin", "ROCE"])
  );

  const togglePin = (name: string) => {
    setPinnedKpis((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const togglePeriod = (period: string) => {
    if (selectedPeriods.includes(period)) {
      onSelectedPeriodsChange(selectedPeriods.filter(p => p !== period));
    } else {
      onSelectedPeriodsChange([...selectedPeriods, period]);
    }
  };

  const pinnedItems = kpiCards.filter((k) => pinnedKpis.has(k.name));

  const hasUploadedData = availablePeriods.length > 0;

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-[240px] bg-navy z-30 border-r border-white/5 flex flex-col overflow-hidden">
      {/* Filters */}
      <div className="px-4 pt-4 pb-3">
        <span className="text-[9px] font-bold text-gold uppercase tracking-[0.15em]">Filters & View</span>

        {/* Show time period dropdown only when no uploaded data */}
        {!hasUploadedData && (
          <div className="mt-3">
            <label className="text-[10px] text-white/50 mb-1 block">Time Period</label>
            <select
              value={timePeriod}
              onChange={(e) => onTimePeriodChange(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs text-white focus:ring-1 focus:ring-gold focus:border-gold outline-none"
            >
              {timePeriodOptions.map((o) => (
                <option key={o} value={o} className="bg-navy text-white">{o}</option>
              ))}
            </select>
          </div>
        )}

        {/* Year filter checkboxes — shown when uploaded data has periods */}
        {hasUploadedData && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] text-white/50 block">Fiscal Years</label>
              <button
                onClick={() => onSelectedPeriodsChange(
                  selectedPeriods.length === availablePeriods.length ? [] : [...availablePeriods]
                )}
                className="text-[9px] text-gold hover:text-gold/80 transition-colors"
              >
                {selectedPeriods.length === availablePeriods.length ? "Clear all" : "Select all"}
              </button>
            </div>
            <div className="flex flex-col gap-0.5 max-h-28 overflow-y-auto">
              {availablePeriods.map((p) => {
                const isSelected = selectedPeriods.length === 0 || selectedPeriods.includes(p);
                return (
                  <button
                    key={p}
                    onClick={() => togglePeriod(p)}
                    className={`flex items-center gap-1.5 text-[10px] py-1 px-1.5 rounded transition-colors ${
                      isSelected
                        ? "text-gold bg-gold/10"
                        : "text-white/40 hover:text-white/60"
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-sm border flex items-center justify-center ${
                      isSelected ? "border-gold bg-gold/20" : "border-white/20"
                    }`}>
                      {isSelected && <Check className="w-2 h-2 text-gold" />}
                    </div>
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="h-px bg-white/10 mx-4" />

      {/* KPI Watchlist */}
      <div className="px-4 py-3 flex-1 overflow-hidden">
        <span className="text-[9px] font-bold text-gold uppercase tracking-[0.15em]">KPI Watchlist</span>
        <p className="text-[10px] text-white/40 mt-0.5 mb-2">Pinned from your uploaded data</p>

        <div className="flex flex-col gap-1">
          {pinnedItems.map((kpi) => (
            <div key={kpi.name} className="flex items-center justify-between py-1">
              <div className="min-w-0">
                <p className="text-[10px] text-white/70 truncate">{kpi.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs font-mono text-gold font-semibold">
                    {typeof kpi.value === "number" && kpi.value > 100
                      ? `₹${kpi.value.toLocaleString("en-IN")}`
                      : kpi.value}
                    {kpi.unit === "%" && "%"}
                    {kpi.unit === "x" && "x"}
                  </span>
                  <span
                    className={`text-[9px] font-mono font-medium ${
                      kpi.momChange > 0 ? "text-emerald-400" : kpi.momChange < 0 ? "text-red-400" : "text-white/40"
                    }`}
                  >
                    {kpi.momChange > 0 ? "▲" : kpi.momChange < 0 ? "▼" : "–"}
                    {Math.abs(kpi.momChange)}%
                  </span>
                </div>
              </div>
              <button onClick={() => togglePin(kpi.name)} className="text-gold hover:text-gold/70 transition-colors p-0.5">
                {pinnedKpis.has(kpi.name) ? <Pin className="w-3 h-3 fill-gold" /> : <PinOff className="w-3 h-3" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/10 mx-4" />

      {/* Footer */}
      <div className="px-4 py-2 shrink-0">
        <p className="text-[9px] text-white/30">Last computed: {new Date().toLocaleString("en-IN")}</p>
        <p className="text-[9px] text-white/30 mt-0.5">Source: Uploaded files</p>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
