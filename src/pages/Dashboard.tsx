import { useState, useCallback, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import LoadingTransition from "@/components/dashboard/LoadingTransition";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import KPICard from "@/components/dashboard/KPICard";
import { ChartGrid, MetricsTable } from "@/components/dashboard/ChartSections";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";
import { kpiCards as mockKPIs } from "@/data/mockDashboardData";
import type { ParsedFinancialData } from "@/lib/excelParser";
import {
  buildKPICards,
  buildTrendData,
  buildWaterfallData,
  buildMetricsTable,
  buildInsightCards,
} from "@/lib/dashboardDataTransformer";

const Dashboard = () => {
  const location = useLocation();
  const state = location.state as {
    industry?: string;
    turnover?: string;
    parsedData?: ParsedFinancialData;
  } | null;

  const industry = state?.industry || "Automobile";
  const turnover = state?.turnover || "₹2,000–10,000 Cr";
  const parsedData = state?.parsedData ?? null;

  const [loading, setLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState("Quarterly");
  const [insightsOpen, setInsightsOpen] = useState(false);
  // Initialize selectedPeriods to latest year once data is available
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([]);

  const handleLoadingComplete = useCallback(() => setLoading(false), []);

  // Derive all dashboard data from parsed Excel or fall back to mock
  const dashData = useMemo(() => {
    if (!parsedData || Object.keys(parsedData.lineItems).length === 0) {
      return null; // will use mock
    }
    return {
      kpiCards: buildKPICards(parsedData),
      trendData: buildTrendData(parsedData),
      waterfallData: buildWaterfallData(parsedData),
      metricsTable: buildMetricsTable(parsedData),
      insightCards: buildInsightCards(parsedData),
    };
  }, [parsedData]);

  // Available periods for filtering
  const allPeriods = useMemo(() => {
    if (dashData?.trendData) return dashData.trendData.map(t => t.period);
    return [];
  }, [dashData]);

  // Default to latest year when data loads
  useEffect(() => {
    if (allPeriods.length > 0 && selectedPeriods.length === 0) {
      setSelectedPeriods([allPeriods[allPeriods.length - 1]]);
    }
  }, [allPeriods]);

  // Filter trend data by selected periods
  const filteredTrendData = useMemo(() => {
    if (!dashData?.trendData) return undefined;
    if (selectedPeriods.length === 0) return dashData.trendData;
    return dashData.trendData.filter(t => selectedPeriods.includes(t.period));
  }, [dashData, selectedPeriods]);

  const currency = parsedData?.currency?.includes("USD") ? "USD M" : "₹ Cr";

  if (loading) {
    return <LoadingTransition onComplete={handleLoadingComplete} />;
  }

  return (
    <div className="h-screen overflow-hidden bg-canvas flex flex-col">
      <DashboardNavbar
        industry={industry}
        turnover={turnover}
        onToggleInsights={() => setInsightsOpen((o) => !o)}
      />

      <div className="flex flex-1 pt-16 overflow-hidden">
        <DashboardSidebar
          timePeriod={timePeriod}
          onTimePeriodChange={setTimePeriod}
          availablePeriods={allPeriods}
          selectedPeriods={selectedPeriods}
          onSelectedPeriodsChange={setSelectedPeriods}
        />

        <main className="flex-1 ml-[240px] flex flex-col overflow-y-auto">
          <div className="flex flex-col px-5 py-4 gap-4">
            <div className="flex items-center justify-between shrink-0">
              <h2 className="text-lg font-bold text-foreground">Performance Overview</h2>
              <span className="text-xs text-muted-foreground font-mono">
                {dashData
                  ? `${selectedPeriods.length > 0 ? selectedPeriods.join(", ") : allPeriods.join(" – ")} · Data from uploaded files`
                  : "Q3 FY24 vs Q2 FY24 · Data from uploaded files"}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-3 shrink-0">
              {(dashData?.kpiCards ?? mockKPIs).map((kpi, i) => (
                <KPICard key={kpi.name} kpi={kpi} index={i} currency={currency} />
              ))}
            </div>

            <ChartGrid
              trendData={filteredTrendData}
              waterfallData={dashData?.waterfallData}
              currency={currency}
            />

            <MetricsTable
              data={dashData?.metricsTable}
            />
          </div>
        </main>
      </div>

      <AIInsightsPanel
        open={insightsOpen}
        onClose={() => setInsightsOpen(false)}
        parsedData={parsedData}
        insightCards={dashData?.insightCards}
      />
    </div>
  );
};

export default Dashboard;
