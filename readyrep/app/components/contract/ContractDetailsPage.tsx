"use client";

import { useState } from "react";
import Link from "next/link";
import { contracts } from "../data/contractsData";
import { ContractInfoTab } from "./ContractInfoTab";
import { ContractHistoryTab } from "./ContractHistoryTab";
import { ContractInvoicesTab } from "./ContractInvoicesTab";
import { ContractMetersTab } from "./ContractMetersTab";
import styles from "../../../styles/contracts.module.css";

export function ContractDetailsPage({ id }: { id: string }) {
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
    <div className={styles.detailsPage}>
      <div className={styles.breadcrumb}>
        <Link href="/contracts" className={styles.breadcrumbLink}>Contract</Link> &gt; #{id}
      </div>
      <h1 className={styles.title}>#{id}</h1>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "info" ? styles.active : ""}`}
          onClick={() => setActiveTab("info")}
        >
          Contract Information
        </button>
        <button
          className={`${styles.tab} ${activeTab === "history" ? styles.active : ""}`}
          onClick={() => setActiveTab("history")}
        >
          Contract History
        </button>
        <button
          className={`${styles.tab} ${activeTab === "invoices" ? styles.active : ""}`}
          onClick={() => setActiveTab("invoices")}
        >
          Invoices
        </button>
        <button
          className={`${styles.tab} ${activeTab === "meters" ? styles.active : ""}`}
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
}
