"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import SkeletonCard from "../ui/skeleton-card";
import InvoiceDetailModal, { InvoiceDetail } from "./InvoiceDetailModal";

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
import {
  ComposedChart,
  Bar,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { contracts } from "../data/contractsData";
import { getEffectiveStatus } from "../data/contractsData";
import "../../../styles/contracts-module.css";

const ContractDetailsPage = ({ id }: { id: string }) => {
  // Try exact match first; fall back to a dummy contract mapped by modulo so
  // API-sourced IDs (e.g. 2453) that aren't in the static dataset still render.
  const contract =
    contracts.find((c) => c.id === Number(id)) ??
    contracts[Math.abs(Number(id)) % contracts.length];

  const formatToInputDate = (value: string | undefined) => {
    const parsed = value ? new Date(value) : null;
    return parsed && !isNaN(parsed.getTime())
      ? parsed.toISOString().slice(0, 10)
      : "2025-08-01";
  };

  const meterOptions = useMemo(
    () => Array.from({ length: contract?.meterCount ?? 1 }, (_, index) => `0031386${index + 7}`),
    [contract?.meterCount]
  );

  const [meter, setMeter] = useState(() => meterOptions[0] ?? "00313867");
  const [startDate, setStartDate] = useState(() => formatToInputDate(contract?.startDate));
  const [endDate, setEndDate] = useState(() => formatToInputDate(contract?.endDate));
  const [activeTab, setActiveTab] = useState<"info" | "history" | "invoices" | "meters">("invoices");
  const [showActualUsage, setShowActualUsage] = useState(true);
  const [showContractedVolume, setShowContractedVolume] = useState(true);
  const [showMarketVolume, setShowMarketVolume] = useState(true);
  const [showTemperature, setShowTemperature] = useState(true);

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

  type HistoryItem = {
    entryId: string;
    effectiveDate: string;
    eventType: string;
    description: string;
    documentName: string;
    documentUrl: string;
  };

  const [metersData, setMetersData] = useState<MeterItem[]>([]);
  const [metersLoading, setMetersLoading] = useState(false);
  const [metersError, setMetersError] = useState<string | null>(null);

  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== "meters") return;
    const fetchMeters = async () => {
      try {
        setMetersLoading(true);
        setMetersError(null);
        const res = await fetch(`/api/meters-by-contract?contractId=${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error(`Failed to fetch meters (${res.status})`);
        const data = await res.json();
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
  }, [activeTab, id]);

  useEffect(() => {
    if (activeTab !== "history") return;
    const fetchHistory = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError(null);
        const res = await fetch(
          `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetContractHistory?contractId=${encodeURIComponent(id)}`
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
  }, [activeTab, id]);

  if (!contract) return <p>Not found</p>;

  const chartData = useMemo(
    () => {
      const start = new Date(startDate);
      return (contract.usage ?? []).map((value, index) => {
        const date = new Date(start.getFullYear(), start.getMonth(), index + 1);
        return {
          day: `${index + 1}`,
          date: date.toISOString().slice(0, 10),
          usage: value,
          blocked: Number((value * 0.775).toFixed(1)),
          market: Number((value * 0.18 + 1.6).toFixed(1)),
          temperature: contract.temperature?.[index] ?? 0,
        };
      });
    },
    [contract, startDate]
  );

  const filteredChartData = useMemo(
    () =>
      chartData.filter((dataPoint) => {
        const pointDate = new Date(dataPoint.date).getTime();
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        return pointDate >= start && pointDate <= end;
      }),
    [chartData, startDate, endDate]
  );

  const displayData = filteredChartData.length ? filteredChartData : chartData;

  const totalUsage = useMemo(
    () => displayData.reduce((sum, current) => sum + current.usage, 0),
    [displayData]
  );

  const blockedVolume = useMemo(() => totalUsage * 0.775, [totalUsage]);
  const marketVolume = useMemo(() => totalUsage - blockedVolume, [totalUsage, blockedVolume]);
  const coverage = useMemo(
    () => (totalUsage ? (blockedVolume / totalUsage) * 100 : 0),
    [totalUsage, blockedVolume]
  );
  const contractedDailyVolume = useMemo(
    () => (displayData.length ? blockedVolume / displayData.length : 0),
    [blockedVolume, displayData.length]
  );

  const chartHeight = 410;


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

  const handleViewInvoice = async (invoiceId: string) => {
    setInvoiceDetailOpen(true);
    setInvoiceDetail(null);
    setInvoiceDetailLoading(true);
    setInvoiceDetailError(null);
    try {
      const accessToken = sessionStorage.getItem("accessToken");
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
      const accessToken = sessionStorage.getItem("accessToken");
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

  const [searchQuery, setSearchQuery] = useState("");
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const [invoiceRecordsPerPage, setInvoiceRecordsPerPage] = useState(10);
  const [invoicePage, setInvoicePage] = useState(1);
  const [invoiceHistorySearchQuery, setInvoiceHistorySearchQuery] = useState("");
  const [invoiceHistoryRecordsPerPage, setInvoiceHistoryRecordsPerPage] = useState(10);
  const [invoiceHistoryPage, setInvoiceHistoryPage] = useState(1);
  const [paymentSearchQuery, setPaymentSearchQuery] = useState("");
  const [paymentRecordsPerPage, setPaymentRecordsPerPage] = useState(10);
  const [paymentPage, setPaymentPage] = useState(1);
  const [meterSearchQuery, setMeterSearchQuery] = useState("");
  const [meterRecordsPerPage, setMeterRecordsPerPage] = useState(10);
  const [meterPage, setMeterPage] = useState(1);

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

  const filteredInvoiceData = outstandingInvoices.filter((item) => {
    const normalized = invoiceSearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized);
  });

  const totalInvoicePages = Math.max(1, Math.ceil(filteredInvoiceData.length / invoiceRecordsPerPage));

  const visibleInvoiceRows = filteredInvoiceData.slice(
    (invoicePage - 1) * invoiceRecordsPerPage,
    invoicePage * invoiceRecordsPerPage
  );

  const filteredInvoiceHistoryData = invoiceHistory.filter((item) => {
    const normalized = invoiceHistorySearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized);
  });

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

  return (
    <>
    <div className="details-page">
      <div className="breadcrumb"><Link href="/contracts" className="breadcrumb-link">Contract</Link> &gt; #{contract.id}</div>
      <h1 className="title">#{contract.id}</h1>

      <div className="tabs">
        <button className={`tab ${activeTab === "info" ? "active" : ""}`} onClick={() => setActiveTab("info")}>Contract Information</button>
        <button className={`tab ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}>Contract History</button>
        <button className={`tab ${activeTab === "invoices" ? "active" : ""}`} onClick={() => setActiveTab("invoices")}>Invoices</button>
        <button className={`tab ${activeTab === "meters" ? "active" : ""}`} onClick={() => setActiveTab("meters")}>Meters</button>
      </div>

      {activeTab === "info" ? (
        <>
          <div className="info-card">
            <div>
              <p>Contract status</p>
              <b>{getEffectiveStatus(contract.id, contract.status)}</b>
            </div>

            <div>
              <p>Product type</p>
              <b>{contract.type}</b>
            </div>

            <div>
              <p>Contract term</p>
              <b>{contract.term}</b>
            </div>

            <div>
              <p>Start date</p>
              <b>{contract.startDate}</b>
            </div>

            <div>
              <p>End date</p>
              <b>{contract.endDate}</b>
            </div>

            <div>
              <p>Days remaining</p>
              <b>{contract.daysRemaining} Days</b>
            </div>

            <div>
              <p>Utility</p>
              <b>{contract.utility}</b>
            </div>

            <div>
              <p>Number of meters</p>
              <b>{contract.meterCount}</b>
            </div>
          </div>

          <div className="chart-header">
            <h3 className="section-title usage-trend-title">USAGE TREND</h3>

            <div className="chart-filters">
              <div className="filter-group">
                <label className="filter-label" htmlFor="meter-select">
                  Meter
                </label>
                <select id="meter-select" value={meter} onChange={(event) => setMeter(event.target.value)}>
                  {meterOptions.map((meterNumber) => (
                    <option key={meterNumber} value={meterNumber}>
                      {meterNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label" htmlFor="start-date">
                  Start date
                </label>
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>

              <div className="filter-group">
                <label className="filter-label" htmlFor="end-date">
                  End date
                </label>
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="usage-meter-layout">
            <div className="chart-wrapper">
              <div className="chart-legends">
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Actual usage"
                  onClick={() => setShowActualUsage((prev) => !prev)}
                  className={`trend-toggle ${showActualUsage ? "is-on trend-toggle-actual" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Actual usage (MWh)
                <span className="legend-color-box usage" />
              </div>
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Contracted and blocked volume"
                  onClick={() => setShowContractedVolume((prev) => !prev)}
                  className={`trend-toggle ${showContractedVolume ? "is-on trend-toggle-blocked" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Contracted / Blocked volume (MWh)
                <span className="legend-color-box blocked" />
              </div>
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Market and index volume"
                  onClick={() => setShowMarketVolume((prev) => !prev)}
                  className={`trend-toggle ${showMarketVolume ? "is-on trend-toggle-market" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Market / Index volume (MWh)
                <span className="legend-color-box market" />
              </div>
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Average temperature"
                  onClick={() => setShowTemperature((prev) => !prev)}
                  className={`trend-toggle ${showTemperature ? "is-on trend-toggle-temp" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Average temperature (°F)
                <span className="legend-color-box temp" />
              </div>
              </div>

              <div className="usage-trend-plot-area">
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <ComposedChart data={displayData} margin={{ top: 10, right: 20, left: 6, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#52525b", fontSize: 12 }}
                    />
                  <YAxis
                    yAxisId="left"
                    tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#71717a", fontSize: 12 }}
                    tickFormatter={(value) => `${value}MWh`}
                    domain={[0, "dataMax + 4"]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#8b5cf6", fontSize: 12 }}
                    tickFormatter={(value) => `${value}°F`}
                    domain={["dataMin - 4", "dataMax + 4"]}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", backgroundColor: "#ffffff" }}
                    labelStyle={{ color: "#111827", fontWeight: 700 }}
                    itemStyle={{ color: "#111827" }}
                    formatter={(value, name) => {
                      if (name === "Avg temperature") return [`${value}°F`, name];
                      if (name === "Market / Index volume") return [`${value} MWh`, name];
                      if (name === "Contracted / Blocked volume") return [`${value} MWh`, name];
                      return [`${value} MWh`, name];
                    }}
                  />
                  {showContractedVolume ? (
                    <ReferenceLine
                      yAxisId="left"
                      y={contractedDailyVolume}
                      stroke="#38bdf8"
                      strokeWidth={2}
                      strokeDasharray="6 6"
                      ifOverflow="visible"
                    />
                  ) : null}
                  {showActualUsage ? (
                    <Bar
                      yAxisId="left"
                      dataKey="usage"
                      name="Actual usage"
                      fill="#16a34a"
                      radius={[0, 0, 0, 0]}
                      barSize={18}
                    />
                  ) : null}
                  {showMarketVolume ? (
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="market"
                      name="Market / Index volume"
                      stroke="#f97316"
                      strokeWidth={2}
                      dot={false}
                    />
                  ) : null}
                    {showTemperature ? (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="temperature"
                        name="Avg temperature"
                        stroke="#8b5cf6"
                        strokeWidth={2.5}
                        dot={{ r: 4.5, stroke: "#8b5cf6", strokeWidth: 2, fill: "#ffffff" }}
                        strokeDasharray="4 4"
                      />
                    ) : null}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="summary">
              <div className="summary-card usage-card">
                <p>Total usage</p>
                <b>{totalUsage.toFixed(1)} <span>MWh</span></b>
              </div>

              <div className="summary-card blocked-card">
                <p>Contracted / Blocked volume</p>
                <b>{blockedVolume.toFixed(1)} <span>MWh</span></b>
              </div>

              <div className="summary-card market-card">
                <p>Market / Index volume</p>
                <b>{marketVolume.toFixed(1)} <span>MWh</span></b>
              </div>

              <div className="summary-card coverage-card">
                <p>Contract coverage</p>
                <b className={coverage > 75 ? "coverage-positive" : "coverage-negative"}>
                  {coverage.toFixed(1)}<span>%</span>
                </b>
              </div>
            </div>
          </div>
        </>
      ) : activeTab === "history" ? (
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
                      <option key={value} value={value}>
                        {value}
                      </option>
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
                      EVENT TYPE <span className="sort-marker" aria-hidden="true">↕</span>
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
                    <span key={String(item)} className="ellipsis">
                      ...
                    </span>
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
      ) : activeTab === "invoices" ? (
        <div className="invoice-page">

          {/* ── OUTSTANDING INVOICES ── */}
          <h3 className="invoice-section-title">OUTSTANDING INVOICES</h3>
          <div className="history-table-section">
            {outstandingError && <p style={{ color: "red", marginBottom: "8px" }}>{outstandingError}</p>}
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {outstandingLoading ? "—" : filteredInvoiceData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="invoice-records-per-page">Show records</label>
                  <select
                    id="invoice-records-per-page"
                    value={invoiceRecordsPerPage}
                    onChange={(event) => { setInvoiceRecordsPerPage(Number(event.target.value)); setInvoicePage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box">
                  <input
                    type="search"
                    placeholder="Search by invoice ID"
                    value={invoiceSearchQuery}
                    onChange={(event) => { setInvoiceSearchQuery(event.target.value); setInvoicePage(1); }}
                  />
                  {/* <span className="search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span> */}
                </div>
              </div>
            </div>

            {outstandingLoading ? (
              <div style={{ marginTop: 12 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonCard key={`inv-sk-${i}`} height={44} />
                ))}
              </div>
            ) : (
            <div className="contract-history-table-container">
              <table className="contract-history-table invoice-outstanding-table">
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
                        <span className={`invoice-status-badge ${item.status === "OVERDUE" ? "invoice-overdue-badge" : "invoice-due-badge"}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div className="invoice-action-cell">
                          <button type="button" className="invoice-icon-btn" aria-label="View invoice" onClick={() => handleViewInvoice(item.id)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </button>
                          <button type="button" className="invoice-icon-btn" aria-label="Download invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                              <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      <td className="invoice-pay-cell">
                        <button type="button" className="pay-btn">Pay</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={invoicePage === 1} onClick={() => setInvoicePage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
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
                return getPageItems(totalInvoicePages, invoicePage).map((item) =>
                  typeof item === "number" ? (
                    <button key={item} className={`page-btn number ${invoicePage === item ? "active" : ""}`} onClick={() => setInvoicePage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={invoicePage === totalInvoicePages} onClick={() => setInvoicePage((p) => Math.min(totalInvoicePages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

          {/* ── INVOICE HISTORY ── */}
          <h3 className="invoice-section-title">INVOICE HISTORY</h3>
          <div className="history-table-section">
            {invoiceHistoryError && <p style={{ color: "red", marginBottom: "8px" }}>{invoiceHistoryError}</p>}
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {invoiceHistoryLoading ? "—" : filteredInvoiceHistoryData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="invoice-history-records-per-page">Show records</label>
                  <select
                    id="invoice-history-records-per-page"
                    value={invoiceHistoryRecordsPerPage}
                    onChange={(event) => { setInvoiceHistoryRecordsPerPage(Number(event.target.value)); setInvoiceHistoryPage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box">
                  <input
                    type="search"
                    placeholder="Search by invoice ID"
                    value={invoiceHistorySearchQuery}
                    onChange={(event) => { setInvoiceHistorySearchQuery(event.target.value); setInvoiceHistoryPage(1); }}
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

            {invoiceHistoryLoading ? (
              <div style={{ marginTop: 12 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonCard key={`ih-sk-${i}`} height={44} />
                ))}
              </div>
            ) : (
            <div className="contract-history-table-container">
              <table className="contract-history-table invoice-history-table">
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
                        <div className="invoice-action-cell">
                          <button type="button" className="invoice-icon-btn" aria-label="View invoice" onClick={() => handleViewInvoice(item.id)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </button>
                          <button type="button" className="invoice-icon-btn" aria-label="Download invoice">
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

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={invoiceHistoryPage === 1} onClick={() => setInvoiceHistoryPage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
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
                return getPageItems(totalInvoiceHistoryPages, invoiceHistoryPage).map((item) =>
                  typeof item === "number" ? (
                    <button key={`ih-${item}`} className={`page-btn number ${invoiceHistoryPage === item ? "active" : ""}`} onClick={() => setInvoiceHistoryPage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={invoiceHistoryPage === totalInvoiceHistoryPages} onClick={() => setInvoiceHistoryPage((p) => Math.min(totalInvoiceHistoryPages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

          {/* ── PAYMENT HISTORY ── */}
          <h3 className="invoice-section-title">PAYMENT HISTORY</h3>
          <div className="history-table-section">
            {paymentHistoryError && <p style={{ color: "red", marginBottom: "8px" }}>{paymentHistoryError}</p>}
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {paymentHistoryLoading ? "—" : filteredPaymentData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="payment-records-per-page">Show records</label>
                  <select
                    id="payment-records-per-page"
                    value={paymentRecordsPerPage}
                    onChange={(event) => { setPaymentRecordsPerPage(Number(event.target.value)); setPaymentPage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box">
                  <input
                    type="search"
                    placeholder="Search by payment ID"
                    value={paymentSearchQuery}
                    onChange={(event) => { setPaymentSearchQuery(event.target.value); setPaymentPage(1); }}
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

            {paymentHistoryLoading ? (
              <div style={{ marginTop: 12 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonCard key={`pay-sk-${i}`} height={44} />
                ))}
              </div>
            ) : (
            <div className="contract-history-table-container">
              <table className="contract-history-table invoice-payment-table">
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

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={paymentPage === 1} onClick={() => setPaymentPage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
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
                return getPageItems(totalPaymentPages, paymentPage).map((item) =>
                  typeof item === "number" ? (
                    <button key={`pay-${item}`} className={`page-btn number ${paymentPage === item ? "active" : ""}`} onClick={() => setPaymentPage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={paymentPage === totalPaymentPages} onClick={() => setPaymentPage((p) => Math.min(totalPaymentPages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

        </div>
      ) : activeTab === "meters" ? (
        <div className="meters-page">
          <div className="history-heading-row">
            <h3 className="section-title">METERS</h3>
            <button type="button" className="export-button" onClick={handleExportMetersCSV}>Export</button>
          </div>
          {metersLoading ? (
            <div className="history-table-section" style={{ padding: "24px", textAlign: "center", color: "#6b7280" }}>Loading meters...</div>
          ) : metersError ? (
            <div className="history-table-section" style={{ padding: "24px", textAlign: "center", color: "#ef4444" }}>{metersError}</div>
          ) : (
          <div className="history-table-section">
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {metersData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="meter-records-per-page">Show records</label>
                  <select
                    id="meter-records-per-page"
                    value={meterRecordsPerPage}
                    onChange={(event) => { setMeterRecordsPerPage(Number(event.target.value)); setMeterPage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box meter-search-box">
                  <input
                    type="search"
                    placeholder="Search by meter ID"
                    value={meterSearchQuery}
                    onChange={(event) => { setMeterSearchQuery(event.target.value); setMeterPage(1); }}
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

            <div className="contract-history-table-container">
              <table className="contract-history-table meters-table">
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
                        <span className={`meter-status-badge meter-${item.status.toLowerCase()}-badge`}>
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

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={meterPage === 1} onClick={() => setMeterPage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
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
                    <button key={`m-${item}`} className={`page-btn number ${meterPage === item ? "active" : ""}`} onClick={() => setMeterPage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={meterPage === totalMeterPages} onClick={() => setMeterPage((p) => Math.min(totalMeterPages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>
          )}
        </div>
      ) : (
        <div className="empty-placeholder">
          <h3>Invoices</h3>
          <p>Invoices content will appear here.</p>
        </div>
      )}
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
};

export default ContractDetailsPage;
