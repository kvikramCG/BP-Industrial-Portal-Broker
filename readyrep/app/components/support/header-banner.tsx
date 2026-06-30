"use client";

import Image from "next/image";
import styles from "../../../styles/support-requests.module.css";
  
export function HeaderBanner() {
  return (
    <div className={styles.headerWrap}>
      <h1 className={styles.pageTitle}>Support Requests</h1>
      <div className={styles.banner}>
        <div className={styles.bannerText}>
          <p className={styles.bannerTitle}>We&apos;re here to help!</p>
          <p className={styles.bannerSubtitle}>
            We look forward to assisting you as quickly as possible.
          </p>
        </div>
        <Image
          src="/Images/bp-logo-pattern.svg"
          alt=""
          width={160}
          height={112}
          className={styles.bannerImage}
        />
      </div>
    </div>
  );
}
