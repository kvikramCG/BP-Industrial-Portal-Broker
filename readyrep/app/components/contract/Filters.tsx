import { useState, useEffect } from "react";
import ContractDropdown from "./ContractsDropdown";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_BP_API_BASE_URL ||
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

interface Props {
    filterTab: "active" | "inactive";
    setFilterTab: (val: "active" | "inactive") => void;

    statusFilter: string;
    setStatusFilter: (val: string) => void;

    selectedContract: number | null;
    setSelectedContract: (val: number | null) => void;
}

const Filters = ({ filterTab, setFilterTab, statusFilter, setStatusFilter, selectedContract, setSelectedContract }: Props) => {
    const statusOptions = [
        { label: "All", value: "ALL" },
        { label: "Active", value: "ACTIVE" },
        { label: "Expiring", value: "EXPIRING" },
        { label: "Expired", value: "EXPIRED" },
    ];

    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [addresses, setAddresses] = useState<string[]>([]);
    const [selectedAddress, setSelectedAddress] = useState("");
    const [isAddressOpen, setIsAddressOpen] = useState(false);

    useEffect(() => {
        const fetchAddresses = async () => {
            try {
                const token = sessionStorage.getItem("accessToken") ?? "";
                const res = await fetch(`${API_BASE_URL}/api/GetRenewalAddressDD`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });
                if (res.ok) {
                    const data: string[] = await res.json();
                    if (Array.isArray(data)) setAddresses(data);
                }
            } catch {
                // keep empty on error
            }
        };
        fetchAddresses();
    }, []);
    return (
        <div className="filters">
            <div className="table-controls">
                {/* Service Address dropdown */}
                <div className="status-container">
                    <div className="status-label">Service Address</div>
                    <div
                        className="status-header dropdown-common status-container dropdown-header"
                        onClick={() => setIsAddressOpen(!isAddressOpen)}
                        style={{ minWidth: 220 }}
                    >
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 190 }}>
                            {selectedAddress || "All addresses"}
                        </span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </div>
                    {isAddressOpen && (
                        <div className="status-dropdown-list">
                            <div
                                className="status-item"
                                onClick={() => { setSelectedAddress(""); setIsAddressOpen(false); }}
                            >
                                All addresses
                            </div>
                            {addresses.map((addr) => (
                                <div
                                    key={addr}
                                    className="status-item"
                                    onClick={() => { setSelectedAddress(addr); setIsAddressOpen(false); }}
                                >
                                    {addr}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <ContractDropdown
                    selectedContract={selectedContract}
                    setSelectedContract={setSelectedContract}
                />
                <div className="status-container">

                    {/* ✅ Label */}

                    {/* ✅ Dropdown header */}
                    <div className="status-label">Status</div>
                    <div
                        className="status-header dropdown-common status-container dropdown-header"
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
                        <div className="status-dropdown-list">
                            {statusOptions.map((status) => (
                                <div
                                    key={status.value}
                                    className="status-item"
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

            <div className="toggle">

                <button
                    className={filterTab === "active" ? "active-btn" : "inactive-btn"}
                    onClick={() => setFilterTab("active")}
                >
                    Active
                </button>

                <button
                    className={filterTab === "inactive" ? "active-btn" : "inactive-btn"}
                    onClick={() => setFilterTab("inactive")}
                >
                    Inactive
                </button>

            </div>
        </div>
    );
};

export default Filters;