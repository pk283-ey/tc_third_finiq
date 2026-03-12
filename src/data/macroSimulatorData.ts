// Macroeconomic Scenario Simulator — data model & mock data

export interface MacroFactor {
  id: string;
  name: string;
  category: "CURRENCY" | "COMMODITY" | "ECONOMIC" | "POLICY & REGULATORY" | "STRUCTURAL";
  categoryColor: string; // left-border colour
  liveValue: string;
  liveNumeric: number;
  unit: string;
  freshness: string;
  defaultWeightage: number;
  correlation: string;
  enabled: boolean;
}

export interface Scenario {
  id: string;
  name: string;
  factorOverrides: Record<string, number>;
  kpiSnapshots: Record<string, number>;
  roceProjected: number;
  color: string;
  savedAt: string;
}

export interface MacroKPI {
  id: string;
  name: string;
  unit: string;
  actual: number;
  projected: number;
  p10: number;
  p50: number;
  p90: number;
  confidence: "High" | "Medium" | "Low";
  trend: number[];       // 12 historical
  projTrend: number[];   // 3 projected
  topDriver: string;
  topDriverImpact: string;
  industrySpecific?: boolean;
}

export interface TrendPoint {
  period: string;
  actual?: number;
  projected?: number;
  p10?: number;
  p90?: number;
  [key: string]: any;
}

// ─── Factor definitions by industry ───────────────────────────

const pharmaFactors: MacroFactor[] = [
  { id: "f1", name: "USD/INR Exchange Rate", category: "CURRENCY", categoryColor: "#4A9EBF", liveValue: "₹83.4 / USD", liveNumeric: 83.4, unit: "₹/USD", freshness: "as of Mar 2026", defaultWeightage: 20, correlation: "Positive with Export Revenue, Inverse with API Import Cost", enabled: true },
  { id: "f2", name: "Domestic CPI Inflation", category: "ECONOMIC", categoryColor: "#6BBF7A", liveValue: "5.1% YoY", liveNumeric: 5.1, unit: "%", freshness: "as of Mar 2026", defaultWeightage: 15, correlation: "Inverse with Operating Margin", enabled: true },
  { id: "f3", name: "Domestic Healthcare Expenditure Growth", category: "ECONOMIC", categoryColor: "#6BBF7A", liveValue: "11.2% YoY", liveNumeric: 11.2, unit: "%", freshness: "as of Mar 2026", defaultWeightage: 18, correlation: "Positive with Domestic Revenue", enabled: true },
  { id: "f4", name: "API & Bulk Drug Import Cost Index", category: "COMMODITY", categoryColor: "#E8735A", liveValue: "Index: 112.4", liveNumeric: 112.4, unit: "Index", freshness: "as of Mar 2026", defaultWeightage: 22, correlation: "Inverse with Gross Margin", enabled: true },
  { id: "f5", name: "US FDA Approval Pipeline", category: "POLICY & REGULATORY", categoryColor: "#A67EC8", liveValue: "38 ANDAs pending", liveNumeric: 38, unit: "ANDAs", freshness: "as of Mar 2026", defaultWeightage: 15, correlation: "Positive with Export Revenue (lagged)", enabled: true },
  { id: "f6", name: "DPCO Drug Price Control Coverage %", category: "POLICY & REGULATORY", categoryColor: "#A67EC8", liveValue: "29% of portfolio", liveNumeric: 29, unit: "%", freshness: "as of Mar 2026", defaultWeightage: 10, correlation: "Inverse with Net Profit Margin", enabled: true },
];

const autoFactors: MacroFactor[] = [
  { id: "f1", name: "USD/JPY/EUR Blended Exchange Rate", category: "CURRENCY", categoryColor: "#4A9EBF", liveValue: "₹83.4/USD · ¥0.55/INR", liveNumeric: 83.4, unit: "₹/USD", freshness: "as of Mar 2026", defaultWeightage: 18, correlation: "Inverse with import component costs", enabled: true },
  { id: "f2", name: "Steel & Aluminium Input Price Index", category: "COMMODITY", categoryColor: "#E8735A", liveValue: "Index: 118.7", liveNumeric: 118.7, unit: "Index", freshness: "as of Mar 2026", defaultWeightage: 22, correlation: "Inverse with Gross Margin", enabled: true },
  { id: "f3", name: "Consumer Confidence Index (CCI)", category: "ECONOMIC", categoryColor: "#6BBF7A", liveValue: "CCI: 98.4", liveNumeric: 98.4, unit: "CCI", freshness: "as of Mar 2026", defaultWeightage: 16, correlation: "Positive with Units Sold", enabled: true },
  { id: "f4", name: "Repo Rate / Cost of Auto Financing", category: "ECONOMIC", categoryColor: "#6BBF7A", liveValue: "6.50%", liveNumeric: 6.5, unit: "%", freshness: "as of Mar 2026", defaultWeightage: 14, correlation: "Inverse with retail vehicle demand", enabled: true },
  { id: "f5", name: "Fuel Price Index", category: "COMMODITY", categoryColor: "#E8735A", liveValue: "₹94.2 / litre (petrol)", liveNumeric: 94.2, unit: "₹/L", freshness: "as of Mar 2026", defaultWeightage: 12, correlation: "Positive with EV demand acceleration", enabled: true },
  { id: "f6", name: "EV Penetration Rate — Industry %", category: "STRUCTURAL", categoryColor: "#D4A843", liveValue: "7.8% of total PV sales", liveNumeric: 7.8, unit: "%", freshness: "as of Mar 2026", defaultWeightage: 10, correlation: "Structural mix-shift risk on ICE revenue", enabled: true },
  { id: "f7", name: "PLI Scheme Disbursement Rate", category: "POLICY & REGULATORY", categoryColor: "#A67EC8", liveValue: "₹1,240 Cr disbursed YTD", liveNumeric: 1240, unit: "₹ Cr", freshness: "as of Mar 2026", defaultWeightage: 8, correlation: "Positive with EBITDA margin (subsidy)", enabled: true },
];

const steelFactors: MacroFactor[] = [
  { id: "f1", name: "Iron Ore Price (Global)", category: "COMMODITY", categoryColor: "#E8735A", liveValue: "USD 108 / tonne", liveNumeric: 108, unit: "USD/t", freshness: "as of Mar 2026", defaultWeightage: 24, correlation: "Inverse with Gross Margin", enabled: true },
  { id: "f2", name: "Coking Coal Import Price", category: "COMMODITY", categoryColor: "#E8735A", liveValue: "USD 218 / tonne", liveNumeric: 218, unit: "USD/t", freshness: "as of Mar 2026", defaultWeightage: 20, correlation: "Inverse with EBITDA Margin", enabled: true },
  { id: "f3", name: "USD/INR Exchange Rate", category: "CURRENCY", categoryColor: "#4A9EBF", liveValue: "₹83.4 / USD", liveNumeric: 83.4, unit: "₹/USD", freshness: "as of Mar 2026", defaultWeightage: 16, correlation: "Positive with export realisations", enabled: true },
  { id: "f4", name: "India GDP Growth Rate", category: "ECONOMIC", categoryColor: "#6BBF7A", liveValue: "6.8% YoY", liveNumeric: 6.8, unit: "%", freshness: "as of Mar 2026", defaultWeightage: 14, correlation: "Positive with domestic demand", enabled: true },
  { id: "f5", name: "Government Infrastructure Capex", category: "POLICY & REGULATORY", categoryColor: "#A67EC8", liveValue: "₹11.1 Lakh Cr budgeted FY26", liveNumeric: 11.1, unit: "₹ Lakh Cr", freshness: "FY26 Budget", defaultWeightage: 14, correlation: "Positive with flat & long product demand", enabled: true },
  { id: "f6", name: "China Steel Export Volume Index", category: "STRUCTURAL", categoryColor: "#D4A843", liveValue: "Index: 124.6 (elevated)", liveNumeric: 124.6, unit: "Index", freshness: "as of Mar 2026", defaultWeightage: 12, correlation: "Inverse with global steel prices", enabled: true },
];

export function getFactorsForIndustry(industry: string): MacroFactor[] {
  switch (industry.toLowerCase()) {
    case "automobile": return autoFactors.map(f => ({ ...f }));
    case "steel": return steelFactors.map(f => ({ ...f }));
    default: return pharmaFactors.map(f => ({ ...f }));
  }
}

// ─── Mock KPI data ────────────────────────────────────────────

export function getKPIsForIndustry(industry: string): MacroKPI[] {
  const ind = industry.toLowerCase();
  const volumeUnit = ind === "pharma" ? "Mn units" : ind === "automobile" ? "Vehicles" : "Mn Tonnes";
  const revPerUnit = ind === "pharma" ? "₹ / unit" : ind === "automobile" ? "₹ Lakhs / vehicle" : "₹ / tonne";

  const base: MacroKPI[] = [
    // Section 1: Profitability & Revenue
    { id: "k1", name: "Revenue", unit: "₹ Cr", actual: 4850, projected: 5120, p10: 4780, p50: 5120, p90: 5380, confidence: "High", trend: [3200,3400,3600,3750,3900,4000,4100,4200,4350,4500,4650,4850], projTrend: [4960,5040,5120], topDriver: "Healthcare Expenditure Growth", topDriverImpact: "+3.2%" },
    { id: "k2", name: "Revenue Growth Rate", unit: "%", actual: 12.8, projected: 14.2, p10: 10.4, p50: 14.2, p90: 17.1, confidence: "Medium", trend: [8.2,9.1,10.0,10.8,11.2,11.8,12.0,12.2,12.4,12.6,12.7,12.8], projTrend: [13.2,13.8,14.2], topDriver: "CPI Inflation", topDriverImpact: "-1.8%" },
    { id: "k3", name: "Units Sold / Volume", unit: volumeUnit, actual: 142, projected: 151, p10: 138, p50: 151, p90: 162, confidence: "Medium", trend: [98,102,106,110,114,118,122,126,130,134,138,142], projTrend: [146,148,151], topDriver: "Consumer Confidence", topDriverImpact: "+2.1%" },
    { id: "k4", name: "Gross Profit", unit: "₹ Cr", actual: 1940, projected: 2080, p10: 1890, p50: 2080, p90: 2210, confidence: "High", trend: [1280,1340,1440,1480,1560,1580,1640,1680,1740,1780,1860,1940], projTrend: [1990,2040,2080], topDriver: "API Import Cost Index", topDriverImpact: "-2.4%" },
    { id: "k5", name: "Gross Margin", unit: "%", actual: 40.0, projected: 40.6, p10: 38.2, p50: 40.6, p90: 42.1, confidence: "High", trend: [40.0,39.4,40.0,39.5,40.0,39.5,40.0,40.0,40.0,39.6,40.0,40.0], projTrend: [40.1,40.4,40.6], topDriver: "API Import Cost Index", topDriverImpact: "-1.8%" },
    { id: "k6", name: "EBITDA", unit: "₹ Cr", actual: 1067, projected: 1148, p10: 1010, p50: 1148, p90: 1260, confidence: "Medium", trend: [680,720,780,810,850,870,920,940,980,1010,1087,1067], projTrend: [1090,1120,1148], topDriver: "CPI Inflation", topDriverImpact: "-2.2%" },
    { id: "k7", name: "EBITDA Margin", unit: "%", actual: 22.0, projected: 22.4, p10: 20.8, p50: 22.4, p90: 23.8, confidence: "Medium", trend: [21.3,21.2,21.7,21.6,21.8,21.8,22.4,22.4,22.5,22.4,23.4,22.0], projTrend: [22.0,22.2,22.4], topDriver: "Exchange Rate", topDriverImpact: "+0.6%" },
    { id: "k8", name: "EBIT / Operating Profit", unit: "₹ Cr", actual: 897, projected: 972, p10: 840, p50: 972, p90: 1080, confidence: "Medium", trend: [550,580,640,670,700,720,750,780,810,850,898,897], projTrend: [920,950,972], topDriver: "Healthcare Expenditure", topDriverImpact: "+2.8%" },
    { id: "k9", name: "Operating Margin", unit: "%", actual: 18.5, projected: 19.0, p10: 17.2, p50: 19.0, p90: 20.4, confidence: "Medium", trend: [17.2,17.1,17.8,17.9,18.0,18.0,18.3,18.6,18.6,18.9,19.3,18.5], projTrend: [18.5,18.8,19.0], topDriver: "Exchange Rate", topDriverImpact: "+0.5%" },
    { id: "k10", name: "Net Profit", unit: "₹ Cr", actual: 582, projected: 638, p10: 540, p50: 638, p90: 720, confidence: "Medium", trend: [340,360,390,400,420,430,460,470,510,530,568,582], projTrend: [600,620,638], topDriver: "DPCO Coverage", topDriverImpact: "-1.4%" },
    { id: "k11", name: "Net Profit Margin", unit: "%", actual: 12.0, projected: 12.5, p10: 11.0, p50: 12.5, p90: 13.6, confidence: "Medium", trend: [10.6,10.6,10.8,10.7,10.8,10.8,11.2,11.2,11.7,11.8,12.2,12.0], projTrend: [12.1,12.3,12.5], topDriver: "DPCO Coverage", topDriverImpact: "-1.2%" },
    { id: "k12", name: "Revenue per Unit", unit: revPerUnit, actual: 34.2, projected: 33.9, p10: 32.1, p50: 33.9, p90: 35.8, confidence: "Low", trend: [32.7,33.3,34.0,34.1,34.2,33.9,34.2,33.3,33.5,33.6,33.7,34.2], projTrend: [34.0,33.9,33.9], topDriver: "Exchange Rate", topDriverImpact: "+0.8%" },
    // Section 2: Cost Structure
    { id: "k13", name: "Raw Material Cost", unit: "₹ Cr", actual: 2425, projected: 2510, p10: 2380, p50: 2510, p90: 2680, confidence: "Medium", trend: [1600,1680,1800,1860,1950,1980,2050,2100,2175,2240,2325,2425], projTrend: [2450,2480,2510], topDriver: "API Import Cost Index", topDriverImpact: "+3.6%" },
    { id: "k14", name: "RM Cost as % of Revenue", unit: "%", actual: 50.0, projected: 49.0, p10: 47.2, p50: 49.0, p90: 51.8, confidence: "Medium", trend: [50.0,49.4,50.0,49.6,50.0,49.5,50.0,50.0,50.0,49.8,50.0,50.0], projTrend: [49.4,49.2,49.0], topDriver: "API Import Cost Index", topDriverImpact: "+2.8%" },
    { id: "k15", name: "Employee / Labour Cost", unit: "₹ Cr", actual: 485, projected: 502, p10: 480, p50: 502, p90: 528, confidence: "High", trend: [320,330,360,370,390,395,410,420,435,450,465,485], projTrend: [492,497,502], topDriver: "CPI Inflation", topDriverImpact: "+1.2%" },
    { id: "k16", name: "SG&A Expenses", unit: "₹ Cr", actual: 355, projected: 368, p10: 348, p50: 368, p90: 392, confidence: "High", trend: [280,285,300,305,310,315,320,325,330,340,340,355], projTrend: [358,364,368], topDriver: "CPI Inflation", topDriverImpact: "+0.8%" },
    // Section 3: Returns & Efficiency
    { id: "k17", name: "ROCE", unit: "%", actual: 18.4, projected: 19.2, p10: 17.0, p50: 19.2, p90: 21.0, confidence: "Medium", trend: [15.2,15.4,16.0,16.2,16.5,16.6,17.0,17.2,17.4,17.6,17.8,18.4], projTrend: [18.6,19.0,19.2], topDriver: "Healthcare Expenditure", topDriverImpact: "+1.8%" },
    { id: "k18", name: "ROE", unit: "%", actual: 16.2, projected: 17.0, p10: 15.0, p50: 17.0, p90: 18.8, confidence: "Medium", trend: [13.0,13.2,13.8,14.0,14.4,14.6,15.0,15.2,15.6,15.8,16.0,16.2], projTrend: [16.4,16.8,17.0], topDriver: "Exchange Rate", topDriverImpact: "+0.6%" },
    { id: "k19", name: "ROA", unit: "%", actual: 9.8, projected: 10.2, p10: 9.0, p50: 10.2, p90: 11.2, confidence: "Medium", trend: [7.2,7.4,7.8,8.0,8.4,8.6,8.8,9.0,9.2,9.4,9.6,9.8], projTrend: [9.9,10.1,10.2], topDriver: "Healthcare Expenditure", topDriverImpact: "+1.2%" },
    { id: "k20", name: "Asset Turnover Ratio", unit: "x", actual: 1.35, projected: 1.40, p10: 1.28, p50: 1.40, p90: 1.52, confidence: "High", trend: [1.10,1.12,1.15,1.18,1.20,1.22,1.25,1.28,1.30,1.32,1.33,1.35], projTrend: [1.36,1.38,1.40], topDriver: "GDP Growth", topDriverImpact: "+0.4%" },
    { id: "k21", name: "Current Ratio", unit: "x", actual: 1.42, projected: 1.45, p10: 1.32, p50: 1.45, p90: 1.58, confidence: "High", trend: [1.28,1.30,1.32,1.34,1.35,1.36,1.38,1.38,1.40,1.40,1.41,1.42], projTrend: [1.43,1.44,1.45], topDriver: "Exchange Rate", topDriverImpact: "+0.2%" },
    { id: "k22", name: "Working Capital", unit: "₹ Cr", actual: 1240, projected: 1180, p10: 1100, p50: 1180, p90: 1320, confidence: "Medium", trend: [1580,1540,1500,1480,1440,1420,1400,1380,1340,1310,1280,1240], projTrend: [1220,1200,1180], topDriver: "Exchange Rate", topDriverImpact: "-2.1%" },
    { id: "k23", name: "COGS", unit: "₹ Cr", actual: 2910, projected: 3012, p10: 2880, p50: 3012, p90: 3180, confidence: "High", trend: [1920,2010,2160,2230,2340,2380,2460,2520,2610,2690,2790,2910], projTrend: [2940,2980,3012], topDriver: "API Import Cost Index", topDriverImpact: "+3.2%" },
    { id: "k24", name: "Debtor Days", unit: "Days", actual: 72, projected: 68, p10: 62, p50: 68, p90: 78, confidence: "Medium", trend: [88,87,85,84,82,81,80,79,78,76,75,72], projTrend: [70,69,68], topDriver: "GDP Growth", topDriverImpact: "-2.8%" },
  ];

  // Industry-specific Row 3
  if (ind === "steel") {
    base.push(
      { id: "k25", name: "Realisation per Tonne", unit: "₹", actual: 48200, projected: 49800, p10: 46000, p50: 49800, p90: 52400, confidence: "Medium", trend: [42000,42800,43600,44200,44800,45400,46000,46600,47200,47600,48000,48200], projTrend: [48800,49400,49800], topDriver: "Iron Ore Price", topDriverImpact: "-1.8%", industrySpecific: true },
      { id: "k26", name: "Capacity Utilisation", unit: "%", actual: 82.4, projected: 84.2, p10: 78.0, p50: 84.2, p90: 88.6, confidence: "Medium", trend: [72.0,73.2,74.8,76.0,77.2,78.0,79.0,79.8,80.4,81.0,81.8,82.4], projTrend: [83.0,83.6,84.2], topDriver: "Infra Capex", topDriverImpact: "+2.4%", industrySpecific: true },
      { id: "k27", name: "Order Book Cover", unit: "weeks", actual: 8.2, projected: 8.8, p10: 7.4, p50: 8.8, p90: 10.2, confidence: "Low", trend: [6.0,6.2,6.5,6.8,7.0,7.2,7.4,7.6,7.8,8.0,8.1,8.2], projTrend: [8.4,8.6,8.8], topDriver: "Infra Capex", topDriverImpact: "+3.2%", industrySpecific: true },
      { id: "k28", name: "Export vs Domestic Mix", unit: "%", actual: 28.4, projected: 30.2, p10: 26.0, p50: 30.2, p90: 34.0, confidence: "Low", trend: [22.0,22.8,23.6,24.2,24.8,25.4,26.0,26.6,27.2,27.6,28.0,28.4], projTrend: [29.0,29.6,30.2], topDriver: "Exchange Rate", topDriverImpact: "+2.8%", industrySpecific: true },
    );
  } else {
    base.push(
      { id: "k25", name: "CAC — Customer Acquisition Cost", unit: "₹", actual: 1420, projected: 1380, p10: 1280, p50: 1380, p90: 1520, confidence: "Low", trend: [1800,1760,1720,1680,1640,1600,1560,1540,1520,1500,1460,1420], projTrend: [1400,1390,1380], topDriver: "CPI Inflation", topDriverImpact: "+1.4%", industrySpecific: true },
      { id: "k26", name: "LTV — Customer Lifetime Value", unit: "₹", actual: 8400, projected: 8800, p10: 8000, p50: 8800, p90: 9400, confidence: "Low", trend: [6200,6400,6600,6800,7000,7200,7400,7600,7800,8000,8200,8400], projTrend: [8500,8650,8800], topDriver: "Healthcare Expenditure", topDriverImpact: "+2.2%", industrySpecific: true },
      { id: "k27", name: "Churn Rate", unit: "%", actual: 4.2, projected: 3.8, p10: 3.2, p50: 3.8, p90: 4.8, confidence: "Low", trend: [6.8,6.4,6.0,5.8,5.6,5.4,5.2,5.0,4.8,4.6,4.4,4.2], projTrend: [4.1,3.9,3.8], topDriver: "CPI Inflation", topDriverImpact: "+0.6%", industrySpecific: true },
      { id: "k28", name: "NRR — Net Revenue Retention", unit: "%", actual: 108.4, projected: 110.2, p10: 106.0, p50: 110.2, p90: 114.0, confidence: "Low", trend: [102.0,102.8,103.6,104.4,105.0,105.6,106.2,106.8,107.4,107.8,108.0,108.4], projTrend: [109.0,109.6,110.2], topDriver: "Healthcare Expenditure", topDriverImpact: "+1.6%", industrySpecific: true },
    );
  }

  return base;
}

