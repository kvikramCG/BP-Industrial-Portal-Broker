"use client";

import MetricsBar from "./MetricsBar";
import ExpiringAlert from "./ExpiringAlert";
import { useState, useEffect } from "react";
import axios from "axios";
import Filters from "./Filters";
import ContractsTable from "./ContractsTable";
import "../../../styles/contracts-module.css";
import "../../../styles/contract-table.css";
import { type Contract, overrideContractStatus } from "../data/contractsData";

const ContractsPage = () => {
    const [allContracts, setAllContracts] = useState<Contract[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedContract, setSelectedContract] = useState<number | null>(null);
    const [filterTab, setFilterTab] = useState<"active" | "inactive">("active");
    const [statusFilter, setStatusFilter] = useState("ALL");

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
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="contract-header-main font-bold mb-4">Contracts</h1>

            <MetricsBar />
            <ExpiringAlert contracts={allContracts} onRenew={handleRenew} />

            <div className="mt-6">
                <h2 className="font-semibold mb-2"
                    style={{ fontSize: "18px" }}
                >ALL CONTRACTS</h2>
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
                <div className="table-box" style={{ padding: "32px", textAlign: "center", color: "#6b7280" }}>
                    Loading contracts...
                </div>
            ) : error ? (
                <div className="table-box" style={{ padding: "32px", textAlign: "center", color: "#ef4444" }}>
                    {error}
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
};

export default ContractsPage;