"use client";

import type { SupportRequest } from "./requests-table";
import styles from "../../../styles/support-request-sidebar.module.css";

type SupportRequestSidebarProps = {
  isOpen: boolean;
  supportCase: SupportRequest | null;
  onClose: () => void;
};

export function SupportRequestSidebar({
  isOpen,
  supportCase,
  onClose,
}: SupportRequestSidebarProps) {
  if (!isOpen || !supportCase) {
    return null;
  }

  const priorityClass =
    supportCase.priority === "HIGH"
      ? styles.priorityHigh
      : supportCase.priority === "MEDIUM"
      ? styles.priorityMedium
      : styles.priorityLow;

  return (
    <div className={styles.overlay}>
      <aside className={styles.sidebar} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <h2 className={styles.title}>Support Request</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close support request sidebar"
          >
            ✕
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.caseHeaderRow}>
            <p className={styles.caseNumber}>{supportCase.caseNumber}</p>
            <span className={`${styles.priorityTag} ${priorityClass}`}>
              {supportCase.priority}
            </span>
          </div>

          <div className={styles.metaBlock}>
            <p className={styles.metaLabel}>Meter</p>
            <p className={styles.metaValue}>{supportCase.meter}</p>
          </div>

          <div className={styles.metaBlock}>
            <p className={styles.metaLabel}>Request type</p>
            <p className={styles.metaValue}>{supportCase.requestType}</p>
          </div>

          <div className={styles.metaBlock}>
            <p className={styles.metaLabel}>Subject</p>
            <p className={styles.metaValue}>{supportCase.subject}</p>
          </div>

          <div className={styles.metaBlock}>
            <p className={styles.metaLabel}>Comment</p>
            <p className={styles.metaValue}>
              {supportCase.comments}. Please review the charges and advise on any
              corrections that may be required.
            </p>
          </div>

          <div className={styles.metaGrid}>
            <div>
              <p className={styles.metaLabel}>Created on</p>
              <p className={styles.metaValue}>{supportCase.createdOn}</p>
            </div>
            <div>
              <p className={styles.metaLabel}>Assigned service rep</p>
              <p className={styles.metaValue}>Brooklyn Simmons</p>
            </div>
          </div>

          <div className={styles.chatWrap}>
            <div className={styles.dateSeparator}>8/20/2025</div>
            <div className={styles.chatBubbleAgent}>
              Hello! We&apos;re here to help. What can we do for you?
            </div>
            <p className={styles.chatTimeAgent}>03:24 PM</p>

            <div className={styles.chatBubbleAgent}>
              Thanks for contacting us! What support do you need?
            </div>
            <p className={styles.chatTimeAgent}>03:24 PM</p>

            <div className={styles.chatBubbleUser}>
              Hi, I believe there is an issue with the charges on my latest
              invoice. The billed amount seems higher than expected. Could you
              please review it?
            </div>
            <p className={styles.chatTimeUser}>04:15 PM</p>
            <div className={styles.dateSeparator}>8/20/2025</div>       
            <div className={styles.chatBubbleAgent}>
              Thank you for reaching out. We&apos;d be happy to help. Could you
              please provide the invoice number and details of the discrepancy
              you&apos;ve identified?
            </div>
            <p className={styles.chatTimeAgent}>02:45 PM</p>
          </div>
        </div>

        <div className={styles.footer}>
          <textarea
            className={styles.messageInput}
            placeholder="Type Here..."
            aria-label="Type message"
          />
          <div className={styles.footerButtons}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              Cancel
            </button>
            <button type="button" className={styles.sendButton}>
              Send
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
