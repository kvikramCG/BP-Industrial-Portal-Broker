"use client";

import { useEffect, useState } from "react";
import { contracts } from "../data/contractsData";
import React from "react";
import { useRouter } from "next/navigation";


const ContractsTable = ({ filterTab, statusFilter, selectedContract }: { filterTab: "active" | "inactive"; statusFilter: string; selectedContract: number | null }) => {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const router = useRouter();
    const [rows, setRows] = useState(10);
    useEffect(() => {
        setPage(1);
    }, [filterTab, statusFilter, search, rows]);
    ``

    const filtered = contracts.filter((c) => {
        // ✅ Search
        if (!c.id.toString().includes(search)) return false;

        // ✅ Toggle filter
        if (filterTab === "active") {
            if (c.status === "EXPIRED") return false;
        } else {
            if (c.status !== "EXPIRED") return false;
        }
        if (selectedContract !== null && c.id !== selectedContract) return false;

        // ✅ Status dropdown filter
        if (statusFilter === "ALL") return true;

        return c.status === statusFilter;
    });



    const [openRow, setOpenRow] = useState<number | null>(null);

    const start = (page - 1) * rows;
    const paginated = filtered.slice(start, start + rows);

    const totalPages = Math.ceil(filtered.length / rows);

    return (
        <div className="table-box">
            {/* Top Controls */}
            <div className="table-top">
                <div>Total Entries: {filtered.length}</div>

                <div className="table-controls">
                    <span>Show Records</span>

                    <select
                        className="select"
                        onChange={(e) => setRows(Number(e.target.value))}
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>

                    <input
                        className="search-input"
                        placeholder="Search by Contract ID"
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <table className="table">
                <thead>
                    <tr>
                        <th></th>
                        <th>CONTRACT ID</th>
                        <th>CONTRACT TYPE</th>
                        <th>METER COUNT</th>
                        <th>AMENDMENTS</th>
                        <th>STATUS</th>
                        <th>START DATE</th>
                        <th>END DATE</th>
                        <th>DOWNLOAD</th>
                    </tr>
                </thead>

                <tbody>
                    {paginated.map((c) => (
                        <React.Fragment key={c.id}>

                            {/* ✅ MAIN ROW */}
                            <tr>
                                <td
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenRow(openRow === c.id ? null : c.id);
                                    }}
                                >
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#16a34a"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{
                                            transform:
                                                openRow === c.id ? "rotate(90deg)" : "rotate(0deg)",
                                            transition: "transform 0.2s ease",
                                            cursor: "pointer",
                                        }}
                                    >
                                        <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                </td>

                                
<td
  className="contract-id"
  onClick={() => router.push(`/contracts/${c.id}`)}
>
  {c.id}
</td>
                                <td>{c.type}</td>
                                <td>{c.meterCount}</td>
                                <td>{c.amendments}</td>

                                <td>
  <span
    className={`status-badge ${
      c.status === "ACTIVE"
        ? "status-active"
        : c.status === "EXPIRING"
        ? "status-expiring"
        : "status-expired"
    }`}
  >
    {c.status}
  </span>
</td>


                                <td>{c.startDate}</td>
                                <td>{c.endDate}</td>

                                <td>
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#16a34a"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{ cursor: "pointer" }}
                                    >
                                        {/* Arrow */}
                                        <line x1="12" y1="3" x2="12" y2="15" />
                                        <polyline points="8 11 12 15 16 11" />

                                        {/* Bottom tray */}
                                        <line x1="5" y1="21" x2="19" y2="21" />
                                    </svg>
                                </td>

                            </tr>

                            {/* ✅ ✅ EXPANDED ROW (THIS IS STEP 4 PLACEMENT) */}
                            {openRow === c.id && (
                                <tr>
                                    <td colSpan={9}>
                                        <table style={{ width: "100%", background: "#f9fafb" }}>
                                            <thead>
                                                <tr style={{ fontSize: "12px", color: "#6b7280" }}>
                                                    <th style={{ textAlign: "left", padding: "10px" }}>
                                                        DOCUMENT NAME
                                                    </th>
                                                    <th>TYPE</th>
                                                    <th>SIGNED DATE</th>
                                                    <th>DOWNLOAD</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {c.documents.map((doc, i) => (
                                                    <tr key={i}>
                                                        <td style={{ padding: "10px" }}>{doc.name}</td>
                                                        <td>{doc.type}</td>
                                                        <td>{doc.signedDate}</td>
                                                        <td>
                                                          <span className="download-icon">
                                                            <img src="/Images/DownloadInvoice.svg" alt="Download" />
                                                          </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            )}

                        </React.Fragment>
                    ))}
                </tbody>

            </table>

            {/* Pagination */}
            <div className="pagination">
                {/* ✅ PREVIOUS */}
                <button
                    className="page-btn"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                >
                    ◀ Prev
                </button>

                {/* ✅ PAGE NUMBERS */}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .slice(0, 7)
                    .map((p) => (
                        <button
                            key={p}
                            className={`page-btn ${page === p ? "active" : ""}`}
                            onClick={() => setPage(p)}
                        >
                            {p}
                        </button>
                    ))}

                {/* ✅ NEXT */}
                <button
                    className="page-btn"
                    disabled={page === totalPages}
                    onClick={() =>
                        setPage((prev) => Math.min(prev + 1, totalPages))
                    }
                >
                    Next ▶
                </button>
            </div>
        </div>
    );
};

export default ContractsTable;
``