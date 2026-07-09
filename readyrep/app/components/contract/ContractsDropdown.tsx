import { useState, useEffect } from "react";
import axios from "axios";
import styles from "../../../styles/contracts.module.css";

interface Props {
  selectedContract: number | null;
  setSelectedContract: (id: number | null) => void;
}

export function ContractDropdown({ selectedContract, setSelectedContract }: Props) {
  const [contractIds, setContractIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContractDropdown = async () => {
      try {
        setLoading(true);
        const accessToken =
          sessionStorage.getItem("accessToken") ||
          process.env.NEXT_PUBLIC_AUTH_TOKEN ||
          "";
        const response = await axios.get(
          "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetContractDropdown",
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const data = response.data;
        if (data.contracts && Array.isArray(data.contracts)) {
          const ids = data.contracts
            .filter((item: { contractId: string }) => item.contractId !== "all")
            .map((item: { contractId: string }) => parseInt(item.contractId, 10))
            .filter((id: number) => !isNaN(id));
          setContractIds(ids);
        }
      } catch {
        // keep empty on error
      } finally {
        setLoading(false);
      }
    };
    fetchContractDropdown();
  }, []);

  return (
    <div className={styles.statusContainer}>
      <div className={styles.statusLabel}>Contract</div>
      <select
        className={styles.filterSelect}
        value={selectedContract ?? "all"}
        disabled={loading}
        onChange={(e) =>
          setSelectedContract(e.target.value === "all" ? null : parseInt(e.target.value, 10))
        }
      >
        <option value="all">
          {loading ? "Loading..." : `All contracts (${contractIds.length})`}
        </option>
        {contractIds.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
    </div>
  );
}

interface Props {
  selectedContract: number | null;
  setSelectedContract: (id: number | null) => void;
}

// export function ContractDropdown({
//   selectedContract,
//   setSelectedContract,
// }: Props) {
//   const [isOpen, setIsOpen] = useState(false);
//   const [search, setSearch] = useState("");
//   const [contractIds, setContractIds] = useState<number[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchContractDropdown = async () => {
//       try {
//         setLoading(true);
//         setError(null);
//         const accessToken =
//           sessionStorage.getItem("accessToken") ||
//           process.env.NEXT_PUBLIC_AUTH_TOKEN ||
//           "";
//         const response = await axios.get(
//           "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetContractDropdown",
//           { headers: { Authorization: `Bearer ${accessToken}` } }
//         );
//         const data = response.data;
//         if (data.contracts && Array.isArray(data.contracts)) {
//           const ids = data.contracts
//             .filter((item: { contractId: string }) => item.contractId !== "all")
//             .map((item: { contractId: string }) => parseInt(item.contractId, 10))
//             .filter((id: number) => !isNaN(id));
//           setContractIds(ids);
//         }
//       } catch (err: unknown) {
//         setError(err instanceof Error ? err.message : "Failed to load contracts");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchContractDropdown();
//   }, []);

//   const filtered = contractIds.filter((id) =>
//     id.toString().includes(search)
//   );

//   return (
//     <div className={`${styles.contractSelect} ${styles.statusContainer}`}>
//       <div className={styles.statusLabel}>Contract</div>
//       <div
//         className={styles.statusHeader}
//         onClick={() => !loading && setIsOpen(!isOpen)}
//       >
//         <span>
//           {loading
//             ? "Loading..."
//             : error
//             ? "Error loading"
//             : selectedContract
//             ? selectedContract
//             : `All contracts (${contractIds.length})`}
//         </span>
//         <svg
//           className={styles.statusArrow}
//           width="20"
//           height="20"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="#6b7280"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <polyline points="6 9 12 15 18 9" />
//         </svg>
//       </div>

//       {/* ✅ OPEN DROPDOWN */}
//       {isOpen && (
//         <div className={styles.statusDropdownList}>
//           <div className={styles.dropdownSearch}>
//             <input
//               placeholder="Search here..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//             />
//           </div>

//           <div className={styles.statusDropdownOptions}>
//             <div
//               className={styles.statusItem}
//               onClick={() => {
//                 setSelectedContract(null);
//                 setIsOpen(false);
//               }}
//             >
//               All contracts ({contractIds.length})
//             </div>

//             {filtered.map((id) => (
//               <div
//                 key={id}
//                 className={styles.statusItem}
//                 onClick={() => {
//                   setSelectedContract(id);
//                   setIsOpen(false);
//                 }}
//               >
//                 {id}
//               </div>
//             ))}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }