"use client";

import { useEffect, useState } from "react";
import { type Contract } from "../data/contractsData";
import React from "react";
import { useRouter } from "next/navigation";
import { downloadContractDocx } from "../../../utils/downloadContractDocx";
import styles from "../../../styles/contracts.module.css";
import axios from "axios";
import SkeletonCard from "../ui/skeleton-card";

interface ApiDocument {
  documentId: number;
  documentName: string;
  type: string;
  signedDate: string;
}


export function ContractsTable({ filterTab, statusFilter, selectedContract, contracts }: { filterTab: "active" | "inactive"; statusFilter: string; selectedContract: number | null; contracts: Contract[] }) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const router = useRouter();
    const [rows, setRows] = useState(10);
    const [openRow, setOpenRow] = useState<number | null>(null);
    const [contractDocuments, setContractDocuments] = useState<Map<number, ApiDocument[]>>(new Map());
    const [loadingDocs, setLoadingDocs] = useState<Set<number>>(new Set());

    const fetchContractDocuments = async (contractId: number) => {
        if (contractDocuments.has(contractId)) return;
        setLoadingDocs((prev) => new Set(prev).add(contractId));
        try {
            const response = await axios.get(
                `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetContractDetailById?id=${contractId}`,
                { headers: { Authorization: `Bearer ${sessionStorage.getItem("accessToken")}` } }
            );
            setContractDocuments((prev) => new Map(prev).set(contractId, response.data.documents ?? []));
        } catch (err) {
            console.error("Error fetching contract documents:", err);
            setContractDocuments((prev) => new Map(prev).set(contractId, []));
        } finally {
            setLoadingDocs((prev) => { const next = new Set(prev); next.delete(contractId); return next; });
        }
    };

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
        <div className={styles.tableBox}>
            <div className={styles.tableTop}>
                <div>Total Entries: {filtered.length}</div>

                <div className={styles.tableControls}>
                    <span>Show Records</span>

                    <select
                        className={styles.select}
                        onChange={(e) => setRows(Number(e.target.value))}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>

                    <input
                        className={styles.searchInput}
                        placeholder="Search by Contract ID"
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th></th>
                        <th>CONTRACT ID</th>
                        <th>CONTRACT TYPE</th>
                        <th className={styles.tdCenter}>METER COUNT</th>
                        <th className={styles.tdCenter}>AMENDMENTS</th>
                        <th className={styles.tdCenter}>STATUS</th>
                        <th className={styles.tdCenter}>START DATE</th>
                        <th className={styles.tdCenter}>END DATE</th>
                        <th className={styles.tdCenter}>DOWNLOAD</th>
                    </tr>
                </thead>

                <tbody>
                    {paginated.length === 0 ? (
                        <tr>
                            <td colSpan={9} className={styles.noContractsTd}>
                                No contracts available
                            </td>
                        </tr>
                    ) : paginated.map((c) => (
                        <React.Fragment key={c.id}>
                            <tr>
                                <td
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const nextOpen = openRow === c.id ? null : c.id;
                                        setOpenRow(nextOpen);
                                        if (nextOpen !== null) fetchContractDocuments(nextOpen);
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
                                        className={styles.downloadSvg}
                                        style={{
                                            transform:
                                                openRow === c.id ? "rotate(90deg)" : "rotate(0deg)",
                                            transition: "transform 0.2s ease",
                                        }}
                                    >
                                        <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                </td>


                                <td
                                    className={styles.contractId}
                                    onClick={() => router.push(`/contracts/${c.id}`)}
                                >
                                    {c.id}
                                </td>
                                <td>{c.type}</td>
                                <td className={styles.tdCenter}>{c.meterCount}</td>
                                <td className={styles.tdCenter}>{c.amendments}</td>

                                <td className={styles.tdCenter}>
                                    <span
                                        className={`${styles.statusBadge} ${
                                            c.status === "ACTIVE"
                                            ? styles.statusActive
                                            : c.status === "EXPIRING"
                                                ? styles.statusExpiring
                                                : c.status === "PENDING"
                                                    ? styles.statusPending
                                                    : styles.statusExpired
                                            }`}
                                    >
                                        {c.status}
                                    </span>
                                </td>


                                <td className={styles.tdCenter}>{c.startDate}</td>
                                <td className={styles.tdCenter}>{c.endDate}</td>

                                <td className={styles.tdFlexCenter}>
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#16a34a"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className={styles.downloadSvg}
                                        onClick={() => downloadContractDocx(c)}
                                    >
                                        <line x1="12" y1="3" x2="12" y2="15" />
                                        <polyline points="8 11 12 15 16 11" />

                                        <line x1="5" y1="21" x2="19" y2="21" />
                                    </svg>
                                </td>

                            </tr>

                            {openRow === c.id && (
                                <tr>
                                    <td colSpan={9}>
                                        <table className={styles.expandedInnerTable}>
                                            <thead>
                                                <tr className={styles.expandedTableHeadRow}>
                                                    <th className={styles.expandedTh}>
                                                        DOCUMENT NAME
                                                    </th>
                                                    <th>TYPE</th>
                                                    <th>SIGNED DATE</th>
                                                    <th className={styles.tdCenter}>DOWNLOAD</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {loadingDocs.has(c.id) ? (
                                                    <tr>
                                                        <td colSpan={4}>
                                                            <SkeletonCard height={36} />
                                                            <SkeletonCard height={36} />
                                                            <SkeletonCard height={36} />
                                                        </td>
                                                    </tr>
                                                ) : (contractDocuments.get(c.id) ?? []).length ? (
                                                    (contractDocuments.get(c.id) ?? []).map((doc) => (
                                                        <tr key={doc.documentId}>
                                                            <td className={styles.expandedTd}>{doc.documentName}</td>
                                                            <td>{doc.type}</td>
                                                            <td>{doc.signedDate}</td>
                                                            <td className={styles.tdFlexCenter}>
                                                                <span>
                                                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#16a34a"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className={styles.downloadSvg}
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
                                                        <td colSpan={4} className={styles.noDocsTd}>
                                                            No documents available for this contract.
                                                        </td>
                                                    </tr>
                                                )
                                                }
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
            <div className={styles.pagination}>
                <button
                    className={`${styles.pageBtn} ${styles.nav}`}
                    aria-label="Previous page"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                >
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M11.7071 4.29289C12.0976 4.68342 12.0976 5.31658 11.7071 5.70711L6.41421 11H20C20.5523 11 21 11.4477 21 12C21 12.5523 20.5523 13 20 13H6.41421L11.7071 18.2929C12.0976 18.6834 12.0976 19.3166 11.7071 19.7071C11.3166 20.0976 10.6834 20.0976 10.2929 19.7071L3.29289 12.7071C3.10536 12.5196 3 12.2652 3 12C3 11.7348 3.10536 11.4804 3.29289 11.2929L10.2929 4.29289C10.6834 3.90237 11.3166 3.90237 11.7071 4.29289Z" fill="#B5B5B5"></path> </g></svg>
                    <span className={styles.navLabel}>Previous</span>
                </button>

                {getPageItems(totalPages, page).map((item) =>
                    typeof item === "number" ? (
                        <button
                            key={item}
                            className={`${styles.pageBtn} ${styles.number} ${page === item ? styles.active : ""}`}
                            onClick={() => setPage(item)}
                        >
                            {item}
                        </button>
                    ) : (
                        <span key={String(item)} className={styles.ellipsis}>
                            …
                        </span>
                    )
                )}

                <button
                    className={`${styles.pageBtn} ${styles.nav}`}
                    aria-label="Next page"
                    disabled={page === totalPages}
                    onClick={() =>
                        setPage((prev) => Math.min(prev + 1, totalPages))
                    }
                >
                    <span className={styles.navLabel}>Next</span>
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="" clip-rule="" d="M12.2929 4.29289C12.6834 3.90237 13.3166 3.90237 13.7071 4.29289L20.7071 11.2929C21.0976 11.6834 21.0976 12.3166 20.7071 12.7071L13.7071 19.7071C13.3166 20.0976 12.6834 20.0976 12.2929 19.7071C11.9024 19.3166 11.9024 18.6834 12.2929 18.2929L17.5858 13H4C3.44772 13 3 12.5523 3 12C3 11.4477 3.44772 11 4 11H17.5858L12.2929 5.70711C11.9024 5.31658 11.9024 4.68342 12.2929 4.29289Z" fill="#B5B5B5"></path> </g></svg>

                </button>
            </div>
        </div>
    );
}
