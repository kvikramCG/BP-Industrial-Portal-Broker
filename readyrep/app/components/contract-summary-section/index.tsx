"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/contract-summary.module.css";
import { ChevronDown, FileText, CloudCog, Zap, Calendar, AlertTriangle, Search, Activity, Clock, BarChart3 } from "lucide-react";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

type ContractOption = { id: string; label: string };

type ContractSummaryData = {
  contractId: string;
  label: string;
  lastUpdated: string;
  activeContracts?: number;
  totalMeter?: number;
  totalContractVolumeMWh: number;
  expiringIn30Days?: number;
  expiringContract?: { count: number; daysLabel: string };
  contractUtilization?: { count: number; usedMWh: number; contractedMWh: number };
  expiringIn?: { days: number; expiryDate: string };
  activeMeter?: { count: number };
};

// ---------- Cards for "All Contracts" ----------
const allContractCards: Array<{
  id: string;
  label: string;
  icon: React.ElementType;
  iconColor: string;
  getValue: (d: ContractSummaryData) => number | string;
  getUnit?: (d: ContractSummaryData) => string;
  getBadge?: (d: ContractSummaryData) => string | null;
  variant?: "green" | "red" | "blue";
}> = [
  {
    id: "activeContracts",
    label: "ACTIVE CONTRACTS",
    icon: FileText,
    iconColor: "#007F00",
    getValue: (d) => d.activeContracts ?? 0,
  },
  {
    id: "totalMeter",
    label: "METER COUNT",
    icon: CloudCog,
    iconColor: "#007F00",
    getValue: (d) => d.totalMeter ?? 0,
  },
  {
    id: "totalContractVolume",
    label: "TOTAL CONTRACT VOLUME",
    icon: Zap,
    iconColor: "#007F00",
    getValue: (d) => d.totalContractVolumeMWh ?? 0,
    getUnit: () => "MWh",
  },
  {
    id: "expiringIn30Days",
    label: "EXPIRING IN 30 DAYS",
    icon: Calendar,
    iconColor: "#007F00",
    getValue: (d) => d.expiringIn30Days ?? 0,
    variant: "green",
  },
  {
    id: "expiringContract",
    label: "EXPIRING CONTRACTS",
    icon: AlertTriangle,
    iconColor: "#dc2626",
    getValue: (d) => d.expiringContract?.count ?? 0,
    getBadge: (d) => d.expiringContract?.daysLabel ?? null,
    variant: "red",
  },
];

// ---------- Cards for a specific contract (e.g., 2453) ----------
const specificContractCards: typeof allContractCards = [
  {
    id: "contractUtilization",
    label: "CONTRACT UTILIZATION",
    icon: FileText,
    iconColor: "#007F00",
    getValue: (d) => {
      const u = d.contractUtilization;
      if (u && u.contractedMWh > 0) {
        return `${Math.round((u.usedMWh / u.contractedMWh) * 100)}%`;
      }
      return "0%";
    },
    getUnit: () => "Utilized",
    getBadge: (d) => null,
    variant: "blue",
  },
  {
    id: "expiringIn",
    label: "EXPIRING IN",
    icon: FileText,
    iconColor: "#007F00",
    getValue: (d) => d.expiringIn?.days ?? 0,
    getBadge: (d) => d.expiringIn?.expiryDate ?? null,
    variant: "green",
  },
  {
    id: "activeMeter",
    label: "ACTIVE METER",
    icon: CloudCog,
    iconColor: "#007F00",
    variant: "green",
    getValue: (d) => d.activeMeter?.count ?? 0,
    getUnit: () => "Active meter",
  },
  {
    id: "totalContractVolume",
    label: "TOTAL CONTRACT VOLUME",
    icon: FileText,
    iconColor: "#007F00",
    getValue: (d) => d.totalContractVolumeMWh ?? 0,
    getUnit: () => "MWh contracted",
  },
];

// ---------- Mock data (matching your XML) ----------
const MOCK_SUMMARY_DATA: ContractSummaryData[] = [
  {
    contractId: "all",
    label: "All contracts",
    lastUpdated: "2026-06-06T13:59:00",
    activeContracts: 4,
    totalMeter: 9,
    totalContractVolumeMWh: 5200,
    expiringIn30Days: 1,
    expiringContract: { count: 2, daysLabel: "60 days" },
  },
  {
    contractId: "2453",
    label: "2453",
    lastUpdated: "2026-06-06T13:59:00",
    totalContractVolumeMWh: 1800,
    contractUtilization: { count: 4, usedMWh: 85, contractedMWh: 92 },
    expiringIn: { days: 25, expiryDate: "Apr 30, 2025" },
    activeMeter: { count: 5 },
  },
  {
    contractId: "2452",
    label: "2452",
    lastUpdated: "2026-06-06T13:59:00",
    totalContractVolumeMWh: 1400,
    contractUtilization: { count: 3, usedMWh: 60, contractedMWh: 70 },
    expiringIn: { days: 60, expiryDate: "Jan 05, 2026" },
    activeMeter: { count: 2 },
  },
  {
    contractId: "2451",
    label: "2451",
    lastUpdated: "2026-06-06T13:59:00",
    totalContractVolumeMWh: 1100,
    contractUtilization: { count: 2, usedMWh: 45, contractedMWh: 55 },
    expiringIn: { days: 120, expiryDate: "Dec 03, 2025" },
    activeMeter: { count: 2 },
  },
  {
    contractId: "2450",
    label: "2450",
    lastUpdated: "2026-06-06T13:59:00",
    totalContractVolumeMWh: 1200,
    contractUtilization: { count: 2, usedMWh: 52, contractedMWh: 60 },
    expiringIn: { days: 210, expiryDate: "Mar 15, 2026" },
    activeMeter: { count: 2 },
  },
  {
    contractId: "2449",
    label: "2449",
    lastUpdated: "2026-06-06T13:59:00",
    totalContractVolumeMWh: 900,
    contractUtilization: { count: 2, usedMWh: 38, contractedMWh: 45 },
    expiringIn: { days: 180, expiryDate: "Feb 02, 2026" },
    activeMeter: { count: 2 },
  },
  {
    contractId: "2448",
    label: "2448",
    lastUpdated: "2026-06-06T13:59:00",
    totalContractVolumeMWh: 800,
    contractUtilization: { count: 1, usedMWh: 30, contractedMWh: 40 },
    expiringIn: { days: 240, expiryDate: "Jan 10, 2026" },
    activeMeter: { count: 1 },
  },
];

