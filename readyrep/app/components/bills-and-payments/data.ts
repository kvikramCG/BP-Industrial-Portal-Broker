import {
  InvoiceHistoryRow,
  OutstandingInvoice,
  PaymentHistoryRow,
  SummaryMetric,
} from "./types";

export const summaryMetrics: SummaryMetric[] = [
  { label: "Current Balance", value: "$456,000.00" },
  { label: "Invoiced Amount", value: "$496,000" },
  { label: "Open Invoice", value: "2" },
  { label: "Overdue", value: "1" },
];

export const outstandingInvoices: OutstandingInvoice[] = [
  {
    invoiceId: "INV002",
    contractId: "2453",
    totalDue: "$496,000",
    dueDate: "8/1/2025",
    status: "DUE",
  },
  {
    invoiceId: "INV001",
    contractId: "2452",
    totalDue: "$238,920",
    dueDate: "7/1/2025",
    status: "OVERDUE",
  },
];

export const invoiceHistoryRows: InvoiceHistoryRow[] = [
  {
    invoiceId: "INV006",
    contractId: "2453",
    date: "8/1/2025",
    totalDue: "$496,000",
    pastDue: "$0",
  },
  {
    invoiceId: "INV005",
    contractId: "2452",
    date: "7/1/2025",
    totalDue: "$238,920",
    pastDue: "$15,000",
  },
  {
    invoiceId: "INV004",
    contractId: "2451",
    date: "6/1/2025",
    totalDue: "$412,750",
    pastDue: "$0",
  },
  {
    invoiceId: "INV003",
    contractId: "2450",
    date: "5/1/2025",
    totalDue: "$598,300",
    pastDue: "$42,500",
  },
  {
    invoiceId: "INV002",
    contractId: "2449",
    date: "4/1/2025",
    totalDue: "$327,850",
    pastDue: "$0",
  },
  {
    invoiceId: "INV001",
    contractId: "2448",
    date: "3/1/2025",
    totalDue: "$486,120",
    pastDue: "$28,750",
  },
];

export const paymentHistoryRows: PaymentHistoryRow[] = [
  {
    paymentId: "PAY04",
    invoiceId: "INV004",
    contractId: "2453",
    date: "8/1/2025",
    type: "ACH",
    amount: "$496,000",
  },
  {
    paymentId: "PAY03",
    invoiceId: "INV003",
    contractId: "2452",
    date: "7/1/2025",
    type: "ACH",
    amount: "$496,000",
  },
  {
    paymentId: "PAY02",
    invoiceId: "INV002",
    contractId: "2451",
    date: "6/1/2025",
    type: "ACH",
    amount: "$412,750",
  },
  {
    paymentId: "PAY01",
    invoiceId: "INV001",
    contractId: "2450",
    date: "5/1/2025",
    type: "ACH",
    amount: "$412,750",
  },
];
