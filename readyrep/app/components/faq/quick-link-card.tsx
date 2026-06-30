import Image from "next/image";
import styles from "../../../styles/faq.module.css";

export interface QuickLinkItem {
  img?: string;
  icon?: React.ReactNode;
  label: string;
}

interface QuickLinkCardProps {
  item: QuickLinkItem;
}

export function QuickLinkCard({ item }: QuickLinkCardProps) {
  return (
    <button type="button" className={styles.quickLinkCard}>
      <span className={styles.quickLinkIcon}>
        {item.icon ?? (
          <Image src={item.img!} alt={item.label} width={48} height={48} />
        )}
      </span>
      <span className={styles.quickLinkLabel}>{item.label}</span>
    </button>
  );
}
