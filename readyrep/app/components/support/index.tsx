"use client";

import { useMemo, useState } from "react";
import styles from "../../../styles/support-requests.module.css";
import { HeaderBanner } from "./header-banner";
import { SummaryCards } from "./summary-cards";
import {
  SupportRequestsTable,
  supportRequests,
  type SupportRequest,
} from "./requests-table";
import { SubmitRequestModal } from "./submit-request-modal";
import { SupportRequestSidebar } from "./support-request-sidebar";
import { CommentModal } from "./comment-modal";

export function SupportRequests() {
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<SupportRequest | null>(null);
  const [selectedComment, setSelectedComment] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) {
      return supportRequests;
    }

    return supportRequests.filter((row: typeof supportRequests[0]) => {
      return [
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
        .includes(searchValue);
    });
  }, [search]);

  return (
    <div className={styles.supportRequestsPage}>
        <HeaderBanner />
        <SummaryCards />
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
        <SubmitRequestModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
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
