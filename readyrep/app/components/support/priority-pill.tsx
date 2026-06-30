"use client";

import styles from "../../../styles/support-requests.module.css";

export type Priority = "HIGH" | "MEDIUM" | "LOW";

export function PriorityPill({ priority }: { priority: Priority }) {
  const cls =
    priority === "HIGH"
      ? styles.priorityHigh
      : priority === "MEDIUM"
      ? styles.priorityMedium
      : styles.priorityLow;

  return <span className={`${styles.priorityPill} ${cls}`}>{priority}</span>;
}
