import { useState, useEffect, useRef } from "react";
import { ContractDropdown } from "./ContractsDropdown";
import styles from "../../../styles/contracts.module.css";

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

export function Filters({ statusFilter, setStatusFilter, selectedContract, setSelectedContract }: Props) {
    const statusOptions = [
        { label: "All", value: "ALL" },
        { label: "Active", value: "ACTIVE" },
        { label: "Expiring", value: "EXPIRING" },
        { label: "Expired", value: "EXPIRED" },
    ];

    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [addresses, setAddresses] = useState<string[]>([]);
    const [addressSearch, setAddressSearch] = useState("");
    const [isAddressOpen, setIsAddressOpen] = useState(false);
    const addressRef = useRef<HTMLDivElement>(null);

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

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (addressRef.current && !addressRef.current.contains(e.target as Node)) {
                setIsAddressOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredAddresses = addresses.filter((addr) =>
        addr.toLowerCase().includes(addressSearch.toLowerCase())
    );

    return (
        <div className={styles.filters}>
            <div className={styles.tableControls}>
                <div className={styles.statusContainer} ref={addressRef}>
                    <div className={styles.statusLabel}>Service Address</div>
                    <div className={styles.addressInputWrapper}>
                        <input
                            type="text"
                            className={styles.addressInput}
                            placeholder="All addresses"
                            value={addressSearch}
                            onChange={(e) => { setAddressSearch(e.target.value); setIsAddressOpen(true); }}
                            onFocus={() => setIsAddressOpen(true)}
                        />
                        <svg className={styles.addressSearchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                    </div>
                    {isAddressOpen && (
                        <div className={styles.statusDropdownList}>
                            <div
                                className={styles.statusItem}
                                onClick={() => { setAddressSearch(""); setIsAddressOpen(false); }}
                            >
                                All addresses
                            </div>
                            {filteredAddresses.map((addr) => (
                                <div
                                    key={addr}
                                    className={styles.statusItem}
                                    onClick={() => { setAddressSearch(addr); setIsAddressOpen(false); }}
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
                <div className={styles.statusContainer}>
                    <div className={styles.statusLabel}>Status</div>
                    <select
                        className={styles.filterSelect}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        {statusOptions.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
}