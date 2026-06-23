"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Line,
  ReferenceLine,
} from "recharts";
import styles from "../../../styles/usage.module.css";

interface UsageChartProps {
  data: Array<{ usageDate: string; usageAmount: number; Status: string }>;
  loading: boolean;
  records: Array<{
    date: string;
    meterId: string;
    usage: number;
    contractedVolume: number;
    marketVolume: number;
    averageTemperature: number;
  }>;
}

export function UsageChart({ data, loading, records }: UsageChartProps) {
  const [showActual, setShowActual] = useState(true);
  const [showContracted, setShowContracted] = useState(true);
  const [showMarket, setShowMarket] = useState(true);
  const [showTemperature, setShowTemperature] = useState(true);
  const [isMobileChart, setIsMobileChart] = useState(false);

  useEffect(() => {
    const syncViewport = () => setIsMobileChart(window.innerWidth <= 640);

    syncViewport();
    window.addEventListener("resize", syncViewport);

    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  const chartData = useMemo(
    () =>
      records.map((record, index) => {
        const date = new Date(data[index]?.usageDate ?? record.date);
        const day = date.getDate();
        return {
          day: day,
          dayLabel: `${day}`,
          usage: data[index]?.usageAmount ?? record.usage,
          contracted: record.contractedVolume,
          market: record.marketVolume,
          temperature: record.averageTemperature,
        };
      }),
    [data, records]
  );
  const dayTicks = useMemo(
    () => (isMobileChart ? [1, 8, 15, 23, 31] : Array.from({ length: 31 }, (_, i) => i + 1)),
    [isMobileChart]
  );
  const usageTicks = useMemo(() => (isMobileChart ? [0, 10, 20] : [0, 5, 10, 15, 20, 25]), [isMobileChart]);
  const temperatureTicks = useMemo(() => (isMobileChart ? [40, 60, 80, 100] : [40, 50, 60, 70, 80, 90, 100]), [isMobileChart]);

  if (loading) {
    return (
      <div className={styles.chartLoading}>
        <div className={styles.chartLoadingPulse}>Loading usage trend...</div>
      </div>
    );
  }

  return (
    <div className={styles.chartShell}>
      <div className={styles.chartLegendRow}>
        <div className={styles.legendItem}>
          <label className={styles.toggleSwitch}>
            <input
              type="checkbox"
              checked={showActual}
              onChange={(e) => setShowActual(e.target.checked)}
            />
            <span className={styles.toggleSlider} style={{ backgroundColor: showActual ? '#2ca02c' : '#d1d5db' }} />
          </label>
          <span>Actual Usage (MWh)</span>
          <span className={styles.legendStrokeActual} />
        </div>
        <div className={styles.legendItem}>
          <label className={styles.toggleSwitch}>
            <input
              type="checkbox"
              checked={showContracted}
              onChange={(e) => setShowContracted(e.target.checked)}
            />
            <span className={styles.toggleSlider} style={{ backgroundColor: showContracted ? '#3b82f6' : '#d1d5db' }} />
          </label>
          <span>Contracted / Blocked Volume (MWh)</span>
          <span className={styles.legendStrokeContracted} />
        </div>
        <div className={styles.legendItem}>
          <label className={styles.toggleSwitch}>
            <input
              type="checkbox"
              checked={showMarket}
              onChange={(e) => setShowMarket(e.target.checked)}
            />
            <span className={styles.toggleSlider} style={{ backgroundColor: showMarket ? '#fb923c' : '#d1d5db' }} />
          </label>
          <span>Market / Index Volume (MWh)</span>
          <span className={styles.legendStrokeMarket} />
        </div>
        <div className={styles.legendItem}>
          <label className={styles.toggleSwitch}>
            <input
              type="checkbox"
              checked={showTemperature}
              onChange={(e) => setShowTemperature(e.target.checked)}
            />
            <span className={styles.toggleSlider} style={{ backgroundColor: showTemperature ? '#8b5cf6' : '#d1d5db' }} />
          </label>
          <span>Average Temperature (°F)</span>
          <span className={styles.legendStrokeTemperature} />
        </div>
      </div>

      <div className={styles.chartPanel}>
        <ResponsiveContainer width="100%" height={isMobileChart ? 340 : 430}>
          <ComposedChart
            data={chartData}
            margin={
              isMobileChart
                ? { top: 10, right: 4, left: 0, bottom: 12 }
                : { top: 18, right: 24, left: 12, bottom: 26 }
            }
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={true} />
            <XAxis 
              dataKey="day"
              tickLine={false} 
              axisLine={{ stroke: "#d1d5db" }}
              tick={{ fontSize: isMobileChart ? 9 : 11, fill: "#6b7280" }}
              ticks={dayTicks}
              interval={0}
              minTickGap={isMobileChart ? 6 : 2}
            />
            <YAxis 
              tickLine={false} 
              axisLine={{ stroke: "#d1d5db" }}
              domain={[0, 25]}
              ticks={usageTicks}
              tickFormatter={(value) => `${value}MWh`}
              tick={{ fontSize: isMobileChart ? 9 : 11, fill: "#6b7280" }}
              width={isMobileChart ? 38 : 52}
              label={undefined}
            />
            <YAxis 
              yAxisId="temperature" 
              orientation="right" 
              tickLine={false} 
              axisLine={{ stroke: "#8b5cf6" }}
              domain={[40, 100]}
              ticks={temperatureTicks}
              tickFormatter={(value) => `${value}°F`}
              tick={{ fontSize: isMobileChart ? 9 : 11, fill: "#8b5cf6" }}
              width={isMobileChart ? 34 : 46}
              label={undefined}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: "#ffffff", 
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "8px 12px"
              }}
            />
            <ReferenceLine y={8} stroke="#3b82f6" strokeDasharray="6 6" />
            {showActual && <Area type="monotone" dataKey="usage" stroke="#2ca02c" fill="#dff1df" fillOpacity={0.5} strokeWidth={isMobileChart ? 1.6 : 2} isAnimationActive={false} />}
            {showContracted && <Line type="monotone" dataKey="contracted" stroke="#3b82f6" strokeDasharray="6 6" dot={false} strokeWidth={isMobileChart ? 1.6 : 2} isAnimationActive={false} />}
            {showMarket && <Line type="monotone" dataKey="market" stroke="#fb923c" dot={false} strokeWidth={isMobileChart ? 1.6 : 2} isAnimationActive={false} />}
            {showTemperature && <Line yAxisId="temperature" type="monotone" dataKey="temperature" stroke="#8b5cf6" strokeDasharray="4 4" dot={isMobileChart ? false : { r: 4, fill: "#8b5cf6" }} strokeWidth={isMobileChart ? 1.6 : 2} isAnimationActive={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
