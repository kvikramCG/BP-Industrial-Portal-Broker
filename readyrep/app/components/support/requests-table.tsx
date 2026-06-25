"use client";

import styles from "../../../styles/support-requests.module.css";
import { PriorityPill } from "./priority-pill";
import type { Priority } from "./priority-pill";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

export type CaseStatus = "OPEN" | "CLOSED" | "AWAITING RESPONSE";

export type SupportRequest = {
  caseNumber: string;
  createdOn: string;
  meter: string;
  requestType: string;
  priority: Priority;
  subject: string;
  comments: string;
  status: CaseStatus;
};

export const supportRequests: SupportRequest[] = [
  { caseNumber: "CASE-233", createdOn: "8/18/2025", meter: "00313867", requestType: "Billing Dispute",      priority: "HIGH",   subject: "Assistance Needed with Account",    comments: "There appears to be a discrepancy",         status: "OPEN" },
  { caseNumber: "CASE-232", createdOn: "8/16/2025", meter: "00313867", requestType: "Information Request",  priority: "LOW",    subject: "Assistance Needed with Account",    comments: "I have a quick question regarding",          status: "CLOSED" },
  { caseNumber: "CASE-231", createdOn: "8/12/2025", meter: "00313867", requestType: "Others",               priority: "MEDIUM", subject: "Assistance Needed with Account",    comments: "I have a quick question regarding",          status: "CLOSED" },
  { caseNumber: "CASE-230", createdOn: "8/10/2025", meter: "00313867", requestType: "Payment Issue",        priority: "LOW",    subject: "Payment confirmation needed",       comments: "Need confirmation for payment update",      status: "CLOSED" },
  { caseNumber: "CASE-228", createdOn: "8/04/2025", meter: "00313868", requestType: "Billing Dispute",      priority: "HIGH",   subject: "Overcharge on August bill",         comments: "August bill seems higher than usual",       status: "OPEN" },
  { caseNumber: "CASE-227", createdOn: "8/02/2025", meter: "00313868", requestType: "Information Request",  priority: "LOW",    subject: "Query about meter reading",         comments: "Meter reading seems incorrect",             status: "CLOSED" },
  { caseNumber: "CASE-226", createdOn: "7/30/2025", meter: "00313868", requestType: "Others",               priority: "LOW",    subject: "General account inquiry",           comments: "Need help with account access",             status: "CLOSED" },
  { caseNumber: "CASE-224", createdOn: "7/25/2025", meter: "00313869", requestType: "Billing Dispute",      priority: "HIGH",   subject: "Duplicate charge on invoice",       comments: "Two identical charges on the same invoice", status: "OPEN" },
  { caseNumber: "CASE-223", createdOn: "7/22/2025", meter: "00313869", requestType: "Service Query",        priority: "LOW",    subject: "Service interruption notice",       comments: "Received interruption notice unexpectedly", status: "CLOSED" },
  { caseNumber: "CASE-222", createdOn: "7/20/2025", meter: "00313867", requestType: "Information Request",  priority: "MEDIUM", subject: "Rate plan change request",          comments: "Would like to switch to a different plan",  status: "CLOSED" },
  { caseNumber: "CASE-221", createdOn: "7/18/2025", meter: "00313867", requestType: "Payment Issue",        priority: "HIGH",   subject: "Failed autopay deduction",          comments: "Autopay failed this billing cycle",         status: "OPEN" },
  { caseNumber: "CASE-220", createdOn: "7/15/2025", meter: "00313868", requestType: "Others",               priority: "LOW",    subject: "Update mailing address",            comments: "Need to update account mailing address",    status: "CLOSED" },
  { caseNumber: "CASE-218", createdOn: "7/10/2025", meter: "00313869", requestType: "Information Request",  priority: "LOW",    subject: "Request billing statement copy",    comments: "Need copy of last 3 billing statements",   status: "CLOSED" },
  { caseNumber: "CASE-217", createdOn: "7/08/2025", meter: "00313869", requestType: "Service Query",        priority: "HIGH",   subject: "Unexplained usage spike",           comments: "Usage jumped significantly last month",     status: "OPEN" },
  { caseNumber: "CASE-216", createdOn: "7/05/2025", meter: "00313867", requestType: "Payment Issue",        priority: "MEDIUM", subject: "Partial payment not applied",       comments: "Partial payment not reflected on balance",  status: "CLOSED" },
  { caseNumber: "CASE-215", createdOn: "7/02/2025", meter: "00313867", requestType: "Billing Dispute",      priority: "LOW",    subject: "Late fee waiver request",           comments: "First-time late fee, requesting waiver",    status: "CLOSED" },
  { caseNumber: "CASE-214", createdOn: "6/30/2025", meter: "00313868", requestType: "Others",               priority: "LOW",    subject: "Request for energy audit",          comments: "Would like to schedule an energy audit",    status: "CLOSED" },
  { caseNumber: "CASE-212", createdOn: "6/25/2025", meter: "00313869", requestType: "Billing Dispute",      priority: "HIGH",   subject: "Meter reading error on bill",       comments: "Bill based on an incorrect meter reading",  status: "OPEN" },
  { caseNumber: "CASE-211", createdOn: "6/22/2025", meter: "00313869", requestType: "Payment Issue",        priority: "LOW",    subject: "Overpayment refund request",        comments: "Paid more than the billed amount",          status: "CLOSED" },
  { caseNumber: "CASE-210", createdOn: "6/20/2025", meter: "00313867", requestType: "Service Query",        priority: "MEDIUM", subject: "Seasonal rate inquiry",             comments: "Query about summer rate adjustment",        status: "CLOSED" },
  { caseNumber: "CASE-209", createdOn: "6/18/2025", meter: "00313867", requestType: "Others",               priority: "HIGH",   subject: "Emergency outage report",           comments: "Complete power outage since morning",       status: "OPEN" },
  { caseNumber: "CASE-208", createdOn: "6/15/2025", meter: "00313868", requestType: "Billing Dispute",      priority: "LOW",    subject: "Estimated vs actual bill query",    comments: "Bill was estimated, not actual reading",    status: "CLOSED" },
  { caseNumber: "CASE-206", createdOn: "6/10/2025", meter: "00313869", requestType: "Payment Issue",        priority: "LOW",    subject: "Wrong bank account debited",        comments: "Payment taken from incorrect account",      status: "CLOSED" },
  { caseNumber: "CASE-205", createdOn: "6/08/2025", meter: "00313869", requestType: "Service Query",        priority: "HIGH",   subject: "Supply voltage fluctuation",        comments: "Experiencing voltage instability at site",  status: "OPEN" },
  { caseNumber: "CASE-204", createdOn: "6/05/2025", meter: "00313867", requestType: "Billing Dispute",      priority: "MEDIUM", subject: "Previous balance carryover issue",  comments: "Old balance incorrectly carried forward",   status: "CLOSED" },
  { caseNumber: "CASE-203", createdOn: "6/02/2025", meter: "00313867", requestType: "Others",               priority: "LOW",    subject: "Change of account holder name",     comments: "Need to update name on account",            status: "CLOSED" },
  { caseNumber: "CASE-201", createdOn: "5/27/2025", meter: "00313868", requestType: "Payment Issue",        priority: "HIGH",   subject: "Credit card payment declined",      comments: "Card payment keeps getting declined",       status: "OPEN" },
  { caseNumber: "CASE-200", createdOn: "5/25/2025", meter: "00313869", requestType: "Billing Dispute",      priority: "LOW",    subject: "Promotional discount not applied",  comments: "Signed up with promo code not reflected",   status: "CLOSED" },
  { caseNumber: "CASE-199", createdOn: "5/22/2025", meter: "00313869", requestType: "Service Query",        priority: "MEDIUM", subject: "Smart meter installation query",    comments: "Interested in upgrading to a smart meter",  status: "CLOSED" },
];

