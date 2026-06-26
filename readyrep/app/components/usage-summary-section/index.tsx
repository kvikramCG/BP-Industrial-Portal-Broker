"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/usage-summary.module.css";
import { ChevronDown, Calendar, Scale, Flame, ArrowLeftRight, Search } from "lucide-react";
import {
  type DropdownOption,
  getMeterDropdown,
  getMeterUsageSummary,
  type UsageSummaryData,
} from "@/services/homepage-summary";

const fallbackUsageSummary: UsageSummaryData = {
  currentMonthUsage: 850,
  currentMonthUnit: "MWh",
  usageVsContracted: 92,
  usedMwh: 85,
  contractedMwh: 92,
  peakDemand: 100,
  peakDemandUnit: "kW",
  peakDemandDate: "Aug 4, 2025",
  yoyChangePercent: 24,
  yoyTrendText: "148 MWh vs 2024",
  availableCards: {
    currentMonthUsage: true,
    usageVsContracted: true,
    peakDemand: true,
    yoyChange: true,
  },
};

export const UsageSummarySection = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [metersList, setMetersList] = useState<DropdownOption[]>([]);
  const [selectedMeter, setSelectedMeter] = useState<DropdownOption | null>(null);
  const [usageSummary, setUsageSummary] = useState<UsageSummaryData>(fallbackUsageSummary);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredMeters = metersList.filter((meter) =>
    meter.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const loadMeters = async () => {
      try {
        const response = await getMeterDropdown();
        setMetersList(response);
      } catch {
        setMetersList([]);
      }
    };

    loadMeters();
  }, []);

  useEffect(() => {
    if (!selectedMeter) {
      const allMeter = metersList.find((meter) => meter.id === "all");
      if (allMeter) {
        setSelectedMeter(allMeter);
      }
    }
  }, [metersList, selectedMeter]);

  useEffect(() => {
    const loadUsageSummary = async () => {
      try {
        const response = await getMeterUsageSummary(selectedMeter?.id);
        setUsageSummary(response);
      } catch {
        setUsageSummary(fallbackUsageSummary);
      }
    };

    loadUsageSummary();
  }, [selectedMeter]);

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

  const handleMeterSelect = (meter: DropdownOption) => {
    setSelectedMeter(meter);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const allMeterOption = metersList.find((meter) => meter.id === "all") ?? metersList[0] ?? null;
  const displayLabel = selectedMeter ? selectedMeter.label : allMeterOption?.label ?? "All Meters";
  const yoyChangePercent = usageSummary.yoyChangePercent ?? 0;
  const yoyTrendText = usageSummary.yoyTrendText ?? "";
  const currentMonthUsage = usageSummary.currentMonthUsage ?? 0;
  const currentMonthUnit = usageSummary.currentMonthUnit ?? "";
  const usageVsContracted = usageSummary.usageVsContracted ?? 0;
  const usedMwh = usageSummary.usedMwh ?? 0;
  const contractedMwh = usageSummary.contractedMwh ?? 0;
  const peakDemand = usageSummary.peakDemand ?? 0;
  const peakDemandUnit = usageSummary.peakDemandUnit ?? "";
  const peakDemandDate = usageSummary.peakDemandDate ?? "";

  const usageMetrics = [
    {
      id: 1,
      label: "CURRENT MONTH USAGE",
      value: String(currentMonthUsage),
      unit: currentMonthUnit,
      badge: `${Math.abs(yoyChangePercent)}% ${yoyChangePercent >= 0 ? "+" : "-"} vs last month`,
      icon: Calendar,
    },
    {
      id: 2,
      label: "USAGE VS. CONTRACTED",
      value: `${usageVsContracted}%`,
      subtext: "Utilized",
      details: [
        `${usedMwh} MWh used`,
        `${contractedMwh} MWh Contracted`,
      ],
      icon: Scale,
    },
    {
      id: 3,
      label: "PEAK DEMAND",
      value: String(peakDemand),
      unit: peakDemandUnit,
      date: peakDemandDate,
      icon: Flame,
    },
    {
      id: 4,
      label: "YOY CHANGE",
      value: `${yoyChangePercent >= 0 ? "+" : ""}${yoyChangePercent}%`,
      trendText: yoyTrendText,
      trendColor: yoyChangePercent >= 0 ? "#dc2626" : "#007F00",
      icon: ArrowLeftRight,
    },
  ].filter((metric) => {
    if (metric.id === 1) return usageSummary.availableCards.currentMonthUsage;
    if (metric.id === 2) return usageSummary.availableCards.usageVsContracted;
    if (metric.id === 3) return usageSummary.availableCards.peakDemand;
    if (metric.id === 4) return usageSummary.availableCards.yoyChange;
    return true;
  });

  return (
    <div className={styles.usageSummaryContainer}>
      <h2 className={styles.title}>USAGE SUMMARY</h2>
      
      <div className={styles.header}>
        <div className={styles.filterSection} ref={dropdownRef}>
          <label className={styles.filterLabel}>Meter</label>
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
              
              {/* <div className={styles.metersHeader}>Meters</div> */}
              
              <ul className={styles.metersList} role="listbox">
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
        <span className={styles.lastUpdated}>Last Updated On: 8/6/25, 1:59 PM</span>
      </div>

      <div className={styles.metricsGrid}>
        {usageMetrics.map((metric) => {
          const IconComponent = metric.icon;
          return (
            <div key={metric.id} className={styles.metricCard}>
              <div className={styles.metricMainRow}>
                <div className={styles.metricHeader}>
                  <IconComponent size={24} className={styles.icon} />
                </div>
                <div className={styles.metricContent}>
                  <div className={styles.metricLabel}>{metric.label}</div>
                  <div className={styles.metricValue}>
                    {metric.value}
                    {metric.unit && <span className={styles.unit}> {metric.unit}</span>}
                  </div>
                  {metric.subtext && <div className={styles.subtext}>{metric.subtext}</div>}
                </div>
              </div>
              {metric.badge && (
                <div className={styles.positiveBadge}>
                  {metric.badge}
                </div>
              )}
              {metric.details && (
                <div className={styles.detailsRow}>
                  {metric.details.map((detail, idx) => (
                    <span key={idx} className={styles.neutralBadge}>{detail}</span>
                  ))}
                </div>
              )}
              {metric.date && <div className={styles.neutralBadge}>{metric.date}</div>}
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
  );
};
