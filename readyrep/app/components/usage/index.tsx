"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "../ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { UsageChart } from "./usage-charts";
import { UsageTable } from "./usage-table";
import { UsageStats } from "./usage-stats";
import { UsageFilters } from "./usage-dropdown";
import { ChartSummaryStats } from "./chart-summary-stats";
import SkeletonCard from "../ui/skeleton-card";
import styles from "../../../styles/usage.module.css";
import { usage } from "@/utils/api-url";
import { getAsync } from "@/utils/api-request";

type UsageStatus = "low" | "medium" | "high";

export interface UsageData {
  usageDate: string;
  usageAmount: number;
  Status: UsageStatus;
}

type UsageRecord = {
  date: string;
  meterId: string;
  usage: number;
  contractedVolume: number;
  marketVolume: number;
  averageTemperature: number;
};

type UsageApiResponse = {
  usageData?: UsageData[];
  records?: UsageRecord[];
  totalUsage?: number;
  peakUsage?: number;
  minUsage?: number;
  maxUsage?: number;
  average?: number;
  error?: string;
  summary?: {
    totalUsage?: number;
    peakDemand?: number;
    currentMonthUsage?: number;
    usageVariance?: number;
  };
};

const fallbackRecords: UsageRecord[] = [
  { date: "2025-08-01", meterId: "00313867", usage: 6.7, contractedVolume: 6.9, marketVolume: 2.5, averageTemperature: 85 },
  { date: "2025-08-02", meterId: "00313867", usage: 7.0, contractedVolume: 6.9, marketVolume: 2.6, averageTemperature: 85 },
  { date: "2025-08-03", meterId: "00313867", usage: 7.3, contractedVolume: 6.9, marketVolume: 2.8, averageTemperature: 84 },
  { date: "2025-08-04", meterId: "00313867", usage: 7.5, contractedVolume: 6.9, marketVolume: 2.7, averageTemperature: 82 },
  { date: "2025-08-05", meterId: "00313867", usage: 7.7, contractedVolume: 6.9, marketVolume: 2.9, averageTemperature: 79 },
  { date: "2025-08-06", meterId: "00313867", usage: 7.5, contractedVolume: 6.9, marketVolume: 2.8, averageTemperature: 76 },
  { date: "2025-08-07", meterId: "00313867", usage: 8.0, contractedVolume: 6.9, marketVolume: 2.7, averageTemperature: 74 },
  { date: "2025-08-08", meterId: "00313867", usage: 8.5, contractedVolume: 6.9, marketVolume: 2.9, averageTemperature: 72 },
  { date: "2025-08-09", meterId: "00313867", usage: 8.7, contractedVolume: 6.9, marketVolume: 3.0, averageTemperature: 70 },
  { date: "2025-08-10", meterId: "00313867", usage: 8.9, contractedVolume: 6.9, marketVolume: 2.8, averageTemperature: 69 },
  { date: "2025-08-11", meterId: "00313867", usage: 10.9, contractedVolume: 8.0, marketVolume: 2.7, averageTemperature: 68 },
  { date: "2025-08-12", meterId: "00313867", usage: 10.5, contractedVolume: 8.0, marketVolume: 2.8, averageTemperature: 67 },
  { date: "2025-08-13", meterId: "00313867", usage: 10.2, contractedVolume: 8.0, marketVolume: 2.7, averageTemperature: 66 },
  { date: "2025-08-14", meterId: "00313867", usage: 10.9, contractedVolume: 8.0, marketVolume: 2.7, averageTemperature: 64 },
  { date: "2025-08-15", meterId: "00313867", usage: 10.0, contractedVolume: 8.0, marketVolume: 2.6, averageTemperature: 62 },
  { date: "2025-08-16", meterId: "00313867", usage: 9.8, contractedVolume: 8.0, marketVolume: 2.6, averageTemperature: 61 },
  { date: "2025-08-17", meterId: "00313867", usage: 9.3, contractedVolume: 8.0, marketVolume: 2.5, averageTemperature: 60 },
  { date: "2025-08-18", meterId: "00313867", usage: 9.0, contractedVolume: 8.0, marketVolume: 2.4, averageTemperature: 58 },
  { date: "2025-08-19", meterId: "00313867", usage: 8.6, contractedVolume: 8.0, marketVolume: 2.5, averageTemperature: 57 },
  { date: "2025-08-20", meterId: "00313867", usage: 8.1, contractedVolume: 8.0, marketVolume: 2.4, averageTemperature: 55 },
  { date: "2025-08-21", meterId: "00313867", usage: 7.7, contractedVolume: 8.0, marketVolume: 2.4, averageTemperature: 54 },
  { date: "2025-08-22", meterId: "00313867", usage: 7.2, contractedVolume: 8.0, marketVolume: 2.3, averageTemperature: 53 },
  { date: "2025-08-23", meterId: "00313867", usage: 6.8, contractedVolume: 8.0, marketVolume: 2.4, averageTemperature: 52 },
  { date: "2025-08-24", meterId: "00313867", usage: 6.5, contractedVolume: 8.0, marketVolume: 2.3, averageTemperature: 51 },
  { date: "2025-08-25", meterId: "00313867", usage: 6.2, contractedVolume: 8.0, marketVolume: 2.2, averageTemperature: 50 },
  { date: "2025-08-26", meterId: "00313867", usage: 5.9, contractedVolume: 8.0, marketVolume: 2.2, averageTemperature: 48 },
  { date: "2025-08-27", meterId: "00313867", usage: 5.4, contractedVolume: 8.0, marketVolume: 2.3, averageTemperature: 47 },
  { date: "2025-08-28", meterId: "00313867", usage: 5.1, contractedVolume: 8.0, marketVolume: 2.2, averageTemperature: 46 },
  { date: "2025-08-29", meterId: "00313867", usage: 4.9, contractedVolume: 8.0, marketVolume: 2.1, averageTemperature: 45 },
  { date: "2025-08-30", meterId: "00313867", usage: 4.7, contractedVolume: 8.0, marketVolume: 2.1, averageTemperature: 44 },
  { date: "2025-08-31", meterId: "00313867", usage: 4.5, contractedVolume: 8.0, marketVolume: 2.0, averageTemperature: 43 },
];

