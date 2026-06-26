"use client";

import styles from "../../../styles/usage.module.css";

interface ChartSummaryStatsProps {
  totalUsage: number;
  contractedVolume: number;
  marketVolume: number;
  contractCoverage: number;
}

export function ChartSummaryStats({
  totalUsage,
  contractedVolume,
  marketVolume,
  contractCoverage,
}: ChartSummaryStatsProps) {
  return (
    <div className={styles.chartSummaryStats}>
      <div className={styles.chartSummaryStat}>
        <div className={styles.chartSummaryLabelRow}>
          <span className={styles.summaryDotActual} />
          <div className={styles.chartSummaryLabel}>Total Usage</div>
        </div>
        <div className={styles.chartSummaryValue}>{totalUsage.toFixed(1)} MWh</div>
      </div>
      <div className={styles.chartSummaryStat}>
        <div className={styles.chartSummaryLabelRow}>
          <span className={styles.summaryDotContracted} />
          <div className={styles.chartSummaryLabel}>Contracted / Blocked Volume</div>
        </div>
        <div className={styles.chartSummaryValue}>{contractedVolume.toFixed(1)} MWh</div>
      </div>
      <div className={styles.chartSummaryStat}>
        <div className={styles.chartSummaryLabelRow}>
          <span className={styles.summaryDotMarket} />
          <div className={styles.chartSummaryLabel}>Market / Index Volume</div>
        </div>
        <div className={styles.chartSummaryValue}>{marketVolume.toFixed(1)} MWh</div>
      </div>
      <div className={styles.chartSummaryStat}>
        <div className={styles.chartSummaryLabel}>Contract Coverage</div>
        <div className={styles.chartSummaryValueGreen}>{contractCoverage.toFixed(1)}%</div>
      </div>
    </div>
  );
}
