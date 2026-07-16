"use client";

import { Users, FileText, RefreshCw, Gauge, CalendarDays } from "lucide-react";
import styles from "@/styles/broker/home/broker-home.module.css";

export function SummaryMetrics() {
  return (
    <section>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Summary Metrics</h2>
        <span className={styles.lastUpdated}>Last Updated On: 8/6/25, 1:59 PM</span>
      </div>

      <div className={styles.metricsGrid}>
        {/* Customers Managed */}
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <Users size={18} className={styles.cardIcon} />
            <p className={styles.metricLabel}>Customers Managed</p>
          </div>
          <p className={styles.metricValue}>185</p>
          <div className={styles.metricBadges}>
            <span className={styles.badgeGreen}>+12 this month</span>
            <span className={styles.badgeRed}>2 churned</span>
          </div>
        </div>

        {/* Active Contracts */}
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <FileText size={18} className={styles.cardIcon} />
            <p className={styles.metricLabel}>Active Contracts</p>
          </div>
          <p className={styles.metricValue}>312</p>
          <div className={styles.metricBadges}>
            <span className={styles.badgeGray}>Fixed 204 · Var 108</span>
          </div>
        </div>

        {/* Upcoming Renewals */}
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <RefreshCw size={18} className={styles.cardIcon} />
            <p className={styles.metricLabel}>Upcoming Renewals</p>
          </div>
          <p className={styles.metricValue}>27</p>
          <div className={styles.metricBadges}>
            <span className={styles.badgeOrange}>Pending · 9</span>
            <span className={styles.badgeGray}>↗ Avg. 34d expiry</span>
          </div>
        </div>

        {/* Meters Managed */}
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <Gauge size={18} className={styles.cardIcon} />
            <p className={styles.metricLabel}>Meters Managed</p>
          </div>
          <p className={styles.metricValue}>498</p>
          <div className={styles.metricBadges}>
            <span className={styles.badgeGreen}>⚡ 310</span>
            <span className={styles.badgeBlue}>💧 188</span>
          </div>
        </div>

        {/* Annual Usage */}
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <CalendarDays size={18} className={styles.cardIcon} />
            <p className={styles.metricLabel}>Annual Usage</p>
          </div>
          <p className={styles.metricValue}>
            92,450
            <span className={styles.metricUnit}>MWh</span>
          </p>
          <div className={styles.metricBadges}>
            <span className={styles.badgeGreen}>↗ +5.7% YoY</span>
          </div>
        </div>
      </div>
    </section>
  );
}
