"use client";

import { useMemo, useState } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { contracts } from "../data/contractsData";
import "../../../styles/contracts-module.css";

const ContractDetailsPage = ({ id }: { id: string }) => {
  const contract = contracts.find((c) => c.id === Number(id));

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
  const [activeTab, setActiveTab] = useState<"info" | "history" | "invoices">("invoices");

  if (!contract) return <p>Not found</p>;

  const chartData = useMemo(
    () => {
      const start = new Date(startDate);
      return contract.usage.map((value, index) => {
        const date = new Date(start.getFullYear(), start.getMonth(), index + 1);
        return {
          day: `${index + 1}`,
          date: date.toISOString().slice(0, 10),
          usage: value,
          blocked: 25,
          market: Number((value * 0.18 + 1.6).toFixed(1)),
          temperature: contract.temperature[index] ?? 0,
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

  const historyData = [
    {
      date: "8/1/2024",
      type: "Original Contract Executed",
      description: "Customer signed Fixed Price Energy Supply Agreement",
      document: "Energy Supply Agreement - Fixed Price",
    },
    {
      date: "8/1/2024",
      type: "Authorization Received",
      description: "Customer authorized BP to act on account",
      document: "Letter of Authorization (LOA)",
    },
    {
      date: "2/15/2025",
      type: "Contract Amendment",
      description: "Added new meter to existing agreement",
      document: "Amendment #1 - Meter Addition",
    },
    {
      date: "5/10/2025",
      type: "Contract Amendment",
      description: "Updated service address information",
      document: "Amendment #2 - Service Address Update",
    },
    {
      date: "8/1/2026",
      type: "Renewal Executed",
      description: "Customer renewed Fixed Price agreement for additional 24 months",
      document: "Renewal Amendment - Fixed Price 24 Month Term",
    },
  ];

  const invoiceData = [
    { id: "INV004", totalDue: "$496,000", date: "8/1/2025", pastDue: "$0", status: "DUE" },
    { id: "INV003", totalDue: "$238,920", date: "7/1/2025", pastDue: "$15,000", status: "DUE" },
    { id: "INV002", totalDue: "$412,750", date: "6/1/2025", pastDue: "$0", status: "DUE" },
    { id: "INV001", totalDue: "$598,300", date: "5/1/2025", pastDue: "$42,500", status: "OVERDUE" },
  ];

  const invoiceHistoryData = [
    { id: "INV004", date: "8/1/2025", totalDue: "$496,000", pastDue: "$0" },
    { id: "INV003", date: "7/1/2025", totalDue: "$238,920", pastDue: "$15,000" },
    { id: "INV002", date: "6/1/2025", totalDue: "$412,750", pastDue: "$0" },
    { id: "INV001", date: "5/1/2025", totalDue: "$598,300", pastDue: "$42,500" },
  ];

  const paymentData = [
    { id: "PAY04", invoiceId: "INV004", date: "8/1/2025", type: "ACH", amount: "$496,000" },
    { id: "PAY03", invoiceId: "INV003", date: "7/1/2025", type: "ACH", amount: "$496,000" },
    { id: "PAY02", invoiceId: "INV002", date: "6/1/2025", type: "ACH", amount: "$412,750" },
    { id: "PAY01", invoiceId: "INV001", date: "5/1/2025", type: "ACH", amount: "$496,000" },
  ];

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

  const filteredHistoryData = historyData.filter((item) => {
    const normalized = searchQuery.toLowerCase();
    return (
      item.date.includes(normalized) ||
      item.type.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.document.toLowerCase().includes(normalized)
    );
  });

  const totalHistoryPages = Math.max(1, Math.ceil(filteredHistoryData.length / recordsPerPage));

  const visibleHistoryRows = filteredHistoryData.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const filteredInvoiceData = invoiceData.filter((item) => {
    const normalized = invoiceSearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized);
  });

  const totalInvoicePages = Math.max(1, Math.ceil(filteredInvoiceData.length / invoiceRecordsPerPage));

  const visibleInvoiceRows = filteredInvoiceData.slice(
    (invoicePage - 1) * invoiceRecordsPerPage,
    invoicePage * invoiceRecordsPerPage
  );

  const filteredInvoiceHistoryData = invoiceHistoryData.filter((item) => {
    const normalized = invoiceHistorySearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized);
  });

  const totalInvoiceHistoryPages = Math.max(1, Math.ceil(filteredInvoiceHistoryData.length / invoiceHistoryRecordsPerPage));

  const visibleInvoiceHistoryRows = filteredInvoiceHistoryData.slice(
    (invoiceHistoryPage - 1) * invoiceHistoryRecordsPerPage,
    invoiceHistoryPage * invoiceHistoryRecordsPerPage
  );

  const filteredPaymentData = paymentData.filter((item) => {
    const normalized = paymentSearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized) || item.invoiceId.toLowerCase().includes(normalized);
  });

  const totalPaymentPages = Math.max(1, Math.ceil(filteredPaymentData.length / paymentRecordsPerPage));

  const visiblePaymentRows = filteredPaymentData.slice(
    (paymentPage - 1) * paymentRecordsPerPage,
    paymentPage * paymentRecordsPerPage
  );

  return (
    <div className="details-page">
      <div className="breadcrumb">Contract &gt; #{contract.id}</div>
      <h1 className="title">#{contract.id}</h1>

      <div className="tabs">
        <button className={`tab ${activeTab === "info" ? "active" : ""}`} onClick={() => setActiveTab("info")}>Contract Information</button>
        <button className={`tab ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}>Contract History</button>
        <button className={`tab ${activeTab === "invoices" ? "active" : ""}`} onClick={() => setActiveTab("invoices")}>Invoices</button>
      </div>

      {activeTab === "info" ? (
        <>
          <div className="info-card">
        <div>
          <p>Contract status</p>
          <b>{contract.status}</b>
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
        <h3 className="section-title">USAGE TREND</h3>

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

      <div className="chart-wrapper">
        <div className="chart-legends">
          <div className="chart-legend-item">
            <span className="legend-color-box usage" />
            Actual usage (MWh)
          </div>
          <div className="chart-legend-item">
            <span className="legend-color-box blocked" />
            Contracted / Blocked volume (MWh)
          </div>
          <div className="chart-legend-item">
            <span className="legend-color-box market" />
            Market / Index volume (MWh)
          </div>
          <div className="chart-legend-item">
            <span className="legend-color-box temp" />
            Average temperature (°F)
          </div>
        </div>

        <ResponsiveContainer width="100%" height={420}>
          <ComposedChart data={displayData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#475569", fontSize: 12 }}
              tickFormatter={(value) => `${value}M`}
              domain={[0, "dataMax + 4"]}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#7c3aed", fontSize: 12 }}
              tickFormatter={(value) => `${value}°F`}
              domain={["dataMin - 4", "dataMax + 4"]}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", backgroundColor: "#ffffff" }}
              formatter={(value, name) => {
                if (name === "Avg temperature") return [`${value}°F`, name];
                if (name === "Market / Index volume") return [`${value} MWh`, name];
                if (name === "Contracted / Blocked volume") return [`${value} MWh`, name];
                return [`${value} MWh`, name];
              }}
            />
            <Bar
              yAxisId="left"
              dataKey="usage"
              name="Actual usage"
              fill="#16a34a"
              radius={[8, 8, 0, 0]}
              barSize={16}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="blocked"
              name="Contracted / Blocked volume"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="market"
              name="Market / Index volume"
              stroke="#f97316"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="temperature"
              name="Avg temperature"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={{ r: 4, stroke: "#8b5cf6", strokeWidth: 2, fill: "#ffffff" }}
              strokeDasharray="3 3"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="summary">
        <div className="summary-card usage-card">
          <p>Total usage</p>
          <b>{totalUsage.toFixed(1)} MWh</b>
        </div>

        <div className="summary-card blocked-card">
          <p>Contracted / Blocked volume</p>
          <b>{blockedVolume.toFixed(1)} MWh</b>
        </div>

        <div className="summary-card market-card">
          <p>Market / Index volume</p>
          <b>{marketVolume.toFixed(1)} MWh</b>
        </div>

        <div className="summary-card coverage-card">
          <p>Contract coverage</p>
          <b className={coverage > 75 ? "coverage-positive" : "coverage-negative"}>
            {coverage.toFixed(1)}%
          </b>
        </div>
      </div>
    </>
  ) : activeTab === "history" ? (
    <div className="history-page">
      <div className="history-heading-row">
        <h3 className="section-title">CONTRACT HISTORY</h3>
        <button className="export-button">Export</button>
      </div>

      <div className="history-controls-row">
        <div className="history-summary-text">Total entries: {historyData.length}</div>
        <div className="history-actions">
          <div className="history-action-item">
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

          <div className="history-action-item search-box">
            <input
              type="search"
              placeholder="Search here..."
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setCurrentPage(1);
              }}
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>
      </div>

      <div className="table-container history-table-container">
        <table className="table history-table">
          <thead>
            <tr>
              <th>Effective date</th>
              <th>Event type</th>
              <th>Description</th>
              <th>Document</th>
              <th>Download</th>
            </tr>
          </thead>
          <tbody>
            {visibleHistoryRows.map((item) => (
              <tr key={`${item.date}-${item.type}`}>
                <td>{item.date}</td>
                <td>{item.type}</td>
                <td>{item.description}</td>
                <td>{item.document}</td>
                <td className="download-cell">
                  <span className="download-icon">
                    <img src="/Images/DownloadInvoice.svg" alt="Download" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="history-pagination">
        <button
          className="page-btn"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
        >
          Previous
        </button>

        {Array.from({ length: totalHistoryPages }, (_, index) => index + 1).map((page) => (
          <button
            key={page}
            className={`page-btn ${currentPage === page ? "active" : ""}`}
            onClick={() => setCurrentPage(page)}
          >
            {page}
          </button>
        ))}

        <button
          className="page-btn"
          disabled={currentPage === totalHistoryPages}
          onClick={() => setCurrentPage((page) => Math.min(totalHistoryPages, page + 1))}
        >
          Next
        </button>
      </div>
    </div>
  ) : activeTab === "invoices" ? (
    <div className="invoice-page">
      <h3 className="section-title">OUTSTANDING INVOICES</h3>
      <div className="history-controls-row">
        <div className="history-summary-text">Total entries: {filteredInvoiceData.length}</div>
        <div className="history-actions">
          <div className="history-action-item">
            <label htmlFor="invoice-records-per-page">Show records</label>
            <select
              id="invoice-records-per-page"
              value={invoiceRecordsPerPage}
              onChange={(event) => {
                setInvoiceRecordsPerPage(Number(event.target.value));
                setInvoicePage(1);
              }}
            >
              {[5, 10, 20].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="history-action-item search-box">
            <input
              type="search"
              placeholder="Search by invoice ID"
              value={invoiceSearchQuery}
              onChange={(event) => {
                setInvoiceSearchQuery(event.target.value);
                setInvoicePage(1);
              }}
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>
      </div>

      <div className="table-container history-table-container">
        <table className="table history-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Total Due</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
              <th>Pay</th>
            </tr>
          </thead>
          <tbody>
            {visibleInvoiceRows.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.totalDue}</td>
                <td>{item.date}</td>
                <td>
                  <span className={`status-badge ${item.status === "OVERDUE" ? "overdue-badge" : "due-badge"}`}>
                    {item.status}
                  </span>
                </td>
                <td className="download-cell">
                  <span className="download-icon">
                    <img src="/Images/DownloadInvoice.svg" alt="Download" />
                  </span>
                </td>
                <td>
                  <button className="pay-button">Pay</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="history-pagination">
        <button
          className="page-btn"
          disabled={invoicePage === 1}
          onClick={() => setInvoicePage((page) => Math.max(1, page - 1))}
        >
          Previous
        </button>
        {Array.from({ length: totalInvoicePages }, (_, index) => index + 1).map((page) => (
          <button
            key={page}
            className={`page-btn ${invoicePage === page ? "active" : ""}`}
            onClick={() => setInvoicePage(page)}
          >
            {page}
          </button>
        ))}
        <button
          className="page-btn"
          disabled={invoicePage === totalInvoicePages}
          onClick={() => setInvoicePage((page) => Math.min(totalInvoicePages, page + 1))}
        >
          Next
        </button>
      </div>

      <h3 className="section-title">INVOICE HISTORY</h3>
      <div className="history-controls-row">
        <div className="history-summary-text">Total entries: {invoiceHistoryData.length}</div>
        <div className="history-actions">
          <div className="history-action-item">
            <label htmlFor="invoice-history-records-per-page">Show records</label>
            <select
              id="invoice-history-records-per-page"
              value={invoiceHistoryRecordsPerPage}
              onChange={(event) => {
                setInvoiceHistoryRecordsPerPage(Number(event.target.value));
                setInvoiceHistoryPage(1);
              }}
            >
              {[5, 10, 20].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="history-action-item search-box">
            <input
              type="search"
              placeholder="Search by invoice ID"
              value={invoiceHistorySearchQuery}
              onChange={(event) => {
                setInvoiceHistorySearchQuery(event.target.value);
                setInvoiceHistoryPage(1);
              }}
            />
            <span className="search-icon">🔍</span>
          </div>
          <button className="export-button">Export</button>
        </div>
      </div>

      <div className="table-container history-table-container">
        <table className="table history-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Date</th>
              <th>Total Due</th>
              <th>Past Due</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleInvoiceHistoryRows.map((item) => (
              <tr key={`${item.id}-history`}>
                <td>{item.id}</td>
                <td>{item.date}</td>
                <td>{item.totalDue}</td>
                <td>{item.pastDue}</td>
                <td className="download-cell">
                  <span className="download-icon">
                    <img src="/Images/DownloadInvoice.svg" alt="Download" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="history-pagination">
        <button
          className="page-btn"
          disabled={invoiceHistoryPage === 1}
          onClick={() => setInvoiceHistoryPage((page) => Math.max(1, page - 1))}
        >
          Previous
        </button>
        {Array.from({ length: totalInvoiceHistoryPages }, (_, index) => index + 1).map((page) => (
          <button
            key={`inv-hist-${page}`}
            className={`page-btn ${invoiceHistoryPage === page ? "active" : ""}`}
            onClick={() => setInvoiceHistoryPage(page)}
          >
            {page}
          </button>
        ))}
        <button
          className="page-btn"
          disabled={invoiceHistoryPage === totalInvoiceHistoryPages}
          onClick={() => setInvoiceHistoryPage((page) => Math.min(totalInvoiceHistoryPages, page + 1))}
        >
          Next
        </button>
      </div>

      <h3 className="section-title">PAYMENT HISTORY</h3>
      <div className="history-controls-row">
        <div className="history-summary-text">Total entries: {filteredPaymentData.length}</div>
        <div className="history-actions">
          <div className="history-action-item">
            <label htmlFor="payment-records-per-page">Show records</label>
            <select
              id="payment-records-per-page"
              value={paymentRecordsPerPage}
              onChange={(event) => {
                setPaymentRecordsPerPage(Number(event.target.value));
                setPaymentPage(1);
              }}
            >
              {[5, 10, 20].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="history-action-item search-box">
            <input
              type="search"
              placeholder="Search by payment ID"
              value={paymentSearchQuery}
              onChange={(event) => {
                setPaymentSearchQuery(event.target.value);
                setPaymentPage(1);
              }}
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>
      </div>

      <div className="table-container history-table-container">
        <table className="table history-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Invoice ID</th>
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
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

      <div className="history-pagination">
        <button
          className="page-btn"
          disabled={paymentPage === 1}
          onClick={() => setPaymentPage((page) => Math.max(1, page - 1))}
        >
          Previous
        </button>
        {Array.from({ length: totalPaymentPages }, (_, index) => index + 1).map((page) => (
          <button
            key={`pay-${page}`}
            className={`page-btn ${paymentPage === page ? "active" : ""}`}
            onClick={() => setPaymentPage(page)}
          >
            {page}
          </button>
        ))}
        <button
          className="page-btn"
          disabled={paymentPage === totalPaymentPages}
          onClick={() => setPaymentPage((page) => Math.min(totalPaymentPages, page + 1))}
        >
          Next
        </button>
      </div>
    </div>
  ) : (
    <div className="empty-placeholder">
      <h3>Invoices</h3>
      <p>Invoices content will appear here.</p>
    </div>
  )}
    </div>
  );
};

export default ContractDetailsPage;
