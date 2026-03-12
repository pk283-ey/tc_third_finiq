import type { ParsedFinancialData } from "./excelParser";
import type { KPIData, PeriodData } from "@/data/mockDashboardData";

const fmt = (val: number): string => {
  if (Math.abs(val) >= 1000) return val.toLocaleString("en-US");
  return val.toFixed(1);
};

const pctChange = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  return parseFloat(((current - previous) / Math.abs(previous) * 100).toFixed(1));
};

export const buildKPICards = (data: ParsedFinancialData): KPIData[] => {
  const li = data.lineItems;
  const periods = data.periods;
  const lastIdx = periods.length - 1;
  const prevIdx = lastIdx - 1;

  const get = (name: string): number[] => li[name] || [];
  const last = (name: string) => (get(name)[lastIdx] ?? 0);
  const prev = (name: string) => (get(name)[prevIdx] ?? 0);

  const netRevenue = get("Net Revenue");
  const grossProfit = get("Gross Profit");
  const ebitda = get("EBITDA");
  const netIncome = get("Net Income");

  const ebitdaMarginValues = netRevenue.map((rev, i) =>
    rev !== 0 ? parseFloat(((ebitda[i] ?? 0) / rev * 100).toFixed(1)) : 0
  );

  const currency = data.currency.includes("USD") ? "USD M" : "₹ Cr";

  const cards: KPIData[] = [
    {
      name: "Net Revenue",
      value: last("Net Revenue"),
      unit: currency,
      momChange: pctChange(last("Net Revenue"), prev("Net Revenue")),
      yoyChange: lastIdx >= 2 ? pctChange(last("Net Revenue"), get("Net Revenue")[lastIdx - 2] ?? 0) : 0,
      trend: netRevenue,
      category: "revenue",
    },
    {
      name: "Gross Profit",
      value: last("Gross Profit"),
      unit: currency,
      momChange: pctChange(last("Gross Profit"), prev("Gross Profit")),
      yoyChange: lastIdx >= 2 ? pctChange(last("Gross Profit"), get("Gross Profit")[lastIdx - 2] ?? 0) : 0,
      trend: grossProfit,
      category: "revenue",
    },
    {
      name: "EBITDA",
      value: last("EBITDA"),
      unit: currency,
      momChange: pctChange(last("EBITDA"), prev("EBITDA")),
      yoyChange: lastIdx >= 2 ? pctChange(last("EBITDA"), get("EBITDA")[lastIdx - 2] ?? 0) : 0,
      trend: ebitda,
      category: "revenue",
    },
    {
      name: "Net Income",
      value: last("Net Income"),
      unit: currency,
      momChange: pctChange(last("Net Income"), prev("Net Income")),
      yoyChange: lastIdx >= 2 ? pctChange(last("Net Income"), get("Net Income")[lastIdx - 2] ?? 0) : 0,
      trend: netIncome,
      category: "revenue",
    },
    {
      name: "EBITDA Margin",
      value: ebitdaMarginValues[lastIdx] ?? 0,
      unit: "%",
      momChange: parseFloat(((ebitdaMarginValues[lastIdx] ?? 0) - (ebitdaMarginValues[prevIdx] ?? 0)).toFixed(1)),
      yoyChange: lastIdx >= 2 ? parseFloat(((ebitdaMarginValues[lastIdx] ?? 0) - (ebitdaMarginValues[lastIdx - 2] ?? 0)).toFixed(1)) : 0,
      trend: ebitdaMarginValues,
      category: "margin",
    },
  ];

  return cards;
};

