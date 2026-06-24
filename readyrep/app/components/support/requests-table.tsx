"use client";

import styles from "../../../styles/support-requests.module.css";
import { PriorityPill } from "./priority-pill";
import type { Priority } from "./priority-pill";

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
  {
    caseNumber: "CASE-233",
    createdOn: "8/18/2025",
    meter: "00313867",
    requestType: "Billing Dispute",
    priority: "HIGH",
    subject: "Assistance Needed with Account",
    comments: "There appears to be a discrepancy",
    status: "OPEN",
  },
  {
    caseNumber: "CASE-232",
    createdOn: "8/16/2025",
    meter: "00313867",
    requestType: "Information Request",
    priority: "LOW",
    subject: "Assistance Needed with Account",
    comments: "I have a quick question regarding",
    status: "CLOSED",
  },
  {
    caseNumber: "CASE-231",
    createdOn: "8/12/2025",
    meter: "00313867",
    requestType: "Others",
    priority: "MEDIUM",
    subject: "Assistance Needed with Account",
    comments: "I have a quick question regarding",
    status: "CLOSED",
  },
  {
    caseNumber: "CASE-230",
    createdOn: "8/10/2025",
    meter: "00313867",
    requestType: "Payment Issue",
    priority: "LOW",
    subject: "Payment confirmation needed",
    comments: "Need confirmation for payment update",
    status: "CLOSED",
  },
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
}: {
  rows: SupportRequest[];
  rowsPerPage: number;
  page: number;
  search: string;
  onSearchChange: (value: string) => void;
  onRowsPerPageChange: (value: number) => void;
  onPageChange: (value: number) => void;
  onSubmitRequest: () => void;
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

          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search here..."
            className={styles.searchInput}
            aria-label="Search support requests"
          />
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
                <td className={styles.caseLink}>{row.caseNumber}</td>
                <td>{row.createdOn}</td>
                <td>{row.meter}</td>
                <td>{row.requestType}</td>
                <td>
                  <PriorityPill priority={row.priority} />
                </td>
                <td>{row.subject}</td>
                <td>{row.comments}</td>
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
      </div>

      <div className={styles.pagination}>
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
        >
          &#8592; Previous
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
          Next &#8594;
        </button>
      </div>
    </section>
  );
}
