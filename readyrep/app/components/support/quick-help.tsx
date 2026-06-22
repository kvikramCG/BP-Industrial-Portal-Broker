"use client";

import styles from "../../../styles/quick-help.module.css";

interface QuickHelpItem {
  id: string;
  title: string;
  icon: string;
  onClick: () => void;
}

export function QuickHelpSection() {
  const quickHelpItems: QuickHelpItem[] = [
    {
      id: "billing",
      title: "Billing Question",
      icon: "/Images/Question.svg",
      onClick: () => console.log("[v0] Billing Question clicked"),
    },
    {
      id: "outage",
      title: "Report Power Outage",
      icon: "/Images/Energy.svg",
      onClick: () => console.log("[v0] Report Power Outage clicked"),
    },
    {
      id: "moving",
      title: "Moving Service",
      icon: "/Images/moving.svg",
      onClick: () => console.log("[v0] Moving Service clicked"),
    },
    {
      id: "payment",
      title: "Payment Issue",
      icon: "/Images/payment.svg",
      onClick: () => console.log("[v0] Payment Issue clicked"),
    },
    {
      id: "usage",
      title: "High Usage Inquiry",
      icon: "/Images/hignusage.svg",
      onClick: () => console.log("[v0] High Usage Inquiry clicked"),
    },
    {
      id: "others",
      title: "Others",
      icon: "/Images/Other.svg",
      onClick: () => console.log("[v0] Others clicked"),
    },
  ];

  return (
    <div className={styles.quickHelpContainer}>
      <h2 className={styles.sectionTitle}>Quick Help</h2>
      <div className={styles.quickHelpGrid}>
        {quickHelpItems.map((item) => (
          <button
            key={item.id}
            className={styles.quickHelpItem}
            onClick={item.onClick}
          >
            <div className={styles.iconContainer}>
              <span className={styles.icon}><img src={item.icon}/></span>
            </div>
            <span className={styles.itemTitle}>{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
