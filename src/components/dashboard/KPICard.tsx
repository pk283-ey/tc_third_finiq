import { Badge } from "@/components/ui/badge";
import type { KPIData } from "@/data/mockDashboardData";

interface Props {
  kpi: KPIData;
  index: number;
  currency?: string;
}

const KPICard = ({ kpi, index, currency }: Props) => {
  const borderColor =
    kpi.momChange > 0
      ? "border-l-emerald-500"
      : kpi.momChange < 0
      ? "border-l-red-500"
      : "border-l-gold";

  const isUSD = currency?.includes("USD");
  const currencySymbol = isUSD ? "$" : "₹";

  const formatValue = (val: number, unit: string) => {
    if (unit === "USD M" || unit === "₹ Cr" || unit === "₹ L") {
      return val.toLocaleString("en-US");
    }
    if (unit === "x") return val.toFixed(2);
    if (unit === "%" || unit === "Days") return val.toFixed(1);
    return String(val);
  };

  const unitSuffix = kpi.unit === "USD M" ? "M" : kpi.unit === "₹ Cr" ? "Cr" : kpi.unit;
  const showCurrencyPrefix = kpi.unit === "USD M" || kpi.unit.startsWith("₹");

  const DeltaPill = ({ change, label }: { change: number; label: string }) => (
    <div className="flex items-center gap-1">
      <span className="text-[9px] text-muted-foreground">{label}</span>
      <span
        className={`inline-flex items-center gap-0.5 px-1 py-0 rounded text-[9px] font-mono font-semibold ${
          change > 0
            ? "bg-emerald-500/15 text-emerald-500"
            : change < 0
            ? "bg-red-500/15 text-red-500"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {change > 0 ? "▲" : change < 0 ? "▼" : "–"}{Math.abs(change)}{kpi.unit === "Days" ? "" : "%"}
      </span>
    </div>
  );

  return (
    <div
      className={`bg-card rounded-lg border border-border/60 border-l-4 ${borderColor} px-3 py-2.5 animate-fade-in-up`}
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: "both" }}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
        {kpi.name}
      </span>
      <div className="flex items-baseline gap-1 mt-0.5">
        <span className="text-xl font-mono font-bold text-foreground leading-none">
          {showCurrencyPrefix && currencySymbol}{formatValue(kpi.value, kpi.unit)}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {unitSuffix}
        </span>
      </div>
      <div className="flex items-center gap-2 mt-1">
        <DeltaPill change={kpi.momChange} label="YoY" />
        {kpi.trend.length > 2 && <DeltaPill change={kpi.yoyChange} label="2Y" />}
      </div>
    </div>
  );
};

export default KPICard;
