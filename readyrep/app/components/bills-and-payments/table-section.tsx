"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Eye, Search } from "lucide-react";
import styles from "../../../styles/bills-payments.module.css";
import { TableColumn } from "./types";

type TableSectionProps<T> = {
  title: string;
  totalEntries: number;
  rows: T[];
  columns: TableColumn<T>[];
  searchablePlaceholder?: string;
  searchKeys?: Array<keyof T>;
  showAction?: boolean;
  showPayAction?: boolean;
  showStatusAction?: boolean;
  showPagination?: boolean;
  contractSortable?: boolean;
};

const RECORD_OPTIONS = [10, 5, 2];

function TableSection<T extends Record<string, string> & { status?: string }>({
  title,
  totalEntries,
  rows,
  columns,
  searchablePlaceholder,
  searchKeys,
  showAction = true,
  showPayAction,
  showStatusAction,
  showPagination = true,
  contractSortable,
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
          <table className={styles.dataTable}>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={column.align === "right" ? styles.rightAlign : ""}>
                    <span className={styles.headerText}>
                      {column.header}
                      {contractSortable && column.key === "contractId" ? " ⇵" : ""}
                    </span>
                  </th>
                ))}
                {showStatusAction ? <th>STATUS</th> : null}
                {showAction ? <th>ACTION</th> : null}
                {showPayAction ? <th>PAY</th> : null}
              </tr>
            </thead>
            <tbody>
              {currentRows.map((row, index) => (
                <tr key={`${title}-${index}`}>
                  {columns.map((column) => (
                    <td key={column.key} className={column.align === "right" ? styles.rightAlign : ""}>
                      {column.render(row)}
                    </td>
                  ))}
                  {showStatusAction ? (
                    <td>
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
                    <td>
                      <div className={styles.actionIcons}>
                        <button className={styles.iconBtn} aria-label="View details" type="button">
                          <Eye size={14} color="#138f2d" />
                        </button>
                        <button className={styles.iconBtn} aria-label="Download" type="button">
                          <Download size={14} color="#138f2d" />
                        </button>
                      </div>
                    </td>
                  ) : null}
                  {showPayAction ? (
                    <td>
                      <button className={styles.payBtn} type="button">
                        Pay
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showPagination ? (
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
