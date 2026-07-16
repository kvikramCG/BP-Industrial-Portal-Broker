"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import styles from "@/styles/broker/home/broker-home.module.css";

type Priority = "HIGH" | "MEDIUM" | "LOW";

type SupportRequest = {
  customer: string;
  requestType: string;
  priority: Priority;
  createdOn: string;
};

const SAMPLE_DATA: SupportRequest[] = [
  { customer: "Acme Manufacturing Ltd.",  requestType: "Billing Dispute",      priority: "HIGH",   createdOn: "5/22/2026" },
  { customer: "Greenfield Retail Group",  requestType: "Information Request",  priority: "HIGH",   createdOn: "5/18/2026" },
  { customer: "Horizon Logistics",        requestType: "Billing Dispute",      priority: "MEDIUM", createdOn: "5/15/2026" },
  { customer: "Northstar Warehousing",    requestType: "Information Request",  priority: "MEDIUM", createdOn: "5/12/2026" },
  { customer: "Elite Business Park",      requestType: "Information Request",  priority: "MEDIUM", createdOn: "5/8/2026"  },
  { customer: "Greenfield Retail Group",  requestType: "Billing Dispute",      priority: "LOW",    createdOn: "5/8/2026"  },
  { customer: "Horizon Logistics",        requestType: "Other",                priority: "MEDIUM", createdOn: "5/7/2026"  },
  { customer: "Northstar Warehousing",    requestType: "Information Request",  priority: "LOW",    createdOn: "5/6/2026"  },
  { customer: "Horizon Logistics",        requestType: "Billing Dispute",      priority: "MEDIUM", createdOn: "5/5/2026"  },
  { customer: "Elite Business Park",      requestType: "Other",                priority: "HIGH",   createdOn: "5/3/2026"  },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50];

function priorityClass(priority: Priority): string {
  switch (priority) {
    case "HIGH":   return styles.priorityHigh;
    case "MEDIUM": return styles.priorityMedium;
    case "LOW":    return styles.priorityLow;
  }
}

export function OpenSupportRequests() {
  const [search, setSearch]           = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage]               = useState(1);

  const filtered = SAMPLE_DATA.filter(
    (row) =>
      row.customer.toLowerCase().includes(search.toLowerCase()) ||
      row.requestType.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const paged      = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <section className={styles.tableSection}>
      <div className={styles.tableTopBar}>
        <h2 className={styles.tableTitle}>Open Support Requests</h2>
      </div>

      <div className={styles.tableControls}>
        <p className={styles.totalEntries}>
          Total entries: <span className={styles.totalEntriesValue}>{filtered.length}</span>
        </p>
        <div className={styles.controlsRight}>
          <label className={styles.controlLabel}>
            Show records
            <select
              className={styles.selectControl}
              value={rowsPerPage}
              onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className={styles.searchWrap}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search here..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            <Search size={14} className={styles.searchIcon} />
          </div>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>CUSTOMER</th>
              <th>REQUEST TYPE</th>
              <th>PRIORITY</th>
              <th>CREATED ON</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={i}>
                <td>{row.customer}</td>
                <td>{row.requestType}</td>
                <td>
                  <span className={`${styles.priorityPill} ${priorityClass(row.priority)}`}>
                    {row.priority}
                  </span>
                </td>
                <td>{row.createdOn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          <ChevronLeft size={14} /> Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
          <button
            key={num}
            type="button"
            className={`${styles.pageNumber} ${page === num ? styles.pageNumberActive : ""}`}
            onClick={() => setPage(num)}
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </section>
  );
}
