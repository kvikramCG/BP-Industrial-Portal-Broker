"use client";

import { QuickHelpSection } from "./quick-help";
import { FAQSection } from "./faq";
import { useState, useEffect } from "react";
import SkeletonCard from "../ui/skeleton-card";
import { SupportCaseSection } from "./support-case";
import styles from "../../../styles/support.module.css";

export function Support() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  if (loading) {
    return (
      <>
        <div className={styles.supportContainer}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.card}>
          <SkeletonCard />
        </div> */}
        <div className={styles.quickHelp}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.helpSection}>
          <SkeletonCard />
        </div> */}
        {/* <div className={styles.contentGrid}>
          <SkeletonCard />
        </div> */}
      </>
    );
  }

  return (
    <div className={styles.supportContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Support Center</h1>
        <p className={styles.subtitle}>How can we help you today?</p>
      </div>
      <div className={styles.quickHelp}>
        <QuickHelpSection />
      </div>

      <div className={styles.contentGrid}>
        <FAQSection />
        <SupportCaseSection />
      </div>
    </div>
  );
}
