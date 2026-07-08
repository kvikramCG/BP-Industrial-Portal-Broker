import { Card } from "../ui/card";
import { PricingAlerts } from "./PricingAlerts";
import styles from "../../../styles/pricing-intelligence.module.css";

interface SnapshotSidebarProps {
  snapshotDate: Date;
  lowestPrice: number;
  lowestTerm: string;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function SnapshotSidebar({
  snapshotDate,
  lowestPrice,
  lowestTerm,
}: SnapshotSidebarProps) {
  return (
    <div className={styles.sidebar}>
      <Card className={styles.sideCard}>
        <div className={styles.sideCardTitle}>
          <img src="/Images/Contracts/Snapshot Details Icon.svg" alt="Snapshot Details Icon" />
          Snapshot Details
        </div>

        <div className={styles.sideCardRow}>
          <span className={styles.sideCardRowLabel}>Date</span>
          <span className={styles.sideCardRowValue}>
            {formatDate(snapshotDate)}
          </span>
        </div>
        <div className={styles.sideCardRow}>
          <span className={styles.sideCardRowLabel}>Pricing Zone</span>
          <span className={styles.sideCardRowValue}>ERCOT North</span>
        </div>
        <div className={styles.sideCardRow}>
          <span className={styles.sideCardRowLabel}>Product</span>
          <span className={styles.sideCardRowValue}>Standard Fixed</span>
        </div>

        <div className={styles.indicativeNote}>
          {/* Info circle icon */}
          <img width="12" height="12" src="/Images/Contracts/Snapshot Info Icon.svg" alt="Info Circle Icon" />
          Prices are indicative and based on real-time market snapshots.
        </div>
      </Card>

      <Card className={styles.lowestPriceCard}>
        <div className={styles.lowestPriceHeader}>
          <img width="20" height="20" src="/Images/Contracts/Today Lowest Price Icon.svg" alt="Today Lowest Price Icon" />
          Today's Lowest Price
        </div>

        <div className={styles.lowestPricePlan}>{lowestTerm} Plan</div>

        <div className={styles.lowestPriceAmount}>
            <img width="32" height="32" src="/Images/Contracts/Price Icon.svg" alt="Price Icon" />
          <span>
            <span className={styles.lowestPriceValue}>
              ${lowestPrice.toFixed(2)}
            </span>
            <span className={styles.lowestPriceUnit}>/ MWh</span>
          </span>
        </div>

        <div className={styles.vsDayBadge}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 10L5.5 6L7.5 8L11 4" stroke="#374151" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          -$1.20 (-2.6%) vs yesterday
        </div>
      </Card>

      <div className={styles.importantCard}>
        <div className={styles.importantTitle}>
          <img height='20px' width='20px' src="/Images/Contracts/Important Info Icon.svg" alt="Important Icon" />
          Important
        </div>
        <p className={styles.importantText}>
          Price shown are indicative and subject to change. Request a formal
          quote for farm pricing.
        </p>
      </div>

      <PricingAlerts />
    </div>
  );
}
