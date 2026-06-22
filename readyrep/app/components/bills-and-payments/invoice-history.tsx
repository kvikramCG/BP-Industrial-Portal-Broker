"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardContent, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import styles from "../../../styles/invoice-history.module.css";
import { getAsync } from "@/utils/api-request";
import { getItem } from "@/services/appStorage";
import { sessionStorageKeys } from "@/utils/app.contants";
import SkeletonCard from "../ui/skeleton-card";

interface Invoice {
  usage: number | null;
  status: string;
  invoiceNumber: string;
  invoiceLink: string | null;
  invoiceDate: string;
}

interface InvoiceHistoryResponse {
  invoices: Invoice[];
  error: string;
}

export default function InvoiceHistoryTable() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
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

  const getInvoiceHistory = async () => {
    try {
      setLoading(true);

      const accountID = getItem(sessionStorageKeys.userId);

      const res = await getAsync<InvoiceHistoryResponse>(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/InvoiceHistory?accountID=${accountID}`
      );

      if (!res.isSuccess) throw new Error("Failed to get account overview");

      if (res.data && res.data.error) {
        setError(res.data.error);
      } else if (res.data && res.data.invoices) {
        setInvoices(res.data.invoices);
      } else {
        setError("Unexpected response format");
      }
    } catch {
      setError("Failed to fetch invoice history");
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return styles.paid;
      case "overdue":
        return styles.overdue;
      default:
        return styles.pending;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
  };

  const formatUsage = (usage: number | null) => {
    return usage ? `${usage}kWh` : "N/A";
  };

  // Pagination logic
  const totalPages = Math.ceil(invoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentInvoices = invoices.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  const handleDownload = (link: string | null) => {
    if (link) {
      window.open(link, "_blank");
    }
  };

  useEffect(() => {
    getInvoiceHistory();
  }, []);

  if (loading) {
    return (
      <Card>
        <SkeletonCard />
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        {/* <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader> */}
        <CardContent>
          <div className={styles.error}>Error: {error}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={styles.card}>
      {/* <div className={styles.title}>Invoice History</div> */}

      <CardContent className={styles.content}>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr className={styles.headerRow}>
                    <th className={styles.headerCell}>Invoice No.</th>
                    <th className={styles.headerCell}>Invoice Date</th>
                    <th className={styles.headerCell}>Usage</th>
                    <th className={styles.headerCell}>Status</th>
                    <th className={styles.headerCell}>Download Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {currentInvoices.map((invoice, index) => 
                      window.innerWidth > 900 ? (
                      <tr key={index} className={styles.dataRow}>
                        <td className={styles.dataCell}>{invoice.invoiceNumber}</td>
                        <td className={styles.dataCell}>
                          {formatDate(invoice.invoiceDate)}
                        </td>
                        <td className={styles.dataCell}>
                          {formatUsage(invoice.usage)}
                        </td>
                        <td className={styles.dataCell}>
                          <span className={getStatusClass(invoice.status)}>
                            {invoice.status}
                          </span>
                        </td>
                        <td className={styles.dataCell}>
                          <Button
                            variant="default"
                            size="sm"
                            className={styles.downloadButton}
                            disabled={!invoice.invoiceLink}
                            onClick={() => handleDownload(invoice.invoiceLink)}
                          >
                            <img src="/Images/DownloadInvoice.svg"/>
                          </Button>
                        </td>
                      </tr>
                    ) : (
                      <tr key={index} className={styles.dataRow}>
                        <div key={index} className={styles.mobileInvoiceCard}>
                  <div className={styles.invoiceHeader}>
                    <div className={styles.mobileInvoiceNumber}>
                      {invoice.invoiceNumber}
                    </div>
                    <Button
                          variant="default"
                          size="sm"
                          className={styles.downloadButton}
                          disabled={!invoice.invoiceLink}
                          onClick={() => handleDownload(invoice.invoiceLink)}
                        >
                          <img src="/Images/DownloadInvoice.svg"/>
                    </Button>
                  </div>
                  <div className={styles.invoiceDetails}>
                    <div className={styles.mobileDate}>
                      <div>Date</div>
                      <div>{formatDate(invoice.invoiceDate)}</div>
                    </div>
                    <div className={styles.mobileUsage}>
                      <div>Usage</div>
                      <div>{formatUsage(invoice.usage)}</div>
                    </div>
                    <div>
                      <div className={styles.mobileStatus}>Status</div>
                      <div className={getStatusClass(invoice.status)}>
                        {invoice.status}
                      </div>
                    </div>  
                  </div>
              </div>
                      </tr>
                    )
                  )}
                     
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className={styles.pagination}>
              <div className={styles.paginationInfo}>
                Total Items: {invoices.length}
              </div>
              <div className={styles.paginationControls}>
                <span className={styles.resultsPerPage}>Results per page</span>
                <select className={styles.pageSelect} value={itemsPerPage} disabled>
                  <option value={10}>10</option>
                </select>

                <div className={styles.pageNavigation}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    ‹
                  </Button>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => goToPage(page)}
                        className={styles.pageButton}
                      >
                        {page}
                      </Button>
                    );
                  })}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    ›
                  </Button>
                </div>
              </div>
            </div>
      </CardContent>
    </Card>
  );
}
