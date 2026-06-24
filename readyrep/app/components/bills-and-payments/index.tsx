"use client";

import styles from "../../../styles/bills-payments.module.css";
import {
  invoiceHistoryRows,
  outstandingInvoices,
  paymentHistoryRows,
  summaryMetrics,
} from "./data";
import TableSection from "./table-section";
import { InvoiceHistoryRow, OutstandingInvoice, PaymentHistoryRow } from "./types";

export default function BillsAndPayments() {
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
          />
        </div>

        <div className={styles.sectionBlock}>
          <TableSection
            title="INVOICE HISTORY"
            totalEntries={invoiceHistoryRows.length}
            rows={invoiceHistoryRows}
            columns={invoiceColumns}
            searchablePlaceholder="Search by invoice ID"
            searchKeys={["invoiceId"]}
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
    </div>
  );
}