const ALL_OPTION: ContractOption = { id: "all", label: "All Contracts" };

const isValidApiData = (data: unknown): data is ContractSummaryData =>
  data != null &&
  typeof data === "object" &&
  "contractId" in (data as object) &&
  "totalContractVolumeMWh" in (data as object);

const formatDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "2-digit",
      hour: "numeric",
      minute: "2-digit",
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

  // Initialize dropdown options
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
    const mock = MOCK_SUMMARY_DATA.find((d) => d.contractId === cid);
    if (mock) setSummaryData(mock);

    const url = `${BASE_URL}/api/GetContractSummary?contractId=${encodeURIComponent(cid)}`;
    fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (isValidApiData(data)) setSummaryData(data);
      })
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

  // Choose which cards to display
  const activeCards =
    selectedContract.id === "all" ? allContractCards : specificContractCards;

  const getIconBaseClass = (cardId: string, variant?: string) => {
    if (cardId === "contractUtilization") return styles.iconBase;
    if (variant === "red") return styles.redIconBase;
    if (variant === "blue") return styles.blueIconBase;
    return styles.iconBase;
  };

  const getBadgeClass = (cardId: string, variant?: string) => {
    if (cardId === "expiringIn") return styles.neutralBadge;
    return variant === "blue" ? styles.blueBadge : styles.warningBadge;
  };

  const getValueClass = (card: (typeof activeCards)[number]) => {
    if (card.variant === "blue" && card.id !== "activeMeter") return `${styles.metricValue} ${styles.blueMetricValue}`;
    if (card.variant === "red") return `${styles.metricValue} ${styles.warningMetricValue}`;
    return styles.metricValue;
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
          {activeCards.map((card) => {
            const IconComponent = card.icon;
            const value = card.getValue(summaryData);
            const unit = card.getUnit ? card.getUnit(summaryData) : "";
            const badge = card.getBadge ? card.getBadge(summaryData) : null;
            
            // Check if this is the utilization card
            const isUtilizationCard = card.id === "contractUtilization";
            const isMWhContractedBadge = card.id === "totalContractVolume" && unit === "MWh contracted";
            const isActiveMeterBadge = card.id === "activeMeter";
            const u = summaryData.contractUtilization;

            return (
              <div 
                key={card.id} 
                className={`${styles.metricCard} ${isUtilizationCard ? styles.utilizationCard : ''}`}
              >
                <div className={styles.metricMainRow}>
                  <div className={styles.metricHeader}>
                    <div className={getIconBaseClass(card.id, card.variant)}>
                      <IconComponent
                        size={24}
                        className={styles.icon}
                        style={{ color: card.iconColor }}
                      />
                    </div>
                  </div>
                  <div className={styles.metricContent}>
                    <div className={styles.metricLabel}>{card.label}</div>
                    {isUtilizationCard && u ? (
                      <div className={styles.utilizationValue}>
                        <div className={styles.utilizationPercentage}>
                          {value} <span className={styles.utilizationLabel}>{unit}</span>
                        </div>
                      </div>
                    ) : (
                      <div className={getValueClass(card)}>
                        {value}
                        {unit && !isMWhContractedBadge && !isActiveMeterBadge && <span className={styles.unit}> {unit}</span>}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Render details badges for utilization card */}
                {isUtilizationCard && u && (
                  <div className={styles.detailsRow}>
                    <span className={styles.neutralBadge}>
                      {u.usedMWh} MWh used
                    </span>
                    <span className={styles.neutralBadge}>
                      {u.contractedMWh} MWh Contracted
                    </span>
                  </div>
                )}
                
                {/* Render badges for other cards */}
                {!isUtilizationCard && (
                  <div className={styles.detailsRow}>
                    {badge && (
                      <span className={getBadgeClass(card.id, card.variant)}>{badge}</span>
                    )}
                    {isMWhContractedBadge && (
                      <span className={styles.neutralBadge}>{unit}</span>
                    )}
                    {isActiveMeterBadge && unit && (
                      <span className={styles.blueBadge}>{unit}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};