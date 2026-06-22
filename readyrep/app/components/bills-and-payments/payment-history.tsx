"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import styles from "../../../styles/payment-history.module.css";
import { sessionStorageKeys } from "@/utils/app.contants";
import { getItem } from "@/services/appStorage";

import { getAsync } from "@/utils/api-request";
import SkeletonCard from "../ui/skeleton-card";

interface Payment {
  usage: number;
  status: string;
  paymentDate: string;
  invoiceNumber: string;
}

interface PaymentHistoryResponse {
  payments: Payment[];
  error: string;
}

export default function PaymentHistoryTable() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);

  useEffect(() => {
    // Set initial window width
    setWindowWidth(window.innerWidth);

    // Handle resize event
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getPaymentHistory = async () => {
    try {
      setLoading(true);

      const accountID = getItem(sessionStorageKeys.userId);

      const res = await getAsync<PaymentHistoryResponse>(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/PaymentHistory?accountID=${accountID}`
      );

      if (!res.isSuccess) throw new Error("Failed to get account overview");

      setLoading(false);

      if (res.data && res.data.error) {
        setError(res.data.error);
      } else if (res.data) {
        setPayments(res.data.payments);
      }
    } catch {
      setLoading(false);
      setError("Failed to fetch payment history");
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status: string) => {
    return status.toLowerCase() === "completed"
      ? styles.completed
      : styles.pending;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  useEffect(() => {
    getPaymentHistory();
  }, []);

  if (loading) {
    return (
      <Card className={styles.card}>
        <CardContent className={styles.content}>
          <SkeletonCard />
          <SkeletonCard />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle>Error</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={styles.error}>Error: {error}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={styles.card}>
      {/* <CardHeader>
        <CardTitle className={styles.title}>Payment History</CardTitle>
      </CardHeader> */}
      <CardContent className={styles.content}>
        {windowWidth > 900 ? (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr className={styles.headerRow}>
                  <th className={styles.headerCell}>Date</th>
                  <th className={styles.headerCell}>Invoice No.</th>
                  <th className={styles.headerCell}>Usage</th>
                  <th className={styles.headerCell}>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment, index) => (
                  <tr key={index} className={styles.dataRow}>
                    <td className={styles.dataCell}>
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className={styles.dataCell}>{payment.invoiceNumber}</td>
                    <td className={styles.dataCell}>
                      {formatCurrency(payment.usage)}
                    </td>
                    <td className={styles.dataCell}>
                      <span className={getStatusClass(payment.status)}>
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.mobileHistoryContainer}>
            {payments.map((payment, index) => (
                <div key={index} className={styles.mobileHistoryCard}>
                  <div className={styles.paymentHeader}>
                    {payment.invoiceNumber}
                  </div>
                  <div className={styles.paymentDetails}>
                    <div>
                      <div>Date</div>
                      <div>{formatDate(payment.paymentDate)}</div>
                    </div>
                    <div>
                      <div>Usage</div>
                      <div>{formatCurrency(payment.usage)}</div>
                    </div>
                    <div>
                      <div>Status</div>
                      <div className={getStatusClass(payment.status)}>
                        {payment.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
