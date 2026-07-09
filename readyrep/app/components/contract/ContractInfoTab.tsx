"use client";

import { useMemo, useState } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { type Contract, getEffectiveStatus } from "../data/contractsData";
import styles from "../../../styles/contracts.module.css";

interface Props {
  id: string;
  contract: Contract;
  hasData: boolean;
}

export function ContractInfoTab({ id, contract, hasData }: Props) {
  const formatToInputDate = (value: string | undefined) => {
    const parsed = value ? new Date(value) : null;
    return parsed && !isNaN(parsed.getTime())
      ? parsed.toISOString().slice(0, 10)
      : "2025-08-01";
  };

  const meterOptions = useMemo(
    () => Array.from({ length: contract?.meterCount ?? 1 }, (_, index) => `0031386${index + 7}`),
    [contract?.meterCount]
  );

  const [meter, setMeter] = useState(() => meterOptions[0] ?? "00313867");
  const [startDate, setStartDate] = useState(() => formatToInputDate(contract?.startDate));
  const [endDate, setEndDate] = useState(() => formatToInputDate(contract?.endDate));

  const chartData = useMemo(() => {
    const start = new Date(startDate);
    return (contract.usage ?? []).map((value, index) => {
      const date = new Date(start.getFullYear(), start.getMonth(), index + 1);
      return {
        day: `${index + 1}`,
        date: date.toISOString().slice(0, 10),
        usage: value,
        blocked: 25,
        market: Number((value * 0.18 + 1.6).toFixed(1)),
        temperature: contract.temperature?.[index] ?? 0,
      };
    });
  }, [contract, startDate]);

  const filteredChartData = useMemo(
    () =>
      chartData.filter((dataPoint) => {
        const pointDate = new Date(dataPoint.date).getTime();
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        return pointDate >= start && pointDate <= end;
      }),
    [chartData, startDate, endDate]
  );

  const displayData = filteredChartData.length ? filteredChartData : chartData;

  const totalUsage = useMemo(
    () => displayData.reduce((sum, current) => sum + current.usage, 0),
    [displayData]
  );

  const blockedVolume = useMemo(() => totalUsage * 0.775, [totalUsage]);
  const marketVolume = useMemo(() => totalUsage - blockedVolume, [totalUsage, blockedVolume]);
  const coverage = useMemo(
    () => (totalUsage ? (blockedVolume / totalUsage) * 100 : 0),
    [totalUsage, blockedVolume]
  );

  return (
    <>
      <div className={styles.infoCard}>
        <div>
          <p>Contract status</p>
          <b>{getEffectiveStatus(Number(id), contract.status)}</b>
        </div>
        <div>
          <p>Product type</p>
          <b>{contract.type}</b>
        </div>
        <div>
          <p>Contract term</p>
          <b>{contract.term}</b>
        </div>
        <div>
          <p>Start date</p>
          <b>{contract.startDate}</b>
        </div>
        <div>
          <p>End date</p>
          <b>{contract.endDate}</b>
        </div>
        <div>
          <p>Days remaining</p>
          <b>{contract.daysRemaining} Days</b>
        </div>
        <div>
          <p>Utility</p>
          <b>{contract.utility}</b>
        </div>
        <div>
          <p>Number of meters</p>
          <b>{contract.meterCount}</b>
        </div>
      </div>

      <div className={styles.chartHeader}>
        <h3 className={styles.sectionTitle}>USAGE TREND</h3>
        <div className={styles.chartFilters}>
            <div className={styles.filterGroup}>
            <label className={styles.filterLabel} htmlFor="meter-select">Meter</label>
            <select id="meter-select" value={meter} onChange={(event) => setMeter(event.target.value)}>
              {meterOptions.map((meterNumber) => (
                <option key={meterNumber} value={meterNumber}>{meterNumber}</option>
              ))}
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel} htmlFor="start-date">Start date</label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel} htmlFor="end-date">End date</label>
            <input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className={styles.chartWrapper}>
        <div className={styles.chartLegends}>
          <div className={styles.chartLegendItem}>
            <span className={`${styles.legendColorBox} ${styles.usage}`} />
            Actual usage (MWh)
          </div>
          <div className={styles.chartLegendItem}>
            <span className={`${styles.legendColorBox} ${styles.blocked}`} />
            Contracted / Blocked volume (MWh)
          </div>
          <div className={styles.chartLegendItem}>
            <span className={`${styles.legendColorBox} ${styles.market}`} />
            Market / Index volume (MWh)
          </div>
          <div className={styles.chartLegendItem}>
            <span className={`${styles.legendColorBox} ${styles.temp}`} />
            Average temperature (°F)
          </div>
        </div>

        <ResponsiveContainer width="100%" height={420}>
          <ComposedChart data={displayData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#475569", fontSize: 12 }}
              tickFormatter={(value) => `${value}M`}
              domain={[0, "dataMax + 4"]}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#7c3aed", fontSize: 12 }}
              tickFormatter={(value) => `${value}°F`}
              domain={["dataMin - 4", "dataMax + 4"]}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", backgroundColor: "#ffffff" }}
              formatter={(value, name) => {
                if (name === "Avg temperature") return [`${value}°F`, name];
                if (name === "Market / Index volume") return [`${value} MWh`, name];
                if (name === "Contracted / Blocked volume") return [`${value} MWh`, name];
                return [`${value} MWh`, name];
              }}
            />
            <Bar
              yAxisId="left"
              dataKey="usage"
              name="Actual usage"
              fill="#16a34a"
              radius={[8, 8, 0, 0]}
              barSize={16}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="blocked"
              name="Contracted / Blocked volume"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="market"
              name="Market / Index volume"
              stroke="#f97316"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="temperature"
              name="Avg temperature"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={{ r: 4, stroke: "#8b5cf6", strokeWidth: 2, fill: "#ffffff" }}
              strokeDasharray="3 3"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.summary}>
        <div className={`${styles.summaryCard} ${styles.usageCard}`}>
          <p>Total usage</p>
          <b>{totalUsage.toFixed(1)} <span>MWh</span></b>
        </div>
        <div className={`${styles.summaryCard} ${styles.blockedCard}`}>
          <p>Contracted / Blocked volume</p>
          <b>{blockedVolume.toFixed(1)} <span>MWh</span></b>
        </div>
        <div className={`${styles.summaryCard} ${styles.marketCard}`}>
          <p>Market / Index volume</p>
          <b>{marketVolume.toFixed(1)} <span>MWh</span></b>
        </div>
        <div className={`${styles.summaryCard} ${styles.coverageCard}`}>
          <p>Contract coverage</p>
          <b className={coverage > 75 ? styles.coveragePositive : styles.coverageNegative}>
            {coverage.toFixed(1)}<span>%</span>
          </b>
        </div>
      </div>
    </>
  );
}
