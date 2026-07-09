// ── Types ───────────────────────────────────────────────────────────────────
export type PriceRange = "veryHigh" | "high" | "medium" | "low" | "veryLow" | "lowest";

export const TERM_LENGTHS = [
  "6 Month",
  "12 Month",
  "18 Month",
  "24 Month",
  "36 Month",
  "48 Month",
] as const;
export type TermLength = (typeof TERM_LENGTHS)[number];

export const ROW_LABELS = ["On-Peak", "Off-Peak", "All Hours"] as const;
export type RowLabel = (typeof ROW_LABELS)[number];

export const SNAPSHOT_OPTIONS = [
  "Today",
  "3 Days Ago",
  "1 Week Ago",
  "1 Month Ago",
] as const;
export type SnapshotOption = (typeof SNAPSHOT_OPTIONS)[number];

// ── Mock price matrix data ───────────────────────────────────────────────────
export const PRICE_DATA: Record<RowLabel, Record<TermLength, number>> = {
  "On-Peak": {
    "6 Month": 66.25,
    "12 Month": 63.75,
    "18 Month": 61.5,
    "24 Month": 59.85,
    "36 Month": 57.9,
    "48 Month": 59.2,
  },
  "Off-Peak": {
    "6 Month": 52.75,
    "12 Month": 50.6,
    "18 Month": 48.75,
    "24 Month": 47.2,
    "36 Month": 45.1,
    "48 Month": 46.3,
  },
  "All Hours": {
    "6 Month": 59.3,
    "12 Month": 56.8,
    "18 Month": 55.0,
    "24 Month": 53.4,
    "36 Month": 51.2,
    "48 Month": 52.6,
  },
};

// ── Price range meta ────────────────────────────────────────────────────────
export const PRICE_RANGES: PriceRange[] = [
  "veryHigh",
  "high",
  "medium",
  "low",
  "veryLow",
  "lowest",
];

export const RANGE_COLORS: Record<PriceRange, string> = {
  veryHigh: "#FB2C36",
  high: "#FF8904",
  medium: "#FDC700",
  low: "#218DCC",
  veryLow: "#00A63E",
  lowest: "#00A63E",
};

export const LEGEND_LABELS: Record<PriceRange, string> = {
  veryHigh: "Very High",
  high: "High",
  medium: "Medium",
  low: "Low",
  veryLow: "Very Low",
  lowest: "Lowest Price",
};

// ── Utility ─────────────────────────────────────────────────────────────────
/** Classify a price by its rank (high→low) within its row values. */
export function getPriceRange(value: number, rowValues: number[]): PriceRange {
  const sorted = [...rowValues].sort((a, b) => b - a);
  const rank = sorted.indexOf(value);
  return PRICE_RANGES[Math.min(rank, PRICE_RANGES.length - 1)];
}

// ── Dropdown options ─────────────────────────────────────────────────────────
export const CUSTOMER_OPTIONS = [
  { label: "CID-2453", value: "2453" },
  { label: "CID-2452", value: "2452" },
  { label: "CID-2451", value: "2451" },
  { label: "CID-2450", value: "2450" }
];

export const PRICE_UNIT_OPTIONS = [
  { label: "$/MWh", value: "MWh" },
  { label: "$/kWh", value: "kWh" },
];
