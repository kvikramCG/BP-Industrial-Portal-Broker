"use client";

import { useState } from "react";
import styles from "../../../styles/bills-payments.module.css";
import {
  invoiceHistoryRows,
  outstandingInvoices,
  paymentHistoryRows,
  summaryMetrics,
} from "./data";
import TableSection from "./table-section";
import InvoiceModal from "./invoice-modal";
import PaymentModal from "./payment-modal";
import { InvoiceHistoryRow, OutstandingInvoice, PaymentHistoryRow } from "./types";

type InvoiceRow = OutstandingInvoice | InvoiceHistoryRow;

type ChargeBreakdown = {
  label: string;
  amount: number;
};

type MeterCharge = {
  meterId: string;
  usage: string;
  amount: number;
};

type InvoiceDocumentData = {
  invoiceId: string;
  invoiceDate: string;
  contractId: string;
  totalDue: string;
  dueDate?: string;
  pastDue?: string;
  status?: string;
  chargeBreakdown: ChargeBreakdown[];
  totalAmount: number;
  meterCharges: MeterCharge[];
  totalMeterCharges: number;
  columnDetails: Array<{ label: string; value: string }>;
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const parseCurrency = (value: string): number => {
  const parsed = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const buildInvoiceDataFromRow = (row: InvoiceRow): InvoiceDocumentData => {
  const totalAmount = parseCurrency(row.totalDue);

  const chargeBreakdown: ChargeBreakdown[] = [
    { label: "Energy charge", amount: totalAmount * 0.72 },
    { label: "Capacity charge", amount: totalAmount * 0.08 },
    { label: "Renewable energy charge", amount: totalAmount * 0.04 },
    { label: "Losses", amount: totalAmount * 0.03 },
    { label: "Transmission charge", amount: totalAmount * 0.08 },
    { label: "Taxes", amount: totalAmount * 0.05 },
  ];

  const meterCharges: MeterCharge[] = [
    { meterId: "00313867", usage: "500 MWh", amount: totalAmount * 0.42 },
    { meterId: "00313868", usage: "700 MWh", amount: totalAmount * 0.58 },
  ];

  const totalMeterCharges = meterCharges.reduce((sum, charge) => sum + charge.amount, 0);
  const invoiceDate = "date" in row ? row.date : row.dueDate;

  const columnDetails: Array<{ label: string; value: string }> = [
    { label: "Invoice ID", value: row.invoiceId },
    { label: "Contract ID", value: row.contractId },
    { label: "Total Due", value: row.totalDue },
  ];

  if ("dueDate" in row) {
    columnDetails.push({ label: "Due Date", value: row.dueDate });
    columnDetails.push({ label: "Status", value: row.status });
  }

  if ("pastDue" in row) {
    columnDetails.push({ label: "Date", value: row.date });
    columnDetails.push({ label: "Past Due", value: row.pastDue });
  }

  return {
    invoiceId: row.invoiceId,
    invoiceDate,
    contractId: row.contractId,
    totalDue: row.totalDue,
    dueDate: "dueDate" in row ? row.dueDate : undefined,
    pastDue: "pastDue" in row ? row.pastDue : undefined,
    status: "status" in row ? row.status : undefined,
    chargeBreakdown,
    totalAmount,
    meterCharges,
    totalMeterCharges,
    columnDetails,
  };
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

export default function BillsAndPayments() {
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<InvoiceDocumentData | null>(null);
  const [selectedPaymentInvoice, setSelectedPaymentInvoice] = useState<OutstandingInvoice | null>(null);

  const handleViewInvoice = (row: InvoiceRow) => {
    setSelectedInvoiceData(buildInvoiceDataFromRow(row));
    setIsInvoiceModalOpen(true);
  };

  const handleDownloadInvoice = (row: InvoiceRow) => {
    const invoiceData = buildInvoiceDataFromRow(row);
    downloadInvoiceAsWord(invoiceData);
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

      <section className={styles.metricsStrip}>
        {summaryMetrics.map((metric) => (
          <article key={metric.label} className={styles.metricCard}>
            <p className={styles.metricLabel}>{metric.label}</p>
            <p className={styles.metricValue}>{metric.value}</p>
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
          onClose={handleClosePaymentModal}
        />
      )}
    </div>
  );
}
