"use client";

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
        <Card key={metric.title} className={styles.metricCard}>
          <CardContent className={styles.metricCardContent}>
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
                  <p className={styles.metricSubtitle}>{metric.subtitle}</p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
