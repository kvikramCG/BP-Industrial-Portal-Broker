"use client";

import { useEffect, useState } from "react";
import { type Contract } from "../data/contractsData";
import React from "react";
import { useRouter } from "next/navigation";
import { downloadContractDocx } from "../../../utils/downloadContractDocx";


const ContractsTable = ({ filterTab, statusFilter, selectedContract, contracts }: { filterTab: "active" | "inactive"; statusFilter: string; selectedContract: number | null; contracts: Contract[] }) => {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const router = useRouter();
    const [rows, setRows] = useState(10);
    useEffect(() => {
        setPage(1);
    }, [filterTab, statusFilter, search, rows]);
    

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

    const range = (start: number, end: number) =>
        Array.from({ length: end - start + 1 }, (_, i) => start + i);

    const getPageItems = (total: number, current: number) => {
        if (total <= 7) return range(1, total);

        const items: (number | string)[] = [];
        items.push(1);

        if (current > 4) {
            items.push("left-ellipsis");
        }

        const startPage = Math.max(2, current - 1);
        const endPage = Math.min(total - 1, current + 1);

        for (let p = startPage; p <= endPage; p++) items.push(p);

        if (current < total - 3) {
            items.push("right-ellipsis");
        }

        items.push(total);

        // remove duplicates and keep order
        return items.filter((v, i, a) => a.indexOf(v) === i);
    };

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
                        <option value={5}>5</option>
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
                        <th style={{ textAlign: "center" }}>METER COUNT</th>
                        <th style={{ textAlign: "center" }}>AMENDMENTS</th>
                        <th style={{ textAlign: "center" }}>STATUS</th>
                        <th style={{ textAlign: "center" }}>START DATE</th>
                        <th style={{ textAlign: "center" }}>END DATE</th>
                        <th style={{ textAlign: "center" }}>DOWNLOAD</th>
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
                                <td style={{ textAlign: "center" }}>{c.meterCount}</td>
                                <td style={{ textAlign: "center" }}>{c.amendments}</td>

                                <td style={{ textAlign: "center" }}>
                                    <span
                                        className={`status-badge ${
                                            c.status === "ACTIVE"
                                            ? "status-active"
                                            : c.status === "EXPIRING"
                                                ? "status-expiring"
                                                : c.status === "PENDING"
                                                    ? "status-pending"
                                                    : "status-expired"
                                            }`}
                                    >
                                        {c.status}
                                    </span>
                                </td>


                                <td style={{ textAlign: "center" }}>{c.startDate}</td>
                                <td style={{ textAlign: "center" }}>{c.endDate}</td>

                                <td style={{ display: "flex", justifyContent: "center" }}>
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
                                        onClick={() => downloadContractDocx(c)}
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
                                                    <th >TYPE</th>
                                                    <th>SIGNED DATE</th>
                                                    <th style={{ textAlign: "center" }}>DOWNLOAD</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {(c.documents ?? []).length ? (
                                                    c.documents!.map((doc, i) => (
                                                        <tr key={i}>
                                                            <td style={{ padding: "10px" }}>{doc.name}</td>
                                                            <td>{doc.type}</td>
                                                            <td>{doc.signedDate}</td>
                                                            <td style={{ display: "flex", justifyContent: "center" }}>
                                                                <span className="">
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
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={4} style={{ padding: "16px", textAlign: "center", color: "#475569" }}>
                                                            No documents available for this contract.
                                                        </td>
                                                    </tr>
                                                )}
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
                <button
                    className="page-btn nav prev"
                    aria-label="Previous page"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                >
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M11.7071 4.29289C12.0976 4.68342 12.0976 5.31658 11.7071 5.70711L6.41421 11H20C20.5523 11 21 11.4477 21 12C21 12.5523 20.5523 13 20 13H6.41421L11.7071 18.2929C12.0976 18.6834 12.0976 19.3166 11.7071 19.7071C11.3166 20.0976 10.6834 20.0976 10.2929 19.7071L3.29289 12.7071C3.10536 12.5196 3 12.2652 3 12C3 11.7348 3.10536 11.4804 3.29289 11.2929L10.2929 4.29289C10.6834 3.90237 11.3166 3.90237 11.7071 4.29289Z" fill="#B5B5B5"></path> </g></svg>
                    <span className="nav-label">Previous</span>
                </button>

                {getPageItems(totalPages, page).map((item) =>
                    typeof item === "number" ? (
                        <button
                            key={item}
                            className={`page-btn number ${page === item ? "active" : ""}`}
                            onClick={() => setPage(item)}
                        >
                            {item}
                        </button>
                    ) : (
                        <span key={String(item)} className="ellipsis">
                            …
                        </span>
                    )
                )}

                <button
                    className="page-btn nav next"
                    aria-label="Next page"
                    disabled={page === totalPages}
                    onClick={() =>
                        setPage((prev) => Math.min(prev + 1, totalPages))
                    }
                >
                    <span className="nav-label">Next</span>
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="" clip-rule="" d="M12.2929 4.29289C12.6834 3.90237 13.3166 3.90237 13.7071 4.29289L20.7071 11.2929C21.0976 11.6834 21.0976 12.3166 20.7071 12.7071L13.7071 19.7071C13.3166 20.0976 12.6834 20.0976 12.2929 19.7071C11.9024 19.3166 11.9024 18.6834 12.2929 18.2929L17.5858 13H4C3.44772 13 3 12.5523 3 12C3 11.4477 3.44772 11 4 11H17.5858L12.2929 5.70711C11.9024 5.31658 11.9024 4.68342 12.2929 4.29289Z" fill="#B5B5B5"></path> </g></svg>

                </button>
            </div>
        </div>
    );
};

export default ContractsTable;
``