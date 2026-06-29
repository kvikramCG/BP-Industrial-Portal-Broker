"use client";

import styles from "@/styles/homepage.module.css";
import { HERO_CONTENT } from "@/utils/constants/constants";
import { Button } from "../ui/button";
import { navigateToChoosePlan } from "@/services/navigation";

function goToEnrollmentScreen() {
  navigateToChoosePlan();
}

export const HeroSection = () => {
  return (
    <div
      className={styles.content}
      style={{
        backgroundImage: `url("/../Images/BG_Visual.svg")`,
      }}
    >
      <div className={styles.subContainerContent}>
        <div className={styles.title}>
          {HERO_CONTENT.title1}
          <br />
          {HERO_CONTENT.title2}
        </div>
        <div className={styles.subtitle}>{HERO_CONTENT.subtitle}</div>
        <br />
        
      </div>
    </div>
  );
};
