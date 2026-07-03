"use client";

import { useEffect, useState } from "react";
import "../../../styles/contracts-module.css";

interface HistoryItem {
  entryId: string;
  effectiveDate: string;
  eventType: string;
  description: string;
  documentName: string;
  documentUrl: string;
}

interface Props {
  id: string;
}

export default function ContractHistoryTab({ id }: Props) {
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError(null);
        const accessToken =
          sessionStorage.getItem("accessToken") ||
          process.env.NEXT_PUBLIC_AUTH_TOKEN ||
          "";
        const res = await fetch(
          `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetContractHistory?contractId=${encodeURIComponent(id)}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (!res.ok) throw new Error(`Failed to fetch history (${res.status})`);
        const data = await res.json();
        const list: HistoryItem[] = Array.isArray(data) ? data : [];
        setHistoryData(list);
      } catch (err: unknown) {
        setHistoryError(err instanceof Error ? err.message : "Failed to load history");
      } finally {
        setHistoryLoading(false);
      }
    };
    fetchHistory();
  }, [id]);

  const handleExportHistoryCSV = () => {
    const headers = ["Effective Date", "Event Type", "Description", "Document"];
    const rows = historyData.map((item) => [
      item.effectiveDate,
      item.eventType,
      item.description,
      item.documentName,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "contract-history.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredHistoryData = historyData.filter((item) => {
    const normalized = searchQuery.toLowerCase();
    return (
      item.effectiveDate.toLowerCase().includes(normalized) ||
      item.eventType.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.documentName.toLowerCase().includes(normalized)
    );
  });

  const totalHistoryPages = Math.max(1, Math.ceil(filteredHistoryData.length / recordsPerPage));

  const visibleHistoryRows = filteredHistoryData.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  return (
    <div className="history-page">
      <div className="history-heading-row">
        <h3 className="section-title">CONTRACT HISTORY</h3>
        <button type="button" className="export-button" onClick={handleExportHistoryCSV}>Export</button>
      </div>
      {historyLoading ? (
        <div className="history-table-section" style={{ padding: "24px", textAlign: "center", color: "#6b7280" }}>Loading history...</div>
      ) : historyError ? (
        <div className="history-table-section" style={{ padding: "24px", textAlign: "center", color: "#ef4444" }}>{historyError}</div>
      ) : (
        <div className="history-table-section">
          <div className="history-controls-row contract-history-controls-row">
            <div className="history-summary-text">Total entries: {historyData.length}</div>
            <div className="history-actions contract-history-actions">
              <div className="history-action-item contract-history-action-item records-select-item">
                <label htmlFor="records-per-page">Show records</label>
                <select
                  id="records-per-page"
                  value={recordsPerPage}
                  onChange={(event) => {
                    setRecordsPerPage(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                >
                  {[5, 10, 20].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </div>
              <div className="history-action-item search-box contract-search-box">
                <input
                  type="search"
                  placeholder="Search here..."
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                />
                <span className="search-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          <div className="table-container history-table-container contract-history-table-container">
            <table className="table history-table contract-history-table">
              <thead>
                <tr>
                  <th>EFFECTIVE DATE</th>
                  <th>
                    EVENT TYPE <span className="sort-marker" aria-hidden="true">â†•</span>
                  </th>
                  <th>DESCRIPTION</th>
                  <th>DOCUMENT</th>
                  <th className="download-head">DOWNLOAD</th>
                </tr>
              </thead>
              <tbody>
                {visibleHistoryRows.map((item) => (
                  <tr key={item.entryId}>
                    <td>{item.effectiveDate}</td>
                    <td>{item.eventType}</td>
                    <td>{item.description}</td>
                    <td>{item.documentName}</td>
                    <td className="download-cell">
                      <a href={item.documentUrl} download className="download-icon" aria-label={`Download ${item.documentName}`}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="history-pagination contract-history-pagination">
            <button
              className="page-btn nav prev"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="nav-label">Previous</span>
            </button>

            {(() => {
              const range = (start: number, end: number) =>
                Array.from({ length: end - start + 1 }, (_, i) => start + i);
              const getPageItems = (total: number, current: number) => {
                if (total <= 7) return range(1, total);
                const items: (number | string)[] = [];
                items.push(1);
                if (current > 4) items.push("left-ellipsis");
                const startPage = Math.max(2, current - 1);
                const endPage = Math.min(total - 1, current + 1);
                for (let p = startPage; p <= endPage; p++) items.push(p);
                if (current < total - 3) items.push("right-ellipsis");
                items.push(total);
                return items.filter((v, i, a) => a.indexOf(v) === i);
              };
              return getPageItems(totalHistoryPages, currentPage).map((item) =>
                typeof item === "number" ? (
                  <button
                    key={item}
                    className={`page-btn number ${currentPage === item ? "active" : ""}`}
                    onClick={() => setCurrentPage(item)}
                  >
                    {item}
                  </button>
                ) : (
                  <span key={String(item)} className="ellipsis">...</span>
                )
              );
            })()}

            <button
              className="page-btn nav next"
              aria-label="Next page"
              disabled={currentPage === totalHistoryPages}
              onClick={() => setCurrentPage((page) => Math.min(totalHistoryPages, page + 1))}
            >
              <span className="nav-label">Next</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
