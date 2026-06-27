"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/styles/contract-summary.module.css";
import { ChevronDown, FileText, CloudCog, Zap, Calendar, AlertTriangle, Search } from "lucide-react";
import {
  type ContractSummaryData,
  type DropdownOption,
  getContractDropdown,
  getContractSummary,
} from "@/services/homepage-summary";

const fallbackContractSummary: ContractSummaryData = {
  activeContract: 4,
  totalMeter: 9,
  totalContractVolume: 5200,
  totalContractVolumeUnit: "MWh",
  expiringIn30Days: 2,
  expiringContract: 2,
  expiringContractDetail: "60 Days",
  availableCards: {
    activeContract: true,
    totalMeter: true,
    totalContractVolume: true,
    expiringIn30Days: true,
    expiringContract: true,
  },
};

export const ContractSummarySection = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [contractsList, setContractsList] = useState<DropdownOption[]>([]);
  const [selectedContract, setSelectedContract] = useState<DropdownOption | null>(null);
  const [contractSummary, setContractSummary] = useState<ContractSummaryData>(fallbackContractSummary);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredContracts = contractsList.filter((contract) =>
    contract.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const loadContracts = async () => {
      try {
        const response = await getContractDropdown();
        setContractsList(response);
      } catch {
        setContractsList([]);
      }
    };

    loadContracts();
  }, []);

  useEffect(() => {
    if (!selectedContract) {
      const allContract = contractsList.find((contract) => contract.id === "all");
      if (allContract) {
        setSelectedContract(allContract);
      }
    }
  }, [contractsList, selectedContract]);

  useEffect(() => {
    const loadContractSummary = async () => {
      try {
        const response = await getContractSummary(selectedContract?.id);
        setContractSummary(response);
      } catch {
        setContractSummary(fallbackContractSummary);
      }
    };

    loadContractSummary();
  }, [selectedContract]);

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

  const handleContractSelect = (contract: DropdownOption) => {
    setSelectedContract(contract);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const allContractOption = contractsList.find((contract) => contract.id === "all") ?? contractsList[0] ?? null;
  const displayLabel = selectedContract ? selectedContract.label : allContractOption?.label ?? "All Contracts";
  const activeContract = contractSummary.activeContract ?? 0;
  const totalMeter = contractSummary.totalMeter ?? 0;
  const totalContractVolume = contractSummary.totalContractVolume ?? 0;
  const totalContractVolumeUnit = contractSummary.totalContractVolumeUnit ?? "";
  const expiringIn30Days = contractSummary.expiringIn30Days ?? 0;
  const expiringContract = contractSummary.expiringContract ?? 0;
  const expiringContractDetail = contractSummary.expiringContractDetail ?? "";

  const contractMetrics = [
    {
      id: 1,
      label: "ACTIVE CONTRACT",
      value: String(activeContract),
      icon: FileText,
      iconColor: "#007F00",
    },
    {
      id: 2,
      label: "TOTAL METER",
      value: String(totalMeter),
      icon: CloudCog,
      iconColor: "#007F00",
    },
    {
      id: 3,
      label: "TOTAL CONTRACT VOLUME",
      value: String(totalContractVolume),
      unit: totalContractVolumeUnit,
      icon: Zap,
      iconColor: "#007F00",
    },
    {
      id: 4,
      label: "EXPIRING IN 30 DAYS",
      value: String(expiringIn30Days),
      icon: Calendar,
      iconColor: "#007F00",
    },
    {
      id: 5,
      label: "EXPIRING CONTRACT",
      value: String(expiringContract),
      icon: AlertTriangle,
      iconColor: "#dc2626",
      detail: expiringContractDetail,
    },
  ].filter((metric) => {
    if (metric.id === 1) return contractSummary.availableCards.activeContract;
    if (metric.id === 2) return contractSummary.availableCards.totalMeter;
    if (metric.id === 3) return contractSummary.availableCards.totalContractVolume;
    if (metric.id === 4) return contractSummary.availableCards.expiringIn30Days;
    if (metric.id === 5) return contractSummary.availableCards.expiringContract;
    return true;
  });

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
              
              {/* <div className={styles.contractsHeader}>Contracts</div> */}
              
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
