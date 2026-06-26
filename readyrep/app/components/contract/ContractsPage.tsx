"use client";

import MetricsBar from "./MetricsBar";
import ExpiringAlert from "./ExpiringAlert";
import { useState } from "react";
import Filters from "./Filters";
import ContractsTable from "./ContractsTable";
import "../../../styles/contracts-module.css";
import "../../../styles/contract-table.css";


const ContractsPage = () => {
    const [selectedContract, setSelectedContract] = useState<number | null>(null);
    const [filterTab, setFilterTab] = useState<"active" | "inactive">("active");
    const [statusFilter, setStatusFilter] = useState("ALL");
    return (

        <div className="p-6 bg-gray-50 min-h-screen">


            <h1 className="contract-header-main font-bold mb-4">Contracts</h1>

            <MetricsBar />
            <ExpiringAlert />

            <div className="mt-6">
                <h2 className="font-semibold mb-2"
                    style={{ fontSize: "18px" }}
                >ALL CONTRACTS</h2>

            </div>

            {/* <ContractsDropdown /> */}
            <Filters
                filterTab={filterTab}
                setFilterTab={setFilterTab}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                selectedContract={selectedContract}
                setSelectedContract={setSelectedContract}
            />

            <ContractsTable
                filterTab={filterTab}
                statusFilter={statusFilter}
                selectedContract={selectedContract}
            />

        </div>
    );
};

export default ContractsPage;