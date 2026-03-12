import { useState, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";
import ScenarioBar from "@/components/macro/ScenarioBar";
import FactorPanel from "@/components/macro/FactorPanel";
import MacroKPICard from "@/components/macro/MacroKPICard";
import {
  SectionDivider, RevenueEbitdaChart, MarginTrendChart,
  CostStructureChart, AttributionChart, CashWCChart, APARChart, ReturnsChart,
} from "@/components/macro/MacroCharts";
import {
  getFactorsForIndustry, getKPIsForIndustry,
  getRevenueEbitdaChartData, getMarginTrendData,
  getCostStructureData, getWaterfallAttributionData,
  getCashWCData, getAPARData, getReturnsChartData,
  computeProjectedKPIs, computeProjectedChartData,
  type MacroFactor, type Scenario, SCENARIO_COLORS,
} from "@/data/macroSimulatorData";
import { Download } from "lucide-react";

const MacroSimulator = () => {
  const location = useLocation();
  const state = location.state as { industry?: string; turnover?: string; parsedData?: any } | null;
  const industry = state?.industry || "Pharma";
  const turnover = state?.turnover || "₹2,000–10,000 Cr";
  const parsedData = state?.parsedData ?? null;

  const [insightsOpen, setInsightsOpen] = useState(false);
  const [factors, setFactors] = useState<MacroFactor[]>(() => getFactorsForIndustry(industry));
  const [overrides, setOverrides] = useState<Record<string, number>>({});
  const [scenarioName, setScenarioName] = useState("Base Case");
  const [savedScenarios, setSavedScenarios] = useState<Scenario[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isShimmering, setIsShimmering] = useState(false);
  const [projectionHorizon, setProjectionHorizon] = useState(3);
  const [lastRefreshed, setLastRefreshed] = useState("10 Mar 2026 · 09:42 AM");

  // Projection state: holds the last "committed" overrides & factors after Run Projection
  const [committedOverrides, setCommittedOverrides] = useState<Record<string, number>>({});
  const [committedFactors, setCommittedFactors] = useState<MacroFactor[]>(() => getFactorsForIndustry(industry));

  const baseKPIs = useMemo(() => getKPIsForIndustry(industry), [industry]);

  // Projected KPIs — recalculated from committed state
  const kpis = useMemo(
    () => computeProjectedKPIs(baseKPIs, committedFactors, committedOverrides, industry),
    [baseKPIs, committedFactors, committedOverrides, industry]
  );

  // Projected chart data — recalculated from committed state
  const hasCommittedOverrides = Object.keys(committedOverrides).length > 0;

  const revEbitdaData = useMemo(() =>
    hasCommittedOverrides
      ? computeProjectedChartData(committedFactors, committedOverrides, industry).revEbitda
      : getRevenueEbitdaChartData(),
    [committedFactors, committedOverrides, industry, hasCommittedOverrides]
  );

  const marginData = useMemo(() =>
    hasCommittedOverrides
      ? computeProjectedChartData(committedFactors, committedOverrides, industry).margins
      : getMarginTrendData(),
    [committedFactors, committedOverrides, industry, hasCommittedOverrides]
  );

  const costData = useMemo(() =>
    hasCommittedOverrides
      ? computeProjectedChartData(committedFactors, committedOverrides, industry).costs
      : getCostStructureData(),
    [committedFactors, committedOverrides, industry, hasCommittedOverrides]
  );

  const waterfallData = useMemo(() =>
    hasCommittedOverrides
      ? computeProjectedChartData(committedFactors, committedOverrides, industry).waterfall
      : getWaterfallAttributionData(factors.filter(f => f.enabled)),
    [committedFactors, committedOverrides, industry, hasCommittedOverrides, factors]
  );

  const returnsData = useMemo(() =>
    hasCommittedOverrides
      ? computeProjectedChartData(committedFactors, committedOverrides, industry).returns
      : getReturnsChartData(),
    [committedFactors, committedOverrides, industry, hasCommittedOverrides]
  );

  const cashData = useMemo(() => getCashWCData(), []);
  const aparData = useMemo(() => getAPARData(), []);

  const toggleFactor = useCallback((id: string) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  }, []);

  const handleOverride = useCallback((id: string, value: number) => {
    setOverrides(prev => ({ ...prev, [id]: value }));
  }, []);

  const resetFactor = useCallback((id: string) => {
    setOverrides(prev => { const n = { ...prev }; delete n[id]; return n; });
  }, []);

  const resetAll = useCallback(() => {
    setOverrides({});
    setCommittedOverrides({});
    const freshFactors = getFactorsForIndustry(industry);
    setFactors(freshFactors);
    setCommittedFactors(freshFactors);
  }, [industry]);

  const runProjection = useCallback(() => {
    setIsRunning(true);
    setIsShimmering(true);
    // Commit current overrides & factors so KPIs + charts recalculate
    setCommittedOverrides({ ...overrides });
    setCommittedFactors(factors.map(f => ({ ...f })));
    setTimeout(() => {
      setIsRunning(false);
      setIsShimmering(false);
    }, 1500);
  }, [overrides, factors]);

  const saveScenario = useCallback(() => {
    const s: Scenario = {
      id: `s-${Date.now()}`,
      name: scenarioName,
      factorOverrides: { ...overrides },
      kpiSnapshots: {},
      roceProjected: kpis.find(k => k.id === "k17")?.projected ?? 0,
      color: SCENARIO_COLORS[savedScenarios.length % SCENARIO_COLORS.length],
      savedAt: new Date().toLocaleString(),
    };
    setSavedScenarios(prev => [...prev, s]);
  }, [scenarioName, overrides, kpis, savedScenarios]);

  const toggleCompare = useCallback(() => {
    if (savedScenarios.length < 2 && !isComparing) return;
    setIsComparing(prev => !prev);
  }, [savedScenarios, isComparing]);

  const refreshData = useCallback(() => {
    setLastRefreshed(new Date().toLocaleString("en-GB", {
      day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
    }));
  }, []);

  const hasPending = Object.keys(overrides).length > 0;

  // KPI sections
  const profitKPIs = kpis.filter(k => ["k1","k2","k3","k4","k5","k6","k7","k8","k9","k10","k11","k12"].includes(k.id));
  const costKPIs = kpis.filter(k => ["k13","k14","k15","k16"].includes(k.id));
  const returnsKPIs = kpis.filter(k => ["k17","k18","k19","k20","k21","k22","k23","k24","k25","k26","k27","k28"].includes(k.id));

  return (
    <div className="h-screen overflow-hidden bg-canvas flex flex-col">
      <DashboardNavbar
        industry={industry}
        turnover={turnover}
        onToggleInsights={() => setInsightsOpen(o => !o)}
      />

      <ScenarioBar
        scenarioName={scenarioName}
        onScenarioNameChange={setScenarioName}
        onSave={saveScenario}
        onCompareToggle={toggleCompare}
        isComparing={isComparing}
        savedCount={savedScenarios.length}
        onReset={resetAll}
        onRunProjection={runProjection}
        isRunning={isRunning}
        lastRefreshed={lastRefreshed}
        onRefreshData={refreshData}
      />

      <div className="flex flex-1 overflow-hidden" style={{ paddingTop: "116px" }}>
        <FactorPanel
          factors={factors}
          onToggleFactor={toggleFactor}
          overrides={overrides}
          onOverrideChange={handleOverride}
          onResetFactor={resetFactor}
          projectionHorizon={projectionHorizon}
          onHorizonChange={setProjectionHorizon}
          hasPending={hasPending}
        />

        {/* Main Canvas */}
        <div className="flex-1 overflow-y-auto p-7" style={{ background: "#F8F9FC" }}>
          {/* Scenario legend when comparing */}
          {isComparing && savedScenarios.length >= 2 && (
            <div className="flex items-center gap-3 mb-4 p-3 bg-card rounded-lg border border-border/60">
              {savedScenarios.map(s => (
                <div key={s.id} className="flex items-center gap-2 px-3 py-1 rounded-full border" style={{ borderColor: s.color }}>
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                  <span className="text-xs font-medium">{s.name}</span>
                  <span className="font-mono text-xs font-bold" style={{ color: s.color }}>{s.roceProjected.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          )}

          {/* Section 1: Profitability & Revenue */}
          <SectionDivider label="Profitability & Revenue" />
          <div className="grid grid-cols-4 gap-3">
            {profitKPIs.map((kpi, i) => (
              <MacroKPICard key={kpi.id} kpi={kpi} index={i} isShimmering={isShimmering} />
            ))}
          </div>
          <RevenueEbitdaChart data={revEbitdaData} />
          <MarginTrendChart data={marginData} />

          {/* Section 2: Cost Structure */}
          <SectionDivider label="Cost Structure" />
          <div className="grid grid-cols-4 gap-3">
            {costKPIs.map((kpi, i) => (
              <MacroKPICard key={kpi.id} kpi={kpi} index={i} isShimmering={isShimmering} />
            ))}
          </div>
          <CostStructureChart data={costData} />
          <AttributionChart data={waterfallData} />

          {/* Section 3: Returns, Efficiency & Customer */}
          <SectionDivider label="Returns, Efficiency & Customer Metrics" />
          <div className="grid grid-cols-4 gap-3">
            {returnsKPIs.map((kpi, i) => (
              <MacroKPICard key={kpi.id} kpi={kpi} index={i} isShimmering={isShimmering} />
            ))}
          </div>
          <CashWCChart data={cashData} />
          <APARChart data={aparData} />
          <ReturnsChart data={returnsData} />

          {/* Spacer */}
          <div className="h-20" />

          {/* Export FAB */}
          <div className="fixed bottom-6 right-6 z-30">
            <div className="bg-card rounded-lg border border-border/60 shadow-lg p-1">
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-navy hover:bg-muted rounded transition-colors">
                <Download className="w-4 h-4 text-gold" />
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>

      <AIInsightsPanel open={insightsOpen} onClose={() => setInsightsOpen(false)} parsedData={parsedData} />
    </div>
  );
};

export default MacroSimulator;
