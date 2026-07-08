"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import styles from "../../../styles/renewals.module.css";
import {
  getRenewalSummary,
  getRenewalContracts,
  getRenewalAddresses,
  getQuotesByContractId,
  getQuoteDetail,
  type RenewalSummary,
  type RenewalContract,
  type RenewalQuote,
  type RenewalQuoteDetail,
} from "../../../services/renewals-service";

// ─── Types ────────────────────────────────────────────────────────────────────
interface QuoteModalData {
  quoteId: string; requestedOn: string;
  companyName: string; contractId: string; serviceAddress: string;
  productType: string; contactTerm: string; meterCount: number;
  startDate: string; endDate: string; daysRemaining: string;
  planName: string; pricePerMWh: number;
  rateType: string; baseCharge: string; brokerMargin: string;
  finalRate: string; validTill: string;
}

// ─── Static modal detail data (supplementary details not in quote API) ────────
const QUOTE_MODAL_DATA: Record<string, QuoteModalData> = {
  "QT-10033": { quoteId:"QT-10033", requestedOn:"5/10/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10293", serviceAddress:"456 Oak Street, Dallas, TX 75201", productType:"Fixed", contactTerm:"36 Month", meterCount:5, startDate:"6/4/2024", endDate:"7/10/2026", daysRemaining:"10 Days", planName:"24 Month Plan", pricePerMWh:62.45, rateType:"Fixed", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$62.475 / MWh", validTill:"7 July, 2026" },
  "QT-10019": { quoteId:"QT-10019", requestedOn:"5/10/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10293", serviceAddress:"456 Oak Street, Dallas, TX 75201", productType:"Fixed", contactTerm:"24 Month", meterCount:5, startDate:"6/4/2024", endDate:"7/10/2026", daysRemaining:"10 Days", planName:"24 Month Plan", pricePerMWh:61.10, rateType:"Fixed", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$61.125 / MWh", validTill:"7 July, 2026" },
  "QT-10005": { quoteId:"QT-10005", requestedOn:"4/25/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10293", serviceAddress:"456 Oak Street, Dallas, TX 75201", productType:"Fixed", contactTerm:"18 Month", meterCount:5, startDate:"6/4/2024", endDate:"7/10/2026", daysRemaining:"10 Days", planName:"18 Month Plan", pricePerMWh:63.80, rateType:"Fixed", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$63.825 / MWh", validTill:"7 July, 2026" },
  "QT-10030": { quoteId:"QT-10030", requestedOn:"5/8/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10292", serviceAddress:"321 Birch Lane, Austin, TX 78701", productType:"Fixed", contactTerm:"24 Month", meterCount:3, startDate:"6/15/2024", endDate:"6/15/2026", daysRemaining:"15 Days", planName:"24 Month Plan", pricePerMWh:60.50, rateType:"Fixed", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$60.525 / MWh", validTill:"7 July, 2026" },
  "QT-10022": { quoteId:"QT-10022", requestedOn:"4/20/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10292", serviceAddress:"321 Birch Lane, Austin, TX 78701", productType:"Market Index", contactTerm:"12 Month", meterCount:3, startDate:"6/15/2024", endDate:"6/15/2026", daysRemaining:"15 Days", planName:"12 Month Plan", pricePerMWh:59.80, rateType:"Index", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$59.825 / MWh", validTill:"7 July, 2026" },
  "QT-10025": { quoteId:"QT-10025", requestedOn:"5/1/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10290", serviceAddress:"123 Maplewood Avenue, San Antonio, TX 78201", productType:"Fixed", contactTerm:"36 Month", meterCount:4, startDate:"6/20/2024", endDate:"6/20/2026", daysRemaining:"30 Days", planName:"36 Month Plan", pricePerMWh:58.90, rateType:"Fixed", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$58.925 / MWh", validTill:"7 July, 2026" },
  "QT-10018": { quoteId:"QT-10018", requestedOn:"4/15/2026", companyName:"Acme Manufacturing Ltd.", contractId:"CID-10290", serviceAddress:"123 Maplewood Avenue, San Antonio, TX 78201", productType:"Market Index", contactTerm:"24 Month", meterCount:4, startDate:"6/20/2024", endDate:"6/20/2026", daysRemaining:"30 Days", planName:"24 Month Plan", pricePerMWh:60.20, rateType:"Index", baseCharge:"$5/month", brokerMargin:"$.025", finalRate:"$60.225 / MWh", validTill:"7 July, 2026" },
};

// Build a modal object from API quote + contract context (fallback for unknown quotes)
function buildModalFromApi(
  q: RenewalQuote,
  contract: RenewalContract
): QuoteModalData {
  return {
    quoteId: q.quoteId,
    requestedOn: q.requestedOn,
    companyName: "—",
    contractId: contract.contractId,
    serviceAddress: contract.serviceAddress,
    productType: q.requestedPlan,
    contactTerm: `${q.termLength} Month`,
    meterCount: 0,
    startDate: "—",
    endDate: contract.endDate,
    daysRemaining: `${contract.daysRemaining} Days`,
    planName: `${q.termLength} Month Plan`,
    pricePerMWh: q.quotedPrice,
    rateType: q.requestedPlan.toLowerCase().includes("index") ? "Index" : "Fixed",
    baseCharge: "$5/month",
    brokerMargin: "$.025",
    finalRate: `$${(q.quotedPrice + 0.025).toFixed(3)} / MWh`,
    validTill: "—",
  };
}

// Map GetRenewalQuoteDetail API response to QuoteModalData
function mapDetailToModal(d: RenewalQuoteDetail): QuoteModalData {
  return {
    quoteId: d.quoteId,
    requestedOn: d.requestedOn,
    companyName: d.companyName,
    contractId: d.contractId,
    serviceAddress: d.serviceAddress,
    productType: d.productType,
    contactTerm: d.contactTerm,
    meterCount: d.meterCount,
    startDate: d.startDate,
    endDate: d.endDate,
    daysRemaining: `${d.daysRemaining} Days`,
    planName: `${d.planTermMonths} Month Plan`,
    pricePerMWh: d.quotedPrice,
    rateType: d.rateType,
    baseCharge: `$${d.baseCharge}/${d.baseChargeUnit}`,
    brokerMargin: `$${d.brokerMargin}`,
    finalRate: `$${d.finalRate} / MWh`,
    validTill: d.quoteValidTill,
  };
}

// ─── Quote Detail Modal ───────────────────────────────────────────────────────
function QuoteDetailModal({ data, onClose }: { data: QuoteModalData; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Review Renewal Request</h2>
          <button className={styles.modalCloseX} onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Quote ID row */}
        <div className={styles.modalQuoteRow}>
          <div>
            <div className={styles.modalMetaLabel}>Quote ID</div>
            <div className={styles.modalMetaValue}>{data.quoteId}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className={styles.modalMetaLabel}>Requested On</div>
            <div className={styles.modalMetaValue}>{data.requestedOn}</div>
          </div>
        </div>

        {/* Contract info card */}
        <div className={styles.modalContractCard}>
          <div className={styles.modalContractTop}>
            <div>
              <span className={styles.renewalBadge}>RENEWAL</span>
              <div className={styles.modalCompanyName}>{data.companyName}</div>
              <div className={styles.modalContractIdText}>{data.contractId}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className={styles.modalMetaLabel}>Service Address</div>
              <div className={styles.modalAddressValue}>{data.serviceAddress}</div>
            </div>
          </div>
          <div className={styles.modalDashedDivider} />
          <div className={styles.modalInfoGrid}>
            <div><div className={styles.modalMetaLabel}>Product type</div><div className={styles.modalInfoValue}>{data.productType}</div></div>
            <div><div className={styles.modalMetaLabel}>Contact term</div><div className={styles.modalInfoValue}>{data.contactTerm}</div></div>
            <div><div className={styles.modalMetaLabel}>Meter count</div><div className={styles.modalInfoValue}>{data.meterCount}</div></div>
          </div>
          <div className={styles.modalInfoGrid} style={{ marginTop: 14 }}>
            <div><div className={styles.modalMetaLabel}>Start date</div><div className={styles.modalInfoValue}>{data.startDate}</div></div>
            <div><div className={styles.modalMetaLabel}>End date</div><div className={styles.modalInfoValue}>{data.endDate}</div></div>
            <div><div className={styles.modalMetaLabel}>Days remaining</div><div className={styles.modalInfoValue}>{data.daysRemaining}</div></div>
          </div>
        </div>

        {/* Pricing card */}
        <div className={styles.modalPricingCard}>
          <div className={styles.modalPricingHeader}>
            <span className={styles.modalPlanName}>{data.planName}</span>
            <span className={styles.modalPrice}>
              <span className={styles.modalPriceBig}>${data.pricePerMWh.toFixed(2)}</span>
              <span className={styles.modalPriceUnit}>&thinsp;/ MWh</span>
            </span>
          </div>
          <div className={styles.modalPricingDivider} />
          <div className={styles.modalPricingRow}>
            <span className={styles.modalPricingLabel}>Rate Type</span>
            <span className={styles.modalPricingVal}>{data.rateType}</span>
          </div>
          <div className={styles.modalPricingDivider} />
          <div className={styles.modalPricingRow}>
            <span className={styles.modalPricingLabel}>Base Charge</span>
            <span className={styles.modalPricingVal}>{data.baseCharge}</span>
          </div>
          <div className={styles.modalPricingDivider} />
          <div className={styles.modalPricingRow}>
            <span className={styles.modalPricingLabel}>Broker Margin</span>
            <span className={styles.modalPricingVal}>{data.brokerMargin}</span>
          </div>
          <div className={styles.modalPricingDivider} />
          <div className={`${styles.modalPricingRow} ${styles.modalFinalRateRow}`}>
            <span className={styles.modalPricingLabel}>Final Rate</span>
            <span className={styles.modalPricingVal}>{data.finalRate}</span>
          </div>
        </div>

        {/* Validity warning */}
        <div className={styles.modalValidityBanner}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>This quote will be valid till&nbsp;<strong>{data.validTill}</strong></span>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button className={styles.modalCloseBtn} onClick={onClose}>Close</button>
        </div>

      </div>
    </div>
  );
}

// ─── Badge helper ─────────────────────────────────────────────────────────────
function QuoteBadge({ status }: { status: string }) {
  const s = (status ?? "").toUpperCase();
  const cls =
    s === "QUOTE SENT"
      ? styles.badgeQuoteSent
      : s === "REJECTED"
      ? styles.badgeRejected
      : s === "APPROVED"
      ? styles.badgeApproved
      : styles.badgeRequested;
  return <span className={`${styles.badge} ${cls}`}>{status}</span>;
}

// ─── Pagination helper ────────────────────────────────────────────────────────
function buildPageItems(total: number, current: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "…")[] = [1];
  if (current > 4) items.push("…");
  const lo = Math.max(2, current - 1);
  const hi = Math.min(total - 1, current + 1);
  for (let p = lo; p <= hi; p++) items.push(p);
  if (current < total - 3) items.push("…");
  items.push(total);
  return items;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function RenewalsPage() {
  // ── API state
  const [summary, setSummary] = useState<RenewalSummary>({
    activeContracts: 0,
    expiringIn60Days: 0,
    openQuoteRequests: 0,
    quotesApproved: 0,
  });
  const [contracts, setContracts] = useState<RenewalContract[]>([]);
  const [addresses, setAddresses] = useState<string[]>([]);
  const [quotesMap, setQuotesMap] = useState<Record<string, RenewalQuote[]>>({});
  const [loadingQuotes, setLoadingQuotes] = useState<Record<string, boolean>>({});
  const [pageLoading, setPageLoading] = useState(true);

  // ── UI state
  const [addressFilter, setAddressFilter] = useState("");
  const [contractFilter, setContractFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [selectedModal, setSelectedModal] = useState<QuoteModalData | null>(null);
  const [modalLoading, setModalLoading] = useState<string | null>(null);

  // ── Load page data on mount
  useEffect(() => {
    const load = async () => {
      setPageLoading(true);
      try {
        const [summaryResult, contractsResult, addressesResult] = await Promise.allSettled([
          getRenewalSummary(),
          getRenewalContracts(),
          getRenewalAddresses(),
        ]);
        if (summaryResult.status === "fulfilled") setSummary(summaryResult.value);
        if (contractsResult.status === "fulfilled") setContracts(contractsResult.value);
        if (addressesResult.status === "fulfilled") setAddresses(addressesResult.value);
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []);

  // ── Expand row and fetch quotes on demand
  const toggleRow = async (id: string) => {
    const isExpanding = expandedRow !== id;
    setExpandedRow(isExpanding ? id : null);
    if (isExpanding && !quotesMap[id] && !loadingQuotes[id]) {
      setLoadingQuotes((prev) => ({ ...prev, [id]: true }));
      try {
        const quotes = await getQuotesByContractId(id);
        setQuotesMap((prev) => ({ ...prev, [id]: quotes }));
      } catch {
        setQuotesMap((prev) => ({ ...prev, [id]: [] }));
      } finally {
        setLoadingQuotes((prev) => ({ ...prev, [id]: false }));
      }
    }
  };

  // ── Filter logic
  const filtered = contracts.filter((c) => {
    if (addressFilter && c.serviceAddress !== addressFilter) return false;
    if (contractFilter !== "ALL" && c.contractId !== contractFilter) return false;
    if (
      search &&
      !c.contractId.toLowerCase().includes(search.toLowerCase()) &&
      !c.serviceAddress.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const pageItems = buildPageItems(totalPages, page);

  if (pageLoading) {
    return (
      <div className={styles.pageWrapper}>
        <h1 className={styles.pageTitle}>Renewals</h1>
        <div style={{ textAlign: "center", padding: "48px", color: "#6b7280" }}>Loading...</div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      {selectedModal && (
        <QuoteDetailModal data={selectedModal} onClose={() => setSelectedModal(null)} />
      )}
      <h1 className={styles.pageTitle}>Renewals</h1>

      {/* ── Summary Cards ── */}
      <div className={styles.metricsBar}>
        {/* Active Contracts */}
        <div className={styles.metricCard}>
          <div className={styles.metricIconBox}>
            <Image src="/Images/home/Contract.svg" width={44} height={44} alt="active contracts" />
          </div>
          <div className={styles.metricText}>
            <div className={styles.metricLabel}>ACTIVE CONTRACTS</div>
            <div className={styles.metricNumber}>{summary.activeContracts}</div>
          </div>
        </div>

        {/* Expiring in 60 Days */}
        <div className={styles.metricCard}>
          <div className={styles.metricIconBox}>
            <Image src="/Images/home/Alert.svg" width={44} height={44} alt="expiring contracts" />
          </div>
          <div className={styles.metricText}>
            <div className={styles.metricLabel}>EXPIRING IN 60 DAYS</div>
            <div className={`${styles.metricNumber} ${styles.metricNumberRed}`}>
              {summary.expiringIn60Days}
            </div>
          </div>
        </div>

        {/* Open Quote Requests */}
        <div className={styles.metricCard}>
          <div className={styles.metricIconBox}>
            <Image src="/Images/home/Past Due.svg" width={44} height={44} alt="open quote requests" />
          </div>
          <div className={styles.metricText}>
            <div className={styles.metricLabel}>OPEN QUOTE REQUEST</div>
            <div className={styles.metricNumber}>{summary.openQuoteRequests}</div>
          </div>
        </div>

        {/* Quotes Approved */}
        <div className={styles.metricCard}>
          <div className={styles.metricIconBox}>
            <Image src="/Images/home/Close.svg" width={44} height={44} alt="quotes approved" />
          </div>
          <div className={styles.metricText}>
            <div className={styles.metricLabel}>QUOTES APPROVED</div>
            <div className={styles.metricNumber}>{summary.quotesApproved}</div>
          </div>
        </div>
      </div>

      {/* ── Section Header ── */}
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>Renewal Request Status</span>
        <div className={styles.sectionFilters}>

          {/* Service Address Dropdown */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Service Address</span>
            <select
              className={styles.filterSelect}
              value={addressFilter}
              onChange={(e) => { setAddressFilter(e.target.value); setPage(1); }}
              style={{ minWidth: 280 }}
            >
              <option value="">All addresses</option>
              {addresses.map((addr) => (
                <option key={addr} value={addr}>{addr}</option>
              ))}
            </select>
          </div>

          {/* Expiring Contract */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Expiring Contract</span>
            <select
              className={styles.filterSelect}
              value={contractFilter}
              onChange={(e) => { setContractFilter(e.target.value); setPage(1); }}
            >
              <option value="ALL">All contracts ({contracts.length})</option>
              {contracts.map((c) => (
                <option key={c.contractId} value={c.contractId}>{c.contractId}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── White card ── */}
      <div className={styles.sectionBox}>
        {/* Table top controls */}
        <div className={styles.tableTopBar}>
          <span className={styles.totalEntries}>Total entries: {filtered.length}</span>
          <div className={styles.tableControls}>
            <span>Show records</span>
            <select
              className={styles.rowsSelect}
              value={rowsPerPage}
              onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <div className={styles.tableSearchWrapper}>
              <input
                className={styles.tableSearchInput}
                placeholder="Search here..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
              <svg className={styles.tableSearchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
          </div>
        </div>

        {/* Main Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thExpand}></th>
                <th>CONTRACT ID</th>
                <th>SERVICE ADDRESS</th>
                <th style={{ textAlign: "center" }}>CONTRACT STATUS</th>
                <th style={{ textAlign: "center" }}>CURRENT PLAN</th>
                <th style={{ textAlign: "center" }}>END DATE</th>
                <th style={{ textAlign: "center" }}>DAYS REMAINING</th>
                <th style={{ textAlign: "right", paddingRight: 16 }}>LAST QUOTE STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color: "#9ca3af", padding: "24px" }}>
                    No records found.
                  </td>
                </tr>
              ) : (
                paginated.map((contract, contractIdx) => {
                  const quotes: RenewalQuote[] = quotesMap[contract.contractId] ?? [];
                  const isLoadingQ = loadingQuotes[contract.contractId] ?? false;
                  return (
                    <React.Fragment key={contract.contractId}>
                      {/* ── Main contract row ── */}
                      <tr className={`${styles.mainRow} ${contractIdx % 2 !== 0 ? styles.mainRowEven : ""}`}>
                        <td className={styles.tdExpand}>
                          <button
                            className={styles.expandBtn}
                            onClick={() => toggleRow(contract.contractId)}
                            aria-label={expandedRow === contract.contractId ? "Collapse" : "Expand"}
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#007F00"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              style={{
                                transform: expandedRow === contract.contractId ? "rotate(90deg)" : "rotate(0deg)",
                                transition: "transform 0.2s ease",
                                display: "block",
                              }}
                            >
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
                          </button>
                        </td>
                        <td className={styles.tdContractId}>{contract.contractId}</td>
                        <td>{contract.serviceAddress}</td>
                        <td style={{ textAlign: "center" }}>
                          <span className={`${styles.badge} ${styles.badgeActive}`}>
                            {contract.contractStatus}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }}>{contract.currentPlan}</td>
                        <td style={{ textAlign: "center" }}>{contract.endDate}</td>
                        <td style={{ textAlign: "center" }}>{contract.daysRemaining}</td>
                        <td style={{ textAlign: "right", paddingRight: 16 }}>
                          <QuoteBadge status={contract.lastQuoteStatus} />
                        </td>
                        <td></td>
                      </tr>

                      {/* ── Expanded: QUOTE HISTORY ── */}
                      {expandedRow === contract.contractId && (
                        <>
                          <tr className={styles.quoteHistoryLabelRow}>
                            <td></td>
                            <td colSpan={8} className={styles.quoteHistoryLabelCell}>
                              QUOTE HISTORY
                            </td>
                          </tr>

                          {/* Sub-header row */}
                          <tr className={styles.subHeaderRow}>
                            <td></td>
                            <td className={styles.subTh}>QUOTE ID</td>
                            <td className={styles.subTh}>REQUESTED ON</td>
                            <td className={styles.subTh}>REQUESTED PLAN</td>
                            <td className={styles.subTh} style={{ textAlign: "center" }}>TERM LENGTH (MONTH)</td>
                            <td className={styles.subTh} style={{ textAlign: "center" }}>QUOTED PRICE ($/MWh)</td>
                            <td className={styles.subTh} style={{ textAlign: "center" }}>STATUS</td>
                            <td className={styles.subTh}>SENT ON</td>
                            <td className={styles.subTh} style={{ textAlign: "center" }}>ACTION</td>
                          </tr>

                          {/* Quote data rows */}
                          {isLoadingQ ? (
                            <tr className={styles.quoteDataRow}>
                              <td></td>
                              <td colSpan={7} style={{ color: "#6b7280", fontSize: 12, padding: "10px 12px" }}>
                                Loading quotes...
                              </td>
                            </tr>
                          ) : quotes.length === 0 ? (
                            <tr className={styles.quoteDataRow}>
                              <td></td>
                              <td colSpan={7} style={{ color: "#9ca3af", fontSize: 12, padding: "10px 12px" }}>
                                No quote history available.
                              </td>
                            </tr>
                          ) : (
                            quotes.map((q, qi) => (
                              <tr key={q.quoteId} className={`${styles.quoteDataRow} ${qi % 2 === 1 ? styles.quoteDataRowAlt : ""}`}>
                                <td></td>
                                <td className={styles.tdQuoteId}>{q.quoteId}</td>
                                <td>{q.requestedOn}</td>
                                <td>{q.requestedPlan}</td>
                                <td style={{ textAlign: "center" }}>{q.termLength}</td>
                                <td style={{ textAlign: "right", paddingRight: 16 }}>${q.quotedPrice.toFixed(2)}</td>
                                <td style={{ textAlign: "center" }}>
                                  <QuoteBadge status={q.status} />
                                </td>
                                <td>{q.sentOn}</td>
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    className={styles.actionBtn}
                                    title="View details"
                                    disabled={modalLoading === q.quoteId}
                                    onClick={() => {
                                      setModalLoading(q.quoteId);
                                      getQuoteDetail(q.quoteId)
                                        .then((detail) => setSelectedModal(mapDetailToModal(detail)))
                                        .catch(() => setSelectedModal(buildModalFromApi(q, contract)))
                                        .finally(() => setModalLoading(null));
                                    }}
                                  >
                                    {modalLoading === q.quoteId ? (
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#007F00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 0.8s linear infinite" }}>
                                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                      </svg>
                                    ) : (
                                      <Image src="/Images/home/Eye.svg" width={20} height={20} alt="view" />
                                    )}
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className={styles.pagination}>
          <button
            className={`${styles.pageBtn} ${styles.pagePrevNext}`}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            &#8592; Previous
          </button>

          {pageItems.map((item, idx) =>
            item === "…" ? (
              <span key={`ellipsis-${idx}`} className={styles.pageEllipsis}>
                &hellip;
              </span>
            ) : (
              <button
                key={item}
                className={`${styles.pageBtn} ${page === item ? styles.pageBtnActive : ""}`}
                onClick={() => setPage(item as number)}
              >
                {item}
              </button>
            )
          )}

          <button
            className={`${styles.pageBtn} ${styles.pagePrevNext}`}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next &#8594;
          </button>
        </div>
      </div>
    </div>
  );
}