// ─── Chart data generators ────────────────────────────────────

export function getRevenueEbitdaChartData(): TrendPoint[] {
  const months = ["Apr'24","May'24","Jun'24","Jul'24","Aug'24","Sep'24","Oct'24","Nov'24","Dec'24","Jan'25","Feb'25","Mar'25","Apr'25","May'25","Jun'25"];
  const revActual = [380,395,410,420,435,445,460,470,480,490,500,510];
  const ebitdaMarginActual = [21.3,21.5,21.7,21.6,21.8,22.0,22.4,22.2,22.5,22.3,23.4,22.0];
  const revProj = [null,null,null,null,null,null,null,null,null,null,null,null,520,535,548];
  const ebitdaProj = [null,null,null,null,null,null,null,null,null,null,null,null,22.2,22.3,22.4];

  return months.map((m, i) => ({
    period: m,
    revenue: revActual[i] ?? undefined,
    revenueProj: revProj[i] ?? undefined,
    ebitdaMargin: ebitdaMarginActual[i] ?? undefined,
    ebitdaMarginProj: ebitdaProj[i] ?? undefined,
    p10Rev: i >= 12 ? (revProj[i]! * 0.94) : undefined,
    p90Rev: i >= 12 ? (revProj[i]! * 1.06) : undefined,
  }));
}

