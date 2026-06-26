"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import styles from "../../../styles/usage.module.css";

type UsageFilterState = {
  utility: string;
  startDate: string;
  endDate: string;
  timeRange: string;
  error: string;
};

interface UsageFiltersProps {
  filters: UsageFilterState;
  onFiltersChange: (filters: UsageFilterState) => void;
  compact?: boolean;
  trend?: boolean;
  meterOptions?: { value: string; label: string }[];
}

const defaultMeterOptions = [
  { value: "Electricity", label: "All Meters (3)" },
  { value: "Water", label: "00313867" },
  { value: "Gas", label: "00313868" },
];

export function UsageFilters({ filters, onFiltersChange, compact = false, trend = false, meterOptions }: UsageFiltersProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const toMMDDYYYY = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${month}/${day}/${year}`;
  };

  const toYYYYMMDD = (dateStr: string) => {
    if (!dateStr) return "";
    const [month, day, year] = dateStr.split("/");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  };

  const updateFilter = (key: keyof UsageFilterState, value: string) => {
    if (key === "startDate" || key === "endDate") {
      onFiltersChange({ ...filters, [key]: toMMDDYYYY(value), error: "" });
      return;
    }
    onFiltersChange({ ...filters, [key]: value });
  };

  const options = meterOptions && meterOptions.length > 0 ? meterOptions : defaultMeterOptions;

  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={compact ? styles.summaryFilter : styles.trendFilters}>
      <div className={styles.selectBlock}>
        <div className={styles.select}>
          <Label htmlFor="utility" className={styles.label}>
            Meter
          </Label>
          <div className={styles.meterDropdownWrapper}>
            <Select
              value={filters.utility}
              onValueChange={(value) => updateFilter("utility", value)}
            >
              <SelectTrigger className={styles.selectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={styles.selectContent}>
                <div className={styles.selectSearchWrap}>
                  <Input
                    type="text"
                    placeholder="Search here..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.selectSearchInput}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  <span className={styles.selectSearchIcon}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                </div>
                {filteredOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {!compact && trend ? (
          <div className={styles.dateFilters}>
            <div className={styles.select}>
              <Label htmlFor="startDate" className={styles.label}>
                Start Date
              </Label>
              <Input
                type="date"
                value={toYYYYMMDD(filters.startDate)}
                onChange={(event) => updateFilter("startDate", event.target.value)}
              />
            </div>

            <div className={styles.select}>
              <Label htmlFor="endDate" className={styles.label}>
                End Date
              </Label>
              <Input
                type="date"
                value={toYYYYMMDD(filters.endDate)}
                onChange={(event) => updateFilter("endDate", event.target.value)}
              />
            </div>

          </div>
        ) : null}
      </div>

      {filters.error ? <div className={styles.filterError}>{filters.error}</div> : null}
    </div>
  );
}
