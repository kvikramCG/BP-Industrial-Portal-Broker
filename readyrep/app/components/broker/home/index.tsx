"use client";

import { Clock3, Globe } from "lucide-react";
import styles from "@/styles/broker/home/broker-home.module.css";
import { HeaderBanner } from "@/app/components/support/header-banner";
import { SummaryMetrics } from "./summary-metrics";
import { RecentActivity } from "./recent-activity";
import { RenewalWatchlist } from "./renewal-watchlist";
import { OpenSupportRequests } from "./open-support-requests";

export function BrokerHomePage() {
  return (
    <div className={styles.page}>
      <div className={styles.greeting}>
        <div className={styles.greetingLeft}>
          <Clock3 className={styles.greetingIcon} aria-hidden="true" />
          <span className={styles.greetingText}>Last login: Jun 22, 2026, 4:32 PM CST</span>
        </div>
        <div className={styles.greetingRight}>
          <Globe className={styles.greetingIcon} aria-hidden="true" />
          <span className={styles.timezoneText}>Central Time (CST)</span>
        </div>
      </div>

      <HeaderBanner
        bannerTitle="Welcome, Voltara Utility Advisors"
        bannerSubtitle="Manage opportunities, customer accounts, contracts, and renewals from a single workspace."
      />

      <SummaryMetrics />
      <RecentActivity />
      <RenewalWatchlist />
      <OpenSupportRequests />
    </div>
  );
}