export function getMarginTrendData(): TrendPoint[] {
  const months = ["Apr'24","May'24","Jun'24","Jul'24","Aug'24","Sep'24","Oct'24","Nov'24","Dec'24","Jan'25","Feb'25","Mar'25","Apr'25","May'25","Jun'25"];
  return months.map((m, i) => ({
    period: m,
    grossMargin: i < 12 ? 39.5 + Math.random() * 1.5 : undefined,
    ebitdaMargin: i < 12 ? 21.0 + Math.random() * 2.0 : undefined,
    operatingMargin: i < 12 ? 17.5 + Math.random() * 2.0 : undefined,
    netMargin: i < 12 ? 10.5 + Math.random() * 2.0 : undefined,
    grossMarginProj: i >= 12 ? 40.2 + (i - 12) * 0.2 : undefined,
    ebitdaMarginProj: i >= 12 ? 22.0 + (i - 12) * 0.2 : undefined,
    operatingMarginProj: i >= 12 ? 18.5 + (i - 12) * 0.2 : undefined,
    netMarginProj: i >= 12 ? 12.0 + (i - 12) * 0.2 : undefined,
    peerGross: 41.0,
    peerEbitda: 23.0,
    peerOperating: 19.5,
    peerNet: 13.0,
  }));
}

export function getCostStructureData(): TrendPoint[] {
  const months = ["Apr'24","May'24","Jun'24","Jul'24","Aug'24","Sep'24","Oct'24","Nov'24","Dec'24","Jan'25","Feb'25","Mar'25","Apr'25","May'25","Jun'25"];
  return months.map((m, i) => {
    const base = 380 + i * 12;
    const rm = base * 0.50;
    const emp = base * 0.10;
    const sga = base * 0.073;
    const other = base * 0.08;
    return {
      period: m,
      rawMaterial: Math.round(rm),
      employee: Math.round(emp),
      sga: Math.round(sga),
      otherCogs: Math.round(other),
      revenue: Math.round(base),
      isProjection: i >= 12,
    };
  });
}

