"use client";

import { Card } from "../ui/card";
import { Button } from "../ui/button";
import styles from "../../../styles/program-help-section.module.css";

export function HelpSection() {
  const handleCallAdvisor = () => {
    // Handle call to energy advisor
    console.log("Calling energy advisor...");
  };

  const handleEmailUs = () => {
    // Handle email contact
    console.log("Opening email...");
  };

  return (
    <Card className={styles.helpCard}>
      <div className={styles.helpContent}>
        <h3 className={styles.helpTitle}>Need Help Deciding?</h3>
        <p className={styles.helpDescription}>
          Our Energy Advisors can help you find the best rebates and program for
          your home
        </p>
        <div className={styles.helpActions}>
          <Button onClick={handleCallAdvisor} className={styles.callButton}>
            Call an Energy Advisor
          </Button>
          <Button
            variant="outline"
            onClick={handleEmailUs}
            className={styles.emailButton}
          >
            Email Us
          </Button>
        </div>
      </div>
    </Card>
  );
}
