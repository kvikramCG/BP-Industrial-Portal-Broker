import styles from "../../styles/faq.module.css";
import { FaqBanner } from "../components/faq/faq-banner";
import { QuickLinksSection } from "../components/faq/quick-links-section";
import { FaqAccordionSection } from "../components/faq/faq-accordion-section";

export default function FaqPage() {
  return (
    <div className={styles.page}>
        <div className={styles.headerWrap}>
            <h1 className={styles.pageTitle}>FAQ</h1>
            <FaqBanner />
        </div>
      <QuickLinksSection />
      <FaqAccordionSection />
    </div>
  );
}
