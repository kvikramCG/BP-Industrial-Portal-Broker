import { QuickLinkCard } from "./quick-link-card";
import type { QuickLinkItem } from "./quick-link-card";
import styles from "../../../styles/faq.module.css";

const quickLinks: QuickLinkItem[] = [
  { img: "/Images/Billing Question.svg",  label: "Billing Question" },
  { img: "/Images/moving.svg",           label: "Report Power Outage" },
  { img: "/Images/moving.svg",              label: "Moving Service" },
  { img: "/Images/Payment.svg",       label: "Payment Issue" },
  { img: "/Images/Usage Inquiry.svg",           label: "High Usage Inquiry" },
  { img: "/Images/Feedback.svg",               label: "Others" },
];

export function QuickLinksSection() {
  return (
    <section className={styles.quickLinksSection}>
      <h2 className={styles.quickLinksSectionTitle}>QUICK LINKS</h2>
      <div className={styles.quickLinksGrid}>
        {quickLinks.map((item) => (
          <QuickLinkCard key={item.label} item={item} />
        ))}
      </div>
    </section>
  );
}
