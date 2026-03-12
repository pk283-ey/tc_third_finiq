// ROCE Driver Tree data model and utilities

export interface TreeNode {
  id: string;
  name: string;
  level: number; // 1-5
  value: number | null;
  unit: string;
  momChange: number;
  benchmarkStatus: "above" | "near" | "below";
  peerBenchmark?: number;
  children: TreeNode[];
  formula?: string;
  isEstimated?: boolean;
  // How to compute this node from children: "sum", "diff", "ratio", or "none"
  computeMode?: "sum" | "diff" | "ratio" | "none";
}

export interface IndustryConfig {
  revenueDrivers: { name: string; unit: string }[];
  costDrivers: { name: string; unit: string }[];
  fixedAssetDrivers: { name: string; unit: string }[];
  revenueL5: Record<string, { name: string; unit: string }[]>;
  costL5: Record<string, { name: string; unit: string }[]>;
}

const PHARMA_CONFIG: IndustryConfig = {
  revenueDrivers: [
    { name: "Domestic Formulations Revenue", unit: "₹ Cr" },
    { name: "Export / Regulated Markets Revenue", unit: "₹ Cr" },
    { name: "API & Bulk Drugs Revenue", unit: "₹ Cr" },
    { name: "Contract Manufacturing Revenue", unit: "₹ Cr" },
  ],
  costDrivers: [
    { name: "Raw Material & API Cost", unit: "₹ Cr" },
    { name: "R&D Expenditure", unit: "₹ Cr" },
    { name: "Manufacturing & Plant Cost", unit: "₹ Cr" },
    { name: "SG&A & Distribution Cost", unit: "₹ Cr" },
    { name: "Regulatory & Compliance Cost", unit: "₹ Cr" },
  ],
  fixedAssetDrivers: [
    { name: "Manufacturing Plants & Equipment", unit: "₹ Cr" },
    { name: "R&D Labs & Facilities", unit: "₹ Cr" },
    { name: "Intangibles — Patents & Licenses", unit: "₹ Cr" },
  ],
  revenueL5: {
    "Domestic Formulations Revenue": [
      { name: "Volume (Units Sold)", unit: "Mn" },
      { name: "Avg Realisation per Unit", unit: "₹" },
      { name: "NLEM Price Cap Compliance", unit: "%" },
    ],
  },
  costL5: {
    "R&D Expenditure": [
      { name: "R&D as % of Revenue", unit: "%" },
      { name: "NDA / ANDA Filings", unit: "count" },
      { name: "Clinical Trial Pipeline Stage", unit: "" },
    ],
  },
};

const AUTOMOBILE_CONFIG: IndustryConfig = {
  revenueDrivers: [
    { name: "Vehicle Sales Revenue", unit: "₹ Cr" },
    { name: "Spare Parts & Accessories Revenue", unit: "₹ Cr" },
    { name: "After-Sales Service Revenue", unit: "₹ Cr" },
    { name: "Export Revenue", unit: "₹ Cr" },
  ],
  costDrivers: [
    { name: "Raw Material & BOM Cost", unit: "₹ Cr" },
    { name: "Manufacturing & Assembly Cost", unit: "₹ Cr" },
    { name: "R&D & Product Development Cost", unit: "₹ Cr" },
    { name: "Dealer & Distribution Cost", unit: "₹ Cr" },
    { name: "Warranty & After-Sales Cost", unit: "₹ Cr" },
  ],
  fixedAssetDrivers: [
    { name: "Plant, Machinery & Tooling", unit: "₹ Cr" },
    { name: "Land & Buildings", unit: "₹ Cr" },
    { name: "Intangibles — R&D Capitalised", unit: "₹ Cr" },
  ],
  revenueL5: {
    "Vehicle Sales Revenue": [
      { name: "Units Sold", unit: "count" },
      { name: "Average Selling Price", unit: "₹ L" },
      { name: "EV Mix % of Total Sales", unit: "%" },
    ],
  },
  costL5: {
    "Raw Material & BOM Cost": [
      { name: "Steel Cost per Vehicle", unit: "₹" },
      { name: "Localisation %", unit: "%" },
      { name: "Commodity Hedging Coverage", unit: "%" },
    ],
  },
};

