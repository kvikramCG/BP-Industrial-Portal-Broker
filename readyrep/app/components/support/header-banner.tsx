"use client";

import Image from "next/image";
import styles from "../../../styles/support-requests.module.css";

interface HeaderBannerProps {
  pageTitle?: string;
  bannerTitle: string;
  bannerSubtitle: string;
}

export function HeaderBanner({ pageTitle, bannerTitle, bannerSubtitle }: HeaderBannerProps) {
  return (
    <div className={styles.headerWrap}>
      {pageTitle && <h1 className={styles.pageTitle}>{pageTitle}</h1>}
      <div className={styles.banner}>
        <div className={styles.bannerText}>
          <p className={styles.bannerTitle}>{bannerTitle}</p>
          <p className={styles.bannerSubtitle}>{bannerSubtitle}</p>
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
