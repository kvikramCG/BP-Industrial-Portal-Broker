"use client";

import styles from "../../../styles/support-requests.module.css";

export function HeaderBanner() {
  return (
    <div className={styles.headerWrap}>
      <h1 className={styles.pageTitle}>Support Requests</h1>
      <div className={styles.banner}>
        <p className={styles.bannerTitle}>We&apos;re here to help!</p>
        <p className={styles.bannerSubtitle}>
          We look forward to assisting you as quickly as possible.
        </p>
      </div>
    </div>
  );
}
