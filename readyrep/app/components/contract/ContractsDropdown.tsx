"use client";
import { useState, useEffect } from "react";

interface Props {
  selectedContract: number | null;
  setSelectedContract: (id: number | null) => void;
}

const ContractDropdown = ({
  selectedContract,
  setSelectedContract,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [contractIds, setContractIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContractDropdown = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/contract-dropdown", { method: "GET" });
        if (!res.ok) throw new Error(`Failed to fetch contracts (${res.status})`);
        const data = await res.json();
        // API returns { lastUpdated: string, contracts: { contractId: string, label: string }[] }
        if (data.contracts && Array.isArray(data.contracts)) {
          const ids = data.contracts
            .filter((item: { contractId: string }) => item.contractId !== "all")
            .map((item: { contractId: string }) => parseInt(item.contractId, 10))
            .filter((id: number) => !isNaN(id));
          setContractIds(ids);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load contracts");
      } finally {
        setLoading(false);
      }
    };
    fetchContractDropdown();
  }, []);

  const filtered = contractIds.filter((id) =>
    id.toString().includes(search)
  );

  return (
    <div className="contract-select status-container">
      <div className="status-label">Contract</div>
      <div
        className="status-header"
        onClick={() => !loading && setIsOpen(!isOpen)}
      >
        <span>
          {loading
            ? "Loading..."
            : error
            ? "Error loading"
            : selectedContract
            ? selectedContract
            : `All contracts (${contractIds.length})`}
        </span>
        <svg
          className="status-arrow"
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

      {/* ✅ OPEN DROPDOWN */}
      {isOpen && (
        <div className="status-dropdown-list">
          <div className="dropdown-search">
            <input
              placeholder="Search here..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="status-dropdown-options">
            <div
              className="status-item"
              onClick={() => {
                setSelectedContract(null);
                setIsOpen(false);
              }}
            >
              All contracts ({contractIds.length})
            </div>

            {filtered.map((id) => (
              <div
                key={id}
                className="status-item"
                onClick={() => {
                  setSelectedContract(id);
                  setIsOpen(false);
                }}
              >
                {id}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractDropdown;