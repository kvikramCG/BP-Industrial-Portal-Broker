"use client";

import { useState, useEffect } from "react";
import styles from "@/styles/homepage.module.css";
import { Button } from "../ui/button";
import { QuickLinksSection } from "../quick-links-section";
import { UsageSummarySection } from "../usage-summary-section";
import { ContractSummarySection } from "../contract-summary-section";

export const HeroSection = () => {
  const [customerName, setCustomerName] = useState("");

  useEffect(() => {
    const name = sessionStorage.getItem("customerName") || "Stark Corporation";
    setCustomerName(name);
  }, []);

  return (
    <div className={styles.heroContainer}>
      <div className={styles.greeting}>
        Hi {customerName},
      </div>

      <div className={styles.imageContainer}>
        <img src="/Images/home/Content.svg" alt="Solar Panels" className={styles.contentImage} />
      </div>

      <div className={styles.alertSection}>
        <div className={styles.alertIcon}>i</div>
        <div className={styles.alertContent}>
          <div className={styles.alertLabel}>INVOICE GENERATED</div>
          <div className={styles.alertMessage}>Invoice for June 2026 has been generated.</div>
        </div>
        <Button 
          style={{
            backgroundColor: '#007F00',
            color: '#ffffff',
            borderRadius: '50px',
            padding: '12px 36px',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-inter), sans-serif',
            fontSize: '12px',
            fontWeight: '600',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            boxShadow: 'none',
          }}
        >
          View
        </Button>
      </div>

      <QuickLinksSection />

      <div className={styles.carouselContainer}>
        <button className={`${styles.navArrowButton} ${styles.navArrowLeft}`} aria-label="Previous slide" type="button">
          <span className={styles.navArrowIcon}>❮</span>
        </button>
        <div className={styles.carouselCenter}>
          <div className={styles.carouselDots}>
            <span className={`${styles.dot} ${styles.dotActive}`}></span>
            <span className={styles.dot}></span>
            <span className={styles.dot}></span>
          </div>
          <div className={styles.carouselCounter}>1/3</div>
        </div>
        <button className={`${styles.navArrowButton} ${styles.navArrowRight}`} aria-label="Next slide" type="button">
          <span className={styles.navArrowIcon}>❯</span>
        </button>
      </div>

      <UsageSummarySection />
      <ContractSummarySection />
    </div>
  );
};
