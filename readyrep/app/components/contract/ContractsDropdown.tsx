"use client";
import { useState } from "react";
import { contracts } from "../data/contractsData";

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

  const filtered = contracts.filter((c) =>
    c.id.toString().includes(search)
  );

  return (
    <div className="contract-select status-container">
      <div className="status-label">Contract</div>
      <div
        className="status-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>
          {selectedContract
            ? selectedContract
            : `All contracts (${contracts.length})`}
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
              All contracts ({contracts.length})
            </div>

            {filtered.map((c) => (
              <div
                key={c.id}
                className="status-item"
                onClick={() => {
                  setSelectedContract(c.id);
                  setIsOpen(false);
                }}
              >
                {c.id}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractDropdown;