"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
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
const API_BASE_URL = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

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

type MeterSummaryResponse = {
  contractId: string;
  meterId: string;
  label: string;
  lastUpdated: string;
  totalUsage: {
    totalMWh: number;
    vsLastMonthPercent: number;
    vsLastMonthDirection: "up" | "down";
  };
  currentMonthUsage: {
    usageMWh: number;
    contractedMWh: number;
  };
  peakDemand: {
    peakKW: number;
    peakDate: string;
  };
  usageVariance: {
    changePercent: number;
    direction: "up" | "down";
    comparedMWh: number;
    comparedYear: number;
  };
};

type UsageTrendDataPoint = {
  day: number;
  actualUsageMWh: number;
  contractedBlockedVolumeMWh: number;
  marketIndexVolumeMWh: number;
  averageTemperatureF: number;
};

type UsageTrendResponse = {
  contractId: string;
  meterId: string;
  startDate: string;
  endDate: string;
  dataPoints: UsageTrendDataPoint[];
  summary: {
    totalUsageMWh: number;
    contractedBlockedVolumeMWh: number;
    marketIndexVolumeMWh: number;
    contractCoveragePercent: number;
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
  utility: "00313867",
  startDate: "05/01/2026",
  endDate: "05/31/2026",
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
  const [contracts, setContracts] = useState<{ contractId: string; label: string }[]>([]);
  const [meterOptions, setMeterOptions] = useState<{ value: string; label: string }[]>([]);
  const allMeterOptions = useRef<{ value: string; label: string }[]>([]);
  const [lastUpdated, setLastUpdated] = useState("");
  const [meterSummary, setMeterSummary] = useState<MeterSummaryResponse | null>(null);
  const [usageTrend, setUsageTrend] = useState<UsageTrendResponse | null>(null);
  const [serviceAddresses, setServiceAddresses] = useState<string[]>([]);
  const [selectedServiceAddress, setSelectedServiceAddress] = useState("");

  useEffect(() => {
    const fetchContractDropdown = async () => {
      try {
        const token = sessionStorage.getItem("accessToken") ?? "";
        const res = await axios.get<{
          lastUpdated: string;
          contracts: { contractId: string; label: string }[];
        }>(`${API_BASE_URL}/api/GetContractDropdown`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const fetched = res.data.contracts;
        setContracts(fetched);
        const defaultContract = fetched.find((c) => c.contractId === "2453");
        if (defaultContract) {
          setContractId(defaultContract.contractId);
        } else if (fetched.length > 0) {
          setContractId(fetched[0].contractId);
        }

      } catch {
        // keep empty; falls back to no items
      }
    };
    fetchContractDropdown();
  }, []);

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const token = sessionStorage.getItem("accessToken") ?? "";
        const res = await axios.get<string[]>(`${API_BASE_URL}/api/GetRenewalAddressDD`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (Array.isArray(res.data)) {
          setServiceAddresses(res.data);
        }
      } catch {
        // keep empty on error
      }
    };
    fetchAddresses();
  }, []);

  const currentContractIndex = contracts.findIndex((c) => c.contractId === contractId);

  useEffect(() => {
    const fetchMeterDropdown = async () => {
      try {
        const token = sessionStorage.getItem("accessToken") ?? "";
        const res = await axios.get<{
          lastUpdated: string;
          meters: { meterId: string; label: string }[];
        }>(`${API_BASE_URL}/api/GetMeterDropdown`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const data = res.data;
        const options = data.meters.map((m) => ({ value: m.meterId, label: m.label }));
        setMeterOptions(options);
        allMeterOptions.current = options;
        const defaultMeter = options.find(
          (m) => m.value === "00313867"
        );
        if (options.length > 0) {
          setFilters((prev) => ({ ...prev, utility: defaultMeter ? defaultMeter.value : options[0].value }));
        }
        if (data.lastUpdated) {
          const d = new Date(data.lastUpdated);
          setLastUpdated(
            d.toLocaleString("en-US", {
              month: "numeric",
              day: "numeric",
              year: "2-digit",
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })
          );
        }
      } catch {
        // keep empty; UsageFilters falls back to its defaults
      }
    };
    fetchMeterDropdown();
  }, []);

  useEffect(() => {
    if (!contractId || !filters.utility) return;
    const fetchContractMeterSummary = async () => {
      try {
        const token = sessionStorage.getItem("accessToken") ?? "";
        const res = await axios.get<MeterSummaryResponse>(
          `${API_BASE_URL}/api/GetContractMeterSummary?contractId=${encodeURIComponent(contractId)}&meterId=${encodeURIComponent(filters.utility)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        setMeterSummary(res.data);
      } catch {
        setMeterSummary(null);
      }
    };
    fetchContractMeterSummary();
  }, [contractId, filters.utility]);

  useEffect(() => {
    if (!contractId || !filters.utility || !filters.startDate || !filters.endDate) return;
    const toISODate = (mmddyyyy: string) => {
      const [m, d, y] = mmddyyyy.split("/");
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    };
    const fetchUsageTrend = async () => {
      try {
        const token = sessionStorage.getItem("accessToken") ?? "";
        const res = await axios.get<UsageTrendResponse>(
          `${API_BASE_URL}/api/GetUsageTrend?contractId=${encodeURIComponent(contractId)}&meterId=${encodeURIComponent(filters.utility)}&startDate=${toISODate(filters.startDate)}&endDate=${toISODate(filters.endDate)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        setUsageTrend(res.data);
      } catch {
        setUsageTrend(null);
      }
    };
    fetchUsageTrend();
  }, [contractId, filters.utility, filters.startDate, filters.endDate]);

  useEffect(() => {
    if (!contractId || contractId === "all") {
      setMeterOptions(allMeterOptions.current);
      if (allMeterOptions.current.length > 0) {
        setFilters((prev) => ({ ...prev, utility: allMeterOptions.current[0].value }));
      }
      return;
    }
    const fetchMetersByContract = async () => {
      try {
        const token = sessionStorage.getItem("accessToken") ?? "";
        const res = await axios.get(
          `${API_BASE_URL}/api/GetMeterIdsByContractId?contractId=${encodeURIComponent(contractId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        console.log("[GetMeterIdsByContractId] raw response:", res.data);
        const raw: unknown[] = Array.isArray(res.data) ? res.data : [];
        const options = raw
          .map((m: unknown) => {
            const rec = m as Record<string, string>;
            const value =
              rec.meterId ?? rec.MeterId ?? rec.meterID ?? rec.MeterID ?? rec.id ?? "";
            const label =
              rec.label ?? rec.Label ?? rec.name ?? rec.Name ?? rec.meterName ?? value;
            return { value, label };
          })
          .filter((o) => o.value);
        const defaultMeter = options.find(m => m.value === "00313867");
        if (options.length > 0) {
          setMeterOptions(options);
          setFilters((prev) => ({ ...prev, utility: defaultMeter ? defaultMeter.value : options[0].value }));
        } else {
          // API returned nothing useful — restore all meters
          console.warn("[GetMeterIdsByContractId] no usable meters in response, restoring all");
          setMeterOptions(allMeterOptions.current);
          if (allMeterOptions.current.length > 0) {
            setFilters((prev) => ({ ...prev, utility: allMeterOptions.current[0].value }));
          }
        }
      } catch (err) {
        console.error("[GetMeterIdsByContractId] error:", err);
        // on error restore all meters
        setMeterOptions(allMeterOptions.current);
        if (allMeterOptions.current.length > 0) {
          setFilters((prev) => ({ ...prev, utility: allMeterOptions.current[0].value }));
        }
      }
    };
    fetchMetersByContract();
  }, [contractId]);

  const handlePreviousContract = () => {
    if (currentContractIndex > 0) {
      setContractId(contracts[currentContractIndex - 1].contractId);
    }
  };

  const handleNextContract = () => {
    if (currentContractIndex < contracts.length - 1) {
      setContractId(contracts[currentContractIndex + 1].contractId);
    }
  };

  const filteredContracts = contracts.filter((c) =>
    c.label.toLowerCase().includes(contractSearchTerm.toLowerCase())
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
        value: meterSummary
          ? meterSummary.totalUsage.totalMWh.toFixed(0)
          : (totalUsage || records.reduce((sum, record) => sum + record.usage, 0)).toFixed(0),
        unit: "MWh",
        subtitle: meterSummary
          ? `${meterSummary.totalUsage.vsLastMonthPercent}% ${meterSummary.totalUsage.vsLastMonthDirection === "up" ? "+" : "-"} vs last month`
          : "12% + vs last month",
        icon: "/Images/TotalUsage.svg",
      },
      {
        title: "Peak Demand",
        value: meterSummary
          ? meterSummary.peakDemand.peakKW.toFixed(1)
          : (peakUsage || 1.2).toFixed(1),
        unit: "kW",
        subtitle: meterSummary ? meterSummary.peakDemand.peakDate : "May 8, 2026",
        icon: "/Images/PeakDemand.svg",
      },
      {
        title: "Current Month Usage",
        value: meterSummary
          ? meterSummary.currentMonthUsage.usageMWh.toFixed(1)
          : records.reduce((sum, record) => sum + record.usage, 0).toFixed(1),
        unit: "MWh",
        subtitle: meterSummary
          ? `${meterSummary.currentMonthUsage.contractedMWh} MWh contracted`
          : "92 MWh contracted",
        icon: "/Images/CurrentMonthUsage.svg",
      },
      {
        title: "Usage Variance",
        value: meterSummary
          ? meterSummary.usageVariance.changePercent.toFixed(1)
          : (totalUsage > 0 ? Math.max(0, ((peakUsage - average) / Math.max(peakUsage, 1)) * 100) : 12.4).toFixed(1),
        unit: "%",
        subtitle: meterSummary
          ? `${meterSummary.usageVariance.comparedMWh} MWh vs ${meterSummary.usageVariance.comparedYear}`
          : "148 MWh vs 2025",
        icon: "/Images/UsageVariance.svg",
      },
    ],
    [average, meterSummary, peakUsage, records, totalUsage]
  );

  const displayRecords = useMemo(() => {
    if (usageTrend && usageTrend.dataPoints.length > 0) {
      const [year, month] = usageTrend.startDate.split("T")[0].split("-").map(Number);
      const pad = (n: number) => String(n).padStart(2, "0");
      return usageTrend.dataPoints.map((dp) => ({
        date: `${year}-${pad(month)}-${pad(dp.day)}`,
        meterId: usageTrend.meterId,
        usage: dp.actualUsageMWh,
        contractedVolume: dp.contractedBlockedVolumeMWh,
        marketVolume: dp.marketIndexVolumeMWh,
        averageTemperature: dp.averageTemperatureF,
      }));
    }
    return records;
  }, [usageTrend, records]);

  const chartSource = useMemo(() => {
    if (usageTrend && usageTrend.dataPoints.length > 0) {
      const [year, month] = usageTrend.startDate.split("T")[0].split("-").map(Number);
      const pad = (n: number) => String(n).padStart(2, "0");
      return usageTrend.dataPoints.map((dp) => ({
        usageDate: `${year}-${pad(month)}-${pad(dp.day)}`,
        usageAmount: dp.actualUsageMWh,
        Status: (dp.actualUsageMWh > 4 ? "high" : dp.actualUsageMWh > 2 ? "medium" : "low") as UsageStatus,
      }));
    }
    return usageData.length
      ? usageData
      : records.map((r) => ({
          usageDate: r.date,
          usageAmount: r.usage,
          Status: (r.usage > 9 ? "high" : r.usage > 7 ? "medium" : "low") as UsageStatus,
        }));
  }, [usageTrend, usageData, records]);

  const filteredRecords = displayRecords.filter((record) =>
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
                {filteredContracts.map((c) => (
                  <SelectItem key={c.contractId} value={c.contractId}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className={styles.navigationButtons}>
          <button
            onClick={handlePreviousContract}
            disabled={currentContractIndex <= 0}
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
            disabled={currentContractIndex === contracts.length - 1}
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
              <div style={{ display: "flex", alignItems: "flex-end", gap: "1rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={{ fontSize: 15, color: "#6b7280", fontWeight: 500, marginBottom: "4px" }}>Service Address</span>
                <select
                  style={{
                    height: 39,
                    padding: "0 32px 0 10px",
                    border: "1px solid gray",
                    borderRadius: 6,
                    fontSize: 13,
                    color: "#374151",
                    background: "#fff",
                    minWidth: 240,
                    appearance: "none",
                    backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")",
                    backgroundPosition: "right 8px center",
                    backgroundSize: "14px",
                    backgroundRepeat: "no-repeat",
                    cursor: "pointer",
                    outline: "none",
                  }}
                  value={selectedServiceAddress}
                  onChange={(e) => setSelectedServiceAddress(e.target.value)}
                >
                  <option value="">All addresses</option>
                  {serviceAddresses.map((addr) => (
                    <option key={addr} value={addr}>{addr}</option>
                  ))}
                </select>
              </div>
              <div className={styles.summaryMeterBlock}>
                <UsageFilters filters={filters} onFiltersChange={setFilters} compact meterOptions={meterOptions} />
              </div>
              </div>
              <div className={styles.summaryUpdatedBlock}>
                <div className={styles.lastUpdatedPill}>
                  {lastUpdated ? `Last updated on: ${lastUpdated}` : "Last Updated On: 8/6/25, 1:59 PM"}
                </div>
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
          <UsageFilters filters={filters} onFiltersChange={setFilters} trend meterOptions={meterOptions} />
        </div>

        <Card className={styles.trendCard}>
          <CardContent className={styles.trendCardContent}>
            <UsageChart data={chartSource} loading={loading} records={displayRecords} />
            <ChartSummaryStats
              totalUsage={usageTrend ? usageTrend.summary.totalUsageMWh : displayRecords.reduce((s, r) => s + r.usage, 0)}
              contractedVolume={usageTrend ? usageTrend.summary.contractedBlockedVolumeMWh : displayRecords.reduce((s, r) => s + r.contractedVolume, 0)}
              marketVolume={usageTrend ? usageTrend.summary.marketIndexVolumeMWh : displayRecords.reduce((s, r) => s + r.marketVolume, 0)}
              contractCoverage={usageTrend ? usageTrend.summary.contractCoveragePercent
                : displayRecords.length > 0
                  ? (displayRecords.reduce((s, r) => s + r.contractedVolume, 0) / displayRecords.reduce((s, r) => s + r.usage, 0)) * 100
                  : 0}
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