export const buildTrendData = (data: ParsedFinancialData): PeriodData[] => {
  const li = data.lineItems;
  const get = (name: string) => li[name] || [];

  return data.periods.map((period, i) => {
    const revenue = get("Net Revenue")[i] ?? 0;
    const grossProfit = get("Gross Profit")[i] ?? 0;
    const ebitda = get("EBITDA")[i] ?? 0;
    const netProfit = get("Net Income")[i] ?? 0;
    const ebit = get("EBIT")[i] ?? 0;

    return {
      period: period.replace(/[AF]$/, ""),
      revenue,
      grossProfit,
      ebitda,
      netProfit,
      grossMargin: revenue ? parseFloat((grossProfit / revenue * 100).toFixed(1)) : 0,
      ebitdaMargin: revenue ? parseFloat((ebitda / revenue * 100).toFixed(1)) : 0,
      operatingMargin: revenue ? parseFloat((ebit / revenue * 100).toFixed(1)) : 0,
      netProfitMargin: revenue ? parseFloat((netProfit / revenue * 100).toFixed(1)) : 0,
      // These won't be available from P&L alone
      rawMaterialCost: Math.abs(get("Total COGS")[i] ?? 0),
      employeeCost: 0,
      sgaExpense: Math.abs(get("Total SG&A")[i] ?? 0),
      otherCogs: 0,
      operatingProfit: ebit,
      debtorDays: 0,
      creditorDays: 0,
      inventoryDays: 0,
      ccc: 0,
    };
  });
};

export interface WaterfallItem {
  name: string;
  value: number;
  type: "positive" | "negative" | "subtotal" | "final";
}

export const buildWaterfallData = (data: ParsedFinancialData): WaterfallItem[] => {
  const li = data.lineItems;
  const lastIdx = data.periods.length - 1;
  const get = (name: string) => Math.abs(li[name]?.[lastIdx] ?? 0);
  const getRaw = (name: string) => li[name]?.[lastIdx] ?? 0;

  const items: WaterfallItem[] = [
    { name: "Net Revenue", value: get("Net Revenue"), type: "positive" },
    { name: "COGS", value: -get("Total COGS"), type: "negative" },
    { name: "Gross Profit", value: get("Gross Profit"), type: "subtotal" },
    { name: "R&D", value: -get("Total R&D Expense"), type: "negative" },
    { name: "SG&A", value: -get("Total SG&A"), type: "negative" },
    { name: "Other Op.", value: getRaw("Total Other Operating"), type: getRaw("Total Other Operating") >= 0 ? "positive" : "negative" },
    { name: "EBIT", value: get("EBIT"), type: "subtotal" },
    { name: "D&A", value: -get("Total D&A"), type: "negative" },
    { name: "EBITDA", value: get("EBITDA"), type: "subtotal" },
    { name: "Finance", value: getRaw("Net Finance Costs"), type: "negative" },
    { name: "Tax", value: -get("Total Tax"), type: "negative" },
    { name: "Net Income", value: get("Net Income"), type: "final" },
  ];

  return items.filter(item => item.value !== 0);
};

export interface MetricsRow {
  metric: string;
  values: Record<string, string>;
  unit: string;
}

export const buildMetricsTable = (data: ParsedFinancialData): { rows: MetricsRow[]; periods: string[] } => {
  const li = data.lineItems;
  const ratios = data.ratios;
  const currency = data.currency.includes("USD") ? "$" : "₹";
  const unitLabel = data.currency.includes("USD") ? "M" : "Cr";
  const periods = data.periods.map(p => p.replace(/[AF]$/, ""));

  const formatVal = (val: number, isPercent: boolean = false): string => {
    if (isPercent) return `${val.toFixed(1)}%`;
    if (Math.abs(val) >= 1000) return `${currency}${val.toLocaleString("en-US")}`;
    return `${currency}${val}`;
  };

  const makeRow = (metric: string, key: string, isPercent = false): MetricsRow => {
    const source = isPercent ? ratios : li;
    const vals = source[key] || [];
    const row: MetricsRow = { metric, values: {}, unit: isPercent ? "%" : unitLabel };
    periods.forEach((p, i) => {
      row.values[p] = vals[i] != null ? formatVal(vals[i], isPercent) : "—";
    });
    return row;
  };

  const rows: MetricsRow[] = [
    makeRow("Net Revenue", "Net Revenue"),
    makeRow("Gross Profit", "Gross Profit"),
    makeRow("EBITDA", "EBITDA"),
    makeRow("EBIT", "EBIT"),
    makeRow("Net Income", "Net Income"),
    makeRow("Gross Margin", "Gross Margin %", true),
    makeRow("EBITDA Margin", "EBITDA Margin %", true),
    makeRow("Net Profit Margin", "Net Profit Margin %", true),
    makeRow("R&D % of Revenue", "R&D % of Revenue", true),
    makeRow("SG&A % of Revenue", "SG&A % of Revenue", true),
  ];

  return { rows: rows.filter(r => Object.values(r.values).some(v => v !== "—")), periods };
};

