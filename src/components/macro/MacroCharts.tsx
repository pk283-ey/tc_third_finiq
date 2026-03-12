import {
  ResponsiveContainer, ComposedChart, Bar, Line, Area, XAxis, YAxis,
  CartesianGrid, Tooltip as RTooltip, Legend, ReferenceLine, BarChart,
} from "recharts";
import type { TrendPoint } from "@/data/macroSimulatorData";

const GOLD = "#C9A84C";
const NAVY = "#0A1628";
const PROJ_BG = "rgba(201,168,76,0.06)";

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-navy border border-gold/40 rounded-lg p-2.5 shadow-lg">
      <p className="text-xs text-gold font-bold mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-[11px] font-mono text-white">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: p.color }} />
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(1) : "—"}
        </p>
      ))}
    </div>
  );
};

/* ─── Section Divider ──────────────────────────────────── */
export const SectionDivider = ({ label }: { label: string }) => (
  <div className="flex items-center gap-4 my-6">
    <div className="flex-1 h-px bg-navy/20" />
    <span className="text-[11px] font-semibold uppercase tracking-widest text-navy bg-white px-4 py-1 rounded-full border border-border/60">
      {label}
    </span>
    <div className="flex-1 h-px bg-navy/20" />
  </div>
);

/* ─── Revenue & EBITDA Chart ───────────────────────────── */
export const RevenueEbitdaChart = ({ data }: { data: TrendPoint[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5">
    <h3 className="text-sm font-bold text-foreground mb-4">Revenue & EBITDA — Historical + 3-Month Projection</h3>
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} domain={[18, 26]} />
        <RTooltip content={<ChartTooltip />} />
        <ReferenceLine x="Mar'25" stroke={GOLD} strokeDasharray="5 3" label={{ value: "Projection Start", fontSize: 9, fill: GOLD }} yAxisId="left" />
        <Bar yAxisId="left" dataKey="revenue" fill={NAVY} opacity={0.7} radius={[2, 2, 0, 0]} name="Revenue ₹ Cr" />
        <Bar yAxisId="left" dataKey="revenueProj" fill={NAVY} opacity={0.35} stroke={GOLD} strokeWidth={1} radius={[2, 2, 0, 0]} name="Revenue (Proj)" />
        <Area yAxisId="left" dataKey="p10Rev" stackId="band" fill="transparent" stroke="none" name="P10" />
        <Area yAxisId="left" dataKey="p90Rev" stackId="band" fill={`${GOLD}15`} stroke="none" name="P90 Band" />
        <Line yAxisId="right" dataKey="ebitdaMargin" stroke={GOLD} strokeWidth={2} dot={false} name="EBITDA Margin %" />
        <Line yAxisId="right" dataKey="ebitdaMarginProj" stroke={GOLD} strokeWidth={2} strokeDasharray="5 3" dot={false} name="EBITDA Margin (Proj)" />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

/* ─── Margin Trends Chart ──────────────────────────────── */
export const MarginTrendChart = ({ data }: { data: TrendPoint[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5 mt-4">
    <h3 className="text-sm font-bold text-foreground mb-4">Margin Trends — Historical + 3-Month Projection</h3>
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} domain={[8, 44]} />
        <RTooltip content={<ChartTooltip />} />
        <ReferenceLine x="Mar'25" stroke={GOLD} strokeDasharray="5 3" yAxisId={0} />
        <Line dataKey="grossMargin" stroke="#22c55e" strokeWidth={1.5} dot={false} name="Gross Margin %" />
        <Line dataKey="ebitdaMargin" stroke={GOLD} strokeWidth={1.5} dot={false} name="EBITDA Margin %" />
        <Line dataKey="operatingMargin" stroke="#4A9EBF" strokeWidth={1.5} dot={false} name="Operating Margin %" />
        <Line dataKey="netMargin" stroke="#A67EC8" strokeWidth={1.5} dot={false} name="Net Margin %" />
        <Line dataKey="grossMarginProj" stroke="#22c55e" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="Gross (Proj)" />
        <Line dataKey="ebitdaMarginProj" stroke={GOLD} strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="EBITDA (Proj)" />
        <Line dataKey="operatingMarginProj" stroke="#4A9EBF" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="Operating (Proj)" />
        <Line dataKey="netMarginProj" stroke="#A67EC8" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="Net (Proj)" />
        {/* Peer lines */}
        <ReferenceLine y={41} stroke="#22c55e" strokeDasharray="2 4" opacity={0.4} />
        <ReferenceLine y={23} stroke={GOLD} strokeDasharray="2 4" opacity={0.4} />
        <ReferenceLine y={19.5} stroke="#4A9EBF" strokeDasharray="2 4" opacity={0.4} />
        <ReferenceLine y={13} stroke="#A67EC8" strokeDasharray="2 4" opacity={0.4} />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

/* ─── Cost Structure Chart ─────────────────────────────── */
export const CostStructureChart = ({ data }: { data: TrendPoint[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5 mt-4">
    <h3 className="text-sm font-bold text-foreground mb-4">Cost Structure — Historical + 3-Month Projection</h3>
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <RTooltip content={<ChartTooltip />} />
        <ReferenceLine x="Mar'25" stroke={GOLD} strokeDasharray="5 3" yAxisId={0} />
        <Area dataKey="rawMaterial" stackId="cost" fill="#ef444440" stroke="#ef4444" name="Raw Material ₹ Cr" />
        <Area dataKey="employee" stackId="cost" fill="#f59e0b40" stroke="#f59e0b" name="Employee ₹ Cr" />
        <Area dataKey="sga" stackId="cost" fill="#4A9EBF40" stroke="#4A9EBF" name="SG&A ₹ Cr" />
        <Area dataKey="otherCogs" stackId="cost" fill="#94a3b840" stroke="#94a3b8" name="Other COGS ₹ Cr" />
        <Line dataKey="revenue" stroke={NAVY} strokeWidth={2.5} dot={false} name="Revenue ₹ Cr" />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

/* ─── Waterfall Attribution Chart ──────────────────────── */
export const AttributionChart = ({ data }: { data: { name: string; value: number; fill: string }[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5 mt-4">
    <h3 className="text-sm font-bold text-foreground">Macro Factor Attribution — Impact on EBITDA Margin</h3>
    <p className="text-xs text-muted-foreground mb-4">Contribution of each active factor to projected EBITDA margin change</p>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis type="number" tick={{ fontSize: 10 }} unit=" bps" />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={140} />
        <RTooltip content={<ChartTooltip />} />
        <Bar dataKey="value" name="Impact (bps)" radius={[0, 4, 4, 0]}>
          {data.map((d, i) => (
            <rect key={i} fill={d.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

/* ─── Cash & WC Chart ──────────────────────────────────── */
export const CashWCChart = ({ data }: { data: TrendPoint[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5 mt-4">
    <h3 className="text-sm font-bold text-foreground mb-4">Cash Balance & Working Capital — Weekly Trend + Projection</h3>
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
        <RTooltip content={<ChartTooltip />} />
        <Line yAxisId="left" dataKey="cash" stroke="#14b8a6" strokeWidth={2} dot={false} name="Cash ₹ Cr" />
        <Line yAxisId="left" dataKey="cashProj" stroke="#14b8a6" strokeWidth={2} strokeDasharray="5 3" dot={false} name="Cash (Proj)" />
        <Line yAxisId="right" dataKey="wc" stroke={GOLD} strokeWidth={2} dot={false} name="NWC ₹ Cr" />
        <Line yAxisId="right" dataKey="wcProj" stroke={GOLD} strokeWidth={2} strokeDasharray="5 3" dot={false} name="NWC (Proj)" />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

/* ─── AP & AR Chart ────────────────────────────────────── */
export const APARChart = ({ data }: { data: TrendPoint[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5 mt-4">
    <h3 className="text-sm font-bold text-foreground mb-4">Accounts Payable & Accounts Receivable — Weekly Trend + Projection</h3>
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <RTooltip content={<ChartTooltip />} />
        <Line dataKey="ar" stroke={NAVY} strokeWidth={2} dot={false} name="AR ₹ Cr" />
        <Line dataKey="arProj" stroke={NAVY} strokeWidth={2} strokeDasharray="5 3" dot={false} name="AR (Proj)" />
        <Line dataKey="ap" stroke="#E8735A" strokeWidth={2} dot={false} name="AP ₹ Cr" />
        <Line dataKey="apProj" stroke="#E8735A" strokeWidth={2} strokeDasharray="5 3" dot={false} name="AP (Proj)" />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

/* ─── Returns Chart ────────────────────────────────────── */
export const ReturnsChart = ({ data }: { data: TrendPoint[] }) => (
  <div className="bg-card rounded-lg border border-border/60 p-5 mt-4">
    <h3 className="text-sm font-bold text-foreground mb-4">ROCE, ROE & ROA — Historical + 3-Month Projection</h3>
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 86% / 0.4)" />
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} domain={[5, 22]} />
        <RTooltip content={<ChartTooltip />} />
        <ReferenceLine x="Mar'25" stroke={GOLD} strokeDasharray="5 3" yAxisId={0} />
        <Line dataKey="roce" stroke={GOLD} strokeWidth={2} dot={false} name="ROCE %" />
        <Line dataKey="roceProj" stroke={GOLD} strokeWidth={2} strokeDasharray="5 3" dot={false} name="ROCE (Proj)" />
        <Line dataKey="roe" stroke={NAVY} strokeWidth={2} dot={false} name="ROE %" />
        <Line dataKey="roeProj" stroke={NAVY} strokeWidth={2} strokeDasharray="5 3" dot={false} name="ROE (Proj)" />
        <Line dataKey="roa" stroke="#14b8a6" strokeWidth={2} dot={false} name="ROA %" />
        <Line dataKey="roaProj" stroke="#14b8a6" strokeWidth={2} strokeDasharray="5 3" dot={false} name="ROA (Proj)" />
        <ReferenceLine y={20} stroke={GOLD} strokeDasharray="2 4" opacity={0.3} />
        <ReferenceLine y={18} stroke={NAVY} strokeDasharray="2 4" opacity={0.3} />
        <ReferenceLine y={11} stroke="#14b8a6" strokeDasharray="2 4" opacity={0.3} />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);
