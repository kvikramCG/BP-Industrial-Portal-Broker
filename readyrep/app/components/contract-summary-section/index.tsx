"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/contract-summary.module.css";
import { ChevronDown, FileText, CloudCog, Zap, Calendar, AlertTriangle, Search } from "lucide-react";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

type ContractOption = {
  id: string | number;
  label: string;
};

// Original dummy data shown before / when API has no data
const DUMMY = {
  activeContracts: "4",
  totalMeters: "9",
  totalContractVolume: "5200",
  volumeUnit: "MMh",
  expiringIn30Days: "2",
  expiringContracts: "2",
  expiringDetail: "60 Days",
  lastUpdated: "8/6/25, 1:59 PM",
};

/** Safely pull a primitive string from any value the API might return. */
const extractPrimitive = (val: unknown): string | null => {
  if (val == null) return null;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "string") return val.trim() === "" ? null : val.trim();
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    for (const k of ["value", "Value", "amount", "Amount", "count", "Count",
                     "data", "Data", "result", "Result", "total", "Total"]) {
      if (obj[k] != null && typeof obj[k] !== "object") return String(obj[k]);
    }
    const keys = Object.keys(obj).filter((k) => k !== "$id" && k !== "$ref");
    if (keys.length === 1 && typeof obj[keys[0]] !== "object") return String(obj[keys[0]]);
  }
  return null;
};

/** Try multiple key variants on a raw API object. */
const getField = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const k of keys) {
    if (obj[k] !== undefined) return obj[k];
  }
  return undefined;
};

/** Unwrap array from any common .NET/REST response shape. */
const extractArray = (data: unknown): unknown[] => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    // .NET JSON.NET ReferenceLoopHandling: { "$id": "1", "$values": [...] }
    if (Array.isArray(obj.$values)) return obj.$values as unknown[];
    // Common wrapper keys
    for (const k of ["data", "Data", "items", "Items", "results", "Results",
                     "value", "Value", "list", "List", "contracts", "Contracts"]) {
      if (Array.isArray(obj[k])) return obj[k] as unknown[];
    }
  }
  return [];
};

