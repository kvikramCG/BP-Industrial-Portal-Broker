import styles from "../../../styles/faq.module.css";

export function FaqBanner() {
  return (
    <div className={styles.banner}>
      <p className={styles.bannerTitle}>Frequently Asked Questions</p>
      <p className={styles.bannerSubtitle}>
        Find answers to common questions about your account, billing, contracts, and services.
      </p>
    </div>
  );
}
