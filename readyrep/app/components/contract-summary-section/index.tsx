"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/contract-summary.module.css";
import { ChevronDown, FileText, CloudCog, Zap, Calendar, AlertTriangle, Search } from "lucide-react";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

type ContractOption = { id: string; label: string };

type ContractSummaryData = {
  contractId: string;
  label: string;
  lastUpdated: string;
  activeContracts: { count: number };
  totalMeter: { count: number; activeMeterCount: number };
  totalContractVolume: { volumeMWh: number; contractedMWh: number };
  expiringIn30Days: { count: number };
  expiringContract: { count: number; daysLabel: string };
  contractUtilization: { count: number; usedMWh: number; contractedMWh: number };
  expiringIn: { days: number; expiryDate: string };
};

const MOCK_SUMMARY_DATA: ContractSummaryData[] = [
  {
    contractId: "all", label: "All contracts", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 4 }, totalMeter: { count: 9, activeMeterCount: 9 },
    totalContractVolume: { volumeMWh: 5200, contractedMWh: 92 }, expiringIn30Days: { count: 1 },
    expiringContract: { count: 2, daysLabel: "60 days" },
    contractUtilization: { count: 4, usedMWh: 85, contractedMWh: 92 },
    expiringIn: { days: 25, expiryDate: "Mar 31, 2026" },
  },
  {
    contractId: "2453", label: "2453", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 2 }, totalMeter: { count: 3, activeMeterCount: 5 },
    totalContractVolume: { volumeMWh: 1800, contractedMWh: 92 }, expiringIn30Days: { count: 1 },
    expiringContract: { count: 1, daysLabel: "30 days" },
    contractUtilization: { count: 4, usedMWh: 85, contractedMWh: 92 },
    expiringIn: { days: 25, expiryDate: "Apr 30, 2026" },
  },
  {
    contractId: "2452", label: "2452", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 1 }, totalMeter: { count: 2, activeMeterCount: 2 },
    totalContractVolume: { volumeMWh: 1400, contractedMWh: 70 }, expiringIn30Days: { count: 0 },
    expiringContract: { count: 1, daysLabel: "60 days" },
    contractUtilization: { count: 3, usedMWh: 60, contractedMWh: 70 },
    expiringIn: { days: 60, expiryDate: "Jan 05, 2026" },
  },
  {
    contractId: "2451", label: "2451", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 1 }, totalMeter: { count: 2, activeMeterCount: 2 },
    totalContractVolume: { volumeMWh: 1100, contractedMWh: 55 }, expiringIn30Days: { count: 0 },
    expiringContract: { count: 0, daysLabel: "" },
    contractUtilization: { count: 2, usedMWh: 45, contractedMWh: 55 },
    expiringIn: { days: 120, expiryDate: "Dec 03, 2025" },
  },
  {
    contractId: "2450", label: "2450", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 1 }, totalMeter: { count: 2, activeMeterCount: 2 },
    totalContractVolume: { volumeMWh: 1200, contractedMWh: 60 }, expiringIn30Days: { count: 0 },
    expiringContract: { count: 0, daysLabel: "" },
    contractUtilization: { count: 2, usedMWh: 52, contractedMWh: 60 },
    expiringIn: { days: 210, expiryDate: "Mar 15, 2026" },
  },
  {
    contractId: "2449", label: "2449", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 1 }, totalMeter: { count: 2, activeMeterCount: 2 },
    totalContractVolume: { volumeMWh: 900, contractedMWh: 45 }, expiringIn30Days: { count: 0 },
    expiringContract: { count: 0, daysLabel: "" },
    contractUtilization: { count: 2, usedMWh: 38, contractedMWh: 45 },
    expiringIn: { days: 180, expiryDate: "Feb 02, 2026" },
  },
  {
    contractId: "2448", label: "2448", lastUpdated: "2026-06-06T13:59:00",
    activeContracts: { count: 1 }, totalMeter: { count: 1, activeMeterCount: 1 },
    totalContractVolume: { volumeMWh: 800, contractedMWh: 40 }, expiringIn30Days: { count: 0 },
    expiringContract: { count: 0, daysLabel: "" },
    contractUtilization: { count: 1, usedMWh: 30, contractedMWh: 40 },
    expiringIn: { days: 240, expiryDate: "Jan 10, 2026" },
  },
];

const ALL_OPTION: ContractOption = { id: "all", label: "All Contracts" };

/** Detect if API response matches the expected nested structure. */
const isValidApiData = (data: unknown): data is ContractSummaryData =>
  data != null &&
  typeof data === "object" &&
  "activeContracts" in (data as object) &&
  typeof (data as Record<string, unknown>).activeContracts === "object";

const formatDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "numeric", day: "numeric", year: "2-digit",
      hour: "numeric", minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

const getToken = (): string => {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem("accessToken") ?? "";
  }
  return "";
};

