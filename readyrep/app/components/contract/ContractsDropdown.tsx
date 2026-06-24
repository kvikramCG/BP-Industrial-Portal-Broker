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
    <div className="contract-dropdown dropdown-common contract-dropdown-container">
      {/* ✅ CLOSED VIEW */}
      <div className="contract-label">Contract</div>
      <div
        className="dropdown-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>
          {selectedContract
            ? selectedContract
            : `All contracts (${contracts.length})`}
        </span>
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

      {/* ✅ OPEN DROPDOWN */}
      {isOpen && (
        <div className="dropdown-panel">
          {/* ✅ Search appears ONLY when open */}
          <div className="dropdown-search">
            <input
              placeholder="Search here..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            🔍
          </div>

          {/* ✅ All option */}
          <div
            className="dropdown-item"
            onClick={() => {
              setSelectedContract(null);
              setIsOpen(false);
            }}
          >
            All contracts ({contracts.length})
          </div>

          {/* ✅ List */}
          <div className="dropdown-list">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="dropdown-item"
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