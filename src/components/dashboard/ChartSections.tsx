import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ComposedChart, Line,
} from "recharts";
import {
  trendData as mockTrendData,
  waterfallData as mockWaterfallData,
  metricsTableData as mockMetricsTableData,
} from "@/data/mockDashboardData";
import type { PeriodData } from "@/data/mockDashboardData";
import type { WaterfallItem, MetricsRow } from "@/lib/dashboardDataTransformer";

const goldColor = "hsl(43, 45%, 54%)";
const navyColor = "hsl(216, 50%, 9%)";
const greenColor = "hsl(145, 63%, 42%)";
const coralColor = "hsl(0, 65%, 55%)";
const blueColor = "hsl(200, 60%, 50%)";
const orangeColor = "hsl(30, 60%, 55%)";
const purpleColor = "hsl(270, 50%, 55%)";

const PIE_COLORS = [navyColor, goldColor, greenColor, orangeColor, blueColor, coralColor, purpleColor];

interface ChartGridProps {
  trendData?: PeriodData[];
  waterfallData?: WaterfallItem[];
  currency?: string;
}

const CustomTooltip = ({ active, payload, label, currency }: any) => {
  if (!active || !payload?.length) return null;
  const sym = currency?.includes("USD") ? "$" : "₹";
  const unit = currency?.includes("USD") ? "M" : "Cr";
  return (
    <div className="bg-card border border-border rounded-lg px-2.5 py-1.5 shadow-xl text-[10px]">
      <p className="font-medium text-foreground mb-0.5">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="font-mono text-muted-foreground">
          <span style={{ color: p.color }}>●</span> {p.name}: {
            typeof p.value === "number" && Math.abs(p.value) > 1
              ? `${sym}${p.value.toLocaleString("en-US")} ${unit}`
              : `${p.value?.toFixed?.(1) ?? p.value}%`
          }
        </p>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="bg-card border border-border rounded-lg px-2.5 py-1.5 shadow-xl text-[10px]">
      <p className="font-medium text-foreground">
        <span style={{ color: entry.payload.fill }}>●</span> {entry.name}: {entry.value?.toLocaleString("en-US")}
      </p>
    </div>
  );
};