export function getWaterfallAttributionData(factors: MacroFactor[]): { name: string; value: number; fill: string }[] {
  const impacts = [
    { idx: 0, impact: -0.8 },
    { idx: 1, impact: -0.4 },
    { idx: 2, impact: 1.2 },
    { idx: 3, impact: -1.6 },
    { idx: 4, impact: 0.8 },
    { idx: 5, impact: -0.2 },
  ];
  return impacts.slice(0, factors.length).map((imp, i) => ({
    name: factors[i]?.name.split(" ").slice(0, 3).join(" ") || `Factor ${i}`,
    value: imp.impact,
    fill: imp.impact >= 0 ? "#22c55e" : "#ef4444",
  }));
}

export function getCashWCData(): TrendPoint[] {
  const weeks: TrendPoint[] = [];
  for (let i = 0; i < 24; i++) {
    weeks.push({
      period: `W${i + 1}`,
      cash: i < 12 ? 320 + Math.round(Math.random() * 40) : undefined,
      cashProj: i >= 12 ? 340 + Math.round(Math.random() * 30 - 10) : undefined,
      wc: i < 12 ? 1240 - i * 5 + Math.round(Math.random() * 20) : undefined,
      wcProj: i >= 12 ? 1180 - (i - 12) * 4 + Math.round(Math.random() * 15) : undefined,
      isProjection: i >= 12,
    });
  }
  return weeks;
}

export function getAPARData(): TrendPoint[] {
  const weeks: TrendPoint[] = [];
  for (let i = 0; i < 24; i++) {
    weeks.push({
      period: `W${i + 1}`,
      ar: i < 12 ? 420 + Math.round(Math.random() * 30) : undefined,
      arProj: i >= 12 ? 400 + Math.round(Math.random() * 25) : undefined,
      ap: i < 12 ? 380 + Math.round(Math.random() * 25) : undefined,
      apProj: i >= 12 ? 390 + Math.round(Math.random() * 20) : undefined,
      isProjection: i >= 12,
    });
  }
  return weeks;
}

export function getReturnsChartData(): TrendPoint[] {
  const months = ["Apr'24","May'24","Jun'24","Jul'24","Aug'24","Sep'24","Oct'24","Nov'24","Dec'24","Jan'25","Feb'25","Mar'25","Apr'25","May'25","Jun'25"];
  return months.map((m, i) => ({
    period: m,
    roce: i < 12 ? 15.2 + i * 0.29 : undefined,
    roe: i < 12 ? 13.0 + i * 0.29 : undefined,
    roa: i < 12 ? 7.2 + i * 0.24 : undefined,
    roceProj: i >= 12 ? 18.6 + (i - 12) * 0.3 : undefined,
    roeProj: i >= 12 ? 16.4 + (i - 12) * 0.3 : undefined,
    roaProj: i >= 12 ? 9.9 + (i - 12) * 0.15 : undefined,
    peerRoce: 20.0,
    peerRoe: 18.0,
    peerRoa: 11.0,
    isProjection: i >= 12,
  }));
}

export const SCENARIO_COLORS = ["#C9A84C", "#4A9EBF", "#E8735A", "#6BBF7A"];

// ─── Projection Engine ───────────────────────────────────────
// Each factor has an elasticity map: how a 1% change in the factor affects each KPI (in %)
// Positive = same direction, Negative = inverse

type ElasticityMap = Record<string, Record<string, number>>;

const pharmaElasticities: ElasticityMap = {
  f1: { k1: 0.4, k2: 0.4, k4: 0.3, k5: -0.15, k6: 0.25, k7: 0.15, k8: 0.25, k9: 0.15, k10: 0.3, k11: 0.2, k12: 0.2, k13: 0.3, k14: 0.1, k17: 0.15, k18: 0.15, k19: 0.1 },
  f2: { k1: -0.1, k2: -0.15, k5: -0.2, k6: -0.25, k7: -0.3, k8: -0.25, k9: -0.3, k10: -0.2, k11: -0.25, k15: 0.3, k16: 0.2, k17: -0.15, k25: 0.2, k27: 0.1 },
  f3: { k1: 0.5, k2: 0.5, k3: 0.35, k4: 0.4, k6: 0.3, k8: 0.3, k10: 0.25, k17: 0.2, k18: 0.2, k19: 0.15, k26: 0.3, k28: 0.2 },
  f4: { k4: -0.5, k5: -0.6, k6: -0.35, k7: -0.4, k8: -0.3, k9: -0.35, k10: -0.2, k11: -0.25, k13: 0.6, k14: 0.5, k23: 0.5, k17: -0.2 },
  f5: { k1: 0.25, k2: 0.3, k4: 0.2, k6: 0.15, k10: 0.15, k17: 0.1, k18: 0.1 },
  f6: { k1: -0.15, k10: -0.35, k11: -0.4, k7: -0.1, k9: -0.1, k17: -0.1 },
};