const defaultFilters = {
  utility: "Electricity",
  startDate: "08/01/2025",
  endDate: "08/31/2025",
  timeRange: "Days",
  error: "",
};

export default function UsageTab() {
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [records, setRecords] = useState<UsageRecord[]>(fallbackRecords);
  const [totalUsage, setTotalUsage] = useState(0);
  const [peakUsage, setPeakUsage] = useState(0);
  const [minUsage, setMinUsage] = useState(0);
  const [maxUsage, setMaxUsage] = useState(0);
  const [average, setAverage] = useState(0);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
  const [contractId, setContractId] = useState("2453");
  const [contractSearchTerm, setContractSearchTerm] = useState("");

  // Mock contract IDs for navigation
  const contractIds = ["2450", "2451", "2452", "2453", "2454", "2455"];
  const currentContractIndex = contractIds.indexOf(contractId);

  const handlePreviousContract = () => {
    if (currentContractIndex > 0) {
      setContractId(contractIds[currentContractIndex - 1]);
    }
  };

  const handleNextContract = () => {
    if (currentContractIndex < contractIds.length - 1) {
      setContractId(contractIds[currentContractIndex + 1]);
    }
  };

  const filteredContractIds = contractIds.filter((id) =>
    id.includes(contractSearchTerm.toLowerCase())
  );

  const getUsage = useCallback(async () => {
    setLoading(true);
    try {
      const params = [
        `accountID=${encodeURIComponent(sessionStorage.getItem("userId") || "")}`,
        `timeRange=${encodeURIComponent(filters.timeRange)}`,
        `startDate=${encodeURIComponent(filters.startDate)}`,
        `endDate=${encodeURIComponent(filters.endDate)}`,
        `utility=${encodeURIComponent(filters.utility)}`,
      ];
      const response = await getAsync(`${usage.getUsageInsights}?${params.join("&")}`);
      const data = response?.data as UsageApiResponse | undefined;

      if (data && typeof data === "object") {
        setUsageData(data.usageData ?? []);
        setRecords(data.records ?? fallbackRecords);
        setTotalUsage(data.summary?.totalUsage ?? data.totalUsage ?? 0);
        setPeakUsage(data.summary?.peakDemand ?? data.peakUsage ?? 0);
        setMinUsage(data.minUsage ?? 0);
        setMaxUsage(data.maxUsage ?? 0);
        setAverage(data.average ?? 0);
        setApiError(data.error || "");
      } else {
        setRecords(fallbackRecords);
        setUsageData(fallbackRecords.map((record) => ({
          usageDate: record.date,
          usageAmount: record.usage,
          Status: record.usage > 9 ? "high" : record.usage > 7 ? "medium" : "low",
        })));
        setTotalUsage(320.4);
        setPeakUsage(12.4);
        setMinUsage(4.5);
        setMaxUsage(11.6);
        setAverage(8.2);
        setApiError("");
      }
    } catch (error) {
      setApiError("Showing sample usage data while the service is unavailable.");
      setRecords(fallbackRecords);
      setUsageData(fallbackRecords.map((record) => ({
        usageDate: record.date,
        usageAmount: record.usage,
        Status: record.usage > 9 ? "high" : record.usage > 7 ? "medium" : "low",
      })));
      setTotalUsage(320.4);
      setPeakUsage(12.4);
      setMinUsage(4.5);
      setMaxUsage(11.6);
      setAverage(8.2);
      console.error("Failed to fetch usage data:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    getUsage();
  }, [getUsage]);

  const summaryMetrics = useMemo(
    () => [
      {
        title: "Total Usage",
        value: (totalUsage || records.reduce((sum, record) => sum + record.usage, 0)).toFixed(0),
        unit: "MWh",
        subtitle: "12% + vs last month",
        icon: "/Images/TotalUsage.svg",
      },
      {
        title: "Peak Demand",
        value: (peakUsage || 1.2).toFixed(1),
        unit: "kW",
        subtitle: "May 8, 2026",
        icon: "/Images/PeakDemand.svg",
      },
      {
        title: "Current Month Usage",
        value: records.reduce((sum, record) => sum + record.usage, 0).toFixed(1),
        unit: "MWh",
        subtitle: "92 MWh contracted",
        icon: "/Images/CurrentMonthUsage.svg",
      },
      {
        title: "Usage Variance",
        value: (totalUsage > 0 ? Math.max(0, ((peakUsage - average) / Math.max(peakUsage, 1)) * 100) : 12.4).toFixed(1),
        unit: "%",
        subtitle: "148 MWh vs 2025",
        icon: "/Images/UsageVariance.svg",
      },
    ],
    [average, peakUsage, records, totalUsage]
  );

  const chartSource = usageData.length
    ? usageData
    : records.map((record) => ({
        usageDate: record.date,
        usageAmount: record.usage,
        Status: record.usage > 9 ? "high" : record.usage > 7 ? "medium" : "low",
      }));

  const filteredRecords = records.filter((record) =>
    record.meterId.toLowerCase().includes(searchValue.toLowerCase())
  );

  if (loading) {
    return (
      <div className={styles.usagePage}>
        <SkeletonCard height={260} />
        <SkeletonCard height={540} />
        <SkeletonCard height={420} />
      </div>
    );
  }

  return (
    <div className={styles.usagePage}>
      {/* Page Title */}
      <h1 className={styles.usagePageTitle}>Usage</h1>

      {/* Contract ID Section */}
      <div className={styles.contractIdSection}>
        <div className={styles.contractIdBlock}>
          <label className={styles.contractLabel}>Contract ID</label>
          <div className={styles.contractDropdown}>
            <Select value={contractId} onValueChange={setContractId}>
              <SelectTrigger className={styles.selectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={styles.selectContent}>
                <div className={styles.selectSearchWrap}>
                  <Input
                    type="text"
                    placeholder="Search here..."
                    value={contractSearchTerm}
                    onChange={(e) => setContractSearchTerm(e.target.value)}
                    className={styles.selectSearchInput}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  <span className={styles.selectSearchIcon}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                </div>
                {filteredContractIds.map((id) => (
                  <SelectItem key={id} value={id}>
                    {id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className={styles.navigationButtons}>
          <button
            onClick={handlePreviousContract}
            disabled={currentContractIndex === 0}
            className={styles.navButton}
            aria-label="Previous contract"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Previous
          </button>
          <button
            onClick={handleNextContract}
            disabled={currentContractIndex === contractIds.length - 1}
            className={styles.navButton}
            aria-label="Next contract"
          >
            Next
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>

      <section className={styles.sectionBlock}>
        <div className={styles.sectionTitleRow}>
          <div>
            <p className={styles.sectionEyebrow}>Usage Summary</p>
          </div>
        </div>

        <Card className={styles.summaryCard}>
          <CardHeader className={styles.summaryCardHeader}>
            <div className={styles.summaryHeaderRow}> 
              <div className={styles.summaryMeterBlock}>
                <UsageFilters filters={filters} onFiltersChange={setFilters} compact />
              </div>
              <div className={styles.summaryUpdatedBlock}>
                <div className={styles.lastUpdatedPill}>Last Updated On: 8/6/25, 1:59 PM</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className={styles.summaryCardContent}>
            <UsageStats loading={loading} metrics={summaryMetrics} />
          </CardContent>
        </Card>
      </section>

      {apiError ? <div className={styles.errorMsg}>{apiError}</div> : null}

      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeaderRow}>
          <p className={styles.sectionHeading}>Usage Trend</p>
          <UsageFilters filters={filters} onFiltersChange={setFilters} trend />
        </div>

        <Card className={styles.trendCard}>
          <CardContent className={styles.trendCardContent}>
            <UsageChart data={chartSource} loading={loading} records={records} />
            <ChartSummaryStats
              totalUsage={records.reduce((sum, record) => sum + record.usage, 0)}
              contractedVolume={records.reduce((sum, record) => sum + record.contractedVolume, 0)}
              marketVolume={records.reduce((sum, record) => sum + record.marketVolume, 0)}
              contractCoverage={
                records.length > 0
                  ? (records.reduce((sum, record) => sum + record.contractedVolume, 0) / 
                    records.reduce((sum, record) => sum + record.usage, 0)) * 100
                  : 0
              }
            />
          </CardContent>
        </Card>
      </section>

      <section className={styles.sectionBlock}>
        <UsageTable
          data={[...filteredRecords].reverse()}
          loading={loading}
          utility={filters.utility}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
        />
      </section>
    </div>
  );
}
