"use client";

import { useState } from "react";
import { Input } from "../ui/input";
import styles from "../../../styles/usage.module.css";

interface UsageTableProps {
  data: Array<{ date: string; meterId: string; usage: number }>;
  loading?: boolean;
  utility?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

const exportCsv = (rows: UsageTableProps["data"]) => {
  if (!rows.length) return;
  const headers = ["DATE", "#METER", "USAGE (MWh)"];
  const csvContent = [
    headers.join(","),
    ...rows.map((r) =>
      [new Date(r.date).toLocaleDateString("en-US"), r.meterId, r.usage].join(",")
    ),
  ].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "usage-data.csv";
  a.click();
};

export function UsageTable({
  data,
  loading,
  utility,
  searchValue = "",
  onSearchChange,
}: UsageTableProps) {
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredData = data.filter((row) =>
    row.meterId.toLowerCase().includes(searchValue.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + recordsPerPage
  );

  return (
    <div className={styles.usageTableContainer}>
      <div className={styles.tableSection}>
        <h2 className={styles.tableTitle}>USAGE</h2>
        <button
          onClick={() => exportCsv(filteredData)}
          className={styles.exportBtn}
        >
          Export
        </button>
      </div>

      <div className={styles.tableWrapper}>
        {/* Total Entries Row with Controls */}
        <div className={styles.totalEntriesRow}>
          <span className={styles.totalEntriesText}>
            Total Entries:&nbsp;<strong>{data.length}</strong>
          </span>

          <div className={styles.totalEntriesControls}>
            <div className={styles.showRecordsGroup}>
              <label className={styles.showRecordsLabel}>Show Records</label>
              <select
                value={recordsPerPage}
                onChange={(e) => {
                  setRecordsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className={styles.recordsDropdown}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className={styles.tableSearchWrapper}>
              <Input
                type="text"
                placeholder="Search by Meter #ID"
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className={styles.tableSearchInput}
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.tableSearchIcon}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
          </div>
        </div>

        {/* Header Row with Column Names Only */}
        <div className={styles.headerRow}>
          <div className={styles.headerCell + " " + styles.headerDate}>DATE</div>
          <div className={styles.headerCell + " " + styles.headerMeter}>#METER</div>
          <div className={styles.headerCell + " " + styles.headerUsage}>USAGE (MWh)</div>
        </div>

        {/* Table Body */}
        <div className={styles.tableBody}>
          {paginatedData.map((row, idx) => (
            <div
              key={idx}
              className={styles.tableRow + " " + (idx % 2 === 0 ? styles.rowEven : styles.rowOdd)}
            >
              <div className={styles.tableCell + " " + styles.cellDate}>
                {new Date(row.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "numeric",
                  day: "numeric",
                })}
              </div>
              <div className={styles.tableCell + " " + styles.cellMeter}>{row.meterId}</div>
              <div className={styles.tableCell + " " + styles.cellUsage}>{row.usage}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
