"use client";

import { useState } from "react";
import { ContractDropdown } from "./ContractsDropdown";
import styles from "../../../styles/contracts.module.css";
interface Props {
    filterTab: "active" | "inactive";
    setFilterTab: (val: "active" | "inactive") => void;

    statusFilter: string;
    setStatusFilter: (val: string) => void;

    selectedContract: number | null;
    setSelectedContract: (val: number | null) => void;
}

export function Filters({ filterTab, setFilterTab, statusFilter, setStatusFilter, selectedContract, setSelectedContract }: Props) {
    const statusOptions = [
        { label: "All", value: "ALL" },
        { label: "Active", value: "ACTIVE" },
        { label: "Expiring", value: "EXPIRING" },
        { label: "Expired", value: "EXPIRED" },
    ];
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    return (
        <div className={styles.filters}>
            <div className={styles.tableControls}>
                <ContractDropdown
                    selectedContract={selectedContract}
                    setSelectedContract={setSelectedContract}
                />
                <div className={styles.statusContainer}>

                    {/* ✅ Dropdown header */}
                    <div className={styles.statusLabel}>Status</div>
                    <div
                        className={`${styles.statusHeader} ${styles.dropdownCommon} ${styles.dropdownHeader}`}
                        onClick={() => setIsStatusOpen(!isStatusOpen)}
                    >
                        <span>{statusOptions.find((s) => s.value === statusFilter)?.label}</span>
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#6b7280"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <polyline points="6 9 12 15 18 9" />
                        </svg>

                    </div>

                    {/* ✅ Dropdown list */}
                    {isStatusOpen && (
                        <div className={styles.statusDropdownList}>
                            {statusOptions.map((status) => (
                                <div
                                    key={status.value}
                                    className={styles.statusItem}
                                    onClick={() => {
                                        setStatusFilter(status.value);
                                        setIsStatusOpen(false);
                                    }}
                                >
                                    {status.label}
                                </div>
                            ))}
                        </div>
                    )}

                </div>

            </div>

            <div className={styles.toggle}>

                <button
                    className={filterTab === "active" ? styles.activeBtn : styles.inactiveBtn}
                    onClick={() => setFilterTab("active")}
                >
                    Active
                </button>

                <button
                    className={filterTab === "inactive" ? styles.activeBtn : styles.inactiveBtn}
                    onClick={() => setFilterTab("inactive")}
                >
                    Inactive
                </button>

            </div>
        </div>
    );
}