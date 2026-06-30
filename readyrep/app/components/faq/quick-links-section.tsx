import { Zap } from "lucide-react";
import { QuickLinkCard } from "./quick-link-card";
import type { QuickLinkItem } from "./quick-link-card";
import styles from "../../../styles/faq.module.css";

const quickLinks: QuickLinkItem[] = [
  { img: "/Images/Billing Question.svg",  label: "Billing Question" },
  {
    icon: (
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#fefce8", borderRadius: "50%", width: 48, height: 48 }}>
        <Zap size={24} color="#007f00" />
      </span>
    ),
    label: "Report Power Outage",
  },
  { img: "/Images/moving.svg",              label: "Moving Service" },
  { img: "/Images/payment.svg",       label: "Payment Issue" },
  { img: "/Images/Usage Inquiry.svg",           label: "High Usage Inquiry" },
  { img: "/Images/Feedback.svg",               label: "Others" },
];

export function QuickLinksSection() {
  return (
    <section className={styles.quickLinksSection}>
      <h3 className={styles.quickLinksSectionTitle}>QUICK LINKS</h3>
      <div className={styles.quickLinksGrid}>
        {quickLinks.map((item) => (
          <QuickLinkCard key={item.label} item={item} />
        ))}
      </div>
    </section>
  );
}
