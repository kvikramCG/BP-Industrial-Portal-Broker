"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Badge } from "../ui/badge";

import type { Status } from "../ui/badge";
import styles from "../../../styles/usage.module.css";

interface UsageTableProps {
  data: Array<{ usageDate: string; usageAmount: number; Status: string }>;
  loading: boolean;
  utility: string;
}

export function UsageTable({ data, loading, utility }: UsageTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = data.slice(startIndex, endIndex);

  // Map usage level to Status type and color using getUsageStatus
  const getStatusType = (usageAmount: number): Status => {
    const status = getUsageStatus(usageAmount);
    switch (status) {
      case "Low":
        return "success";
      case "Medium":
        return "info";
      case "High":
        return "error";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>USAGE DATA</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Returns status string based on usageAmount
  function getUsageStatus(usageAmount: number): string {
    if (usageAmount > 300) return "High";
    if (usageAmount > 150) return "Medium";
    return "Low";
  }

  return (
    <Card className={styles.tableCardContent}>
      {/* <CardHeader>
        <CardTitle className={styles.tableCardTitle}>USAGE DATA</CardTitle>
      </CardHeader> */}
      <CardContent className={styles.tableCardContent}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-800 text-white">
                <th className="text-left p-3 font-medium">Date</th>
                <th className="text-left p-3 font-medium">Usage</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={index} className={`border-b hover:bg-gray-50 ${index % 2 === 1 ? "bg-[#F6F6F6]" : ""}`}>
                  <td className={styles.tableCell}>{item.usageDate}</td>
                  <td className={styles.tableCell}>
                  {item.usageAmount}
                  {utility === "Electricity" ? "kWh" : "gal"}
                  </td>
                  <td className={styles.tableCell}>
                  <Badge status={getStatusType(item.usageAmount)}>
                    {getUsageStatus(item.usageAmount)}
                  </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.totalPages}>
          <div className={styles.tableCellFooter}>
            Total Items: {totalItems}
          </div>

          <div className={styles.paginationContainer}>
            <div className={styles.resultsPerPage}>
              <span className={styles.tableCellFooter}>Results per page</span>
              <Select
                value={itemsPerPage.toString()}
                onValueChange={(value: string) =>
                  setItemsPerPage(Number(value))
                }
              >
                <SelectTrigger className={styles.tableCellFooter}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={styles.tableCellFooter}>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className={styles.setPage}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>

              {[...Array(Math.min(3, totalPages))].map((_, i) => {
                const pageNum = currentPage <= 2 ? i + 1 : currentPage - 1 + i;
                if (pageNum > totalPages) return null;

                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
