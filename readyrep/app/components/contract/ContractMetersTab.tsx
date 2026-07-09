"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import styles from "../../../styles/contracts.module.css";

type MeterItem = {
  meterId: string;
  uan: string;
  ldc: string;
  utility: string;
  serviceAddress: string;
  status: string;
  startDate: string;
  stopDate: string;
  annualUsage: string;
};

interface Props {
  id: string;
}

export function ContractMetersTab({ id }: Props) {
  const [metersData, setMetersData] = useState<MeterItem[]>([]);
  const [metersLoading, setMetersLoading] = useState(false);
  const [metersError, setMetersError] = useState<string | null>(null);

  const [meterSearchQuery, setMeterSearchQuery] = useState("");
  const [meterRecordsPerPage, setMeterRecordsPerPage] = useState(10);
  const [meterPage, setMeterPage] = useState(1);

  useEffect(() => {
    const fetchMeters = async () => {
      try {
        setMetersLoading(true);
        setMetersError(null);
        const accessToken =
          sessionStorage.getItem("token") ??
          sessionStorage.getItem("accessToken") ??
          sessionStorage.getItem("bearerToken") ??
          "";
        const response = await axios.get(
          `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetMetersByContractId?contractId=${encodeURIComponent(id)}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const data = response.data;
        const list: MeterItem[] = Array.isArray(data)
          ? data
          : Array.isArray(data.meters)
          ? data.meters
          : [];
        setMetersData(list);
      } catch (err: unknown) {
        setMetersError(err instanceof Error ? err.message : "Failed to load meters");
      } finally {
        setMetersLoading(false);
      }
    };
    fetchMeters();
  }, [id]);

  const handleExportMetersCSV = () => {
    const headers = ["Meter ID", "UAN", "LDC", "Utility", "Service Address", "Status", "Start Date", "Stop Date", "Annual Usage"];
    const rows = metersData.map((item) => [
      item.meterId, item.uan, item.ldc, item.utility, item.serviceAddress,
      item.status, item.startDate, item.stopDate, item.annualUsage,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meters.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredMetersData = metersData.filter((item) => {
    const normalized = meterSearchQuery.toLowerCase();
    return (
      item.meterId.toLowerCase().includes(normalized) ||
      item.ldc.toLowerCase().includes(normalized) ||
      item.utility.toLowerCase().includes(normalized) ||
      item.serviceAddress.toLowerCase().includes(normalized)
    );
  });

  const totalMeterPages = Math.max(1, Math.ceil(filteredMetersData.length / meterRecordsPerPage));

  const visibleMeterRows = filteredMetersData.slice(
    (meterPage - 1) * meterRecordsPerPage,
    meterPage * meterRecordsPerPage
  );

  return (
    <div className={styles.metersPage}>
      <div className={styles.historyHeadingRow}>
        <h3 className={styles.sectionTitle}>METERS</h3>
        <button type="button" className={styles.exportButton} onClick={handleExportMetersCSV}>Export</button>
      </div>
      {metersLoading ? (
        <div className={styles.historyTableSection}><p className={styles.statusLoading}>Loading meters...</p></div>
      ) : metersError ? (
        <div className={styles.historyTableSection}><p className={styles.statusError}>{metersError}</p></div>
      ) : (
        <div className={styles.historyTableSection}>
          <div className={`${styles.historyControlsRow} ${styles.contractHistoryControlsRow}`}>
            <div className={styles.historySummaryText}>Total entries: {metersData.length}</div>
            <div className={`${styles.historyActions} ${styles.contractHistoryActions}`}>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.recordsSelectItem}`}>
                <label htmlFor="meter-records-per-page">Show records</label>
                <select
                  id="meter-records-per-page"
                  value={meterRecordsPerPage}
                  onChange={(event) => { setMeterRecordsPerPage(Number(event.target.value)); setMeterPage(1); }}
                >
                  {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                </select>
              </div>
              <div className={`${styles.historyActionItem} ${styles.contractHistoryActionItem} ${styles.contractSearchBox} ${styles.meterSearchBox}`}>
                <input
                  type="search"
                  placeholder="Search by meter ID"
                  value={meterSearchQuery}
                  onChange={(event) => { setMeterSearchQuery(event.target.value); setMeterPage(1); }}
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

          <div className={styles.contractHistoryTableContainer}>
            <table className={`${styles.contractHistoryTable} ${styles.metersTable}`}>
              <thead>
                <tr>
                  <th>METER ID</th>
                  <th>UAN</th>
                  <th>LDC</th>
                  <th>UTILITY</th>
                  <th>SERVICE ADDRESS</th>
                  <th>STATUS</th>
                  <th>START DATE</th>
                  <th>STOP DATE</th>
                  <th>ANNUAL USAGE</th>
                </tr>
              </thead>
              <tbody>
                {visibleMeterRows.map((item) => (
                  <tr key={item.meterId}>
                    <td>{item.meterId}</td>
                    <td>{item.uan}</td>
                    <td>{item.ldc}</td>
                    <td>{item.utility}</td>
                    <td>{item.serviceAddress}</td>
                    <td>
                      <span className={`${styles.meterStatusBadge} ${
                        item.status.toLowerCase() === "active" ? styles.meterActiveBadge :
                        item.status.toLowerCase() === "pending" ? styles.meterPendingBadge :
                        styles.meterInactiveBadge
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.startDate}</td>
                    <td>{item.stopDate}</td>
                    <td>{item.annualUsage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={`${styles.historyPagination} ${styles.contractHistoryPagination}`}>
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Previous page" disabled={meterPage === 1} onClick={() => setMeterPage((p) => Math.max(1, p - 1))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className={styles.navLabel}>Previous</span>
            </button>
            {(() => {
              const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i);
              const getPageItems = (total: number, current: number) => {
                if (total <= 7) return range(1, total);
                const items: (number | string)[] = [1];
                if (current > 4) items.push("le");
                const sp = Math.max(2, current - 1), ep = Math.min(total - 1, current + 1);
                for (let p = sp; p <= ep; p++) items.push(p);
                if (current < total - 3) items.push("re");
                items.push(total);
                return items.filter((v, i, a) => a.indexOf(v) === i);
              };
              return getPageItems(totalMeterPages, meterPage).map((item) =>
                typeof item === "number" ? (
                  <button key={`m-${item}`} className={`${styles.pageBtn} ${styles.number} ${meterPage === item ? styles.active : ""}`} onClick={() => setMeterPage(item)}>{item}</button>
                ) : (
                  <span key={String(item)} className={styles.ellipsis}>...</span>
                )
              );
            })()}
            <button className={`${styles.pageBtn} ${styles.nav}`} aria-label="Next page" disabled={meterPage === totalMeterPages} onClick={() => setMeterPage((p) => Math.min(totalMeterPages, p + 1))}>
              <span className={styles.navLabel}>Next</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
