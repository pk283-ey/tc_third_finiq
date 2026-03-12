// Mock financial data for the Executive Performance Dashboard
// NOTE: In production, all values would be derived from uploaded files only.

export interface KPIData {
  name: string;
  value: number;
  unit: string;
  momChange: number;
  yoyChange: number;
  trend: number[];
  category: string;
  estimated?: boolean;
}

export interface PeriodData {
  period: string;
  revenue: number;
  grossProfit: number;
  ebitda: number;
  netProfit: number;
  grossMargin: number;
  ebitdaMargin: number;
  operatingMargin: number;
  netProfitMargin: number;
  rawMaterialCost: number;
  employeeCost: number;
  sgaExpense: number;
  otherCogs: number;
  operatingProfit: number;
  debtorDays: number;
  creditorDays: number;
  inventoryDays: number;
  ccc: number;
}

// Only 5 key KPIs for the dashboard overview
export const kpiCards: KPIData[] = [
  { name: "Revenue", value: 4850, unit: "₹ Cr", momChange: 4.2, yoyChange: 12.8, trend: [3200, 3600, 3900, 4100, 4350, 4650, 4850], category: "revenue" },
  { name: "EBITDA", value: 1067, unit: "₹ Cr", momChange: -1.8, yoyChange: 8.2, trend: [680, 780, 850, 920, 980, 1087, 1067], category: "revenue" },
  { name: "Net Profit", value: 582, unit: "₹ Cr", momChange: 2.4, yoyChange: 15.1, trend: [340, 390, 420, 460, 510, 568, 582], category: "revenue" },
  { name: "EBITDA Margin", value: 22.0, unit: "%", momChange: -1.4, yoyChange: -1.0, trend: [21.3, 21.7, 21.8, 22.4, 22.5, 23.4, 22.0], category: "margin" },
  { name: "ROCE", value: 18.4, unit: "%", momChange: 0.6, yoyChange: 1.2, trend: [15.2, 16.0, 16.5, 17.0, 17.4, 17.8, 18.4], category: "returns" },
];

export const trendData: PeriodData[] = [
  { period: "Q1 FY23", revenue: 3200, grossProfit: 1280, ebitda: 680, netProfit: 340, grossMargin: 40.0, ebitdaMargin: 21.3, operatingMargin: 17.2, netProfitMargin: 10.6, rawMaterialCost: 1600, employeeCost: 320, sgaExpense: 280, otherCogs: 320, operatingProfit: 550, debtorDays: 88, creditorDays: 35, inventoryDays: 68, ccc: 121 },
  { period: "Q2 FY23", revenue: 3600, grossProfit: 1440, ebitda: 780, netProfit: 390, grossMargin: 40.0, ebitdaMargin: 21.7, operatingMargin: 17.8, netProfitMargin: 10.8, rawMaterialCost: 1800, employeeCost: 360, sgaExpense: 300, otherCogs: 360, operatingProfit: 640, debtorDays: 85, creditorDays: 37, inventoryDays: 66, ccc: 114 },
  { period: "Q3 FY23", revenue: 3900, grossProfit: 1560, ebitda: 850, netProfit: 420, grossMargin: 40.0, ebitdaMargin: 21.8, operatingMargin: 18.0, netProfitMargin: 10.8, rawMaterialCost: 1950, employeeCost: 390, sgaExpense: 310, otherCogs: 350, operatingProfit: 700, debtorDays: 82, creditorDays: 38, inventoryDays: 64, ccc: 108 },
  { period: "Q4 FY23", revenue: 4100, grossProfit: 1640, ebitda: 920, netProfit: 460, grossMargin: 40.0, ebitdaMargin: 22.4, operatingMargin: 18.3, netProfitMargin: 11.2, rawMaterialCost: 2050, employeeCost: 410, sgaExpense: 320, otherCogs: 380, operatingProfit: 750, debtorDays: 80, creditorDays: 40, inventoryDays: 62, ccc: 102 },
  { period: "Q1 FY24", revenue: 4350, grossProfit: 1740, ebitda: 980, netProfit: 510, grossMargin: 40.0, ebitdaMargin: 22.5, operatingMargin: 18.6, netProfitMargin: 11.7, rawMaterialCost: 2175, employeeCost: 435, sgaExpense: 330, otherCogs: 410, operatingProfit: 810, debtorDays: 78, creditorDays: 42, inventoryDays: 60, ccc: 96 },
  { period: "Q2 FY24", revenue: 4650, grossProfit: 1860, ebitda: 1087, netProfit: 568, grossMargin: 40.0, ebitdaMargin: 23.4, operatingMargin: 19.3, netProfitMargin: 12.2, rawMaterialCost: 2325, employeeCost: 465, sgaExpense: 340, otherCogs: 418, operatingProfit: 898, debtorDays: 75, creditorDays: 43, inventoryDays: 59, ccc: 91 },
  { period: "Q3 FY24", revenue: 4850, grossProfit: 1940, ebitda: 1067, netProfit: 582, grossMargin: 40.0, ebitdaMargin: 22.0, operatingMargin: 18.5, netProfitMargin: 12.0, rawMaterialCost: 2425, employeeCost: 485, sgaExpense: 355, otherCogs: 445, operatingProfit: 897, debtorDays: 72, creditorDays: 45, inventoryDays: 58, ccc: 85 },
];

