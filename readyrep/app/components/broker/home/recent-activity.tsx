"use client";

import { FilePen, Headphones, RefreshCw, DollarSign } from "lucide-react";
import styles from "@/styles/broker/home/broker-home.module.css";

export function RecentActivity() {
  return (
    <section>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Recent Customer Activity</h2>
        <span className={styles.lastUpdated}>Last Updated On: 8/6/25, 1:59 PM</span>
      </div>

      <div className={styles.activityGrid}>
        <div className={styles.activityCard}>
          <div className={styles.activityHeader}>
            <FilePen size={18} className={styles.cardIcon} />
            <p className={styles.activityLabel}>Contract Amendments Signed</p>
          </div>
          <p className={styles.activityValue}>12</p>
          <span className={styles.activityTag}>Across all customers</span>
        </div>

        <div className={styles.activityCard}>
          <div className={styles.activityHeader}>
            <Headphones size={18} className={styles.cardIcon} />
            <p className={styles.activityLabel}>Open Support Requests</p>
          </div>
          <p className={styles.activityValue}>11</p>
          <span className={styles.activityTagHighPriority}>5 High priority</span>
        </div>

        <div className={styles.activityCard}>
          <div className={styles.activityHeader}>
            <RefreshCw size={18} className={styles.cardIcon} />
            <p className={styles.activityLabel}>Upcoming Contract Renewals</p>
          </div>
          <p className={styles.activityValue}>20</p>
          <span className={styles.activityTag}>Due within the next 90 days</span>
        </div>

        <div className={styles.activityCard}>
          <div className={styles.activityHeader}>
            <DollarSign size={18} className={styles.cardIcon} />
            <p className={styles.activityLabel}>Estimated Revenue at Renewal</p>
          </div>
          <p className={styles.activityValue}>$285,400</p>
          <span className={styles.activityTag}>Across 20 upcoming renewals</span>
        </div>
      </div>
    </section>
  );
}
