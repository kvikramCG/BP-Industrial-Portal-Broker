"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import styles from "../../../styles/bills-payments.module.css";
import { TableColumn } from "./types";

function BillingEyeIcon() {
  return (
    <svg
      className={styles.eyeIcon}
      viewBox="0 0 74 43"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M1 21.5C8.3 8.2 19.4 1 37 1C54.6 1 65.7 8.2 73 21.5C65.7 34.8 54.6 42 37 42C19.4 42 8.3 34.8 1 21.5Z"
        stroke="#007F00"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="37"
        cy="21.5"
        r="12"
        fill="#007F00"
      />
    </svg>
  );
}

type TableSectionProps<T> = {
  title: string;
  totalEntries: number;
  rows: T[];
  columns: TableColumn<T>[];
  variant?: "default" | "invoice-history";
  searchablePlaceholder?: string;
  searchKeys?: Array<keyof T>;
  showAction?: boolean;
  showPayAction?: boolean;
  showStatusAction?: boolean;
  showPagination?: boolean;
  contractSortable?: boolean;
  onViewDetails?: (row: T) => void;
  onDownload?: (row: T) => void;
  onPay?: (row: T) => void;
  useEqualColumnLayout?: boolean;
  useEqualRowHeight?: boolean;
};

const RECORD_OPTIONS = [10, 5, 2];

function getColumnClass(key: string): string {
  switch (key) {
    case "invoiceId":
      return styles.invoiceIdCol;
    case "paymentId":
      return styles.paymentIdCol;
    case "contractId":
      return styles.contractIdCol;
    case "date":
      return styles.dateCol;
    case "dueDate":
      return styles.dueDateCol;
    case "totalDue":
      return styles.totalDueCol;
    case "pastDue":
      return styles.pastDueCol;
    case "type":
      return styles.typeCol;
    case "amount":
      return styles.amountCol;
    default:
      return "";
  }
}

