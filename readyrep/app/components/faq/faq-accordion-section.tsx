"use client";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../ui/accordion";
import styles from "../../../styles/faq.module.css";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const faqItems: FaqItem[] = [
  {
    id: "item-1",
    question: "How do I report a power outage?",
    answer:
      "If you experience a power outage, please contact your local utility provider directly, as they are responsible for outage reporting and restoration. You can also visit your utility provider's website for outage updates and estimated restoration times.",
  },
  {
    id: "item-2",
    question: "How can I view my billing history?",
    answer:
      "You can view your billing history by navigating to the Billing & Payments section of your account. There you will find a full history of past invoices, payment dates, and amounts.",
  },
  {
    id: "item-3",
    question: "How do I start or stop service?",
    answer:
      "To start or stop service, please visit the Service Requests section of your portal or contact our support team. You will need to provide your account details and the requested service date.",
  },
  {
    id: "item-4",
    question: "What payment methods do you accept?",
    answer:
      "We accept a variety of payment methods including credit cards (Visa, Mastercard, Discover), bank transfers, and autopay. You can manage your payment methods in the Billing & Payments section.",
  },
];

export function FaqAccordionSection() {
  return (
    <section className={styles.faqSection}>
      <h2 className={styles.faqSectionTitle}>FREQUENTLY ASKED QUESTIONS</h2>
      <Accordion type="single" collapsible defaultValue="item-1" className={styles.accordion}>
        {faqItems.map((item) => (
          <AccordionItem key={item.id} value={item.id} className={styles.accordionItem}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
