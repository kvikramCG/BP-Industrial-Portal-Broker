"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/usage-summary.module.css";
import { ChevronDown, Calendar, Scale, Flame, ArrowLeftRight, Search } from "lucide-react";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

type MeterOption = {
  id: string | number;
  label: string;
};

// Original dummy data shown before / when API has no data
const DUMMY = {
  currentMonthUsage: "850",
  usageUnit: "MWh",
  usageVsContracted: "92",
  usedMWh: "85",
  contractedMWh: "92",
  peakDemand: "100",
  peakDemandUnit: "kW",
  peakDemandDate: "Aug 4, 2025",
  yoyChange: "24",
  yoyAmount: "148",
  yoyYear: "2024",
  badge: "12% + vs last month",
  lastUpdated: "8/6/25, 1:59 PM",
};

/** Safely pull a primitive string from any value the API might return.
 *  Handles plain numbers/strings, PascalCase-wrapped objects, .NET $id objects, etc. */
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
    // Single meaningful key
    const keys = Object.keys(obj).filter((k) => k !== "$id" && k !== "$ref");
    if (keys.length === 1 && typeof obj[keys[0]] !== "object") return String(obj[keys[0]]);
  }
  return null;
};

/** Try multiple key variants (camelCase + PascalCase) on a raw API object. */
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
                     "value", "Value", "list", "List", "meters", "Meters"]) {
      if (Array.isArray(obj[k])) return obj[k] as unknown[];
    }
  }
  return [];
};

