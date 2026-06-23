"use client";

import { useMemo, useState } from "react";
import styles from "../styles/contracts-dashboard.module.css";

type ContractStatus = "Active" | "Inactive" | "Expiring Soon";

type Contract = {
  contractId: string;
  customerName: string;
  serviceType: "Electricity" | "Gas" | "Water";
  startDate: string;
  endDate: string;
  monthlyCharge: number;
  status: ContractStatus;
  location: string;
};

const contracts: Contract[] = [
  {
    contractId: "CID-10291",
    customerName: "Northwind Plastics",
    serviceType: "Electricity",
    startDate: "2024-02-01",
    endDate: "2026-07-11",
    monthlyCharge: 1840,
    status: "Expiring Soon",
    location: "Houston, TX",
  },
  {
    contractId: "CID-10403",
    customerName: "Stonebridge Foods",
    serviceType: "Gas",
    startDate: "2025-01-15",
    endDate: "2028-01-14",
    monthlyCharge: 1295,
    status: "Active",
    location: "Dallas, TX",
  },
  {
    contractId: "CID-10584",
    customerName: "Blue River Components",
    serviceType: "Water",
    startDate: "2023-10-20",
    endDate: "2026-08-06",
    monthlyCharge: 910,
    status: "Expiring Soon",
    location: "San Antonio, TX",
  },
  {
    contractId: "CID-10677",
    customerName: "Summit Fabrication",
    serviceType: "Electricity",
    startDate: "2022-03-03",
    endDate: "2025-04-01",
    monthlyCharge: 1710,
    status: "Inactive",
    location: "Austin, TX",
  },
  {
    contractId: "CID-10912",
    customerName: "Lakeside Warehousing",
    serviceType: "Gas",
    startDate: "2025-06-01",
    endDate: "2027-05-31",
    monthlyCharge: 1420,
    status: "Active",
    location: "Fort Worth, TX",
  },
];

const statusFilters = ["All", "Active", "Inactive", "Expiring Soon"] as const;
type StatusFilter = (typeof statusFilters)[number];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function daysToExpiry(dateString: string): number {
  const today = new Date();
  const expiry = new Date(dateString);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function Home() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchText, setSearchText] = useState("");
  const [expandedContractId, setExpandedContractId] = useState<string | null>(null);

  const filteredContracts = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return contracts.filter((contract) => {
      const matchesStatus =
        statusFilter === "All" ? true : contract.status === statusFilter;

      const matchesSearch =
        query.length === 0
          ? true
          : `${contract.contractId} ${contract.customerName} ${contract.serviceType} ${contract.location}`
              .toLowerCase()
              .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [searchText, statusFilter]);

  const summary = useMemo(() => {
    return contracts.reduce(
      (acc, contract) => {
        if (contract.status === "Active") acc.active += 1;
        if (contract.status === "Inactive") acc.inactive += 1;
        if (contract.status === "Expiring Soon") acc.expiring += 1;
        return acc;
      },
      { active: 0, inactive: 0, expiring: 0 },
    );
  }, []);

  const expiringWarningCount = summary.expiring;

  return (
    <div className={styles.page}>
      <section className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Contract Management</h1>
          <p className={styles.subtitle}>
            Dummy data dashboard with status tracking, filtering, and row expansion.
          </p>
        </header>

        {expiringWarningCount > 0 && (
          <div className={styles.warningBanner} role="alert">
            <strong>Warning:</strong> {expiringWarningCount} contract
            {expiringWarningCount > 1 ? "s are" : " is"} expiring soon.
          </div>
        )}

        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Active</span>
            <span className={styles.statValue}>{summary.active}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Inactive</span>
            <span className={styles.statValue}>{summary.inactive}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Expiring Soon</span>
            <span className={styles.statValue}>{summary.expiring}</span>
          </div>
        </div>

        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by contract, customer, location..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className={styles.searchInput}
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            className={styles.statusFilter}
            aria-label="Filter contracts by status"
          >
            {statusFilters.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Contract ID</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Monthly Charge</th>
              </tr>
            </thead>
            <tbody>
              {filteredContracts.length === 0 && (
                <tr>
                  <td colSpan={7} className={styles.emptyState}>
                    No contracts match your filters.
                  </td>
                </tr>
              )}

              {filteredContracts.map((contract) => {
                const expanded = expandedContractId === contract.contractId;
                const expiryInDays = daysToExpiry(contract.endDate);

                return (
                  <FragmentRow
                    key={contract.contractId}
                    contract={contract}
                    expanded={expanded}
                    expiryInDays={expiryInDays}
                    onToggle={() =>
                      setExpandedContractId((prev) =>
                        prev === contract.contractId ? null : contract.contractId,
                      )
                    }
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function FragmentRow({
  contract,
  expanded,
  expiryInDays,
  onToggle,
}: {
  contract: Contract;
  expanded: boolean;
  expiryInDays: number;
  onToggle: () => void;
}) {
  return (
    <>
      <tr>
        <td>
          <button type="button" className={styles.expandBtn} onClick={onToggle}>
            <span>{expanded ? "v" : ">"}</span>
            {contract.contractId}
          </button>
        </td>
        <td>{contract.customerName}</td>
        <td>{contract.serviceType}</td>
        <td>{contract.startDate}</td>
        <td>{contract.endDate}</td>
        <td>
          <span className={`${styles.statusPill} ${styles[statusClass(contract.status)]}`}>
            {contract.status}
          </span>
        </td>
        <td>{currencyFormatter.format(contract.monthlyCharge)}</td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={7} className={styles.expandedCell}>
            <div className={styles.expandedPanel}>
              <p>
                <strong>Service Location:</strong> {contract.location}
              </p>
              <p>
                <strong>Contract Health:</strong>{" "}
                {expiryInDays <= 45
                  ? `Expiring in ${Math.max(expiryInDays, 0)} day(s).`
                  : "Within healthy validity range."}
              </p>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function statusClass(status: ContractStatus): string {
  if (status === "Active") return "statusActive";
  if (status === "Inactive") return "statusInactive";
  return "statusExpiring";
}
