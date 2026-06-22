"use client";

import { useState } from "react";
import styles from "../../../styles/faq.module.css";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export function FAQSection() {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const faqItems: FAQItem[] = [
    {
      id: "power-outage",
      question: "How do I report a power outage?",
      answer:
        "You can report a power outage by calling our 24/7 hotline at 1-800-POWER-OUT or using our mobile app. Please have your account number ready.",
    },
    {
      id: "billing-history",
      question: "How can I view my billing history?",
      answer:
        'You can view your billing history by logging into your online account and navigating to the "Bills and Payments" section, then selecting "Invoice History".',
    },
    {
      id: "payment-methods",
      question: "What payment methods do you accept?",
      answer:
        "We accept credit cards, debit cards, bank transfers, and automatic payments. You can set up your preferred payment method in your account settings.",
    },
    {
      id: "start-stop-service",
      question: "How do I start or stop service?",
      answer:
        'To start or stop service, please call our customer service line at 1-800-SERVICE or submit a request through your online account under "Account Services".',
    },
    {
      id: "gas-smell",
      question: "What should I do if I smell gas?",
      answer:
        "If you smell gas, immediately leave the area, do not use any electrical devices, and call our emergency gas line at 1-800-GAS-LEAK from a safe location.",
    },
  ];

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <div className={styles.faqContainer}>
      <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
      <div className={styles.faqList}>
        {faqItems.map((item) => (
          <div key={item.id} className={styles.faqItem}>
            <button
              className={styles.faqQuestion}
              onClick={() => toggleExpanded(item.id)}
            >
              <span>{item.question}</span>
              <span
                className={`${styles.chevron} ${
                  expandedItems.has(item.id) ? styles.expanded : ""
                }`}
              >
                <img src="/Images/arrowdown.png" alt="Toggle" />
              </span>
            </button>
            {expandedItems.has(item.id) && (
              <div className={styles.faqAnswer}>{item.answer}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
