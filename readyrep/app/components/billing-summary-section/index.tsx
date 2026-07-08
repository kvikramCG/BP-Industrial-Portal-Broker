"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "@/styles/billing-summary.module.css";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

type BillingSummaryData = {
  contractId: string;
  invoiceId: string;
  billingPeriod: string;
  invoicedAmount: number;
  invoicedAmountStatus: "Overdue" | "Paid" | "Due";
  dueDate: string;
  autoPayStatus: "NotEnrolled" | "Enabled";
  autoPayScheduledDate: string;
};

type ContractOption = {
  contractId: string;
  label: string;
};

const getToken = () =>
  typeof window !== "undefined" ? (sessionStorage.getItem("accessToken") ?? "") : "";

export const BillingSummarySection = () => {
  const router = useRouter();
  const [contracts, setContracts] = useState<ContractOption[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [billingData, setBillingData] = useState<BillingSummaryData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/GetContractDropdown`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        const raw = Array.isArray(data)
          ? data
          : Array.isArray(data.contracts)
          ? data.contracts
          : [];
        const list: ContractOption[] = raw
          .filter(
            (item: { contractId?: string }) =>
              item.contractId?.toLowerCase() !== "all"
          )
          .map((item: { contractId?: string; label?: string }) => ({
            contractId: item.contractId ?? String(item),
            label: item.label ?? item.contractId ?? String(item),
          }));
        if (list.length > 0) setContracts(list);
      } catch {
        // leave contracts empty on error
      }
    };
    fetchContracts();
  }, []);

  useEffect(() => {
    const contractId = contracts[selectedIndex]?.contractId;
    if (!contractId) return;
    const fetchBilling = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${BASE_URL}/api/GetContractBillingSummary?contractId=${encodeURIComponent(contractId)}`,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        if (!res.ok) return;
        const data: BillingSummaryData = await res.json();
        setBillingData(data);
      } catch {
        setBillingData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchBilling();
  }, [contracts, selectedIndex]);

  const selectedContract = contracts[selectedIndex];
  const status = billingData?.invoicedAmountStatus;
  const isPayable = status !== "Paid" && billingData?.autoPayStatus !== "Enabled";

  const badgeClass =
    status === "Overdue"
      ? styles.badgeOverdue
      : status === "Paid"
      ? styles.badgePaid
      : styles.badgeDue;

  return (
    <section className={styles.section}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>BILLING SUMMARY</h2>
          <p className={styles.subtitle}>
            Review your latest bill and make a payment before the due date
          </p>
        </div>

        {contracts.length > 0 && (
          <div className={styles.contractNav}>
            <div className={styles.contractNavRow}>
                <div className={styles.contractSelectContainer}>
                    <span className={styles.contractNavLabel}>Contract</span>
                    <select
                        className={styles.contractSelect}
                        value={selectedContract?.contractId}
                        onChange={(e) =>
                            setSelectedIndex(
                                contracts.findIndex((c) => c.contractId === e.target.value)
                            )
                        }
                    >
                        {contracts.map((c) => (
                            <option key={c.contractId} value={c.contractId}>
                            {c.contractId}
                        </option>
                        ))}
                    </select>
                </div>   
              <button
                type="button"
                className={styles.navChevron}
                disabled={selectedIndex === 0}
                onClick={() => setSelectedIndex((i) => i - 1)}
                aria-label="Previous contract"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="15 18 9 12 15 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.navChevron}
                disabled={selectedIndex === contracts.length - 1}
                onClick={() => setSelectedIndex((i) => i + 1)}
                aria-label="Next contract"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className={styles.loadingCard}>Loading billing summary...</div>
      ) : billingData ? (
        <div className={styles.card}>
          <div className={styles.invoiceBlock}>
            <p className={styles.fieldLabel}>Invoice</p>
            <p className={styles.invoiceId}>{billingData.invoiceId}</p>
            <p className={styles.billingPeriod}>
              Billing Period: {billingData.billingPeriod}
            </p>
          </div>

          <div className={styles.amountBlock}>
            <div className={styles.amountLabelRow}>
              <p className={styles.fieldLabel}>Invoiced Amount</p>
              <span className={`${styles.statusBadge} ${badgeClass}`}>{status}</span>
            </div>
            <p className={`${styles.amount} ${status === "Overdue" ? styles.amountOverdue : status === "Paid" ? styles.amountPaid : ""}`}>
              ${billingData.invoicedAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={styles.dateText}>
              {status === "Paid" ? "Paid Date:" : "Due Date:"}{" "}
              {billingData.dueDate}
            </p>
          </div>

          <div className={styles.autoPayBlock}>
            <p className={styles.fieldLabel}>AutoPay Status</p>
            {billingData.autoPayStatus === "Enabled" ? (
              <>
                <div className={styles.autoPayEnabled}>
                  <span className={styles.checkIcon}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>Autopay Enabled</span>
                </div>
                <p className={styles.scheduledText}>
                  Payment scheduled for{" "}
                  {billingData.autoPayScheduledDate || billingData.dueDate}
                </p>
                <button type="button" className={styles.textLink}>
                  Manage AutoPay
                </button>
              </>
            ) : (
              <>
                <div className={styles.autoPayDisabled}>
                  <span className={styles.crossIcon}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                      <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
                    </svg>
                  </span>
                  <span>Not enrolled</span>
                </div>
                <button type="button" className={styles.textLink}>
                  Click here to enroll
                </button>
              </>
            )}
          </div>

          <div className={styles.actionsBlock}>
            <button
              type="button"
              className={`${styles.payNowBtn} ${!isPayable ? styles.payNowBtnDisabled : ""}`}
              disabled={!isPayable}
              onClick={() => isPayable && router.push("/bills&payments")}
            >
              Pay Now
            </button>
            <button
              type="button"
              className={styles.viewInvoiceBtn}
              onClick={() => router.push("/bills&payments")}
            >
              View Invoice
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
};