const STEEL_CONFIG: IndustryConfig = {
  revenueDrivers: [
    { name: "Flat Products Revenue", unit: "₹ Cr" },
    { name: "Long Products Revenue", unit: "₹ Cr" },
    { name: "Export Revenue", unit: "₹ Cr" },
    { name: "Value-Added Products Revenue", unit: "₹ Cr" },
  ],
  costDrivers: [
    { name: "Iron Ore & Coking Coal Cost", unit: "₹ Cr" },
    { name: "Energy & Power Cost", unit: "₹ Cr" },
    { name: "Conversion & Processing Cost", unit: "₹ Cr" },
    { name: "Logistics & Freight Cost", unit: "₹ Cr" },
    { name: "Employee & Overhead Cost", unit: "₹ Cr" },
  ],
  fixedAssetDrivers: [
    { name: "Blast Furnace & Rolling Mill Assets", unit: "₹ Cr" },
    { name: "Captive Power Plant", unit: "₹ Cr" },
    { name: "Land & Mining Rights", unit: "₹ Cr" },
  ],
  revenueL5: {
    "Flat Products Revenue": [
      { name: "Hot Rolled Coil Volume", unit: "Mn tonnes" },
      { name: "Realisation per Tonne", unit: "₹" },
      { name: "Export vs Domestic Mix", unit: "%" },
    ],
  },
  costL5: {
    "Iron Ore & Coking Coal Cost": [
      { name: "Iron Ore Cost per Tonne", unit: "₹" },
      { name: "Coking Coal Import Price", unit: "USD/tonne" },
      { name: "Captive Mining % of Ore Need", unit: "%" },
    ],
  },
};

const INDUSTRY_CONFIGS: Record<string, IndustryConfig> = {
  Pharma: PHARMA_CONFIG,
  Automobile: AUTOMOBILE_CONFIG,
  Steel: STEEL_CONFIG,
};

const randBenchmark = (): "above" | "near" | "below" => {
  const r = Math.random();
  return r < 0.4 ? "above" : r < 0.7 ? "near" : "below";
};

const makeNode = (
  id: string,
  name: string,
  level: number,
  value: number | null,
  unit: string,
  children: TreeNode[] = [],
  formula?: string,
  momChange?: number,
  computeMode?: "sum" | "diff" | "ratio" | "none"
): TreeNode => ({
  id,
  name,
  level,
  value,
  unit,
  momChange: momChange ?? parseFloat((Math.random() * 10 - 5).toFixed(1)),
  benchmarkStatus: randBenchmark(),
  children,
  formula,
  isEstimated: value === null,
  computeMode: computeMode ?? "none",
});