export interface InsightCard {
  category: string;
  icon: "trend" | "alert" | "opportunity";
  text: string;
  dataPoint: string;
  source: string;
}

export const buildInsightCards = (data: ParsedFinancialData): InsightCard[] => {
  const li = data.lineItems;
  const lastIdx = data.periods.length - 1;
  const prevIdx = lastIdx - 1;
  const get = (name: string) => li[name] || [];
  const lastPeriod = data.periods[lastIdx]?.replace(/[AF]$/, "") ?? "";
  const prevPeriod = data.periods[prevIdx]?.replace(/[AF]$/, "") ?? "";
  const currency = data.currency.includes("USD") ? "$" : "₹";
  const unitLabel = data.currency.includes("USD") ? "M" : "Cr";

  const insights: InsightCard[] = [];

  // Revenue growth
  const revLast = get("Net Revenue")[lastIdx] ?? 0;
  const revPrev = get("Net Revenue")[prevIdx] ?? 0;
  const revFirst = get("Net Revenue")[0] ?? 0;
  if (revPrev > 0) {
    const growth = pctChange(revLast, revPrev);
    const cumulGrowth = revFirst > 0 ? pctChange(revLast, revFirst) : 0;
    insights.push({
      category: growth > 0 ? "GROWTH SIGNAL" : "REVENUE DECLINE",
      icon: growth > 0 ? "trend" : "alert",
      text: `Net Revenue ${growth > 0 ? "grew" : "declined"} ${Math.abs(growth).toFixed(1)}% from ${currency}${fmt(revPrev)}${unitLabel} (${prevPeriod}) to ${currency}${fmt(revLast)}${unitLabel} (${lastPeriod}). Cumulative growth over ${data.periods.length} periods: ${cumulGrowth.toFixed(1)}%.`,
      dataPoint: `Revenue: ${currency}${fmt(revLast)}${unitLabel} (${lastPeriod})`,
      source: `P&L Statement · ${data.periods[0]} – ${data.periods[lastIdx]}`,
    });
  }

  // Margin analysis
  const ebitda = get("EBITDA");
  const revenue = get("Net Revenue");
  if (ebitda.length > 1 && revenue.length > 1) {
    const marginLast = revenue[lastIdx] ? (ebitda[lastIdx] / revenue[lastIdx] * 100) : 0;
    const marginPrev = revenue[prevIdx] ? (ebitda[prevIdx] / revenue[prevIdx] * 100) : 0;
    const bpsDelta = Math.round((marginLast - marginPrev) * 100);

    insights.push({
      category: bpsDelta >= 0 ? "MARGIN EXPANSION" : "MARGIN PRESSURE",
      icon: bpsDelta >= 0 ? "trend" : "alert",
      text: `EBITDA margin ${bpsDelta >= 0 ? "expanded" : "contracted"} by ${Math.abs(bpsDelta)} bps from ${marginPrev.toFixed(1)}% to ${marginLast.toFixed(1)}% between ${prevPeriod} and ${lastPeriod}.`,
      dataPoint: `EBITDA Margin: ${marginLast.toFixed(1)}% (${lastPeriod})`,
      source: `P&L Statement · ${prevPeriod} – ${lastPeriod}`,
    });
  }

  // R&D intensity
  const rd = get("Total R&D Expense");
  if (rd.length > 0 && revenue.length > 0) {
    const rdPct = revenue[lastIdx] ? (Math.abs(rd[lastIdx]) / revenue[lastIdx] * 100) : 0;
    insights.push({
      category: "R&D INTENSITY",
      icon: "opportunity",
      text: `R&D spending was ${currency}${fmt(Math.abs(rd[lastIdx]))}${unitLabel} in ${lastPeriod}, representing ${rdPct.toFixed(1)}% of Net Revenue. This is ${rdPct > 15 ? "above" : rdPct > 10 ? "in line with" : "below"} pharma industry median of ~12-15%.`,
      dataPoint: `R&D: ${currency}${fmt(Math.abs(rd[lastIdx]))}${unitLabel} (${rdPct.toFixed(1)}% of Rev)`,
      source: `P&L Statement · ${lastPeriod}`,
    });
  }

  // Cost structure
  const cogs = get("Total COGS");
  const sga = get("Total SG&A");
  if (cogs.length > 1 && revenue.length > 1) {
    const cogsPctLast = revenue[lastIdx] ? (Math.abs(cogs[lastIdx]) / revenue[lastIdx] * 100) : 0;
    const sgaPctLast = revenue[lastIdx] ? (Math.abs(sga[lastIdx] ?? 0) / revenue[lastIdx] * 100) : 0;
    insights.push({
      category: "COST STRUCTURE",
      icon: "opportunity",
      text: `COGS is ${cogsPctLast.toFixed(1)}% of revenue (${currency}${fmt(Math.abs(cogs[lastIdx]))}${unitLabel}) and SG&A is ${sgaPctLast.toFixed(1)}% (${currency}${fmt(Math.abs(sga[lastIdx] ?? 0))}${unitLabel}) in ${lastPeriod}.`,
      dataPoint: `COGS: ${cogsPctLast.toFixed(1)}% | SG&A: ${sgaPctLast.toFixed(1)}%`,
      source: `P&L Statement · ${lastPeriod}`,
    });
  }

  // Net Profit growth
  const niLast = get("Net Income")[lastIdx] ?? 0;
  const niPrev = get("Net Income")[prevIdx] ?? 0;
  if (niPrev > 0) {
    const niGrowth = pctChange(niLast, niPrev);
    insights.push({
      category: niGrowth > 0 ? "PROFITABILITY" : "PROFIT DECLINE",
      icon: niGrowth > 0 ? "trend" : "alert",
      text: `Net Income ${niGrowth > 0 ? "grew" : "declined"} ${Math.abs(niGrowth).toFixed(1)}% to ${currency}${fmt(niLast)}${unitLabel} in ${lastPeriod}. Net Profit Margin stands at ${revenue[lastIdx] ? (niLast / revenue[lastIdx] * 100).toFixed(1) : 0}%.`,
      dataPoint: `Net Income: ${currency}${fmt(niLast)}${unitLabel}`,
      source: `P&L Statement · ${prevPeriod} – ${lastPeriod}`,
    });
  }

  return insights;
};

