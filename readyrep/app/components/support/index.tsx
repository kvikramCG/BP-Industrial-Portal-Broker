"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "../../../styles/support-requests.module.css";
import { HeaderBanner } from "./header-banner";
import { SummaryCards } from "./summary-cards";
import SkeletonCard from "../ui/skeleton-card";
import {
  SupportRequestsTable,
  type SupportRequest,
} from "./requests-table";
import { SubmitRequestModal } from "./submit-request-modal";
import { SupportRequestSidebar } from "./support-request-sidebar";
import { CommentModal } from "./comment-modal";
import type { Priority } from "./priority-pill";
import axios from "axios";

type SummaryData = {
  openCases: number;
  highPriorityCases: number;
  awaitingResponse: number;
  casesClosedThisMonth: number;
};

type ApiCase = {
  caseId: string;
  createdOn: string;
  contractId: string;
  meter: string;
  requestType: string;
  priority: string;
  subject: string;
  comments: string;
  status: string;
  serviceRep: string;
  closedDate: string;
};

const VALID_PRIORITIES: Priority[] = ["HIGH", "MEDIUM", "LOW"];

function mapApiCase(c: ApiCase): SupportRequest {
  const priority = VALID_PRIORITIES.includes(c.priority as Priority)
    ? (c.priority as Priority)
    : "";
  const status =
    c.status === "OPEN" || c.status === "CLOSED" || c.status === "AWAITING RESPONSE"
      ? c.status
      : "OPEN";
  return {
    caseNumber: c.caseId,
    createdOn: c.createdOn,
    contractId: c.contractId,
    meter: c.meter,
    requestType: c.requestType,
    serviceRep: c.serviceRep,
    priority,
    subject: c.subject,
    comments: c.comments,
    status,
    closedDate: c.closedDate,
  };
}

export function SupportRequests() {
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<SupportRequest | null>(null);
  const [selectedComment, setSelectedComment] = useState<string | null>(null);
  const [cases, setCases] = useState<SupportRequest[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCases = useCallback(() => {
    const token = sessionStorage.getItem("token") ?? sessionStorage.getItem("accessToken") ?? sessionStorage.getItem("bearerToken");
    axios
      .get<{ summary: SummaryData; cases: ApiCase[] }>(
        `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetSupportCases`,
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      )
      .then(({ data }) => {
        setSummary(data.summary);
        setCases(data.cases.map(mapApiCase));
      })
      .catch((err) => {
        console.error("Failed to fetch support cases:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const filteredRows = useMemo(() => {
    const searchValue = search.toLowerCase().trim();
    if (!searchValue) return cases;
    return cases.filter((row) =>
      [
        row.caseNumber,
        row.createdOn,
        row.meter,
        row.requestType,
        row.priority,
        row.subject,
        row.comments,
        row.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue)
    );
  }, [search, cases]);

  return (
    <div className={styles.supportRequestsPage}>
        <HeaderBanner
          pageTitle="Support Requests"
          bannerTitle="We're here to help!"
          bannerSubtitle="We look forward to assisting you as quickly as possible."
        />
        {loading ? (
          <>
            <div className={styles.summaryGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} height={100} />
              ))}
            </div>
            <SkeletonCard height={420} />
          </>
        ) : (
          <>
            <SummaryCards summary={summary} />
            <SupportRequestsTable
              rows={filteredRows}
              rowsPerPage={rowsPerPage}
              page={page}
              search={search}
              onSubmitRequest={() => setIsModalOpen(true)}
              onCaseClick={setSelectedCase}
              onCommentClick={(comment) => setSelectedComment(comment)}
              onSearchChange={(value: string) => {
                setSearch(value);
                setPage(1);
              }}
              onRowsPerPageChange={(value: number) => {
                setRowsPerPage(value);
                setPage(1);
              }}
              onPageChange={setPage}
            />
          </>
        )}
        <SubmitRequestModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchCases}
        />
        <SupportRequestSidebar
          isOpen={Boolean(selectedCase)}
          supportCase={selectedCase}
          onClose={() => setSelectedCase(null)}
        />
        <CommentModal
          isOpen={Boolean(selectedComment)}
          comment={selectedComment ?? ""}
          onClose={() => setSelectedComment(null)}
        />
    </div>
  );
}
