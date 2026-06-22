"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";
import styles from "../../../styles/usage.module.css";

interface UsageChartProps {
  data: Array<{ usageDate: string; usageAmount: number; Status: string }>;
  loading: boolean;
}

export function UsageChart({ data, loading }: UsageChartProps) {
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);

  useEffect(() => {
    // Set initial window width
    setWindowWidth(window.innerWidth);

    // Handle resize event
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading chart...</div>
      </div>
    );
  }

  // Returns status string based on usageAmount
  function getUsageStatus(usageAmount: number): string {
    if (usageAmount > 400) return "high";
    if (usageAmount > 200) return "medium";
    return "low";
  }

  console.log(data);

  // Format date as '3 Aug 25'
  function formatDate(dateString: string) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.getFullYear().toString().slice(-2);
    return `${day} ${month} ${year}`;
  }

  const chartData = data?.map((item) => ({
    day: formatDate(item.usageDate),
    usage: item.usageAmount,
    status: getUsageStatus(item.usageAmount),
  }));

  console.log(chartData);

  const getBarColor = (status: string) => {
    switch (status) {
      case "low":
        return "#2dc26b"; // green
      case "medium":
        return "#74D1EA"; // light blue
      case "high":
        return "#f05252"; // red
      default:
        return "#6b7280"; // gray
    }
  };

  return (
    <div className={styles.usageChartContent}>
      <div className={styles.wrapper}>
      <div className="overflow-x-auto">
        <div style={{ minWidth: windowWidth < 1200 ? `${chartData.length * 60}px` : "100%" }}>
          <ResponsiveContainer width={"100%"} height={380}>
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="2 2" />
          <XAxis
            dataKey="day"
            angle={-40}
            textAnchor="end"
            interval={0}
            height={60}
          />
          <YAxis />
          <Bar dataKey="usage" barSize={12} radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={getBarColor(entry.status)} />
            ))}
          </Bar>
        </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      </div>
      <div className={styles.chartLegend}>
        <div className={styles.legendItem}>
          <div
            className={styles.legendColorBox}
            style={{ background: "rgba(45, 194, 107, 1)" }}
          ></div>
          <span>Low Usage</span>
        </div>
        <div className={styles.legendItem}>
          <div
            className={styles.legendColorBox}
            style={{ background: "rgba(116, 209, 234, 1)" }}
          ></div>
          <span>Normal Usage</span>
        </div>
        <div className={styles.legendItem}>
          <div
            className={styles.legendColorBox}
            style={{ background: "rgba(204, 26, 7, 1)" }}
          ></div>
          <span>High Usage</span>
        </div>
      </div>
    </div>
  );
}