function TableSection<T extends Record<string, string> & { status?: string }>({
  title,
  totalEntries,
  rows,
  columns,
  variant = "default",
  searchablePlaceholder,
  searchKeys,
  showAction = true,
  showPayAction,
  showStatusAction,
  showPagination = true,
  contractSortable,
  onViewDetails,
  onDownload,
  onPay,
  useEqualColumnLayout,
  useEqualRowHeight,
}: TableSectionProps<T>) {
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredRows = useMemo(() => {
    if (!query.trim() || !searchKeys?.length) {
      return rows;
    }

    const normalized = query.trim().toLowerCase();
    return rows.filter((row) =>
      searchKeys.some((key) => String(row[key]).toLowerCase().includes(normalized))
    );
  }, [rows, query, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const clampedPage = Math.min(currentPage, totalPages);
  const pageStart = (clampedPage - 1) * rowsPerPage;
  const currentRows = filteredRows.slice(pageStart, pageStart + rowsPerPage);

  const onSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setCurrentPage(1);
  };

  const onRowsPerPageChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(event.target.value));
    setCurrentPage(1);
  };

  const leadingPages = [1, 2, 3];
  const trailingPages = [6, 7];

  return (
    <section className={styles.tableSection}>
      <h2 className={styles.sectionTitle}>{title}</h2>

      <div className={styles.tableShell}>
        <div className={styles.tableToolbar}>
          <span className={styles.entryCount}>Total entries: {totalEntries}</span>
          <div className={styles.toolbarControls}>
            <label className={styles.showRecordsWrap}>
              <span>Show records</span>
              <select
                className={styles.recordsSelect}
                value={rowsPerPage}
                onChange={onRowsPerPageChange}
                aria-label="Show records"
              >
                {RECORD_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            {searchablePlaceholder ? (
              <label className={styles.searchWrap}>
                <input
                  className={styles.searchInput}
                  placeholder={searchablePlaceholder}
                  value={query}
                  onChange={onSearchChange}
                  aria-label={searchablePlaceholder}
                />
                <Search size={14} color="#8a8a8a" />
              </label>
            ) : null}
          </div>
        </div>

        <div className={styles.tableContainer}>
          <table
            className={`${styles.dataTable} ${useEqualRowHeight ? styles.equalRowHeightTable : ""} ${variant === "invoice-history" ? styles.invoiceHistoryTable : ""}`}
          >
            <colgroup>
              {columns.map((column) => (
                <col
                  key={`${title}-col-${column.key}`}
                  className={`${getColumnClass(column.key)} ${useEqualColumnLayout ? styles.equalCol : ""}`}
                />
              ))}
              {showStatusAction ? <col className={`${styles.statusCol} ${useEqualColumnLayout ? styles.equalCol : ""}`} /> : null}
              {showAction ? <col className={`${styles.actionCol} ${useEqualColumnLayout ? styles.equalCol : ""}`} /> : null}
              {showPayAction ? <col className={`${styles.payCol} ${useEqualColumnLayout ? styles.equalCol : ""}`} /> : null}
            </colgroup>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`${column.align === "right" ? styles.rightAlign : ""} ${getColumnClass(column.key)}`}
                  >
                    <span className={styles.headerText}>
                      {column.header}
                      {contractSortable && column.key === "contractId" ? " ⇵" : ""}
                    </span>
                  </th>
                ))}
                {showStatusAction ? <th className={styles.statusCol}>STATUS</th> : null}
                {showAction ? <th className={styles.actionCol}>ACTION</th> : null}
                {showPayAction ? <th className={styles.payCol}>PAY</th> : null}
              </tr>
            </thead>
            <tbody>
              {currentRows.map((row, index) => (
                <tr key={`${title}-${index}`}>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`${column.align === "right" ? styles.rightAlign : ""} ${getColumnClass(column.key)}`}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                  {showStatusAction ? (
                    <td className={styles.statusCol}>
                      <span
                        className={
                          row.status === "OVERDUE"
                            ? styles.statusOverdue
                            : styles.statusDue
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                  ) : null}
                  {showAction ? (
                    <td className={styles.actionCol}>
                      <div className={styles.actionIcons}>
                        <button
                          className={styles.iconBtn}
                          aria-label="View details"
                          type="button"
                          onClick={() => onViewDetails?.(row)}
                        >
                          <BillingEyeIcon />
                        </button>
                        <div className={styles.downloadTooltipWrap}>
                          <button
                            className={styles.iconBtn}
                            aria-label="Download"
                            type="button"
                            onClick={() => onDownload?.(row)}
                          >
                            <Download size={14} color="#138f2d" />
                          </button>
                          <div className={styles.downloadTooltip} role="tooltip" aria-hidden="true">
                            <span className={styles.downloadTooltipLabel}>Download</span>
                            <span className={styles.downloadTooltipArrow} />
                          </div>
                        </div>
                      </div>
                    </td>
                  ) : null}
                  {showPayAction ? (
                    <td className={styles.payCol}>
                      <button
                        className={styles.payBtn}
                        type="button"
                        onClick={() => onPay?.(row)}
                      >
                        Pay
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showPagination && filteredRows.length > 0 ? (
          <div className={styles.pagination}>
            <button
              className={styles.pageNavBtn}
              type="button"
              disabled={clampedPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <div className={styles.pageNumbers}>
              {leadingPages.map((page) => (
                <button
                  key={`${title}-page-${page}`}
                  type="button"
                  className={`${styles.pageNumber} ${clampedPage === page ? styles.pageNumberActive : ""}`}
                  onClick={() => setCurrentPage(page)}
                  disabled={page > totalPages}
                >
                  {page}
                </button>
              ))}

              <span className={styles.pageDots}>...</span>

              {trailingPages.map((page) => (
                <button
                  key={`${title}-page-${page}`}
                  type="button"
                  className={`${styles.pageNumber} ${clampedPage === page ? styles.pageNumberActive : ""}`}
                  onClick={() => setCurrentPage(page)}
                  disabled={page > totalPages}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              className={styles.pageNavBtn}
              type="button"
              disabled={clampedPage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default TableSection;
