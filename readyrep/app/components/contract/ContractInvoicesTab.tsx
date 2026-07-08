"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import SkeletonCard from "../ui/skeleton-card";
import { InvoiceDetailModal, type InvoiceDetail } from "./InvoiceDetailModal";
import styles from "../../../styles/contracts.module.css";

interface OutstandingInvoice {
  id: string;
  totalDue: string;
  date: string;
  pastDue: string;
  status: string;
}

interface InvoiceHistoryItem {
  id: string;
  date: string;
  totalDue: string;
  pastDue: string;
}

interface PaymentHistoryItem {
  id: string;
  invoiceId: string;
  date: string;
  type: string;
  amount: string;
}

export function ContractInvoicesTab() {
  const [outstandingInvoices, setOutstandingInvoices] = useState<OutstandingInvoice[]>([]);
  const [outstandingLoading, setOutstandingLoading] = useState(false);
  const [outstandingError, setOutstandingError] = useState<string | null>(null);

  const [invoiceHistory, setInvoiceHistory] = useState<InvoiceHistoryItem[]>([]);
  const [invoiceHistoryLoading, setInvoiceHistoryLoading] = useState(false);
  const [invoiceHistoryError, setInvoiceHistoryError] = useState<string | null>(null);

  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([]);
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
  const [paymentHistoryError, setPaymentHistoryError] = useState<string | null>(null);

  const [invoiceDetail, setInvoiceDetail] = useState<InvoiceDetail | null>(null);
  const [invoiceDetailLoading, setInvoiceDetailLoading] = useState(false);
  const [invoiceDetailError, setInvoiceDetailError] = useState<string | null>(null);
  const [invoiceDetailOpen, setInvoiceDetailOpen] = useState(false);

  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const [invoiceRecordsPerPage, setInvoiceRecordsPerPage] = useState(10);
  const [invoicePage, setInvoicePage] = useState(1);

  const [invoiceHistorySearchQuery, setInvoiceHistorySearchQuery] = useState("");
  const [invoiceHistoryRecordsPerPage, setInvoiceHistoryRecordsPerPage] = useState(10);
  const [invoiceHistoryPage, setInvoiceHistoryPage] = useState(1);

  const [paymentSearchQuery, setPaymentSearchQuery] = useState("");
  const [paymentRecordsPerPage, setPaymentRecordsPerPage] = useState(10);
  const [paymentPage, setPaymentPage] = useState(1);

  const handleViewInvoice = async (invoiceId: string) => {
    setInvoiceDetailOpen(true);
    setInvoiceDetail(null);
    setInvoiceDetailLoading(true);
    setInvoiceDetailError(null);
    try {
      const accessToken =
        sessionStorage.getItem("token") ??
        sessionStorage.getItem("accessToken") ??
        sessionStorage.getItem("bearerToken") ??
        "";
      const response = await axios.get(
        `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetInvoiceDetail?invoiceId=${encodeURIComponent(invoiceId)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setInvoiceDetail(response.data);
    } catch {
      setInvoiceDetailError("Failed to load invoice details.");
    } finally {
      setInvoiceDetailLoading(false);
    }
  };

  useEffect(() => {
    const BASE = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api";

    const fetchAllInvoiceData = async () => {
      const accessToken =
        sessionStorage.getItem("token") ??
        sessionStorage.getItem("accessToken") ??
        sessionStorage.getItem("bearerToken") ??
        "";
      const headers = { Authorization: `Bearer ${accessToken}` };

      setOutstandingLoading(true);
      setInvoiceHistoryLoading(true);
      setPaymentHistoryLoading(true);
      setOutstandingError(null);
      setInvoiceHistoryError(null);
      setPaymentHistoryError(null);

      const [outstandingResult, invoiceHistoryResult, paymentHistoryResult] =
        await Promise.allSettled([
          axios.get(`${BASE}/GetOutstandingInvoices`, { headers }),
          axios.get(`${BASE}/GetInvoiceHistory`, { headers }),
          axios.get(`${BASE}/GetPaymentHistory`, { headers }),
        ]);

      if (outstandingResult.status === "fulfilled") {
        const mapped = (outstandingResult.value.data.invoices ?? []).map(
          (inv: { invoiceId: string; totalDue: number; dueDate: string; status: string }) => ({
            id: inv.invoiceId,
            totalDue: `$${Number(inv.totalDue).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            date: inv.dueDate,
            pastDue: "$0.00",
            status: inv.status,
          })
        );
        setOutstandingInvoices(mapped);
      } else {
        setOutstandingError("Failed to load outstanding invoices.");
      }
      setOutstandingLoading(false);

      if (invoiceHistoryResult.status === "fulfilled") {
        const mapped = (invoiceHistoryResult.value.data.invoices ?? []).map(
          (inv: { invoiceId: string; date: string; totalDue: number; pastDue: number }) => ({
            id: inv.invoiceId,
            date: inv.date,
            totalDue: `$${Number(inv.totalDue).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            pastDue: `$${Number(inv.pastDue).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          })
        );
        setInvoiceHistory(mapped);
      } else {
        setInvoiceHistoryError("Failed to load invoice history.");
      }
      setInvoiceHistoryLoading(false);

      if (paymentHistoryResult.status === "fulfilled") {
        const mapped = (paymentHistoryResult.value.data.payments ?? []).map(
          (pay: { paymentId: string; invoiceId: string; date: string; type: string; amount: number }) => ({
            id: pay.paymentId,
            invoiceId: pay.invoiceId,
            date: pay.date,
            type: pay.type,
            amount: `$${Number(pay.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          })
        );
        setPaymentHistory(mapped);
      } else {
        setPaymentHistoryError("Failed to load payment history.");
      }
      setPaymentHistoryLoading(false);
    };

    fetchAllInvoiceData();
  }, []);

  const filteredInvoiceData = outstandingInvoices.filter((item) =>
    item.id.toLowerCase().includes(invoiceSearchQuery.toLowerCase())
  );
  const totalInvoicePages = Math.max(1, Math.ceil(filteredInvoiceData.length / invoiceRecordsPerPage));
  const visibleInvoiceRows = filteredInvoiceData.slice(
    (invoicePage - 1) * invoiceRecordsPerPage,
    invoicePage * invoiceRecordsPerPage
  );

  const filteredInvoiceHistoryData = invoiceHistory.filter((item) =>
    item.id.toLowerCase().includes(invoiceHistorySearchQuery.toLowerCase())
  );
  const totalInvoiceHistoryPages = Math.max(1, Math.ceil(filteredInvoiceHistoryData.length / invoiceHistoryRecordsPerPage));
  const visibleInvoiceHistoryRows = filteredInvoiceHistoryData.slice(
    (invoiceHistoryPage - 1) * invoiceHistoryRecordsPerPage,
    invoiceHistoryPage * invoiceHistoryRecordsPerPage
  );

  const filteredPaymentData = paymentHistory.filter((item) => {
    const normalized = paymentSearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized) || item.invoiceId.toLowerCase().includes(normalized);
  });
  const totalPaymentPages = Math.max(1, Math.ceil(filteredPaymentData.length / paymentRecordsPerPage));
  const visiblePaymentRows = filteredPaymentData.slice(
    (paymentPage - 1) * paymentRecordsPerPage,
    paymentPage * paymentRecordsPerPage
  );

  const buildPageItems = (total: number, current: number) => {
    const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i);
    if (total <= 7) return range(1, total);
    const items: (number | string)[] = [1];
    if (current > 4) items.push("le");
    const sp = Math.max(2, current - 1), ep = Math.min(total - 1, current + 1);
    for (let p = sp; p <= ep; p++) items.push(p);
    if (current < total - 3) items.push("re");
    items.push(total);
    return items.filter((v, i, a) => a.indexOf(v) === i);
  };

  return (
    <>
      <div className={styles.invoicePage}>
        {/* ── OUTSTANDING INVOICES ── */}
        <h3 className={styles.invoiceSectionTitle}>OUTSTANDING INVOICES</h3>
        <div className={styles.historyTableSection}>
          {outstandingError && <p className={styles.errorText}>{outstandingError}</p>}
          <div className={`${styles.historyControlsRow} ${styles.contractHistoryControlsRow}`}>
            <div className={styles.historySummaryText}>Total entries: {outstandingLoading ? "—" : filteredInvoiceData.length}</div>
            <div className={`${styles.historyActions} ${styles.contractHistoryActions}`}>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.recordsSelectItem}`}>
                <label htmlFor="invoice-records-per-page">Show records</label>
                <select
                  id="invoice-records-per-page"
                  value={invoiceRecordsPerPage}
                  onChange={(event) => { setInvoiceRecordsPerPage(Number(event.target.value)); setInvoicePage(1); }}
                >
                  {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                </select>
              </div>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.contractSearchBox}`}>
                <input
                  type="search"
                  placeholder="Search by invoice ID"
                  value={invoiceSearchQuery}
                  onChange={(event) => { setInvoiceSearchQuery(event.target.value); setInvoicePage(1); }}
                />
              </div>
            </div>
          </div>

          {outstandingLoading ? (
            <div className={styles.skeletonContainer}>
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonCard key={`inv-sk-${i}`} height={44} />
              ))}
            </div>
          ) : (
            <div className={styles.contractHistoryTableContainer}>
              <table className={`${styles.contractHistoryTable} ${styles.invoiceOutstandingTable}`}>
                <thead>
                  <tr>
                    <th>INVOICE ID</th>
                    <th>TOTAL DUE</th>
                    <th>DUE DATE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                    <th>PAY</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoiceRows.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.totalDue}</td>
                      <td>{item.date}</td>
                      <td>
                        <span className={`${styles.invoiceStatusBadge} ${item.status === "OVERDUE" ? styles.invoiceOverdueBadge : styles.invoiceDueBadge}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                          <div className={styles.invoiceActionCell}>
                          <button type="button" className={styles.invoiceIconBtn} aria-label="View invoice" onClick={() => handleViewInvoice(item.id)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </button>
                          <button type="button" className={styles.invoiceIconBtn} aria-label="Download invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                              <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      <td className={styles.invoicePayCell}>
                        <button type="button" className={styles.payBtn}>Pay</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className={`${styles.historyPagination} ${styles.contractHistoryPagination}`}>
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Previous page" disabled={invoicePage === 1} onClick={() => setInvoicePage((p) => Math.max(1, p - 1))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className={styles.navLabel}>Previous</span>
            </button>
            {buildPageItems(totalInvoicePages, invoicePage).map((item) =>
              typeof item === "number" ? (
                <button key={item} className={`${styles.pageBtn} ${styles.number} ${invoicePage === item ? styles.active : ""}`} onClick={() => setInvoicePage(item)}>{item}</button>
              ) : (
                <span key={String(item)} className={styles.ellipsis}>...</span>
              )
            )}
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Next page" disabled={invoicePage === totalInvoicePages} onClick={() => setInvoicePage((p) => Math.min(totalInvoicePages, p + 1))}>
              <span className={styles.navLabel}>Next</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>

        {/* ── INVOICE HISTORY ── */}
        <h3 className={styles.invoiceSectionTitle}>INVOICE HISTORY</h3>
        <div className={styles.historyTableSection}>
          {invoiceHistoryError && <p className={styles.errorText}>{invoiceHistoryError}</p>}
          <div className={`${styles.historyControlsRow} ${styles.contractHistoryControlsRow}`}>
            <div className={styles.historySummaryText}>Total entries: {invoiceHistoryLoading ? "—" : filteredInvoiceHistoryData.length}</div>
            <div className={`${styles.historyActions} ${styles.contractHistoryActions}`}>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.recordsSelectItem}`}>
                <label htmlFor="invoice-history-records-per-page">Show records</label>
                <select
                  id="invoice-history-records-per-page"
                  value={invoiceHistoryRecordsPerPage}
                  onChange={(event) => { setInvoiceHistoryRecordsPerPage(Number(event.target.value)); setInvoiceHistoryPage(1); }}
                >
                  {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                </select>
              </div>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.contractSearchBox}`}>
                <input
                  type="search"
                  placeholder="Search by invoice ID"
                  value={invoiceHistorySearchQuery}
                  onChange={(event) => { setInvoiceHistorySearchQuery(event.target.value); setInvoiceHistoryPage(1); }}
                />
                <span className={styles.searchIcon} aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {invoiceHistoryLoading ? (
            <div className={styles.skeletonContainer}>
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonCard key={`ih-sk-${i}`} height={44} />
              ))}
            </div>
          ) : (
            <div className={styles.contractHistoryTableContainer}>
              <table className={`${styles.contractHistoryTable} ${styles.invoiceHistoryTable}`}>
                <thead>
                  <tr>
                    <th>INVOICE ID</th>
                    <th>DATE</th>
                    <th>TOTAL DUE</th>
                    <th>PAST DUE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoiceHistoryRows.map((item) => (
                    <tr key={`${item.id}-history`}>
                      <td>{item.id}</td>
                      <td>{item.date}</td>
                      <td>{item.totalDue}</td>
                      <td>{item.pastDue}</td>
                      <td>
                        <div className={styles.invoiceActionCell}>
                          <button type="button" className={styles.invoiceIconBtn} aria-label="View invoice" onClick={() => handleViewInvoice(item.id)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </button>
                          <button type="button" className={styles.invoiceIconBtn} aria-label="Download invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                              <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className={`${styles.historyPagination} ${styles.contractHistoryPagination}`}>
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Previous page" disabled={invoiceHistoryPage === 1} onClick={() => setInvoiceHistoryPage((p) => Math.max(1, p - 1))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className={styles.navLabel}>Previous</span>
            </button>
            {buildPageItems(totalInvoiceHistoryPages, invoiceHistoryPage).map((item) =>
              typeof item === "number" ? (
                <button key={`ih-${item}`} className={`${styles.pageBtn} ${styles.number} ${invoiceHistoryPage === item ? styles.active : ""}`} onClick={() => setInvoiceHistoryPage(item)}>{item}</button>
              ) : (
                <span key={String(item)} className={styles.ellipsis}>...</span>
              )
            )}
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Next page" disabled={invoiceHistoryPage === totalInvoiceHistoryPages} onClick={() => setInvoiceHistoryPage((p) => Math.min(totalInvoiceHistoryPages, p + 1))}>
              <span className={styles.navLabel}>Next</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>

        {/* ── PAYMENT HISTORY ── */}
        <h3 className={styles.invoiceSectionTitle}>PAYMENT HISTORY</h3>
        <div className={styles.historyTableSection}>
          {paymentHistoryError && <p className={styles.errorText}>{paymentHistoryError}</p>}
          <div className={`${styles.historyControlsRow} ${styles.contractHistoryControlsRow}`}>
            <div className={styles.historySummaryText}>Total entries: {paymentHistoryLoading ? "—" : filteredPaymentData.length}</div>
            <div className={`${styles.historyActions} ${styles.contractHistoryActions}`}>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.recordsSelectItem}`}>
                <label htmlFor="payment-records-per-page">Show records</label>
                <select
                  id="payment-records-per-page"
                  value={paymentRecordsPerPage}
                  onChange={(event) => { setPaymentRecordsPerPage(Number(event.target.value)); setPaymentPage(1); }}
                >
                  {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                </select>
              </div>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.contractSearchBox}`}>
                <input
                  type="search"
                  placeholder="Search by payment ID"
                  value={paymentSearchQuery}
                  onChange={(event) => { setPaymentSearchQuery(event.target.value); setPaymentPage(1); }}
                />
                <span className={styles.searchIcon} aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {paymentHistoryLoading ? (
            <div className={styles.skeletonContainer}>
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonCard key={`pay-sk-${i}`} height={44} />
              ))}
            </div>
          ) : (
            <div className={styles.contractHistoryTableContainer}>
              <table className={`${styles.contractHistoryTable} ${styles.invoicePaymentTable}`}>
                <thead>
                  <tr>
                    <th>PAYMENT ID</th>
                    <th>INVOICE ID</th>
                    <th>DATE</th>
                    <th>TYPE</th>
                    <th>AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePaymentRows.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.invoiceId}</td>
                      <td>{item.date}</td>
                      <td>{item.type}</td>
                      <td>{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className={`${styles.historyPagination} ${styles.contractHistoryPagination}`}>
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Previous page" disabled={paymentPage === 1} onClick={() => setPaymentPage((p) => Math.max(1, p - 1))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className={styles.navLabel}>Previous</span>
            </button>
            {buildPageItems(totalPaymentPages, paymentPage).map((item) =>
              typeof item === "number" ? (
                <button key={`pay-${item}`} className={`${styles.pageBtn} ${styles.number} ${paymentPage === item ? styles.active : ""}`} onClick={() => setPaymentPage(item)}>{item}</button>
              ) : (
                <span key={String(item)} className={styles.ellipsis}>...</span>
              )
            )}
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Next page" disabled={paymentPage === totalPaymentPages} onClick={() => setPaymentPage((p) => Math.min(totalPaymentPages, p + 1))}>
              <span className={styles.navLabel}>Next</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </div>

      <InvoiceDetailModal
        isOpen={invoiceDetailOpen}
        onClose={() => setInvoiceDetailOpen(false)}
        detail={invoiceDetail}
        loading={invoiceDetailLoading}
        error={invoiceDetailError}
      />
    </>
  );
}
