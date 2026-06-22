"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import styles from "../../../styles/interaction-history.module.css";
import { getItem } from "@/services/appStorage";
import { sessionStorageKeys } from "@/utils/app.contants";
import SkeletonCard from "../ui/skeleton-card";
import { getAsync } from "@/utils/api-request";
import { color } from "framer-motion";

interface Interaction {
  referenceID: string;
  interactionType: string;
  interactionSubject: string;
  interactionDescription: string;
  dateAndTime: string;
}

interface InteractionHistoryResponse {
  interactions: Interaction[];
  error: string;
}

export default function InteractionHistory() {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [filteredInteractions, setFilteredInteractions] = useState<
    Interaction[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);

  const getInteractionHistory = async () => {
    try {
      setLoading(true);

      const accountID = getItem(sessionStorageKeys.userId);

      const res = await getAsync<InteractionHistoryResponse>(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/InteractionHistory?accountID=${accountID}`
      );
      if (!res.isSuccess) throw new Error("Failed to get account overview");
      if (res.data && res.data.error) {
        setError(res.data.error);
      } else if (res.data && res.data.interactions) {
        setInteractions(res.data.interactions);
      }
    } catch (err) {
      console.log(" API error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterInteractions = useCallback(() => {
    if (!searchTerm) {
      setFilteredInteractions(interactions);
    } else {
      const filtered = interactions?.filter(
        (interaction) =>
          interaction?.interactionSubject
            ?.toLowerCase()
            ?.includes(searchTerm?.toLowerCase()) ||
          interaction?.interactionDescription
            ?.toLowerCase()
            ?.includes(searchTerm?.toLowerCase()) ||
          interaction?.referenceID
            ?.toLowerCase()
            ?.includes(searchTerm?.toLowerCase()) ||
          interaction?.interactionType
            ?.toLowerCase()
            ?.includes(searchTerm?.toLowerCase())
      );
      setFilteredInteractions(filtered);
    }
    setCurrentPage(1); // Reset to first page when filtering
  }, [interactions, searchTerm]);

  const getInteractionIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "email":
        return "/Images/Envelope.svg";
      case "phone":
        return "/Images/Phone.svg";
      default:
        return "/Images/Envelope.svg";
    }
  };

  // Pagination logic
  const totalItems = filteredInteractions.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentInteractions = filteredInteractions.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  const handleResize = useCallback(() => {
    setWindowWidth(window.innerWidth);
  }, []);

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [handleResize]);

  useEffect(() => {
    getInteractionHistory();
  }, []);

  useEffect(() => {
    filterInteractions();
  }, [interactions, searchTerm, filterInteractions]);

  if (loading) {
    return (
      <>
        <div className={styles.container}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.card}>
          <SkeletonCard />
        </div> */}
        <div className={styles.content}>
          <SkeletonCard />
        </div>
      </>
    );
  }

  return (
    <div className={styles.container}>
      {/* Main Content */}
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Interaction History</h1>
          <p className={styles.subtitle}>
            View your recent interactions with our team
          </p>
        </div>

        {/* Search Bar */}
        <div className={styles.searchContainer}>
          {/* <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search here"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div> */}
        </div>
        <br />

        {/* Interactions Table */}
        {error ? (
          <div className={styles.error}>Error: {error}</div>
        ) : (
          <>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead className={styles.tableHeader}>
                  <tr>
                    <th className={styles.tableHeaderCell}>Date & Time</th>
                    <th className={styles.tableHeaderCell}>Type</th>
                    <th className={styles.tableHeaderCell}>Description</th>
                    <th className={styles.tableHeaderCell}>Reference</th>
                  </tr>
                </thead>
                <tbody className={styles.tableBody}>
                  {currentInteractions.map((interaction, index) =>
                    window.innerWidth > 900 ? (
                      <tr
                        key={`${interaction.referenceID}-${index}`}
                        className={`${styles.tableRow} ${
                          index % 2 === 0 ? styles.tableRowLight : styles.tableRowDark
                        }`}
                      >
                        <td className={styles.tableCell}>{interaction.dateAndTime}</td>
                        <td className={styles.tableCell}>
                          <div className={styles.interactionType}>
                            <img
                              src={getInteractionIcon(interaction.interactionType)}
                              alt={interaction.interactionType}
                              className={styles.interactionIcon}
                            />
                            <span>{interaction.interactionType}</span>
                          </div>
                        </td>
                        <td className={styles.tableCell}>
                          <div className={styles.description}>
                            <div
                              className={styles.subjectText}
                              style={{
                                backgroundColor: interaction.interactionSubject.includes(
                                  "Auto Pay Confirmation"
                                )
                                  ? "#DFF1DF"
                                  : interaction.interactionSubject.includes("Payment Reminder")
                                  ? "#FAE5D0"
                                  : "#E3F3FC",
                                color: interaction.interactionSubject.includes("Auto Pay Confirmation")
                                  ? "#2E8C2C"
                                  : interaction.interactionSubject.includes("Payment Reminder")
                                  ? "#B96310"
                                  : "#28519E",
                              }}
                            >
                              {interaction.interactionSubject}
                            </div>
                            <div className={styles.descriptionText}>
                              {interaction.interactionDescription}
                            </div>
                          </div>
                        </td>
                        <td className={styles.tableCell}>{interaction.referenceID}</td>
                      </tr>
                    ) : (
                      <tr key={`${interaction.referenceID}-${index}`} className={styles.mobileCard}>
                        <td className={styles.mobileInteractionReference}>
                          {interaction.referenceID}
                        </td>
                        <td className={styles.mobileDetails}>
                          <div className={styles.mobileInteractionDetails}>
                            <div className={styles.mobileDate}>
                              Date
                              <div>{interaction.dateAndTime}</div>
                            </div>
                            <div className={styles.mobileType}>
                              Type
                              <span className={styles.mobileTypeSpan}>
                                <img
                                  src={getInteractionIcon(interaction.interactionType)}
                                  alt={interaction.interactionType}
                                  className={styles.interactionIcon}
                                />
                                {interaction.interactionType}
                              </span>
                            </div>
                          </div>
                          <div
                            className={styles.subjectText}
                            style={{
                              backgroundColor: interaction.interactionSubject.includes(
                                "Auto Pay Confirmation"
                              )
                                ? "#DFF1DF"
                                : interaction.interactionSubject.includes("Payment Reminder")
                                ? "#FAE5D0"
                                : "#E3F3FC",
                              color: interaction.interactionSubject.includes("Auto Pay Confirmation")
                                ? "#2E8C2C"
                                : interaction.interactionSubject.includes("Payment Reminder")
                                ? "#B96310"
                                : "#28519E",
                            }}
                          >
                            {interaction.interactionSubject}
                          </div>
                          <div>{interaction.interactionDescription}</div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
              {/* Pagination */}
              <div className={styles.pagination}>
                <div className={styles.paginationInfo}>
                  <span>Total Items: {totalItems}</span>
                </div>

                <div className={styles.paginationControls}>
                  <div className={styles.itemsPerPage}>
                    <label htmlFor="itemsPerPage">Results per page</label>
                    <select
                      id="itemsPerPage"
                      value={itemsPerPage}
                      onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                      className={styles.itemsPerPageSelect}
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                  </div>

                  <div className={styles.pageNavigation}>
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={styles.pageButton}
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNumber = i + 1;
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => handlePageChange(pageNumber)}
                          className={`${styles.pageButton} ${
                            currentPage === pageNumber ? styles.pageButtonActive : ""
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={styles.pageButton}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
