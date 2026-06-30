"use client";

import { Info } from "lucide-react";
import styles from "../../../styles/support-requests.module.css";

type SummaryData = {
  openCases: number;
  highPriorityCases: number;
  awaitingResponse: number;
  casesClosedThisMonth: number;
};

type SummaryCard = {
  id: string;
  title: string;
  value: number;
  tag: string;
};

export function SummaryCards({ summary }: { summary: SummaryData | null }) {
  const summaryCards: SummaryCard[] = [
    { id: "open", title: "OPEN CASES", value: summary?.openCases ?? 0, tag: "/Images/Open Cases.svg" },
    { id: "high", title: "HIGH PRIORITY CASES", value: summary?.highPriorityCases ?? 0, tag: "/Images/Alert.svg" },
    { id: "awaiting", title: "AWAITING RESPONSE", value: summary?.awaitingResponse ?? 0, tag: "/Images/Past Due.svg" },
    { id: "closed", title: "CASES CLOSED THIS MONTH", value: summary?.casesClosedThisMonth ?? 0, tag: "/Images/Close.svg" },
  ];

  return (
    <div className={styles.summaryGrid}>
      {summaryCards.map((card) => (
        <article key={card.id} className={styles.summaryCard}>
          <div className={styles.cardInfoIcon}>
            <Info size={18} className={styles.infoIcon} />
          </div>
          <div className={styles.cardContent}>
            <img src={card.tag} alt={card.title} className={styles.cardIcon} />
            <div className={styles.cardInfo}>
              <p className={styles.summaryTitle}>{card.title}</p>
              <p className={styles.summaryValue}>{card.value}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
