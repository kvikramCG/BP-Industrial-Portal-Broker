"use client";

import CurrentBalanceCard from "./current-balance";
import PaymentHistoryTable from "./payment-history";
import InvoiceHistoryTable from "./invoice-history";
import BillActions from "./bill-action";
// import styles from " ../../../styles/bills-payments.module.css";
import styles from "../../../styles/bills-payments.module.css";
import { useState, useEffect } from "react";
import SkeletonCard from "../ui/skeleton-card";
import { Button } from "../ui/button";

// import {Card, CardHeader, CardTitle, CardContent} from "../ui/card";

export default function BillsAndPayments() {
  const [loading, setLoading] = useState(true);
  const [historyType, setHistoryType] = useState<"invoices" | "payments">("invoices");

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <SkeletonCard height={120} />
        </div>
        <div className={styles.accountDetails}>
          <SkeletonCard height={120} />
        </div>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      {/* Main Content */}
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.title}>Billing & Payments</div>
          <div className={styles.subtitle}>Manage your invoice and payment history</div>
        </div>
        <div className={styles.topSection}>
          <CurrentBalanceCard />
        </div>
        <div className={styles.accountDetails}>
          <BillActions />
        </div>
        <div>
          <div className={styles.card}>
            <div className={styles.history}>History
              <div className={styles.buttonGroup}>
                <Button className={`${styles.invoiceButton} ${historyType === "invoices" ? styles.selected : ""}`} onClick={()=> setHistoryType("invoices")}>Invoice History</Button>
                <Button className={`${styles.paymentButton} ${historyType === "payments" ? styles.selected : ""}`} onClick={()=> setHistoryType("payments")}>Payment History</Button>
              </div>
            </div>
            <div>
            {historyType === "invoices" ? <InvoiceHistoryTable /> : <PaymentHistoryTable />}
            {/* <InvoiceHistoryTable /> */}
            {/* <PaymentHistoryTable /> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
