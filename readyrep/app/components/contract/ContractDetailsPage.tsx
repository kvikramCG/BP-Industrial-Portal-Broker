"use client";

import { useState } from "react";
import Link from "next/link";
import { contracts } from "../data/contractsData";
import ContractInfoTab from "./ContractInfoTab";
import ContractHistoryTab from "./ContractHistoryTab";
import ContractInvoicesTab from "./ContractInvoicesTab";
import ContractMetersTab from "./ContractMetersTab";
import "../../../styles/contracts-module.css";

const ContractDetailsPage = ({ id }: { id: string }) => {
  const exactContract = contracts.find((c) => c.id === Number(id));
  const contract =
    exactContract ?? contracts[Math.abs(Number(id)) % contracts.length];
  const hasData = !!exactContract;

  const [activeTab, setActiveTab] = useState<"info" | "history" | "invoices" | "meters">("invoices");
  const [showActualUsage, setShowActualUsage] = useState(true);
  const [showContractedVolume, setShowContractedVolume] = useState(true);
  const [showMarketVolume, setShowMarketVolume] = useState(true);
  const [showTemperature, setShowTemperature] = useState(true);

  if (!contract) return <p>Not found</p>;

  return (
    <div className="details-page">
      <div className="breadcrumb">
        <Link href="/contracts" className="breadcrumb-link">Contract</Link> &gt; #{id}
      </div>
      <h1 className="title">#{id}</h1>

      <div className="tabs">
        <button
          className={`tab ${activeTab === "info" ? "active" : ""}`}
          onClick={() => setActiveTab("info")}
        >
          Contract Information
        </button>
        <button
          className={`tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          Contract History
        </button>
        <button
          className={`tab ${activeTab === "invoices" ? "active" : ""}`}
          onClick={() => setActiveTab("invoices")}
        >
          Invoices
        </button>
        <button
          className={`tab ${activeTab === "meters" ? "active" : ""}`}
          onClick={() => setActiveTab("meters")}
        >
          Meters
        </button>
      </div>

      {activeTab === "info" && (
        <ContractInfoTab id={id} contract={contract} hasData={hasData} />
      )}
      {activeTab === "history" && <ContractHistoryTab id={id} />}
      {activeTab === "invoices" && <ContractInvoicesTab />}
      {activeTab === "meters" && <ContractMetersTab id={id} />}
    </div>
  );
};

export default ContractDetailsPage;
