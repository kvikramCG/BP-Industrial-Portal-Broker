"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { Switch } from "../ui/switch";
import styles from "../../../styles/pricing-intelligence.module.css";

// ── Static trend data (mock) ─────────────────────────────────
const TREND_DATA = [
  { date: "Apr 6",  m12: 67.5, m24: 62.0, m36: 58.5, m48: 55.0 },
  { date: "Apr 13", m12: 65.0, m24: 61.5, m36: 58.0, m48: 52.5 },
  { date: "Apr 20", m12: 63.5, m24: 61.0, m36: 57.5, m48: 51.5 },
  { date: "Apr 27", m12: 64.0, m24: 60.5, m36: 57.0, m48: 51.0 },
  { date: "May 4",  m12: 59.0, m24: 54.0, m36: 50.0, m48: 45.5 },
  { date: "May 11", m12: 60.5, m24: 55.0, m36: 51.5, m48: 46.5 },
  { date: "May 18", m12: 59.5, m24: 54.5, m36: 50.5, m48: 46.0 },
  { date: "May 25", m12: 60.0, m24: 55.5, m36: 51.0, m48: 46.5 },
  { date: "Jun 1",  m12: 61.0, m24: 57.0, m36: 54.0, m48: 49.0 },
];

const TODAY_DATE = "May 4";

const TERM_LINES = [
  { key: "m12" as const, label: "12 Month Term", color: "#7C3AED", dashed: false },
  { key: "m24" as const, label: "24 Month Term", color: "#16A34A", dashed: false },
  { key: "m36" as const, label: "36 Month Term", color: "#2563EB", dashed: false },
  { key: "m48" as const, label: "48 Month Term", color: "#EA580C", dashed: true  },
];

type TermKey = (typeof TERM_LINES)[number]["key"];

// ── Custom "Today" label rendered inside the SVG ─────────────
function TodayLabel(props: { viewBox?: { x?: number; y?: number } }) {
  const x = props.viewBox?.x ?? 0;
  const y = props.viewBox?.y ?? 0;
  return (
    <g>
      <rect x={x - 26} y={y - 24} width={52} height={20} rx={4} fill="#374151" />
      <text
        x={x}
        y={y - 9}
        textAnchor="middle"
        fill="#ffffff"
        fontSize={11}
        fontWeight={500}
      >
        Today
      </text>
    </g>
  );
}

// ── Custom tooltip ────────────────────────────────────────────
function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const termMap: Record<string, string> = {
    m12: "12 Month",
    m24: "24 Month",
    m36: "36 Month",
    m48: "48 Month",
  };
  return (
    <div className={styles.trendTooltip}>
      <div className={styles.trendTooltipDate}>{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className={styles.trendTooltipRow}>
          <span
            className={styles.trendTooltipDot}
            style={{ backgroundColor: entry.color }}
          />
          <span>{termMap[entry.name] ?? entry.name}</span>
          <span className={styles.trendTooltipVal}>${entry.value.toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────
export function PricingTrendChart() {
  const [visible, setVisible] = useState<Record<TermKey, boolean>>({
    m12: true,
    m24: true,
    m36: true,
    m48: true,
  });

  const toggle = (key: TermKey) =>
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className={styles.trendCard}>
      <div className={styles.trendHeader}>
        <span className={styles.trendTitle}>
          Pricing Trend – All Hours ($/MWh)
        </span>
        <div className={styles.trendLegend}>
          {TERM_LINES.map(({ key, label, color }) => (
            <div key={key} className={styles.trendLegendItem}>
              <Switch
                checked={visible[key]}
                onCheckedChange={() => toggle(key)}
                style={visible[key] ? { backgroundColor: color } : undefined}
              />
              <span className={styles.trendLegendLabel}>{label}</span>
              <span
                className={styles.trendLegendSwatch}
                style={{ backgroundColor: color }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.trendYLabel}>$/MWh</div>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={TREND_DATA}
          margin={{ top: 28, right: 16, bottom: 0, left: -10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#e5e7eb"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[44, 72]}
            ticks={[45, 50, 55, 60, 65, 70]}
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            x={TODAY_DATE}
            stroke="#9ca3af"
            strokeDasharray="4 3"
            label={<TodayLabel />}
          />
          {TERM_LINES.map(({ key, color, dashed }) =>
            visible[key] ? (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={color}
                strokeWidth={2}
                strokeDasharray={dashed ? "6 3" : undefined}
                dot={false}
                activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
              />
            ) : null
          )}
        </LineChart>
      </ResponsiveContainer>

      <div className={styles.trendInsights}>
        <div className={styles.trendInsightItem}>
          <div className={styles.trendInsightIcon}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="16" fill="#D5EFD0" />
              <path
                d="M10 19L14 14L17 17L22 11"
                stroke="#007F00"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span>
            Prices are trending lower across all terms compared to last month.
          </span>
        </div>
        <div className={styles.trendInsightDivider} />
        <div className={styles.trendInsightItem}>
          <div className={styles.trendInsightIcon}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="16" fill="#E6F2FA" />
              <rect x="9"  y="18" width="3" height="6" rx="1" fill="#2563EB" />
              <rect x="14" y="14" width="3" height="10" rx="1" fill="#2563EB" />
              <rect x="19" y="10" width="3" height="14" rx="1" fill="#2563EB" />
            </svg>
          </div>
          <span>
            The 36-month term offers the lowest indicative price at $51.20
            /MWh.
          </span>
        </div>
      </div>
    </div>
  );
}
