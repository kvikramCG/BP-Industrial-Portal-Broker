"use client";

import { useState } from "react";
import { Card, CardContent } from "../ui/card";
import styles from "../../../styles/usage.module.css";

type UsageMetric = {
  title: string;
  value: string;
  unit: string;
  subtitle?: string;
  icon: string;
};

interface UsageStatsProps {
  loading: boolean;
  metrics: UsageMetric[];
}

export function UsageStats({ loading, metrics }: UsageStatsProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  if (loading) {
    return (
      <div className={styles.statsGrid}>
        {[...Array(4)].map((_, index) => (
          <Card key={index} className={styles.metricCard}>
            <CardContent className={styles.metricCardContent}>
              <div className={styles.metricSkeletonLine} />
              <div className={styles.metricSkeletonValue} />
              <div className={styles.metricSkeletonLineSmall} />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.statsGrid}>
      {metrics.map((metric) => (
        <Card
          key={metric.title}
          className={`${styles.metricCard} ${hoveredCard === metric.title ? styles.metricCardHovered : ""}`}
          onMouseEnter={() => setHoveredCard(metric.title)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <CardContent className={styles.metricCardContent}>
            {hoveredCard === metric.title && (
              <div className={styles.metricInfoIcon}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              </div>
            )}
            <div className={styles.metricLead}>
              <span className={styles.metricIconWrap}>
                <img
                  className={`${styles.metricIcon} ${metric.title === "Peak Demand" ? styles.metricIconPeakDemand : ""} ${metric.title === "Total Usage" ? styles.metricIconTotalUsage : ""}`}
                  src={metric.icon}
                  alt=""
                />
              </span>
              <div className={styles.metricTextBlock}>
                <p className={styles.metricLabel}>{metric.title}</p>
                <div className={styles.metricValueRow}>
                  <span className={styles.metricValue}>{metric.value}</span>
                  <span className={styles.metricUnit}>{metric.unit}</span>
                </div>
                {metric.subtitle ? (
                  <p
                    className={`${styles.metricSubtitle} ${
                      metric.title === "Total Usage"
                        ? styles.metricSubtitleGreen
                        : metric.title === "Usage Variance"
                        ? styles.metricSubtitleRed
                        : styles.metricSubtitleGray
                    }`}
                  >
                    {metric.subtitle}
                  </p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
