"use client";

import { useEffect, useState } from "react";
import styles from "../../../styles/bills-payments.module.css";
import TableSection from "./table-section";
import InvoiceModal from "./invoice-modal";
import PaymentModal from "./payment-modal";
import { InvoiceHistoryRow, OutstandingInvoice, PaymentHistoryRow, SummaryMetric } from "./types";
import {
  getBillingSummary,
  getInvoiceDetail,
  getInvoiceHistory,
  getOutstandingInvoices,
  getPaymentHistory,
  InvoiceDetailData,
  makePayment,
} from "@/services/billing-service";
import {
  invoiceHistoryRows as invoiceHistoryFallback,
  outstandingInvoices as outstandingInvoicesFallback,
  paymentHistoryRows as paymentHistoryFallback,
  summaryMetrics as summaryMetricsFallback,
} from "./data";

type InvoiceRow = OutstandingInvoice | InvoiceHistoryRow;

type InvoiceDocumentData = InvoiceDetailData;

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const createInvoiceWordDocument = (invoice: InvoiceDocumentData): string => {
  const detailRows = invoice.columnDetails
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(item.value)}</td></tr>`
    )
    .join("");

  const chargeRows = invoice.chargeBreakdown
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.label)}</td><td class=\"right\">${escapeHtml(formatCurrency(item.amount))}</td></tr>`
    )
    .join("");

  const meterRows = invoice.meterCharges
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.meterId)}</td><td class=\"right\">${escapeHtml(item.usage)}</td><td class=\"right\">${escapeHtml(formatCurrency(item.amount))}</td></tr>`
    )
    .join("");

  return `
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Invoice ${escapeHtml(invoice.invoiceId)}</title>
        <style>
          body { font-family: Calibri, Arial, sans-serif; color: #1f2937; margin: 24px; }
          .doc { max-width: 860px; margin: 0 auto; }
          h1 { margin: 0 0 8px; color: #0f5132; font-size: 28px; }
          h2 { margin: 24px 0 10px; color: #111827; font-size: 18px; }
          .meta { font-size: 12px; color: #4b5563; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
          th, td { border: 1px solid #d1d5db; padding: 8px 10px; font-size: 13px; }
          th { background: #f3f4f6; text-align: left; font-weight: 700; }
          .right { text-align: right; }
          .total td { font-weight: 700; background: #f9fafb; }
          .footer { margin-top: 18px; font-size: 12px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="doc">
          <h1>Invoice Details</h1>
          <div class="meta">Invoice ID: ${escapeHtml(invoice.invoiceId)} | Invoice Date: ${escapeHtml(invoice.invoiceDate)} | Generated: ${escapeHtml(new Date().toLocaleString())}</div>

          <h2>Invoice Summary</h2>
          <table>
            <thead>
              <tr><th>Field</th><th>Value</th></tr>
            </thead>
            <tbody>
              ${detailRows}
            </tbody>
          </table>

          <h2>Invoice Charge Breakdown</h2>
          <table>
            <thead>
              <tr><th>Charge Type</th><th class="right">Amount</th></tr>
            </thead>
            <tbody>
              ${chargeRows}
              <tr class="total"><td>Total</td><td class="right">${escapeHtml(formatCurrency(invoice.totalAmount))}</td></tr>
            </tbody>
          </table>

          <h2>Meter-level Charges</h2>
          <table>
            <thead>
              <tr><th>Meter ID</th><th class="right">Usage</th><th class="right">Amount</th></tr>
            </thead>
            <tbody>
              ${meterRows}
              <tr class="total"><td>Total meter charges</td><td></td><td class="right">${escapeHtml(formatCurrency(invoice.totalMeterCharges))}</td></tr>
            </tbody>
          </table>

          <div class="footer">This document was generated from the Bills and Payments portal.</div>
        </div>
      </body>
    </html>
  `;
};

const downloadInvoiceAsWord = (invoice: InvoiceDocumentData): void => {
  const html = createInvoiceWordDocument(invoice);
  const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoice.invoiceId}-details.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/* ── Summary card icons (index 0–3 match the 4 metric cards) ── */