export function SupportRequestsTable({
  rows,
  rowsPerPage,
  page,
  search,
  onSearchChange,
  onRowsPerPageChange,
  onPageChange,
  onSubmitRequest,
  onCaseClick,
  onCommentClick,
}: {
  rows: SupportRequest[];
  rowsPerPage: number;
  page: number;
  search: string;
  onSearchChange: (value: string) => void;
  onRowsPerPageChange: (value: number) => void;
  onPageChange: (value: number) => void;
  onSubmitRequest: () => void;
  onCaseClick: (supportCase: SupportRequest) => void;
  onCommentClick: (comment: string) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));
  const start = (page - 1) * rowsPerPage;
  const pagedRows = rows.slice(start, start + rowsPerPage);

  return (
    <section className={styles.tableSection}>
      <div className={styles.tableHeaderRow}>
        <h2 className={styles.tableTitle}>PRIOR REQUEST</h2>
        <button type="button" className={styles.submitButton} onClick={onSubmitRequest}>
          Submit Request
        </button>
      </div>

      <div className={styles.tableControls}>
        <p className={styles.totalEntries}>
          Total entries:{" "}
          <span className={styles.totalEntriesValue}>{rows.length}</span>
        </p>

        <div className={styles.controlsRight}>
          <label className={styles.controlLabel}>
            Show records
            <select
              value={rowsPerPage}
              onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
              className={styles.selectControl}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
          </label>

          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search here..."
              className={styles.searchInput}
              aria-label="Search support requests"
            />
          </div>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>CASE NUMBER</th>
              <th>CREATED ON</th>
              <th>METER</th>
              <th>REQUEST TYPE</th>
              <th>PRIORITY</th>
              <th>SUBJECT</th>
              <th>COMMENTS</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((row) => (
              <tr key={row.caseNumber}>
                <td className={styles.caseLink}>
                  <button
                    type="button"
                    className={styles.caseLinkButton}
                    onClick={() => onCaseClick(row)}
                  >
                    {row.caseNumber}
                  </button>
                </td>
                <td>{row.createdOn}</td>
                <td>{row.meter}</td>
                <td>{row.requestType}</td>
                <td>
                  <PriorityPill priority={row.priority} />
                </td>
                <td>{row.subject}</td>
                <td>
                  <button
                    type="button"
                    className={styles.commentButton}
                    onClick={() => onCommentClick(row.comments)}
                  >
                    {row.comments}
                  </button>
                </td>
                <td>
                  <span
                    className={`${styles.statusTag} ${
                      row.status === "OPEN"
                        ? styles.statusOpen
                        : row.status === "CLOSED"
                        ? styles.statusClosed
                        : styles.statusAwaiting
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
              <div className={styles.pagination}>
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
        >
          <ChevronLeft size={24} />
          Previous
        </button>

        {(() => {
          const pages: (number | "...")[] = [];
          for (let i = 1; i <= totalPages; i++) {
            if (
              i === 1 ||
              i === 2 ||
              i === totalPages ||
              i === totalPages - 1 ||
              Math.abs(i - page) <= 1
            ) {
              pages.push(i);
            } else if (pages[pages.length - 1] !== "...") {
              pages.push("...");
            }
          }
          return pages.map((p, idx) =>
            p === "..." ? (
              <span key={`dots-${idx}`} className={styles.pageDots}>
                ...
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p as number)}
                className={`${styles.pageNumber} ${
                  p === page ? styles.pageNumberActive : ""
                }`}
              >
                {p}
              </button>
            )
          );
        })()}

        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
        >
          Next
          <ChevronRight size={24} />
        </button>
      </div>  
      </div>
    </section>
  );
}
