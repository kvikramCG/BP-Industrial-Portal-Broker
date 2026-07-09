"use client";

import { MetricsBar } from "./MetricsBar";
import { ExpiringAlert } from "./ExpiringAlert";
import { useState, useEffect } from "react";
import axios from "axios";
import { Filters } from "./Filters";
import { ContractsTable } from "./ContractsTable";
import { PricingIntelligence } from "./PricingIntelligence";
import styles from "../../../styles/contracts.module.css";
import { type Contract, overrideContractStatus } from "../data/contractsData";

export function ContractsPage() {
    const [allContracts, setAllContracts] = useState<Contract[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedContract, setSelectedContract] = useState<number | null>(null);
    const [filterTab, setFilterTab] = useState<"active" | "inactive">("active");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const token = sessionStorage.getItem("accessToken") || localStorage.getItem("authToken") || "";

    useEffect(() => {
        const fetchContracts = async () => {
            try {
                setLoading(true);
                setError(null);
                const accessToken =
                    sessionStorage.getItem("accessToken") ||
                    process.env.NEXT_PUBLIC_AUTH_TOKEN ||
                    "";
                const response = await axios.get(
                    "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetContracts",
                    { headers: { Authorization: `Bearer ${accessToken}` } }
                );
                const data = response.data;

                // Support both a direct array and wrapped { contracts: [...] }
                const raw: Record<string, unknown>[] = Array.isArray(data)
                    ? data
                    : Array.isArray(data.contracts)
                    ? data.contracts
                    : [];

                const mapped: Contract[] = raw.map((item) => ({
                    id: Number(item.contractId ?? item.id ?? 0),
                    type: String(item.contractType ?? item.type ?? ""),
                    meterCount: Number(item.meterCount ?? 0),
                    amendments: Number(item.amendmentCount ?? item.amendments ?? 0),
                    status: String(item.status ?? "ACTIVE").toUpperCase(),
                    startDate: String(item.startDate ?? item.start_date ?? ""),
                    endDate: String(item.endDate ?? item.end_date ?? ""),
                    documents: Array.isArray(item.documents)
                        ? (item.documents as { name: string; type: string; signedDate: string }[])
                        : [],
                }));

                setAllContracts(mapped);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Failed to load contracts");
            } finally {
                setLoading(false);
            }
        };
        fetchContracts();
    }, []);

    const handleRenew = (ids: number[]) => {
        ids.forEach((id) => overrideContractStatus(id, "PENDING"));
        setAllContracts((prev) =>
            prev.map((c) => (ids.includes(c.id) ? { ...c, status: "PENDING" } : c))
        );
    };

    return (
        <div className={styles.pageWrapper}>
            <h1 className={styles.contractHeaderMain}>Contracts</h1>

            <MetricsBar />

            <PricingIntelligence />

            <div className={styles.allContractsSection}>
                <h2 className={styles.allContractsHeading}>ALL CONTRACTS</h2>
                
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

            <Filters
                filterTab={filterTab}
                setFilterTab={setFilterTab}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                selectedContract={selectedContract}
                setSelectedContract={setSelectedContract}
            />

            {loading ? (
                <div className={styles.tableBox}>
                    <p className={styles.tableLoading}>Loading contracts...</p>
                </div>
            ) : error ? (
                <div className={styles.tableBox}>
                    <p className={styles.tableError}>{error}</p>
                </div>
            ) : (
                <ContractsTable
                    filterTab={filterTab}
                    statusFilter={statusFilter}
                    selectedContract={selectedContract}
                    contracts={allContracts}
                />
            )}
        </div>
    );
}