function MetricCardIcon({ index }: { index: number }) {
  if (index === 3) {
    return (
      <div className={styles.metricIconWrap} style={{ background: "#fef2f2" }} aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
            stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          />
          <path d="M12 9v5" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="17.5" r="0.75" fill="#DC2626" />
        </svg>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className={styles.metricIconWrap} style={{ background: "#e8f5e9" }} aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9l-7-7z"
            stroke="#007F00" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          />
          <path d="M13 2v7h7" stroke="#007F00" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 13h6M9 17h4" stroke="#007F00" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className={styles.metricIconWrap} style={{ background: "#e8f5e9" }} aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="3" width="13" height="17" rx="1.5" stroke="#007F00" strokeWidth="1.5" />
          <path d="M8 8h8M8 12h8M8 16h4" stroke="#007F00" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  // index === 0: Current Balance
  return (
    <div className={styles.metricIconWrap} style={{ background: "#e8f5e9" }} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="#007F00" strokeWidth="1.5" />
        <path
          d="M12 6v12M9.5 9.5c0-1.1.9-2 2-2h1a2 2 0 010 4h-1a2 2 0 000 4h1a2 2 0 002-2"
          stroke="#007F00" strokeWidth="1.5" strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function BillsAndPayments() {
  const [summaryMetrics, setSummaryMetrics] = useState<SummaryMetric[]>(summaryMetricsFallback);
  const [outstandingInvoices, setOutstandingInvoices] = useState<OutstandingInvoice[]>(outstandingInvoicesFallback);
  const [invoiceHistoryRows, setInvoiceHistoryRows] = useState<InvoiceHistoryRow[]>(invoiceHistoryFallback);
  const [paymentHistoryRows, setPaymentHistoryRows] = useState<PaymentHistoryRow[]>(paymentHistoryFallback);
  const [apiError, setApiError] = useState<string>("");
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<InvoiceDocumentData | null>(null);
  const [selectedPaymentInvoice, setSelectedPaymentInvoice] = useState<OutstandingInvoice | null>(null);
  const [isInvoiceLoading, setIsInvoiceLoading] = useState(false);
  const [isPaymentSubmitting, setIsPaymentSubmitting] = useState(false);
  const [paymentSubmitError, setPaymentSubmitError] = useState("");

  const fetchData = async () => {
    try {
      setApiError("");
      const summary = await getBillingSummary();
      const outstanding = await getOutstandingInvoices();
      const invoiceHistory = await getInvoiceHistory();
      const paymentHistory = await getPaymentHistory();

      setSummaryMetrics(summary);
      setOutstandingInvoices(outstanding);
      setInvoiceHistoryRows(invoiceHistory);
      setPaymentHistoryRows(paymentHistory);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unable to load billing data.";
      if (message.includes("Unauthorized")) {
        setApiError("Billing access token is expired or invalid. Update NEXT_API_TOKEN and restart the app.");
        return;
      }
      setApiError("Unable to load billing data.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewInvoice = async (row: InvoiceRow) => {
    try {
      setIsInvoiceLoading(true);
      const details = await getInvoiceDetail(row.invoiceId);
      setSelectedInvoiceData(details);
      setIsInvoiceModalOpen(true);
    } catch {
      setApiError("Unable to fetch invoice details right now.");
    } finally {
      setIsInvoiceLoading(false);
    }
  };

  const handleDownloadInvoice = async (row: InvoiceRow) => {
    try {
      const details = await getInvoiceDetail(row.invoiceId);
      downloadInvoiceAsWord(details);
    } catch {
      setApiError("Unable to download invoice details right now.");
    }
  };

  const handlePayInvoice = (row: OutstandingInvoice) => {
    setSelectedPaymentInvoice(row);
    setIsPaymentModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsInvoiceModalOpen(false);
    setSelectedInvoiceData(null);
  };

  const handleDownloadFromModal = () => {
    if (selectedInvoiceData) {
      downloadInvoiceAsWord(selectedInvoiceData);
    }
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setSelectedPaymentInvoice(null);
    setPaymentSubmitError("");
  };

  const handlePaymentSubmit = async (payload: {
    invoiceId: string;
    contractId: string;
    accountNumber: string;
    routingNumber: string;
  }) => {
    try {
      setIsPaymentSubmitting(true);
      setPaymentSubmitError("");
      await makePayment(payload);
      handleClosePaymentModal();
      await fetchData();
    } catch {
      setPaymentSubmitError("Payment submission failed. Please check details and try again.");
    } finally {
      setIsPaymentSubmitting(false);
    }
  };

  const outstandingColumns = [
    {
      key: "invoiceId",
      header: "INVOICE ID",
      render: (row: OutstandingInvoice) => row.invoiceId,
    },
    {
      key: "contractId",
      header: "CONTRACT ID",
      render: (row: OutstandingInvoice) => row.contractId,
    },
    {
      key: "totalDue",
      header: "TOTAL DUE",
      render: (row: OutstandingInvoice) => row.totalDue,
      align: "right" as const,
    },
    {
      key: "dueDate",
      header: "DUE DATE",
      render: (row: OutstandingInvoice) => row.dueDate,
    },
  ];

  const invoiceColumns = [
    {
      key: "invoiceId",
      header: "INVOICE ID",
      render: (row: InvoiceHistoryRow) => row.invoiceId,
    },
    {
      key: "contractId",
      header: "CONTRACT ID",
      render: (row: InvoiceHistoryRow) => row.contractId,
    },
    {
      key: "date",
      header: "DATE",
      render: (row: InvoiceHistoryRow) => row.date,
    },
    {
      key: "totalDue",
      header: "TOTAL DUE",
      render: (row: InvoiceHistoryRow) => row.totalDue,
      align: "right" as const,
    },
    {
      key: "pastDue",
      header: "PAST DUE",
      render: (row: InvoiceHistoryRow) => row.pastDue,
      align: "right" as const,
    },
  ];

  const paymentColumns = [
    {
      key: "paymentId",
      header: "PAYMENT ID",
      render: (row: PaymentHistoryRow) => row.paymentId,
    },
    {
      key: "invoiceId",
      header: "INVOICE ID",
      render: (row: PaymentHistoryRow) => row.invoiceId,
    },
    {
      key: "contractId",
      header: "CONTRACT ID",
      render: (row: PaymentHistoryRow) => row.contractId,
    },
    {
      key: "date",
      header: "DATE",
      render: (row: PaymentHistoryRow) => row.date,
    },
    {
      key: "type",
      header: "TYPE",
      render: (row: PaymentHistoryRow) => row.type,
    },
    {
      key: "amount",
      header: "AMOUNT",
      render: (row: PaymentHistoryRow) => row.amount,
      align: "right" as const,
    },
  ];

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Bills &amp; Payments</h1>

      {apiError ? <p className={styles.paymentError}>{apiError}</p> : null}

      {isInvoiceLoading ? <p className={styles.metricLabel}>Loading invoice details...</p> : null}

      <section className={styles.metricsStrip}>
        {summaryMetrics.map((metric, index) => (
          <article
            key={metric.label}
            className={styles.metricCard}
          >
            <MetricCardIcon index={index} />
            <div className={styles.metricTextWrap}>
              <p className={`${styles.metricLabel}${index === 3 ? ` ${styles.metricLabelOverdue}` : ""}`}>
                {metric.label}
              </p>
              <p className={`${styles.metricValue}${index === 3 ? ` ${styles.metricValueOverdue}` : ""}`}>
                {metric.value}
              </p>
            </div>
          </article>
        ))}
      </section>

      <div className={styles.sectionsWrap}>
        <div className={styles.sectionBlock}>
          <TableSection
            title="OUTSTANDING INVOICES"
            totalEntries={outstandingInvoices.length}
            rows={outstandingInvoices}
            columns={outstandingColumns}
            searchablePlaceholder="Search by invoice ID"
            searchKeys={["invoiceId"]}
            showPayAction
            showStatusAction
            showPagination={false}
            contractSortable
            onViewDetails={handleViewInvoice}
            onDownload={handleDownloadInvoice}
            onPay={handlePayInvoice}
          />
        </div>

        <div className={styles.sectionBlock}>
          <TableSection
            title="INVOICE HISTORY"
            totalEntries={invoiceHistoryRows.length}
            rows={invoiceHistoryRows}
            columns={invoiceColumns}
            variant="invoice-history"
            searchablePlaceholder="Search by invoice ID"
            searchKeys={["invoiceId"]}
            onViewDetails={handleViewInvoice}
            onDownload={handleDownloadInvoice}
          />
        </div>

        <div className={styles.sectionBlock}>
          <TableSection
            title="PAYMENT HISTORY"
            totalEntries={paymentHistoryRows.length}
            rows={paymentHistoryRows}
            columns={paymentColumns}
            showAction={false}
          />
        </div>
      </div>

      {selectedInvoiceData && (
        <InvoiceModal
          isOpen={isInvoiceModalOpen}
          invoiceId={selectedInvoiceData.invoiceId}
          invoiceDate={selectedInvoiceData.invoiceDate}
          chargeBreakdown={selectedInvoiceData.chargeBreakdown}
          totalAmount={selectedInvoiceData.totalAmount}
          meterCharges={selectedInvoiceData.meterCharges}
          totalMeterCharges={selectedInvoiceData.totalMeterCharges}
          onClose={handleCloseModal}
          onDownload={handleDownloadFromModal}
        />
      )}

      {selectedPaymentInvoice && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          invoiceId={selectedPaymentInvoice.invoiceId}
          contractId={selectedPaymentInvoice.contractId}
          totalDue={selectedPaymentInvoice.totalDue}
          dueDate={selectedPaymentInvoice.dueDate}
          onSubmit={handlePaymentSubmit}
          isSubmitting={isPaymentSubmitting}
          submitError={paymentSubmitError}
          onClose={handleClosePaymentModal}
        />
      )}
    </div>
  );
}
