"use client";

import { useState } from "react";
import styles from "@/styles/quick-links.module.css";
import { FileText, Download, Headphones, ChevronDown, X } from "lucide-react";

const quickLinksData = [
  {
    id: 1,
    title: "View Contract",
    icon: FileText,
  },
  {
    id: 2,
    title: "View Usage",
    icon: FileText,
    href: "/usage",
  },
  {
    id: 3,
    title: "Download Invoice",
    icon: Download,
    href: "/bills&payments",
  },
  {
    id: 4,
    title: "Create Support Case",
    icon: Headphones,
  },
];

export const QuickLinksSection = () => {
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [priority, setPriority] = useState("High");

  const handleCardClick = (href?: string) => {
    if (!href) {
      return;
    }
    window.location.href = href;
  };

  const handleQuickLinkClick = (title: string, href?: string) => {
    if (title === "Create Support Case") {
      setIsSupportModalOpen(true);
      return;
    }

    handleCardClick(href);
  };

  const handleModalClose = () => {
    setIsSupportModalOpen(false);
  };

  return (
    <div className={styles.quickLinksContainer}>
      <h2 className={styles.title}>QUICK LINKS</h2>
      <div className={styles.cardsGrid}>
        {quickLinksData.map((link) => {
          const IconComponent = link.icon;
          return (
            <div key={link.id} className={styles.card} onClick={() => handleQuickLinkClick(link.title, link.href)}>
              <IconComponent className={styles.icon} />
              <span className={styles.cardTitle}>{link.title}</span>
            </div>
          );
        })}
      </div>

      {isSupportModalOpen && (
        <div className={styles.supportModalOverlay} onClick={handleModalClose}>
          <div className={styles.supportModal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.supportModalHeader}>
              <h3 className={styles.supportModalTitle}>Submit Support Request</h3>
              <button
                type="button"
                className={styles.supportModalCloseButton}
                onClick={handleModalClose}
                aria-label="Close support request dialog"
              >
                <X size={22} />
              </button>
            </div>

            <form className={styles.supportModalForm} onSubmit={(event) => event.preventDefault()}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Meter <span className={styles.required}>*</span>
                </label>
                <div className={styles.selectWrapper}>
                  <select className={styles.formSelect} defaultValue="00313867">
                    <option value="00313867">00313867</option>
                    <option value="00313868">00313868</option>
                    <option value="00313869">00313869</option>
                  </select>
                  <ChevronDown className={styles.selectIcon} size={18} />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Request Type <span className={styles.required}>*</span>
                </label>
                <div className={styles.selectWrapper}>
                  <select className={styles.formSelect} defaultValue="billing-dispute">
                    <option value="billing-dispute">Billing Dispute</option>
                    <option value="technical">Technical</option>
                    <option value="meter">Meter</option>
                  </select>
                  <ChevronDown className={styles.selectIcon} size={18} />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Priority <span className={styles.required}>*</span>
                </label>
                <div className={styles.priorityRow}>
                  <label className={styles.priorityOption}>
                    <input
                      type="radio"
                      name="priority"
                      value="High"
                      checked={priority === "High"}
                      onChange={() => setPriority("High")}
                    />
                    <span>High</span>
                  </label>
                  <label className={styles.priorityOption}>
                    <input
                      type="radio"
                      name="priority"
                      value="Medium"
                      checked={priority === "Medium"}
                      onChange={() => setPriority("Medium")}
                    />
                    <span>Medium</span>
                  </label>
                  <label className={styles.priorityOption}>
                    <input
                      type="radio"
                      name="priority"
                      value="Low"
                      checked={priority === "Low"}
                      onChange={() => setPriority("Low")}
                    />
                    <span>Low</span>
                  </label>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Subject</label>
                <input type="text" className={styles.formInput} />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Comment <span className={styles.required}>*</span>
                </label>
                <textarea className={styles.formTextArea}></textarea>
              </div>

              <div className={styles.modalButtonRow}>
                <button type="button" className={styles.cancelButton} onClick={handleModalClose}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitButton}>
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
