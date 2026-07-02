import { ReactNode } from "react";

export type SummaryMetric = {
  label: string;
  value: string;
};

export type OutstandingInvoice = {
  invoiceId: string;
  contractId: string;
  totalDue: string;
  dueDate: string;
  status: "DUE" | "OVERDUE";
};

export type InvoiceHistoryRow = {
  invoiceId: string;
  contractId: string;
  date: string;
  totalDue: string;
  pastDue: string;
};

export type PaymentHistoryRow = {
  paymentId: string;
  invoiceId: string;
  contractId: string;
  date: string;
  type: string;
  amount: string;
};

export type TableColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "right" | "center";
};