export const ChartGrid = ({ trendData, waterfallData, currency = "₹ Cr" }: ChartGridProps) => {
  const trend = trendData ?? mockTrendData;
  const waterfall = waterfallData ?? mockWaterfallData;
  const sym = currency?.includes("USD") ? "$" : "₹";
  const unit = currency?.includes("USD") ? "M" : "Cr";

  // Waterfall chart data
  const waterfallChartData = waterfall.map((item, i) => {
    if (item.type === "positive" || item.type === "subtotal" || item.type === "final") {
      return { name: item.name, value: Math.abs(item.value), base: 0, fill: item.type === "final" ? goldColor : navyColor };
    }
    const prevSubtotal = waterfall.slice(0, i).reverse().find(w => w.type === "positive" || w.type === "subtotal");
    const deductions = waterfall.slice(waterfall.indexOf(prevSubtotal!) + 1, i + 1).filter(w => w.type === "negative");
    const base = (prevSubtotal?.value || 0) + deductions.slice(0, -1).reduce((s, d) => s + d.value, 0);
    return { name: item.name, value: Math.abs(item.value), base: Math.max(0, base + item.value), fill: coralColor };
  });

  // Pie chart data: cost breakdown from latest period
  const latestPeriod = trend[trend.length - 1];
  const costPieData = latestPeriod ? [
    { name: "COGS", value: latestPeriod.rawMaterialCost },
    { name: "SG&A", value: latestPeriod.sgaExpense },
    { name: "Employee", value: latestPeriod.employeeCost },
    { name: "Other", value: latestPeriod.otherCogs },
  ].filter(d => d.value > 0) : [];

  // If no cost breakdown available, use waterfall negative items as pie
  const pieFallback = costPieData.length > 0 ? costPieData :
    waterfall.filter(w => w.type === "negative").map(w => ({ name: w.name, value: Math.abs(w.value) }));

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Chart 1: Revenue & Profitability Area */}
      <div className="bg-card rounded-lg border border-border/60 p-4 flex flex-col" style={{ minHeight: 340 }}>
        <h3 className="text-xs font-semibold text-foreground mb-3 shrink-0">Revenue & Profitability Trends ({sym} {unit})</h3>
        <div className="flex-1" style={{ minHeight: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 90%)" />
              <XAxis dataKey="period" tick={{ fontSize: 9 }} stroke="hsl(215, 16%, 47%)" />
              <YAxis tick={{ fontSize: 9, fontFamily: "JetBrains Mono" }} stroke="hsl(215, 16%, 47%)" />
              <Tooltip content={<CustomTooltip currency={currency} />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke={navyColor} fill={navyColor} fillOpacity={0.08} strokeWidth={2} />
              <Area type="monotone" dataKey="ebitda" name="EBITDA" stroke={goldColor} fill={goldColor} fillOpacity={0.12} strokeWidth={2} />
              <Area type="monotone" dataKey="netProfit" name="Net Profit" stroke={greenColor} fill={greenColor} fillOpacity={0.08} strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Margin Trends Area */}
      <div className="bg-card rounded-lg border border-border/60 p-4 flex flex-col" style={{ minHeight: 340 }}>
        <h3 className="text-xs font-semibold text-foreground mb-3 shrink-0">Margin Trends (%)</h3>
        <div className="flex-1" style={{ minHeight: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 90%)" />
              <XAxis dataKey="period" tick={{ fontSize: 9 }} stroke="hsl(215, 16%, 47%)" />
              <YAxis tick={{ fontSize: 9, fontFamily: "JetBrains Mono" }} stroke="hsl(215, 16%, 47%)" />
              <Tooltip content={<CustomTooltip currency="%" />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Area type="monotone" dataKey="grossMargin" name="Gross Margin" stroke={navyColor} fill={navyColor} fillOpacity={0.05} strokeWidth={2} />
              <Area type="monotone" dataKey="ebitdaMargin" name="EBITDA Margin" stroke={goldColor} fill={goldColor} fillOpacity={0.1} strokeWidth={2} />
              <Area type="monotone" dataKey="operatingMargin" name="EBIT Margin" stroke={greenColor} fill={greenColor} fillOpacity={0.05} strokeWidth={1.5} />
              <Area type="monotone" dataKey="netProfitMargin" name="Net Margin" stroke={blueColor} fill={blueColor} fillOpacity={0.05} strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3: Cost Breakdown Pie */}
      <div className="bg-card rounded-lg border border-border/60 p-4 flex flex-col" style={{ minHeight: 340 }}>
        <h3 className="text-xs font-semibold text-foreground mb-3 shrink-0">
          Cost Breakdown — {trend[trend.length - 1]?.period ?? "Latest"} ({sym} {unit})
        </h3>
        <div className="flex-1" style={{ minHeight: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieFallback}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius="75%"
                innerRadius="40%"
                paddingAngle={2}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={{ strokeWidth: 1 }}
                fontSize={10}
              >
                {pieFallback.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 4: Revenue → Net Income Waterfall */}
      <div className="bg-card rounded-lg border border-border/60 p-4 flex flex-col" style={{ minHeight: 340 }}>
        <h3 className="text-xs font-semibold text-foreground mb-3 shrink-0">Revenue → Net Income Waterfall ({sym} {unit})</h3>
        <div className="flex-1" style={{ minHeight: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={waterfallChartData} barCategoryGap="12%" margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 90%)" />
              <XAxis dataKey="name" tick={{ fontSize: 8 }} stroke="hsl(215, 16%, 47%)" />
              <YAxis tick={{ fontSize: 9, fontFamily: "JetBrains Mono" }} stroke="hsl(215, 16%, 47%)" />
              <Tooltip content={<CustomTooltip currency={currency} />} />
              <Bar dataKey="base" stackId="a" fill="transparent" />
              <Bar dataKey="value" stackId="a" radius={[2, 2, 0, 0]}>
                {waterfallChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

interface MetricsTableProps {
  data?: { rows: MetricsRow[]; periods: string[] } | null;
}

export const MetricsTable = ({ data }: MetricsTableProps) => {
  if (data && data.rows.length > 0) {
    return (
      <div className="bg-card rounded-lg border border-border/60 shrink-0 overflow-hidden">
        <div className="px-3 py-2 border-b border-border/40 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-foreground">Key Metrics Summary</h3>
          <span className="text-[9px] text-muted-foreground font-mono">Source: Uploaded P&L Statement</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left py-1.5 px-3 text-muted-foreground font-semibold sticky left-0 bg-card">Metric</th>
                {data.periods.map((p) => (
                  <th key={p} className="text-right py-1.5 px-2 text-muted-foreground font-semibold whitespace-nowrap">{p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, i) => (
                <tr key={row.metric} className={i % 2 === 0 ? "bg-muted/20" : ""}>
                  <td className="py-1 px-3 text-foreground font-medium sticky left-0 bg-inherit whitespace-nowrap">{row.metric}</td>
                  {data.periods.map((p) => (
                    <td key={p} className="py-1 px-2 text-right font-mono text-foreground whitespace-nowrap">
                      {row.values[p] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Fallback to mock data
  const periods = ["q1fy23", "q2fy23", "q3fy23", "q4fy23", "q1fy24", "q2fy24", "q3fy24"] as const;
  const periodLabels = ["Q1 FY23", "Q2 FY23", "Q3 FY23", "Q4 FY23", "Q1 FY24", "Q2 FY24", "Q3 FY24"];

  return (
    <div className="bg-card rounded-lg border border-border/60 shrink-0 overflow-hidden">
      <div className="px-3 py-2 border-b border-border/40 flex items-center justify-between">
        <h3 className="text-xs font-semibold text-foreground">Key Metrics Summary</h3>
        <span className="text-[9px] text-muted-foreground font-mono">Source: Uploaded P&L Statement</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[10px]">
          <thead>
            <tr className="border-b border-border/40">
              <th className="text-left py-1.5 px-3 text-muted-foreground font-semibold sticky left-0 bg-card">Metric</th>
              {periodLabels.map((p) => (
                <th key={p} className="text-right py-1.5 px-2 text-muted-foreground font-semibold whitespace-nowrap">{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mockMetricsTableData.map((row, i) => (
              <tr key={row.metric} className={i % 2 === 0 ? "bg-muted/20" : ""}>
                <td className="py-1 px-3 text-foreground font-medium sticky left-0 bg-inherit whitespace-nowrap">{row.metric}</td>
                {periods.map((p) => (
                  <td key={p} className="py-1 px-2 text-right font-mono text-foreground whitespace-nowrap">
                    {(row as any)[p]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