/** Normalize a raw item from the contract dropdown response into { id, label }. */
const normalizeContractItem = (item: unknown, idx: number): ContractOption => {
  if (item == null) return { id: idx, label: String(idx) };
  if (typeof item === "string" || typeof item === "number") {
    return { id: item, label: String(item) };
  }
  if (typeof item === "object") {
    const obj = item as Record<string, unknown>;
    const rawId = obj.contractId ?? obj.ContractId ?? obj.contractNumber ?? obj.ContractNumber ??
                  obj.id ?? obj.Id ?? obj.value ?? obj.Value ?? idx;
    const rawLabel = obj.contractId ?? obj.ContractId ?? obj.contractNumber ?? obj.ContractNumber ??
                     obj.contractLabel ?? obj.ContractLabel ?? obj.label ?? obj.Label ??
                     obj.name ?? obj.Name ?? obj.text ?? obj.Text ??
                     obj.id ?? obj.Id ?? obj.value ?? obj.Value;
    return {
      id: rawId as string | number,
      label: extractPrimitive(rawLabel) ?? String(idx),
    };
  }
  return { id: idx, label: String(idx) };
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
  const [selectedContract, setSelectedContract] = useState<ContractOption | null>(null);
  const [contractsList, setContractsList] = useState<ContractOption[]>([]);
  const [apiData, setApiData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch contract dropdown on mount
  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/GetContractDropdown`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) return;
        const data: unknown = await res.json();
        const items = extractArray(data);
        if (items.length > 0) {
          setContractsList(items.map(normalizeContractItem));
        }
      } catch {
        // leave list empty on error
      }
    };
    fetchContracts();
  }, []);

  // Fetch contract summary whenever selected contract changes
  useEffect(() => {
    const fetchContractSummary = async () => {
      setLoading(true);
      try {
        const contractId = selectedContract?.id ?? "";
        const url = contractId
          ? `${BASE_URL}/api/GetContractSummary?contractId=${encodeURIComponent(String(contractId))}`
          : `${BASE_URL}/api/GetContractSummary`;
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) return;
        const data: unknown = await res.json();
        if (data && typeof data === "object" && !Array.isArray(data)) {
          setApiData(data as Record<string, unknown>);
        }
      } catch {
        setApiData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchContractSummary();
  }, [selectedContract]);

  const filteredContracts = contractsList.filter((contract) =>
    contract.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleContractSelect = (contract: ContractOption) => {
    setSelectedContract(contract);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const displayLabel = selectedContract
    ? selectedContract.label
    : `All Contracts (${contractsList.length})`;

  // Resolve each field: API value (if a valid primitive) ?? dummy fallback
  const d = apiData ?? {};
  const resolvedActiveContracts  = extractPrimitive(getField(d, "activeContracts", "ActiveContracts", "activeContractCount", "ActiveContractCount")) ?? DUMMY.activeContracts;
  const resolvedTotalMeters      = extractPrimitive(getField(d, "totalMeters", "TotalMeters", "meterCount", "MeterCount")) ?? DUMMY.totalMeters;
  const resolvedVolume           = extractPrimitive(getField(d, "totalContractVolume", "TotalContractVolume", "contractVolume", "ContractVolume")) ?? DUMMY.totalContractVolume;
  const resolvedVolumeUnit       = extractPrimitive(getField(d, "volumeUnit", "VolumeUnit", "unit", "Unit")) ?? DUMMY.volumeUnit;
  const resolvedExpiring30       = extractPrimitive(getField(d, "expiringIn30Days", "ExpiringIn30Days", "expiring30Days", "Expiring30Days")) ?? DUMMY.expiringIn30Days;
  const resolvedExpiringContracts= extractPrimitive(getField(d, "expiringContracts", "ExpiringContracts", "expiringCount", "ExpiringCount")) ?? DUMMY.expiringContracts;
  const resolvedExpiringDetail   = extractPrimitive(getField(d, "expiringDetail", "ExpiringDetail")) ?? DUMMY.expiringDetail;
  const resolvedLastUpdated      = extractPrimitive(getField(d, "lastUpdated", "LastUpdated", "updatedAt", "UpdatedAt")) ?? DUMMY.lastUpdated;

  const contractMetrics = [
    {
      id: 1,
      label: "ACTIVE CONTRACT",
      value: resolvedActiveContracts,
      icon: FileText,
      iconColor: "#007F00",
    },
    {
      id: 2,
      label: "TOTAL METER",
      value: resolvedTotalMeters,
      icon: CloudCog,
      iconColor: "#007F00",
    },
    {
      id: 3,
      label: "TOTAL CONTRACT VOLUME",
      value: resolvedVolume,
      unit: resolvedVolumeUnit,
      icon: Zap,
      iconColor: "#007F00",
    },
    {
      id: 4,
      label: "EXPIRING IN 30 DAYS",
      value: resolvedExpiring30,
      icon: Calendar,
      iconColor: "#007F00",
    },
    {
      id: 5,
      label: "EXPIRING CONTRACT",
      value: resolvedExpiringContracts,
      icon: AlertTriangle,
      iconColor: "#dc2626",
      detail: resolvedExpiringDetail,
    },
  ];

  return (
    <div className={styles.contractSummaryContainer}>
      <h2 className={styles.title}>CONTRACT SUMMARY</h2>

      <div className={styles.header}>
        <div className={styles.filterSection} ref={dropdownRef}>
          <label className={styles.filterLabel}>Contract</label>
          <button
            className={styles.dropdownButton}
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

              {/* <div className={styles.contractsHeader}>
                All Contracts ({filteredContracts.length})
              </div> */}

              <ul className={styles.contractsList} role="listbox">
                {filteredContracts.map((contract) => (
                  <li key={contract.id}>
                    <button
                      className={styles.contractItem}
                      onClick={() => handleContractSelect(contract)}
                      role="option"
                      aria-selected={selectedContract?.id === contract.id}
                    >
                      {contract.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <span className={styles.lastUpdated}>Last Updated On: {resolvedLastUpdated}</span>
      </div>

      <div className={styles.metricsGrid}>
        {contractMetrics.map((metric) => {
          const IconComponent = metric.icon;
          return (
            <div key={metric.id} className={styles.metricCard}>
              <div className={styles.metricMainRow}>
                <div className={styles.metricHeader}>
                  {metric.iconColor === "#007F00" ? (
                    <div className={styles.iconBase}>
                      <IconComponent
                        size={24}
                        className={styles.icon}
                        style={{ color: metric.iconColor }}
                      />
                    </div>
                  ) : (
                    <div className={styles.redIconBase}>
                      <IconComponent
                        size={24}
                        className={styles.icon}
                        style={{ color: metric.iconColor }}
                      />
                    </div>
                  )}
                </div>
                <div className={styles.metricContent}>
                  <div className={styles.metricLabel}>{metric.label}</div>
                  <div
                    className={`${styles.metricValue} ${metric.id === 5 ? styles.warningMetricValue : ""}`.trim()}
                  >
                    {metric.value}
                    {metric.unit && (
                      <span className={styles.unit}> {metric.unit}</span>
                    )}
                  </div>
                </div>
              </div>
              {metric.detail && <span className={styles.warningBadge}>{metric.detail}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
