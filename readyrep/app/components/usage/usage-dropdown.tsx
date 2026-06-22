"use client";

import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectItem,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import styles from "../../../styles/usage.module.css";
import { useState, useEffect } from "react";

interface UsageFiltersProps {
  filters: {
    utility: string;
    startDate: string;
    endDate: string;
    timeRange: string;
    error: string;
  };
  onFiltersChange: (filters: UsageFiltersProps["filters"]) => void;
}

export function UsageFilters({ filters, onFiltersChange }: UsageFiltersProps) {
  // Helper to convert yyyy-mm-dd to mm/dd/yyyy
  const toMMDDYYYY = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${month}/${day}/${year}`;
  };

  const updateFilter = (key: string, value: string) => {
    if (key === "startDate" || key === "endDate") {  
      onFiltersChange({ ...filters, [key]: toMMDDYYYY(value) });
    } else {
      onFiltersChange({ ...filters, [key]: value });
    }
  };

  const validMonths = (startYear:number, startMonth:number, endYear:number, endMonth:number) => {
    const yearDifference = endYear-startYear;
    switch (yearDifference){
      case 0 : {
        return true;
      }
      case 1 : {
        return true;
      }
      case 2 : {
        if(startMonth>endMonth){
          return true;
        }
        else{
          return false;
        }
      }
      default:{
        return false;
      }
    }
  };

  const validDay = (startMonth:number, startDay:number, endMonth:number, endDay:number) => {
    const monthDifference = endMonth-startMonth;
    const month31 = [1,3,5,7,8,10,12];
    const month30 = [4, 6, 9, 11];
    switch (monthDifference){
      case 0:{
        return true;
      }
      case 1:{
        if(month31.includes(startDay)){
          if(((31-startDay)+(endDay))<31){
            return true;
          }
          else{
            return false;
          }
        }
        else if(month30.includes(startDay)){
          if(((30-startDay)+(endDay))<31){
            return true;
          }
          else{
            return false;
          }
        }
        else{
          if(((28-startDay)+(endDay))<31){
            return true;
          }
          else{
            return false;
          }
        }
      }
      default:{
        return false;
      }
    }
  };

  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);
  
    useEffect(() => {
      // Set initial window width
      setWindowWidth(window.innerWidth);
  
      // Handle resize event
      const handleResize = () => {
        setWindowWidth(window.innerWidth);
      };
  
      window.addEventListener("resize", handleResize);
  
      // Cleanup event listener on unmount
      return () => window.removeEventListener("resize", handleResize);
    }, []);


  return (
    <div className={styles.filters}>
      <div>
        <div className={styles.select}>
          <Label htmlFor="utility" className={styles.label}>
            Utility:
          </Label>
          <Select
            value={filters.utility}
            onValueChange={(value: string) => updateFilter("utility", value)}
          >
            <SelectTrigger className={styles.selectTrigger}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className={styles.selectContent}>
              <SelectItem value="Electricity">Electricity </SelectItem>
              {/* <SelectItem value="Gas">Gas</SelectItem>    */}
              <SelectItem value="Water">Water</SelectItem>
            </SelectContent>
          </Select>
          {windowWidth <= 900 && (
        <div className={styles.select}>
          <Label htmlFor="timeRange" className={styles.label}>
            Time Range:
          </Label>
          <div className={styles.timeRangeButtons}>
            <Button
              onClick={() => {updateFilter("timeRange", "Days");
                filters.startDate = "07/06/2025";
                filters.endDate = "08/02/2025";
              }}
              size="sm"
              className={
                filters.timeRange === "Days" ? styles.active : styles.inactive
              }
            >
              Days
            </Button>
            <Button
              onClick={() => updateFilter("timeRange", "Month")}
              size="sm"
              className={
                filters.timeRange === "Month" ? styles.active : styles.inactive
              }
            >
              Month
            </Button>
          </div>
        </div>
        )}
        </div>
      </div>

      <div className={styles.dateFilters}>
        
        <div className={styles.error}>
          {filters.error}
        </div>

        <div className={styles.select}>
          <Label htmlFor="startDate" className={styles.label}>
            Start Date:
          </Label>
          <Input
            type="date"
            value={
              filters.startDate
                ? (() => {
                    const parts = filters.startDate.split("/");
                    if (parts.length === 3) {
                      // mm/dd/yyyy -> yyyy-mm-dd
                      const [startMonth, startDay, startYear] = filters.startDate.split("/").map(Number);
                      const [endMonth, endDay, endYear] = filters.endDate.split("/").map(Number);


                      if(!validMonths(startYear, startMonth, endYear, endMonth)){
                        filters.startDate = startMonth.toString()+"/"+startDay.toString()+"/"+startYear.toString();
                        filters.error="Invalid date range. Please limit months to 24";
                        return `${startYear.toString()}-${(startMonth).toString().padStart(
                        2,
                        "0"
                       )}-${startDay.toString().padStart(2, "0")}`;
                      }


                      if(!validDay(startMonth,startDay,endMonth,endDay)&&(filters.timeRange=="Days")){
                        filters.startDate = startMonth.toString()+"/"+startDay.toString()+"/"+startYear.toString();
                        filters.error="Invalid date range. Please limit days to 31";
                        return `${startYear.toString()}-${(startMonth).toString().padStart(
                        2,
                        "0"
                       )}-${startDay.toString().padStart(2, "0")}`;
                      } 


                      filters.error="";
                      return `${parts[2]}-${parts[0].padStart(
                        2,
                        "0"
                      )}-${parts[1].padStart(2, "0")}`;
                    }
                    return "";
                  })()
                : ""
            }
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateFilter("startDate", e.target.value)
            }
          />
        </div>

        <div className={styles.select}>
          <Label htmlFor="endDate" className={styles.label}>
            End Date:
          </Label>
          <Input
            type="date"
            value={
              filters.endDate
                ? (() => {
                    const parts = filters.endDate.split("/");
                    if (parts.length === 3) {
                      // mm/dd/yyyy -> yyyy-mm-dd
                      const [startMonth, startDay, startYear] = filters.startDate.split("/").map(Number);
                      const [endMonth, endDay, endYear] = filters.endDate.split("/").map(Number);


                      if(!validMonths(startYear, startMonth, endYear, endMonth)){
                        filters.endDate = endMonth.toString()+"/"+endDay.toString()+"/"+endYear.toString();
                        filters.error="Invalid date range. Please limit months to 24";
                        return `${(endYear).toString()}-${(endMonth).toString().padStart(
                        2,
                        "0"
                       )}-${(endDay).toString().padStart(2, "0")}`;
                      }


                      if(!validDay(startMonth,startDay,endMonth,endDay)&&(filters.timeRange=="Days")){
                        filters.endDate = endMonth.toString()+"/"+endDay.toString()+"/"+endYear.toString();
                        filters.error="Invalid date range. Please limit days to 31";
                        return `${(endYear).toString()}-${(endMonth).toString().padStart(
                        2,
                        "0"
                       )}-${(endDay).toString().padStart(2, "0")}`;
                      } 


                      filters.error="";
                      return `${parts[2]}-${parts[0].padStart(
                        2,
                        "0"
                      )}-${parts[1].padStart(2, "0")}`;
                    }
                    return "";
                  })()
                : ""
            }
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateFilter("endDate", e.target.value)
            }
          />
        </div>
        {windowWidth > 900 && (
        <div className={styles.select}>
          <Label htmlFor="timeRange" className={styles.label}>
            Time Range:
          </Label>
          <div className={styles.timeRangeButtons}>
            <Button
              onClick={() => {updateFilter("timeRange", "Days");
                filters.startDate = "07/06/2025";
                filters.endDate = "08/02/2025";
              }}
              size="sm"
              className={
                filters.timeRange === "Days" ? styles.active : styles.inactive
              }
            >
              Days
            </Button>
            <Button
              onClick={() => updateFilter("timeRange", "Month")}
              size="sm"
              className={
                filters.timeRange === "Month" ? styles.active : styles.inactive
              }
            >
              Month
            </Button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