export const waterfallData = [
  { name: "Revenue", value: 4850, type: "positive" as const },
  { name: "COGS", value: -2910, type: "negative" as const },
  { name: "Gross Profit", value: 1940, type: "subtotal" as const },
  { name: "Employee Cost", value: -485, type: "negative" as const },
  { name: "SG&A", value: -355, type: "negative" as const },
  { name: "EBITDA", value: 1067, type: "subtotal" as const },
  { name: "D&A", value: -170, type: "negative" as const },
  { name: "EBIT", value: 897, type: "subtotal" as const },
  { name: "Interest", value: -128, type: "negative" as const },
  { name: "PBT", value: 769, type: "subtotal" as const },
  { name: "Tax", value: -187, type: "negative" as const },
  { name: "Net Profit", value: 582, type: "final" as const },
];

// Key metrics table data — derived from uploaded files
export const metricsTableData = [
  { metric: "Revenue", q1fy23: "₹3,200", q2fy23: "₹3,600", q3fy23: "₹3,900", q4fy23: "₹4,100", q1fy24: "₹4,350", q2fy24: "₹4,650", q3fy24: "₹4,850", unit: "Cr" },
  { metric: "EBITDA", q1fy23: "₹680", q2fy23: "₹780", q3fy23: "₹850", q4fy23: "₹920", q1fy24: "₹980", q2fy24: "₹1,087", q3fy24: "₹1,067", unit: "Cr" },
  { metric: "Net Profit", q1fy23: "₹340", q2fy23: "₹390", q3fy23: "₹420", q4fy23: "₹460", q1fy24: "₹510", q2fy24: "₹568", q3fy24: "₹582", unit: "Cr" },
  { metric: "EBITDA Margin", q1fy23: "21.3%", q2fy23: "21.7%", q3fy23: "21.8%", q4fy23: "22.4%", q1fy24: "22.5%", q2fy24: "23.4%", q3fy24: "22.0%", unit: "%" },
  { metric: "ROCE", q1fy23: "15.2%", q2fy23: "16.0%", q3fy23: "16.5%", q4fy23: "17.0%", q1fy24: "17.4%", q2fy24: "17.8%", q3fy24: "18.4%", unit: "%" },
  { metric: "Operating Margin", q1fy23: "17.2%", q2fy23: "17.8%", q3fy23: "18.0%", q4fy23: "18.3%", q1fy24: "18.6%", q2fy24: "19.3%", q3fy24: "18.5%", unit: "%" },
  { metric: "Debtor Days", q1fy23: "88", q2fy23: "85", q3fy23: "82", q4fy23: "80", q1fy24: "78", q2fy24: "75", q3fy24: "72", unit: "Days" },
  { metric: "CCC", q1fy23: "121", q2fy23: "114", q3fy23: "108", q4fy23: "102", q1fy24: "96", q2fy24: "91", q3fy24: "85", unit: "Days" },
];

export const insightCards = [
  {
    category: "MARGIN PRESSURE",
    icon: "alert" as const,
    text: "EBITDA margins contracted by 140 bps from 23.4% to 22.0% in Q3 FY24, driven by a 14% rise in raw material costs (₹2,425 Cr) outpacing revenue growth of 4.3% in the same period.",
    dataPoint: "EBITDA Margin: 22.0% (Q3 FY24) vs 23.4% (Q2 FY24)",
    source: "P&L Statement · Q2–Q3 FY24",
  },
  {
    category: "GROWTH SIGNAL",
    icon: "trend" as const,
    text: "Revenue maintained a consistent upward trajectory with 12.8% YoY growth, reaching ₹4,850 Cr. The compound quarterly growth rate over the last 7 quarters stands at 6.1%.",
    dataPoint: "Revenue CQGR: 6.1% over 7 quarters",
    source: "P&L Statement · Q1 FY23–Q3 FY24",
  },
  {
    category: "EFFICIENCY GAIN",
    icon: "opportunity" as const,
    text: "Working capital cycle improved significantly — Cash Conversion Cycle reduced from 121 days to 85 days over 7 quarters, freeing up an estimated ₹480 Cr in working capital.",
    dataPoint: "CCC: 85 days (down from 121 days)",
    source: "Balance Sheet · Q1 FY23–Q3 FY24",
  },
  {
    category: "COST ALERT",
    icon: "alert" as const,
    text: "Employee costs rose 4.3% QoQ (₹465 Cr → ₹485 Cr) while SG&A increased 4.4% QoQ (₹340 Cr → ₹355 Cr), together contributing to the EBITDA margin contraction in Q3 FY24.",
    dataPoint: "Employee Cost: ₹485 Cr | SG&A: ₹355 Cr",
    source: "P&L Statement · Q3 FY24",
  },
  {
    category: "RETURN IMPROVEMENT",
    icon: "trend" as const,
    text: "ROCE improved steadily from 15.2% to 18.4% over 7 quarters, driven by better asset utilisation (turnover up from 1.10x to 1.35x) and margin expansion in the initial periods.",
    dataPoint: "ROCE: 18.4% | Asset Turnover: 1.35x",
    source: "P&L + Balance Sheet · Q1 FY23–Q3 FY24",
  },
];