const autoElasticities: ElasticityMap = {
  f1: { k13: 0.4, k14: 0.3, k5: -0.3, k7: -0.2, k17: -0.1 },
  f2: { k4: -0.5, k5: -0.5, k6: -0.35, k7: -0.4, k13: 0.5, k14: 0.4, k23: 0.4, k17: -0.2 },
  f3: { k1: 0.4, k2: 0.4, k3: 0.5, k4: 0.3, k6: 0.25, k10: 0.2, k17: 0.15 },
  f4: { k1: -0.25, k3: -0.35, k6: -0.15, k10: -0.15, k17: -0.1 },
  f5: { k1: -0.1, k3: -0.15, k13: 0.15 },
  f6: { k1: -0.1, k3: 0.15, k12: -0.2 },
  f7: { k6: 0.2, k7: 0.25, k10: 0.15, k17: 0.1 },
};

const steelElasticities: ElasticityMap = {
  f1: { k4: -0.5, k5: -0.55, k6: -0.4, k7: -0.45, k13: 0.6, k14: 0.5, k23: 0.5, k17: -0.25 },
  f2: { k6: -0.45, k7: -0.5, k8: -0.4, k9: -0.45, k10: -0.3, k13: 0.5, k17: -0.2 },
  f3: { k1: 0.3, k4: 0.2, k6: 0.15, k10: 0.2, k25: 0.4, k28: 0.3, k17: 0.1 },
  f4: { k1: 0.4, k2: 0.45, k3: 0.35, k6: 0.3, k17: 0.2, k26: 0.3 },
  f5: { k1: 0.35, k3: 0.3, k6: 0.25, k17: 0.15, k26: 0.25, k27: 0.3 },
  f6: { k1: -0.3, k4: -0.2, k5: -0.25, k6: -0.2, k7: -0.25, k25: -0.35, k17: -0.15 },
};

function getElasticities(industry: string): ElasticityMap {
  switch (industry.toLowerCase()) {
    case "automobile": return autoElasticities;
    case "steel": return steelElasticities;
    default: return pharmaElasticities;
  }
}

/**
 * Compute projected KPIs based on factor overrides.
 * Each factor's % change from baseline × its elasticity × normalized weight = impact on KPI projected value.
 */
export function computeProjectedKPIs(
  baseKPIs: MacroKPI[],
  factors: MacroFactor[],
  overrides: Record<string, number>,
  industry: string,
): MacroKPI[] {
  const elasticities = getElasticities(industry);
  const activeFactors = factors.filter(f => f.enabled);
  const totalWeight = activeFactors.reduce((s, f) => s + f.defaultWeightage, 0);

  // Calculate each factor's % deviation from baseline
  const factorDeltas: Record<string, number> = {};
  for (const f of activeFactors) {
    const overrideVal = overrides[f.id];
    if (overrideVal !== undefined) {
      factorDeltas[f.id] = ((overrideVal - f.liveNumeric) / f.liveNumeric) * 100; // % change
    }
  }

  // If no overrides, return base KPIs unchanged
  if (Object.keys(factorDeltas).length === 0) return baseKPIs;

  return baseKPIs.map(kpi => {
    // Sum weighted impacts from all active factors with overrides
    let totalImpactPct = 0;
    for (const f of activeFactors) {
      const delta = factorDeltas[f.id];
      if (delta === undefined) continue;
      const elasticity = elasticities[f.id]?.[kpi.id] ?? 0;
      const normalizedWeight = f.defaultWeightage / totalWeight;
      // Impact = factorChange% × elasticity × weight
      totalImpactPct += delta * elasticity * normalizedWeight;
    }

    if (totalImpactPct === 0) return kpi;

    const multiplier = 1 + totalImpactPct / 100;
    const newProjected = kpi.actual * multiplier;
    // Scale P10/P50/P90 proportionally
    const baseRatio = kpi.actual !== 0 ? newProjected / kpi.projected : 1;
    const newP10 = kpi.p10 * baseRatio;
    const newP50 = newProjected;
    const newP90 = kpi.p90 * baseRatio;

    // Recalculate projTrend: interpolate from actual to newProjected
    const projTrend = kpi.projTrend.map((_, i) => {
      const t = (i + 1) / kpi.projTrend.length;
      return kpi.actual + (newProjected - kpi.actual) * t;
    });

    // Find top driver for this KPI
    let topDriverName = kpi.topDriver;
    let topDriverImpactStr = kpi.topDriverImpact;
    let maxAbsImpact = 0;
    for (const f of activeFactors) {
      const delta = factorDeltas[f.id];
      if (delta === undefined) continue;
      const elasticity = elasticities[f.id]?.[kpi.id] ?? 0;
      const normalizedWeight = f.defaultWeightage / totalWeight;
      const impact = Math.abs(delta * elasticity * normalizedWeight);
      if (impact > maxAbsImpact) {
        maxAbsImpact = impact;
        topDriverName = f.name.split(" ").slice(0, 3).join(" ");
        const sign = delta * elasticity > 0 ? "+" : "-";
        topDriverImpactStr = `${sign}${impact.toFixed(1)}%`;
      }
    }

    return {
      ...kpi,
      projected: Number(newProjected.toFixed(2)),
      p10: Number(newP10.toFixed(2)),
      p50: Number(newP50.toFixed(2)),
      p90: Number(newP90.toFixed(2)),
      projTrend: projTrend.map(v => Number(v.toFixed(2))),
      topDriver: topDriverName,
      topDriverImpact: topDriverImpactStr,
    };
  });
}

