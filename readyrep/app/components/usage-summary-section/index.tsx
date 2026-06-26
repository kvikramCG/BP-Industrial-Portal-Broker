"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/usage-summary.module.css";
import { ChevronDown, Calendar, Scale, Flame, ArrowLeftRight, Search } from "lucide-react";

const metersList = [
  { id: 1, label: "00313867" },
  { id: 2, label: "00313868" },
  { id: 3, label: "00313869" },
];

const usageMetrics = [
  {
    id: 1,
    label: "CURRENT MONTH USAGE",
    value: "850",
    unit: "MWh",
    badge: "12% + vs last month",
    icon: Calendar,
  },
  {
    id: 2,
    label: "USAGE VS. CONTRACTED",
    value: "92%",
    subtext: "Utilized",
    details: ["85 MWh used", "92 MWh Contracted"],
    icon: Scale,
  },
  {
    id: 3,
    label: "PEAK DEMAND",
    value: "100",
    unit: "kW",
    date: "Aug 4, 2025",
    icon: Flame,
  },
  {
    id: 4,
    label: "YOY CHANGE",
    value: "+24%",
    trendText: "148 MWh vs 2024",
    trendColor: "#dc2626",
    icon: ArrowLeftRight,
  },
];

export const UsageSummarySection = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMeter, setSelectedMeter] = useState<(typeof metersList)[0] | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handleMeterSelect = (meter: (typeof metersList)[0]) => {
    setSelectedMeter(meter);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const displayLabel = selectedMeter ? selectedMeter.label : `All Meters (${metersList.length})`;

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
              
              <div className={styles.metersHeader}>
                All Meters ({filteredMeters.length})
              </div>
              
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
