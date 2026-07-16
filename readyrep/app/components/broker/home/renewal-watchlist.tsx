"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import styles from "@/styles/broker/home/broker-home.module.css";

type WatchlistRow = {
  customer: string;
  brokerMargin: string;
  term: number;
  volume: number;
  daysRemaining: number;
};

const SAMPLE_DATA: WatchlistRow[] = [
  { customer: "Acme Manufacturing Ltd.",  brokerMargin: "$.025", term: 24, volume: 12500, daysRemaining: 12 },
  { customer: "Greenfield Retail Group",   brokerMargin: "$.075", term: 36, volume: 8200,  daysRemaining: 15 },
  { customer: "Horizon Logistics",         brokerMargin: "$.029", term: 18, volume: 15800, daysRemaining: 25 },
  { customer: "Northstar Warehousing",     brokerMargin: "$.050", term: 12, volume: 12500, daysRemaining: 30 },
  { customer: "Elite Business Park",       brokerMargin: "$.034", term: 24, volume: 10400, daysRemaining: 40 },
  { customer: "Greenfield Retail Group",   brokerMargin: "$.098", term: 18, volume: 10400, daysRemaining: 50 },
  { customer: "Horizon Logistics",         brokerMargin: "$.023", term: 12, volume: 8200,  daysRemaining: 60 },
  { customer: "Northstar Warehousing",     brokerMargin: "$.047", term: 36, volume: 15800, daysRemaining: 65 },
  { customer: "Horizon Logistics",         brokerMargin: "$.028", term: 18, volume: 8200,  daysRemaining: 80 },
  { customer: "Elite Business Park",       brokerMargin: "$0.48", term: 12, volume: 15800, daysRemaining: 90 },
];

const FILTER_OPTIONS = [
  { label: "All remaining (10)", value: "all" },
  { label: "≤ 30 days",          value: "30"  },
  { label: "≤ 60 days",          value: "60"  },
  { label: "≤ 90 days",          value: "90"  },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export function RenewalWatchlist() {
  const [filter, setFilter]           = useState("all");
  const [search, setSearch]           = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage]               = useState(1);

  const filtered = SAMPLE_DATA.filter((row) => {
    const matchesDays   = filter === "all" || row.daysRemaining <= Number(filter);
    const matchesSearch = row.customer.toLowerCase().includes(search.toLowerCase());
    return matchesDays && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const paged      = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <section className={styles.tableSection}>
      <div className={styles.tableTopBar}>
        <div>
          <h2 className={styles.tableTitle}>Renewal Watchlist</h2>
          <div className={styles.filterWrap}>
            <label className={styles.filterLabel}>Days Remaining</label>
            <select
              className={styles.filterSelect}
              value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(1); }}
            >
              {FILTER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
        <button className={styles.exportButton} type="button">Export</button>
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
              placeholder="Search here"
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
              <th>BROKER MARGIN</th>
              <th>TERM (MONTH)</th>
              <th>VOLUME (MWh)</th>
              <th>DAYS REMAINING</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={i}>
                <td>{row.customer}</td>
                <td>{row.brokerMargin}</td>
                <td>{row.term}</td>
                <td>{row.volume.toLocaleString()}</td>
                <td>{row.daysRemaining}</td>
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
