import * as XLSX from "xlsx";

export interface ParsedFinancialData {
  periods: string[];
  lineItems: Record<string, number[]>;
  currency: string;
  ratios: Record<string, number[]>;
  rawRows: any[][];
  sheetNames: string[];
  assumptions: Record<string, string>;
}

/** Parse a number that may be wrapped in parentheses for negatives */
const parseNumber = (val: any): number | null => {
  if (val == null || val === "" || val === "-") return null;
  if (typeof val === "number") return val;
  const s = String(val).trim();
  // Handle ($1,234) or (1,234) style negatives
  const parenMatch = s.match(/^\(?[\$]?([\d,]+\.?\d*)\)?$/);
  if (parenMatch && s.startsWith("(")) {
    return -parseFloat(parenMatch[1].replace(/,/g, ""));
  }
  // Handle $1,234 style
  const cleaned = s.replace(/[\$,]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
};

/** Detect which columns contain FY period data */
const detectPeriodColumns = (
  headerRow: any[]
): { periods: string[]; colIndices: number[] } => {
  const periods: string[] = [];
  const colIndices: number[] = [];

  headerRow.forEach((cell, idx) => {
    const s = String(cell ?? "").trim();
    // Match FY2022A, FY2023A, FY2024A, FY2025F etc.
    if (/^FY\d{4}[A-Z]?$/i.test(s)) {
      periods.push(s);
      colIndices.push(idx);
    }
  });

  return { periods, colIndices };
};

/** Known line item patterns to extract */
const LINE_ITEM_PATTERNS: [string, RegExp][] = [
  ["Net Revenue", /^net\s*revenue$/i],
  ["Total Gross Revenue", /^total\s*gross\s*revenue$/i],
  ["Total Gross-to-Net Deductions", /^total\s*gross[\s-]*to[\s-]*net/i],
  ["Gross Profit", /^gross\s*profit$/i],
  ["Total COGS", /^total\s*cost\s*of\s*goods/i],
  ["Total R&D Expense", /^total\s*r\s*&?\s*d/i],
  ["Total Selling Expenses", /^total\s*selling/i],
  ["Total G&A Expenses", /^total\s*g\s*&?\s*a\s*exp/i],
  ["Total SG&A", /^total\s*sg\s*&?\s*a$/i],
  ["Total Other Operating", /^total\s*other\s*operating/i],
  ["EBIT", /^ebit\s*\(?operating/i],
  ["Total D&A", /^total\s*d\s*&?\s*a$/i],
  ["EBITDA", /^ebitda$/i],
  ["Net Finance Costs", /^net\s*finance/i],
  ["PBT", /^profit\s*before\s*tax/i],
  ["Total Tax", /^total\s*tax$/i],
  ["Net Income", /^profit\s*after\s*tax|^net\s*income$/i],
  ["EPS", /^earnings\s*per\s*share/i],
  // L3 COGS detail
  ["COGS - Branded Rx", /cost\s*of\s*goods.*branded/i],
  ["COGS - Generic Rx", /cost\s*of\s*goods.*generic/i],
  ["COGS - OTC", /cost\s*of\s*goods.*otc/i],
  ["COGS - API/CMO", /cost\s*of\s*goods.*api/i],
  ["COGS - Diagnostics", /cost\s*of\s*goods.*diagnostic/i],
  // Segment revenues
  ["Branded Rx Revenue", /^branded\s*prescription/i],
  ["Generic Rx Revenue", /^generic\s*prescription/i],
  ["OTC Revenue", /^otc.*consumer/i],
  ["API/CMO Revenue", /^api.*contract/i],
  ["Diagnostics Revenue", /^diagnostics/i],
  // Expense details
  ["Interest Expense", /^interest\s*expense/i],
  ["Interest Income", /^interest\s*income/i],
  ["Income Tax Expense", /^income\s*tax\s*expense/i],
  ["Depreciation - Plants", /depreciation.*manufacturing/i],
  ["Amortisation - IP", /amortisation.*ip|amortisation.*patent/i],
];

/** Known ratio patterns */
const RATIO_PATTERNS: [string, RegExp][] = [
  ["Gross Margin %", /^gross\s*margin\s*%/i],
  ["R&D % of Revenue", /^r\s*&?\s*d\s*%/i],
  ["SG&A % of Revenue", /^sg\s*&?\s*a\s*%/i],
  ["EBIT Margin %", /^ebit\s*margin/i],
  ["EBITDA Margin %", /^ebitda\s*margin/i],
  ["Net Profit Margin %", /^net\s*profit\s*margin/i],
  ["Effective Tax Rate %", /^effective\s*tax/i],
];

const parsePercentValue = (val: any): number | null => {
  if (val == null || val === "" || val === "-") return null;
  if (typeof val === "number") {
    // If it's already a decimal like 0.693, convert to percentage
    return val < 1 && val > -1 ? val * 100 : val;
  }
  const s = String(val).replace(/%/g, "").trim();
  const num = parseFloat(s);
  return isNaN(num) ? null : num;
};

export const parseExcelFile = async (file: File): Promise<ParsedFinancialData> => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetNames = workbook.SheetNames;

  const result: ParsedFinancialData = {
    periods: [],
    lineItems: {},
    currency: "USD Millions",
    ratios: {},
    rawRows: [],
    sheetNames,
    assumptions: {},
  };

  // Parse first sheet (P&L)
  const sheet = workbook.Sheets[sheetNames[0]];
  const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  result.rawRows = rows;

  // Detect currency from first few rows
  for (let i = 0; i < Math.min(5, rows.length); i++) {
    const rowStr = rows[i].join(" ");
    if (/USD\s*Million/i.test(rowStr)) {
      result.currency = "USD Millions";
    } else if (/INR|₹/i.test(rowStr)) {
      result.currency = "INR Crores";
    }
  }

  // Find header row with FY columns
  let headerRowIdx = -1;
  let periods: string[] = [];
  let colIndices: number[] = [];

  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const detected = detectPeriodColumns(rows[i]);
    if (detected.periods.length >= 2) {
      headerRowIdx = i;
      periods = detected.periods;
      colIndices = detected.colIndices;
      break;
    }
  }

  if (headerRowIdx === -1 || periods.length === 0) {
    console.warn("Could not detect FY period columns in the Excel file.");
    return result;
  }

  result.periods = periods;

  // Extract line items
  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    const lineItemCell = String(row[2] ?? "").trim(); // Column C = Line Item

    if (!lineItemCell) continue;

    // Check against line item patterns
    for (const [name, pattern] of LINE_ITEM_PATTERNS) {
      if (pattern.test(lineItemCell)) {
        const values = colIndices.map((ci) => parseNumber(row[ci]) ?? 0);
        result.lineItems[name] = values;
        break;
      }
    }

    // Check against ratio patterns
    for (const [name, pattern] of RATIO_PATTERNS) {
      if (pattern.test(lineItemCell)) {
        const values = colIndices.map((ci) => parsePercentValue(row[ci]) ?? 0);
        result.ratios[name] = values;
        break;
      }
    }
  }

  // Parse assumptions sheet if it exists
  if (sheetNames.length > 1) {
    const assumptionsSheet = workbook.Sheets[sheetNames[1]];
    const assumptionRows: any[][] = XLSX.utils.sheet_to_json(assumptionsSheet, {
      header: 1,
      defval: "",
    });

    for (const row of assumptionRows) {
      const key = String(row[0] ?? "").trim();
      const val = String(row[1] ?? "").trim();
      if (key && val && key !== "Assumption") {
        result.assumptions[key] = val;
      }
    }
  }

  return result;
};
