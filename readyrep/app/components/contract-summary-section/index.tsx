"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/contract-summary.module.css";
import { ChevronDown, FileText, CloudCog, Zap, Calendar, AlertTriangle, Search } from "lucide-react";

const contractsList = [
  { id: 1, label: "2453" },
  { id: 2, label: "2452" },
  { id: 3, label: "2451" },
];

const contractMetrics = [
  {
    id: 1,
    label: "ACTIVE CONTRACT",
    value: "4",
    icon: FileText,
    iconColor: "#007F00",
  },
  {
    id: 2,
    label: "TOTAL METER",
    value: "9",
    icon: CloudCog,
    iconColor: "#007F00",
  },
  {
    id: 3,
    label: "TOTAL CONTRACT VOLUME",
    value: "5200",
    unit: "MMh",
    icon: Zap,
    iconColor: "#007F00",
  },
  {
    id: 4,
    label: "EXPIRING IN 30 DAYS",
    value: "2",
    icon: Calendar,
    iconColor: "#007F00",
  },
  {
    id: 5,
    label: "EXPIRING CONTRACT",
    value: "2",
    icon: AlertTriangle,
    iconColor: "#dc2626",
    detail: "60 Days",
  },
];

export const ContractSummarySection = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContract, setSelectedContract] = useState<(typeof contractsList)[0] | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handleContractSelect = (contract: (typeof contractsList)[0]) => {
    setSelectedContract(contract);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const displayLabel = selectedContract ? selectedContract.label : `All Contracts (${contractsList.length})`;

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
              
              <div className={styles.contractsHeader}>
                All Contracts ({filteredContracts.length})
              </div>
              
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
        <span className={styles.lastUpdated}>Last Updated On: 8/6/25, 1:59 PM</span>
      </div>

      <div className={styles.metricsGrid}>
        {contractMetrics.map((metric) => {
          const IconComponent = metric.icon;
          return (
            <div key={metric.id} className={styles.metricCard}>
              <div className={styles.metricMainRow}>
                <div className={styles.metricHeader}>
                  <IconComponent size={24} className={styles.icon} style={{ color: metric.iconColor }} />
                </div>
                <div className={styles.metricContent}>
                  <div className={styles.metricLabel}>{metric.label}</div>
                  <div
                    className={`${styles.metricValue} ${metric.id === 5 ? styles.warningMetricValue : ""}`.trim()}
                  >
                    {metric.value}
                    {metric.unit && <span className={styles.unit}> {metric.unit}</span>}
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
