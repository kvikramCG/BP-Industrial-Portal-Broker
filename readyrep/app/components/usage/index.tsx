"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { UsageChart } from "./usage-charts";
import { UsageTable } from "./usage-table";
import { EnergySavingTips } from "./saving-tips";
import { UsageStats } from "./usage-stats";
import { UsageFilters } from "./usage-dropdown";
import styles from "../../../styles/usage.module.css";
import { usage } from "@/utils/api-url";
import { getAsync } from "@/utils/api-request";
import SkeletonCard from "../ui/skeleton-card";
import { Button } from "../ui/button";

type Status = "low" | "medium" | "high";

export interface UsageData {
  usageDate: string;
  usageAmount: number;
  Status: Status;
}

export function UsageTab() {
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [totalUsage, setTotalUsage] = useState(0);
  const [peakUsage, setPeakUsage] = useState(0);
  const [minUsage, setMinUsage] = useState(0);
  const [maxUsage, setMaxUsage] = useState(0);
  const [average, setAverage] = useState(0);
  const [apiError, setApiError] = useState("");
  const [reportType, setReportType] = useState<"graph" | "table">("graph");

  const [filters, setFilters] = useState<{
    utility: string;
    startDate: string;
    endDate: string;
    timeRange: string;
    error: string;
  }>({
    utility: "Electricity",
    startDate: "07/16/2025",
    endDate: "08/11/2025",
    timeRange: "Days",
    error: ""
  });
  const [loading, setLoading] = useState(true);

  const getUsage = useCallback(async () => {
    setLoading(true);
    try {
      // Build the exact object required by backend, with correct param order and names
      const params = [
        `accountID=${encodeURIComponent(
          sessionStorage.getItem("userId") || ""
        )}`,
        `timeRange=${encodeURIComponent(filters.timeRange)}`,
        `startDate=${filters.startDate}`,
        `endDate=${filters.endDate}`,
        `utility=${encodeURIComponent(filters.utility)}`,
      ];
      // Do NOT encode slashes in dates
      const url = `${usage.getUsageInsights}?${params.join("&")}`;
      console.log("Request URL:", url);

      const response = await getAsync(url);

      const data = response?.data;
      console.log("API Response:", data);

      if (data && typeof data === "object") {
        type UsageApiResponse = {
          usageData?: UsageData[];
          totalUsage?: number;
          peakUsage?: number;
          minUsage?: number;
          maxUsage?: number;
          average?: number;
          error?: string;
        };
        const usageResponse = data as UsageApiResponse;
        setUsageData(usageResponse.usageData ?? []);

        setTotalUsage(usageResponse.totalUsage ?? 0);
        setPeakUsage(usageResponse.peakUsage ?? 0);
        setMinUsage(usageResponse.minUsage ?? 0);
        setMaxUsage(usageResponse.maxUsage ?? 0);
        setAverage(usageResponse.average ?? 0);
        setApiError(usageResponse.error || "");
      }
    } catch (error) {
      setApiError("Failed to fetch usage data");
      console.error("Failed to fetch usage data:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);
  useEffect(() => {
    getUsage();
  }, [getUsage]);

  if (loading) {
    return (
      <>
        <div className={styles.container}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.card}>
          <SkeletonCard />
        </div> */}

        <div className={styles.usageTable} style={{ marginTop: "20px" }}>
          <SkeletonCard height={180} />
        </div>
        {/* <div className={styles.contentGrid}>
          <SkeletonCard />
        </div> */}
      </>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
          <div className={styles.title}>Usage Dashboard</div>
          <div className={styles.subtitle}>Track and analyze your utility overtime</div>
        </div>
      <UsageFilters filters={filters} onFiltersChange={setFilters} />

      {apiError && <div className={styles.errorMsg}>{apiError}</div>}

      <UsageStats
        // data={usageData}
        loading={loading}
        totalUsage={totalUsage}
        peakUsage={peakUsage}
        minUsage={minUsage}
        maxUsage={maxUsage}
        average={average}
      />

      <Card className={styles.usageChartCard}>
        <CardHeader className={styles.chartCardHeader}>
          <CardTitle className={styles.chartCardTitle}>
            <span className={styles.chartUtilityTitle}>
            <img src={filters.utility === "Water" ? "/Images/Drop.svg" : "/Images/LightbulbFilament.svg"} alt={filters.utility} />
            {filters.utility} Consumption ({filters.utility === "Electricity" ? "kWh" : filters.utility === "Water" ? "gal" : "therms"}) </span>
            <div className={styles.reportTypeButtons}>
                <Button className={`${styles.graphButton} ${reportType === "graph" ? styles.active : ""}`} onClick={()=> setReportType("graph")}>Graph</Button>
                <Button className={`${styles.tableButton} ${reportType === "table" ? styles.active : ""}`} onClick={()=> setReportType("table")}>Table</Button>
              </div>
            </CardTitle>
            </CardHeader>
        <CardContent className={styles.tableCardContent}>
        {reportType === "graph" ?

          <UsageChart data={usageData} loading={loading} />
          :
          <UsageTable
          data={[...usageData].reverse()}
          loading={loading}
          utility={filters.utility}
          />}

        </CardContent>
      </Card>

      <EnergySavingTips />

    </div>
  );
}
