"use client";

import { Card, CardContent } from "../ui/card";
import styles from "../../../styles/usage.module.css";
// import Image from "next/image";

interface UsageStatsProps {
  // data: Array<{ date: string; usage: number; status: string }>;
  loading: boolean;
  totalUsage: number;
  peakUsage: number;
  minUsage: number;
  maxUsage: number;
  average: number;
}

export function UsageStats({
  loading,
  totalUsage,
  peakUsage,
  minUsage,
  maxUsage,
  average,
}: UsageStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded mb-1"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // const totalUsage = data.reduce((sum, item) => sum + item.usage, 0);
  // const averageUsage = data.length > 0 ? totalUsage / data.length : 0;
  // const peakUsage =
  //   data.length > 0 ? Math.max(...data.map((item) => item.usage)) : 0;
  // const minUsage =
  //   data.length > 0 ? Math.min(...data.map((item) => item.usage)) : 0;

  const stats = [
    {
      title: "Total Usage",
      value: `${totalUsage}`,
      unit: "kWh",
      subtitle: "Last 30 days",
      background: "rgba(253, 253, 253, 1)",
      boxShadow: "0px 2px 20px 0px rgba(0, 0, 0, 0.08)",
      icon: "/Images/TotalUsage.svg",
    },
    {
      title: "Average",
      value: `${average.toFixed(2)}`,
      unit: "kWh",
      subtitle: "Per day",
      background: "rgba(255, 255, 255, 1)",
      boxShadow: "0px 2px 20px 0px rgba(0, 0, 0, 0.08)",
      icon: "/Images/Average.svg",
    },
    {
      title: "Peak Usage",
      value: `${peakUsage}`,
      unit: "kWh",
      subtitle: "Highest day",
      background: "rgba(255, 255, 255, 1)",
      boxShadow: "0px 2px 20px 0px rgba(0, 0, 0, 0.08)",
      icon: "/Images/Peak.svg",
    },
    {
      title: "Usage Range",
      value: `${minUsage} - ${maxUsage}`,
      unit: "kWh",
      subtitle: "Normal range",
      background: "rgba(255, 255, 255, 1)",
      boxShadow: "0px 2px 20px 0px rgba(0, 0, 0, 0.08)",
      icon: "/Images/Range.svg",
    },
  ];

  return (
    <div className={styles.usageStats}>
      {stats.map((stat, index) => (
        <Card
          key={index}
          className={styles.usageCard}
          style={{ background: stat.background, boxShadow: stat.boxShadow }}
        >
          <CardContent className={styles.usageCardContent}>
            <div>
              <p className={styles.usageLabel}>{stat.title}</p>
              <div className={styles.usageValueContainer}>
                <span className={styles.usageValue}>{stat.value}</span>
                <span className={styles.usageUnit}>{stat.unit}</span>
              </div>
              <p className={styles.usageSubtitle}>{stat.subtitle}</p>
            </div>
            <img
              src={stat.icon}
              alt={`${stat.title} icon`}
              className={styles.usageIcon}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