export const buildROCETree = (industry: string): TreeNode => {
  const config = INDUSTRY_CONFIGS[industry] || PHARMA_CONFIG;

  // L5 — Working Capital children
  const currentAssetChildren: TreeNode[] = [
    makeNode("l5-receivables", "Trade Receivables", 5, 820, "₹ Cr"),
    makeNode("l5-inventory", "Inventory", 5, 540, "₹ Cr"),
    makeNode("l5-cash", "Cash & Equivalents", 5, 310, "₹ Cr"),
    makeNode("l5-advances", "Advances & Prepayments", 5, 150, "₹ Cr"),
  ];

  const currentLiabilityChildren: TreeNode[] = [
    makeNode("l5-payables", "Trade Payables", 5, 620, "₹ Cr"),
    makeNode("l5-st-borrowings", "Short-term Borrowings", 5, 280, "₹ Cr"),
    makeNode("l5-other-cl", "Other Current Liabilities", 5, 190, "₹ Cr"),
  ];

  // L4 — Revenue drivers with L5
  const revenueL4 = config.revenueDrivers.map((d, i) => {
    const val = Math.round(800 + Math.random() * 2000);
    const l5Children = config.revenueL5[d.name]?.map((l5, j) =>
      makeNode(`l5-rev-${i}-${j}`, l5.name, 5, Math.round(100 + Math.random() * 500), l5.unit)
    ) || [];
    return makeNode(`l4-rev-${i}`, d.name, 4, val, d.unit, l5Children);
  });

  const costL4 = config.costDrivers.map((d, i) => {
    const val = Math.round(300 + Math.random() * 1500);
    const l5Children = config.costL5[d.name]?.map((l5, j) =>
      makeNode(`l5-cost-${i}-${j}`, l5.name, 5, Math.round(50 + Math.random() * 300), l5.unit)
    ) || [];
    return makeNode(`l4-cost-${i}`, d.name, 4, val, d.unit, l5Children);
  });

  const fixedAssetL4 = config.fixedAssetDrivers.map((d, i) =>
    makeNode(`l4-fa-${i}`, d.name, 4, Math.round(500 + Math.random() * 2000), d.unit)
  );

  const nwcL4: TreeNode[] = [
    makeNode("l4-ca", "Current Assets", 4, 1820, "₹ Cr", currentAssetChildren, undefined, undefined, "sum"),
    makeNode("l4-cl", "Current Liabilities", 4, 1090, "₹ Cr", currentLiabilityChildren, undefined, undefined, "sum"),
  ];

  // L3
  const totalRevenue = makeNode("l3-revenue", "Total Revenue", 3, 5200, "₹ Cr", revenueL4, "Revenue = Sum of all revenue streams", undefined, "sum");
  const totalCost = makeNode("l3-cost", "Total Cost", 3, 3800, "₹ Cr", costL4, "Cost = Sum of all cost items", undefined, "sum");
  const fixedAssets = makeNode("l3-fixed-assets", "Fixed Assets", 3, 4200, "₹ Cr", fixedAssetL4, "Fixed Assets = Sum of all fixed asset categories", undefined, "sum");
  const nwc = makeNode("l3-nwc", "Net Working Capital", 3, 730, "₹ Cr", nwcL4, "NWC = Current Assets − Current Liabilities", undefined, "diff");

  // L2
  const ebit = makeNode("l2-ebit", "EBIT", 2, 1400, "₹ Cr", [totalRevenue, totalCost], "EBIT = Revenue − Total Cost", 3.2, "diff");
  const capitalEmployed = makeNode("l2-ce", "Capital Employed", 2, 4930, "₹ Cr", [fixedAssets, nwc], "Capital Employed = Fixed Assets + NWC", 1.8, "sum");

  // L1
  const roce = makeNode(
    "l1-roce", "ROCE", 1, 28.4, "%",
    [ebit, capitalEmployed],
    "ROCE = EBIT ÷ Capital Employed × 100",
    2.2,
    "ratio"
  );

  return roce;
};

/**
 * Recursively compute cascaded values for all nodes in the tree.
 * When a node's value is directly simulated, use that.
 * Otherwise recompute from children based on computeMode.
 * Returns a map of nodeId -> computed value for all nodes that differ from original.
 */
export const computeCascadedValues = (
  node: TreeNode,
  directSimValues: Record<string, number>
): Record<string, number> => {
  const result: Record<string, number> = {};

  const resolve = (n: TreeNode): number => {
    // If directly simulated, use that value
    if (directSimValues[n.id] !== undefined) {
      result[n.id] = directSimValues[n.id];
      // Still resolve children (they keep their values)
      n.children.forEach(resolve);
      return directSimValues[n.id];
    }

    // Leaf node or no compute mode — return original
    if (n.children.length === 0 || n.computeMode === "none") {
      return n.value ?? 0;
    }

    // Resolve all children first
    const childValues = n.children.map(resolve);

    let computed: number;
    switch (n.computeMode) {
      case "sum":
        computed = childValues.reduce((a, b) => a + b, 0);
        break;
      case "diff":
        // First child minus rest
        computed = childValues[0] - childValues.slice(1).reduce((a, b) => a + b, 0);
        break;
      case "ratio":
        // EBIT / CE * 100
        computed = childValues[1] !== 0
          ? parseFloat(((childValues[0] / childValues[1]) * 100).toFixed(1))
          : 0;
        break;
      default:
        computed = n.value ?? 0;
    }

    // Only store if different from original
    if (computed !== n.value) {
      result[n.id] = computed;
    }

    return computed;
  };

  resolve(node);
  return result;
};

export const getAllNodes = (node: TreeNode): TreeNode[] => {
  return [node, ...node.children.flatMap(getAllNodes)];
};

export const PEER_BENCHMARKS: Record<string, { peerAvg: number; bestInClass: number }> = {
  Pharma: { peerAvg: 22.5, bestInClass: 35.2 },
  Automobile: { peerAvg: 18.0, bestInClass: 28.5 },
  Steel: { peerAvg: 15.5, bestInClass: 24.0 },
};