/** Generate AI chat response based on parsed data */
export const getAIResponseFromData = (
  query: string,
  data: ParsedFinancialData
): { text: string; source?: string; table?: { headers: string[]; rows: string[][] } } => {
  const q = query.toLowerCase();
  const li = data.lineItems;
  const ratios = data.ratios;
  const periods = data.periods.map(p => p.replace(/[AF]$/, ""));
  const currency = data.currency.includes("USD") ? "$" : "₹";
  const unitLabel = data.currency.includes("USD") ? "M" : "Cr";
  const lastIdx = periods.length - 1;

  // Revenue / top-line questions
  if (q.includes("revenue") || q.includes("top line") || q.includes("sales")) {
    const rev = li["Net Revenue"] || [];
    return {
      text: `Here's the Net Revenue trend from your uploaded P&L:`,
      source: `P&L Statement · ${data.periods[0]} – ${data.periods[lastIdx]}`,
      table: {
        headers: ["Period", `Revenue (${currency}${unitLabel})`, "YoY Growth"],
        rows: periods.map((p, i) => [
          p,
          `${currency}${fmt(rev[i] ?? 0)}`,
          i > 0 && rev[i - 1] ? `${pctChange(rev[i], rev[i - 1]).toFixed(1)}%` : "—",
        ]),
      },
    };
  }

  // Margin questions
  if (q.includes("margin")) {
    const rev = li["Net Revenue"] || [];
    const gp = li["Gross Profit"] || [];
    const ebitda = li["EBITDA"] || [];
    const ni = li["Net Income"] || [];
    return {
      text: `Margin analysis from your uploaded data:`,
      source: `P&L Statement · ${data.periods[0]} – ${data.periods[lastIdx]}`,
      table: {
        headers: ["Period", "Gross Margin", "EBITDA Margin", "Net Margin"],
        rows: periods.map((p, i) => [
          p,
          rev[i] ? `${(gp[i] / rev[i] * 100).toFixed(1)}%` : "—",
          rev[i] ? `${(ebitda[i] / rev[i] * 100).toFixed(1)}%` : "—",
          rev[i] ? `${(ni[i] / rev[i] * 100).toFixed(1)}%` : "—",
        ]),
      },
    };
  }

  // Cost breakdown
  if (q.includes("cost") || q.includes("expense") || q.includes("breakdown")) {
    const entries: [string, string][] = [
      ["COGS", "Total COGS"],
      ["R&D", "Total R&D Expense"],
      ["SG&A", "Total SG&A"],
      ["D&A", "Total D&A"],
      ["Finance Costs", "Net Finance Costs"],
      ["Tax", "Total Tax"],
    ];
    const rev = li["Net Revenue"]?.[lastIdx] ?? 1;
    return {
      text: `Cost breakdown for ${periods[lastIdx]} from your uploaded P&L:`,
      source: `P&L Statement · ${periods[lastIdx]}`,
      table: {
        headers: ["Component", `${currency}${unitLabel}`, "% of Revenue"],
        rows: entries
          .filter(([, key]) => li[key]?.[lastIdx] != null)
          .map(([label, key]) => {
            const val = Math.abs(li[key]![lastIdx]);
            return [label, `${currency}${fmt(val)}`, `${(val / rev * 100).toFixed(1)}%`];
          }),
      },
    };
  }

  // EBITDA specific
  if (q.includes("ebitda") && !q.includes("margin")) {
    const ebitda = li["EBITDA"] || [];
    return {
      text: `EBITDA trend from your uploaded data:`,
      source: `P&L Statement · ${data.periods[0]} – ${data.periods[lastIdx]}`,
      table: {
        headers: ["Period", `EBITDA (${currency}${unitLabel})`, "Growth"],
        rows: periods.map((p, i) => [
          p,
          `${currency}${fmt(ebitda[i] ?? 0)}`,
          i > 0 && ebitda[i - 1] ? `${pctChange(ebitda[i], ebitda[i - 1]).toFixed(1)}%` : "—",
        ]),
      },
    };
  }

  // Default: summary
  const rev = li["Net Revenue"] || [];
  const ni = li["Net Income"] || [];
  return {
    text: `Based on your uploaded P&L data (${data.periods[0]} – ${data.periods[lastIdx]}): Net Revenue went from ${currency}${fmt(rev[0] ?? 0)}${unitLabel} to ${currency}${fmt(rev[lastIdx] ?? 0)}${unitLabel}. Net Income moved from ${currency}${fmt(ni[0] ?? 0)}${unitLabel} to ${currency}${fmt(ni[lastIdx] ?? 0)}${unitLabel}. ${Object.keys(data.assumptions).length > 0 ? `FY2025 is a forecast based on ${Object.keys(data.assumptions).length} assumptions from the Key Assumptions sheet.` : ""}`,
    source: `P&L Statement · ${data.periods[0]} – ${data.periods[lastIdx]}`,
  };
};