/** Normalize a raw item from the meter dropdown response into { id, label }. */
const normalizeMeterItem = (item: unknown, idx: number): MeterOption => {
  if (item == null) return { id: idx, label: String(idx) };
  if (typeof item === "string" || typeof item === "number") {
    return { id: item, label: String(item) };
  }
  if (typeof item === "object") {
    const obj = item as Record<string, unknown>;
    const rawId = obj.meterId ?? obj.MeterId ?? obj.meterNumber ?? obj.MeterNumber ??
                  obj.id ?? obj.Id ?? obj.value ?? obj.Value ?? idx;
    const rawLabel = obj.meterId ?? obj.MeterId ?? obj.meterNumber ?? obj.MeterNumber ??
                     obj.meterLabel ?? obj.MeterLabel ?? obj.label ?? obj.Label ??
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

const ALL_METER_OPTION: MeterOption = { id: "all", label: "All Meters" };

export const UsageSummarySection = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMeter, setSelectedMeter] = useState<MeterOption | null>(ALL_METER_OPTION);
  const [metersList, setMetersList] = useState<MeterOption[]>([]);
  const [apiData, setApiData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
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

  // Fetch meter dropdown on mount
  useEffect(() => {
    const fetchMeters = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/GetMeterDropdown`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) return;
        const data: unknown = await res.json();
        const items = extractArray(data);
        if (items.length > 0) {
          setMetersList(
            items
              .map(normalizeMeterItem)
              .filter((m) => String(m.id).toLowerCase() !== "all" && m.label.toLowerCase() !== "all")
          );
        }
      } catch {
        // leave list empty on error
      }
    };
    fetchMeters();
  }, []);

  // Fetch usage summary whenever selected meter changes
  useEffect(() => {
    const fetchUsage = async () => {
      setLoading(true);
      try {
        const meterId = selectedMeter?.id ?? "all";
        const url = `${BASE_URL}/api/GetMeterSummary?meterId=${encodeURIComponent(String(meterId))}`;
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
    fetchUsage();
  }, [selectedMeter]);

  const filteredMeters = metersList.filter((meter) =>
    meter.label.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleMeterSelect = (meter: MeterOption) => {
    setSelectedMeter(meter);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const displayLabel =
    !selectedMeter || selectedMeter.id === "all"
      ? `All Meters (${metersList.length})`
      : selectedMeter.label;

  // Resolve each field: API value (if a valid primitive) ?? dummy fallback
  const d = apiData ?? {};
  const resolvedUsage       = extractPrimitive(getField(d, "currentMonthUsage", "CurrentMonthUsage", "monthlyUsage", "MonthlyUsage")) ?? DUMMY.currentMonthUsage;
  const resolvedUnit        = extractPrimitive(getField(d, "usageUnit", "UsageUnit", "unit", "Unit")) ?? DUMMY.usageUnit;
  const resolvedBadge       = extractPrimitive(getField(d, "badge", "Badge", "monthlyChangeText", "MonthlyChangeText")) ?? DUMMY.badge;
  const resolvedVsContract  = extractPrimitive(getField(d, "usageVsContracted", "UsageVsContracted", "utilizationPercent", "UtilizationPercent")) ?? DUMMY.usageVsContracted;
  const resolvedUsedMWh     = extractPrimitive(getField(d, "usedMWh", "UsedMWh", "usedAmount", "UsedAmount")) ?? DUMMY.usedMWh;
  const resolvedContractMWh = extractPrimitive(getField(d, "contractedMWh", "ContractedMWh", "contractedAmount", "ContractedAmount")) ?? DUMMY.contractedMWh;
  const resolvedPeak        = extractPrimitive(getField(d, "peakDemand", "PeakDemand")) ?? DUMMY.peakDemand;
  const resolvedPeakUnit    = extractPrimitive(getField(d, "peakDemandUnit", "PeakDemandUnit")) ?? DUMMY.peakDemandUnit;
  const resolvedPeakDate    = extractPrimitive(getField(d, "peakDemandDate", "PeakDemandDate")) ?? DUMMY.peakDemandDate;
  const resolvedYoy         = extractPrimitive(getField(d, "yoyChange", "YoyChange", "yOYChange", "YOYChange")) ?? DUMMY.yoyChange;
  const resolvedYoyAmt      = extractPrimitive(getField(d, "yoyAmount", "YoyAmount", "yOYAmount", "YOYAmount")) ?? DUMMY.yoyAmount;
  const resolvedYoyYear     = extractPrimitive(getField(d, "yoyYear", "YoyYear", "compareYear", "CompareYear")) ?? DUMMY.yoyYear;
  const resolvedLastUpdated = extractPrimitive(getField(d, "lastUpdated", "LastUpdated", "updatedAt", "UpdatedAt")) ?? DUMMY.lastUpdated;

  const usageMetrics = [
    {
      id: 1,
      label: "CURRENT MONTH USAGE",
      value: resolvedUsage,
      unit: resolvedUnit,
      badge: resolvedBadge,
      icon: Calendar,
    },
    {
      id: 2,
      label: "USAGE VS. CONTRACTED",
      value: `${resolvedVsContract}%`,
      subtext: "Utilized",
      details: [`${resolvedUsedMWh} MWh used`, `${resolvedContractMWh} MWh Contracted`],
      icon: Scale,
    },
    {
      id: 3,
      label: "PEAK DEMAND",
      value: resolvedPeak,
      unit: resolvedPeakUnit,
      date: resolvedPeakDate,
      icon: Flame,
    },
    {
      id: 4,
      label: "YOY CHANGE",
      value: `+${resolvedYoy}%`,
      trendText: `${resolvedYoyAmt} MWh vs ${resolvedYoyYear}`,
      trendColor: "#dc2626",
      icon: ArrowLeftRight,
    },
  ];

  const filteredAddresses = serviceAddresses.filter((a) =>
    a.toLowerCase().includes(serviceQuery.toLowerCase())
  );
  const serviceDisplayLabel = selectedAddress ?? "All Addresses";

  return (
    <div className={styles.usageSummaryWrapper}>
      <h2 className={styles.title}>USAGE SUMMARY</h2>
      <div className={styles.usageSummaryContainer}>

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
                  <ul className={styles.metersList} role="listbox">
                    <li>
                      <button
                        className={`${styles.meterItem} ${styles.allOption}`}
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
                          className={styles.meterItem}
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

            {/* Meter dropdown */}
            <div className={styles.filterSection} ref={dropdownRef}>
              <label className={styles.filterLabel}>Meter</label>
              <button
                className={`${styles.dropdownButton} ${styles.meterDropdownButton}`}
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

                  <ul className={styles.metersList} role="listbox">
                    <li>
                      <button
                        className={`${styles.meterItem} ${styles.allOption}`}
                        onClick={() => { setSelectedMeter(ALL_METER_OPTION); setIsDropdownOpen(false); setSearchQuery(""); }}
                        role="option"
                        aria-selected={selectedMeter?.id === "all"}
                      >
                        All Meters ({metersList.length})
                      </button>
                    </li>
                    {filteredMeters.map((meter) => (
                      <li key={meter.id}>
                        <button
                          className={styles.meterItem}
                          onClick={() => handleMeterSelect(meter)}
                          role="option"
                          aria-selected={selectedMeter?.id === meter.id}
                        >
                          {meter.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>
          <span className={styles.lastUpdated}>Last Updated On: {resolvedLastUpdated}</span>
        </div>

        <div className={styles.metricsGrid}>
          {usageMetrics.map((metric) => {
            const IconComponent = metric.icon;
            return (
              <div key={metric.id} className={styles.metricCard}>
                <div className={styles.metricMainRow}>
                  <div className={styles.metricHeader}>
                    <div className={styles.iconBase}>
                      <IconComponent size={24} className={styles.icon} />
                    </div>
                  </div>
                  <div className={styles.metricContent}>
                    <div className={styles.metricLabel}>{metric.label}</div>
                    <div className={styles.metricValue}>
                      {metric.value}
                      {metric.unit && (
                        <span className={styles.unit}> {metric.unit}</span>
                      )}
                      {metric.subtext && (
                        <span className={styles.subtext}> {metric.subtext}</span>
                      )}
                    </div>
                  </div>
                </div>
                {metric.badge && (
                  <div className={styles.positiveBadge}>{metric.badge}</div>
                )}
                {metric.details && (
                  <div className={styles.detailsRow}>
                    {metric.details.map((detail, idx) => (
                      <span key={idx} className={styles.neutralBadge}>
                        {detail}
                      </span>
                    ))}
                  </div>
                )}
                {metric.date && (
                  <div className={styles.neutralBadge}>{metric.date}</div>
                )}
                {metric.trendText && (
                  <div className={styles.negativeBadge} style={{ color: metric.trendColor }}>
                    <span className={styles.trendArrow}>↗</span> {metric.trendText}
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