/**
 * Apply factor overrides to chart data generators
 */
export function computeProjectedChartData(
  factors: MacroFactor[],
  overrides: Record<string, number>,
  industry: string,
) {
  const elasticities = getElasticities(industry);
  const activeFactors = factors.filter(f => f.enabled);
  const totalWeight = activeFactors.reduce((s, f) => s + f.defaultWeightage, 0);

  // Compute aggregate multipliers for key metrics
  const getMultiplier = (kpiId: string) => {
    let totalImpactPct = 0;
    for (const f of activeFactors) {
      const overrideVal = overrides[f.id];
      if (overrideVal === undefined) continue;
      const delta = ((overrideVal - f.liveNumeric) / f.liveNumeric) * 100;
      const elasticity = elasticities[f.id]?.[kpiId] ?? 0;
      const normalizedWeight = f.defaultWeightage / totalWeight;
      totalImpactPct += delta * elasticity * normalizedWeight;
    }
    return 1 + totalImpactPct / 100;
  };

  const revMult = getMultiplier("k1");
  const ebitdaMarginMult = getMultiplier("k7");
  const grossMarginMult = getMultiplier("k5");
  const opMarginMult = getMultiplier("k9");
  const netMarginMult = getMultiplier("k11");
  const rmMult = getMultiplier("k13");
  const roceMult = getMultiplier("k17");
  const roeMult = getMultiplier("k18");
  const roaMult = getMultiplier("k19");

  // Revenue & EBITDA chart
  const revEbitda = getRevenueEbitdaChartData().map(d => ({
    ...d,
    revenueProj: d.revenueProj != null ? Math.round(d.revenueProj * revMult) : undefined,
    ebitdaMarginProj: d.ebitdaMarginProj != null ? Number((d.ebitdaMarginProj * ebitdaMarginMult).toFixed(1)) : undefined,
    p10Rev: d.p10Rev != null ? Math.round(d.p10Rev * revMult) : undefined,
    p90Rev: d.p90Rev != null ? Math.round(d.p90Rev * revMult) : undefined,
  }));

  // Margin trend
  const margins = getMarginTrendData().map(d => ({
    ...d,
    grossMarginProj: d.grossMarginProj != null ? Number((d.grossMarginProj * grossMarginMult).toFixed(1)) : undefined,
    ebitdaMarginProj: d.ebitdaMarginProj != null ? Number((d.ebitdaMarginProj * ebitdaMarginMult).toFixed(1)) : undefined,
    operatingMarginProj: d.operatingMarginProj != null ? Number((d.operatingMarginProj * opMarginMult).toFixed(1)) : undefined,
    netMarginProj: d.netMarginProj != null ? Number((d.netMarginProj * netMarginMult).toFixed(1)) : undefined,
  }));

  // Cost structure
  const costs = getCostStructureData().map(d => ({
    ...d,
    rawMaterial: d.isProjection ? Math.round(d.rawMaterial * rmMult) : d.rawMaterial,
    revenue: d.isProjection ? Math.round(d.revenue * revMult) : d.revenue,
  }));

  // Waterfall — recalculate based on actual factor impacts
  const waterfall = computeWaterfallFromOverrides(factors, overrides, industry);

  // Returns chart
  const returns = getReturnsChartData().map(d => ({
    ...d,
    roceProj: d.roceProj != null ? Number((d.roceProj * roceMult).toFixed(1)) : undefined,
    roeProj: d.roeProj != null ? Number((d.roeProj * roeMult).toFixed(1)) : undefined,
    roaProj: d.roaProj != null ? Number((d.roaProj * roaMult).toFixed(1)) : undefined,
  }));

  return { revEbitda, margins, costs, waterfall, returns };
}

function computeWaterfallFromOverrides(
  factors: MacroFactor[],
  overrides: Record<string, number>,
  industry: string,
): { name: string; value: number; fill: string }[] {
  const elasticities = getElasticities(industry);
  const activeFactors = factors.filter(f => f.enabled);
  const totalWeight = activeFactors.reduce((s, f) => s + f.defaultWeightage, 0);

  return activeFactors.map(f => {
    const overrideVal = overrides[f.id];
    let impact = 0;
    if (overrideVal !== undefined) {
      const delta = ((overrideVal - f.liveNumeric) / f.liveNumeric) * 100;
      const elasticity = elasticities[f.id]?.["k7"] ?? 0; // EBITDA Margin
      const normalizedWeight = f.defaultWeightage / totalWeight;
      impact = Number((delta * elasticity * normalizedWeight * 0.22).toFixed(2)); // scale to pp
    }
    return {
      name: f.name.split(" ").slice(0, 3).join(" "),
      value: impact,
      fill: impact >= 0 ? "#22c55e" : "#ef4444",
    };
  }).sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
}