export const ContractSummarySection = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContract, setSelectedContract] = useState<ContractOption>(ALL_OPTION);
  const [contractsList, setContractsList] = useState<ContractOption[]>([]);
  const [summaryData, setSummaryData] = useState<ContractSummaryData>(MOCK_SUMMARY_DATA[0]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Service Address state
  const [serviceAddresses, setServiceAddresses] = useState<string[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [isServiceOpen, setIsServiceOpen] = useState(false);
  const [serviceQuery, setServiceQuery] = useState("");
  const serviceRef = useRef<HTMLDivElement>(null);

  // Fetch service addresses on mount
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/GetRenewalAddressDD`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) return;
        const data: unknown = await res.json();
        if (Array.isArray(data)) setServiceAddresses(data as string[]);
      } catch {
        // keep empty on error
      }
    };
    fetchAddresses();
  }, []);

  // Close service dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (serviceRef.current && !serviceRef.current.contains(e.target as Node))
        setIsServiceOpen(false);
    };
    if (isServiceOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isServiceOpen]);

  // Initialize dropdown options from mock; also try API
  useEffect(() => {
    const mockOptions = MOCK_SUMMARY_DATA.filter((d) => d.contractId !== "all").map((d) => ({
      id: d.contractId,
      label: d.label,
    }));
    setContractsList(mockOptions);

    fetch(`${BASE_URL}/api/GetContractDropdown`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const raw: unknown[] = Array.isArray(data)
          ? data
          : Array.isArray((data as Record<string, unknown>).$values)
          ? (data as Record<string, unknown>).$values as unknown[]
          : [];
        if (raw.length === 0) return;
        const options: ContractOption[] = raw
          .map((item, idx) => {
            if (typeof item === "string" || typeof item === "number")
              return { id: String(item), label: String(item) };
            if (item && typeof item === "object") {
              const obj = item as Record<string, unknown>;
              const id = String(obj.contractId ?? obj.ContractId ?? obj.id ?? obj.Id ?? idx);
              const label = String(obj.contractId ?? obj.ContractId ?? obj.label ?? obj.Label ?? obj.name ?? id);
              return { id, label };
            }
            return { id: String(idx), label: String(idx) };
          })
          .filter((o) => o.id.toLowerCase() !== "all" && o.label.toLowerCase() !== "all");
        setContractsList(options);
      })
      .catch(() => {});
  }, []);

  // Update summary whenever selection changes
  useEffect(() => {
    const cid = selectedContract.id;

    // Apply mock data immediately for instant UI update
    const mock = MOCK_SUMMARY_DATA.find((d) => d.contractId === cid);
    if (mock) setSummaryData(mock);

    // Try live API; if it returns the correct nested shape, override mock
    const url = `${BASE_URL}/api/GetContractSummary?contractId=${encodeURIComponent(cid)}`;

    fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (isValidApiData(data)) setSummaryData(data); })
      .catch(() => {});
  }, [selectedContract]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setIsDropdownOpen(false);
    };
    if (isDropdownOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isDropdownOpen]);

  const handleContractSelect = (contract: ContractOption) => {
    setSelectedContract(contract);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const filteredContracts = contractsList.filter((c) =>
    c.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayLabel =
    selectedContract.id === "all"
      ? `All Contracts (${contractsList.length})`
      : selectedContract.label;

  // Determine colour variant per expiring card: count > 3 → blue (informational), ≤ 3 → red (critical)
  type Variant = "green" | "red" | "blue";
  const expiryVariant = (count: number): Variant => count > 3 ? "blue" : "red";
  const expiryColor   = (count: number): string  => count > 3 ? "#1d4ed8" : "#dc2626";

  const exp30Count        = summaryData.expiringIn30Days.count;
  const expContractCount  = summaryData.expiringContract.count;

  type CardDef = {
    id: number;
    label: string;
    value: number;
    unit?: string;
    icon: React.ElementType;
    iconColor: string;
    detail?: string;
    alwaysShow: boolean;
    variant: Variant;
  };

  const allCards: CardDef[] = [
    { id: 1, label: "ACTIVE CONTRACT",         value: summaryData.activeContracts.count,         icon: FileText,      iconColor: "#007F00",                  alwaysShow: true,  variant: "green" },
    { id: 2, label: "TOTAL METER",              value: summaryData.totalMeter.count,              icon: CloudCog,      iconColor: "#007F00",                  alwaysShow: true,  variant: "green" },
    { id: 3, label: "TOTAL CONTRACT VOLUME",    value: summaryData.totalContractVolume.volumeMWh, icon: Zap,           iconColor: "#007F00", unit: "MWh",      alwaysShow: true,  variant: "green" },
    { id: 4, label: "EXPIRING IN 30 DAYS",      value: exp30Count,                                icon: Calendar,      iconColor: expiryColor(exp30Count),   alwaysShow: false, variant: expiryVariant(exp30Count) },
    { id: 5, label: "EXPIRING CONTRACT",        value: expContractCount,                          icon: AlertTriangle, iconColor: expiryColor(expContractCount), detail: summaryData.expiringContract.daysLabel, alwaysShow: false, variant: expiryVariant(expContractCount) },
  ];

  // Only render cards that always show OR have a non-zero count
  const visibleCards = allCards.filter((c) => c.alwaysShow || c.value > 0);

  const getIconBaseClass = (variant: Variant) => {
    if (variant === "red")  return styles.redIconBase;
    if (variant === "blue") return styles.blueIconBase;
    return styles.iconBase;
  };

  const getBadgeClass = (variant: Variant) =>
    variant === "blue" ? styles.blueBadge : styles.warningBadge;

  const getValueClass = (card: CardDef) => {
    if (card.id !== 4 && card.id !== 5) return styles.metricValue;
    if (card.variant === "blue") return `${styles.metricValue} ${styles.blueMetricValue}`;
    return `${styles.metricValue} ${styles.warningMetricValue}`;
  };

  const filteredAddresses = serviceAddresses.filter((a) =>
    a.toLowerCase().includes(serviceQuery.toLowerCase())
  );
  const serviceDisplayLabel = selectedAddress ?? "All Addresses";

  return (
    <div className={styles.contractSummaryWrapper}>
      <h2 className={styles.title}>CONTRACT SUMMARY</h2>
      <div className={styles.contractSummaryContainer}>

        <div className={styles.header}>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>

            {/* Service Address dropdown */}
            <div className={styles.filterSection} ref={serviceRef}>
              <label className={styles.filterLabel}>Service Address</label>
              <button
                className={`${styles.dropdownButton} ${styles.serviceDropdownButton}`}
                onClick={() => setIsServiceOpen(!isServiceOpen)}
                aria-expanded={isServiceOpen}
                aria-haspopup="listbox"
              >
                <span>{serviceDisplayLabel}</span>
                <ChevronDown size={18} className={isServiceOpen ? styles.chevronOpen : ""} />
              </button>

              {isServiceOpen && (
                <div className={styles.dropdownMenu}>
                  <div className={styles.searchBox}>
                    <Search size={18} className={styles.searchIcon} />
                    <input
                      type="text"
                      placeholder="Search here..."
                      value={serviceQuery}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      className={styles.searchInput}
                      autoFocus
                    />
                  </div>
                  <ul className={styles.contractsList} role="listbox">
                    <li>
                      <button
                        className={`${styles.contractItem} ${styles.allOption}`}
                        onClick={() => { setSelectedAddress(null); setIsServiceOpen(false); setServiceQuery(""); }}
                        role="option"
                        aria-selected={selectedAddress === null}
                      >
                        All Addresses
                      </button>
                    </li>
                    {filteredAddresses.map((addr) => (
                      <li key={addr}>
                        <button
                          className={styles.contractItem}
                          onClick={() => { setSelectedAddress(addr); setIsServiceOpen(false); setServiceQuery(""); }}
                          role="option"
                          aria-selected={selectedAddress === addr}
                        >
                          {addr}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Contract dropdown */}
            <div className={styles.filterSection} ref={dropdownRef}>
              <label className={styles.filterLabel}>Contract</label>
              <button
                className={`${styles.dropdownButton} ${styles.contractDropdownButton}`}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="listbox"
              >
                <span>{displayLabel}</span>
                <ChevronDown size={18} className={isDropdownOpen ? styles.chevronOpen : ""} />
              </button>

              {isDropdownOpen && (
                <div className={styles.dropdownMenu}>
                  <div className={styles.searchBox}>
                    <Search size={18} className={styles.searchIcon} />
                    <input
                      type="text"
                      placeholder="Search here..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={styles.searchInput}
                      autoFocus
                    />
                  </div>

                  <ul className={styles.contractsList} role="listbox">
                    <li key="all">
                      <button
                        className={`${styles.contractItem} ${styles.allOption}`}
                        onClick={() => handleContractSelect(ALL_OPTION)}
                        role="option"
                        aria-selected={selectedContract.id === "all"}
                      >
                        All Contracts ({contractsList.length})
                      </button>
                    </li>
                    {filteredContracts.map((contract) => (
                      <li key={contract.id}>
                        <button
                          className={styles.contractItem}
                          onClick={() => handleContractSelect(contract)}
                          role="option"
                          aria-selected={selectedContract.id === contract.id}
                        >
                          {contract.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>

          <span className={styles.lastUpdated}>
            Last Updated On: {formatDate(summaryData.lastUpdated)}
          </span>
        </div>

        <div className={styles.metricsGrid}>
          {visibleCards.map((metric) => {
            const IconComponent = metric.icon;
            return (
              <div key={metric.id} className={styles.metricCard}>
                <div className={styles.metricMainRow}>
                  <div className={styles.metricHeader}>
                    <div className={getIconBaseClass(metric.variant)}>
                      <IconComponent
                        size={24}
                        className={styles.icon}
                        style={{ color: metric.iconColor }}
                      />
                    </div>
                  </div>
                  <div className={styles.metricContent}>
                    <div className={styles.metricLabel}>{metric.label}</div>
                    <div className={getValueClass(metric)}>
                      {metric.value}
                      {metric.unit && <span className={styles.unit}> {metric.unit}</span>}
                    </div>
                  </div>
                </div>
                {metric.detail && (
                  <span className={getBadgeClass(metric.variant)}>{metric.detail}</span>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};