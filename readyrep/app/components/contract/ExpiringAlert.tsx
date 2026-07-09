"use client";

import { useState } from "react";
import type { Contract } from "../data/contractsData";
import styles from "../../../styles/contracts.module.css";

export function ExpiringAlert({
  contracts,
  onRenew,
}: {
  contracts: Contract[];
  onRenew: (ids: number[]) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [confirmed, setConfirmed] = useState(false);

  const renewableContracts = contracts.filter(
    (c) => c.status === "EXPIRING" || c.status === "EXPIRED"
  );
  const expiringCount = contracts.filter((c) => c.status === "EXPIRING").length;

  const handleOpen = () => {
    setSelectedIds(new Set());
    setConfirmed(false);
    setIsOpen(true);
  };

  const handleClose = () => setIsOpen(false);

  const toggleId = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = () => {
    if (selectedIds.size > 0 && confirmed) {
      onRenew(Array.from(selectedIds));
      setIsOpen(false);
    }
  };

  const canSubmit = selectedIds.size > 0 && confirmed;

  return (
    <>
      <div className={styles.alertBox}>
        {/* Left section */}
        <div className={styles.alertLeft}>
          <div>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.0588 22.0588C17.0588 22.2928 16.9659 22.5173 16.8004 22.6827C16.6349 22.8482 16.4105 22.9412 16.1765 22.9412C15.6304 22.9412 15.1068 22.7243 14.7207 22.3382C14.3346 21.9521 14.1177 21.4284 14.1177 20.8823V15C14.1177 14.922 14.0867 14.8472 14.0315 14.792C13.9763 14.7369 13.9015 14.7059 13.8235 14.7059C13.5895 14.7059 13.3651 14.6129 13.1996 14.4474C13.0341 14.282 12.9412 14.0575 12.9412 13.8235C12.9412 13.5895 13.0341 13.3651 13.1996 13.1996C13.3651 13.0341 13.5895 12.9412 13.8235 12.9412C14.3696 12.9412 14.8932 13.1581 15.2793 13.5442C15.6654 13.9303 15.8824 14.454 15.8824 15V20.8823C15.8824 20.9604 15.9133 21.0352 15.9685 21.0903C16.0237 21.1455 16.0985 21.1765 16.1765 21.1765C16.4105 21.1765 16.6349 21.2694 16.8004 21.4349C16.9659 21.6004 17.0588 21.8248 17.0588 22.0588ZM14.4118 10C14.7026 10 14.9869 9.91375 15.2288 9.75216C15.4706 9.59057 15.6591 9.36089 15.7704 9.09218C15.8817 8.82346 15.9108 8.52778 15.8541 8.24251C15.7974 7.95725 15.6573 7.69521 15.4516 7.48955C15.246 7.28388 14.9839 7.14382 14.6987 7.08708C14.4134 7.03034 14.1177 7.05946 13.849 7.17076C13.5803 7.28207 13.3506 7.47056 13.189 7.71239C13.0274 7.95423 12.9412 8.23855 12.9412 8.52941C12.9412 8.91943 13.0961 9.29348 13.3719 9.56927C13.6477 9.84506 14.0217 10 14.4118 10ZM30 15C30 17.9667 29.1203 20.8668 27.472 23.3335C25.8238 25.8003 23.4811 27.7229 20.7403 28.8582C17.9994 29.9935 14.9834 30.2906 12.0736 29.7118C9.16393 29.133 6.49119 27.7044 4.3934 25.6066C2.29562 23.5088 0.867006 20.8361 0.288228 17.9263C-0.290551 15.0166 0.00649901 12.0006 1.14181 9.25975C2.27713 6.51886 4.19971 4.17618 6.66645 2.52795C9.13319 0.879734 12.0333 0 15 0C18.9768 0.00467037 22.7894 1.58652 25.6014 4.39856C28.4135 7.21059 29.9953 11.0232 30 15ZM28.2353 15C28.2353 12.3823 27.4591 9.82339 26.0047 7.64686C24.5504 5.47033 22.4834 3.77393 20.0649 2.77218C17.6465 1.77043 14.9853 1.50833 12.4179 2.01902C9.85053 2.5297 7.49223 3.79024 5.64124 5.64123C3.79025 7.49222 2.52971 9.85052 2.01902 12.4179C1.50834 14.9853 1.77044 17.6465 2.77219 20.0649C3.77394 22.4834 5.47034 24.5504 7.64687 26.0047C9.8234 27.459 12.3823 28.2353 15 28.2353C18.509 28.2314 21.8732 26.8357 24.3545 24.3545C26.8357 21.8732 28.2314 18.509 28.2353 15Z" fill="#CC3300"/>
            </svg>
        </div>

          <div>
            <div className={styles.alertBadge}>CONTRACT EXPIRING</div>
            <div className={styles.alertText}>
              <h3>
                {expiringCount} contract{expiringCount !== 1 ? "s require" : " requires"} review due to an upcoming expiration.
              </h3>
            </div>
          </div>
        </div>

        <button type="button" className={styles.alertBtn} onClick={handleOpen}>
          Renew Contract
        </button>
      </div>

      {/* ── Renew Modal ── */}
      {isOpen && (
        <div className={styles.renewOverlay} onClick={handleClose}>
          <div className={styles.renewModal} onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className={styles.renewModalHeader}>
              <div>
                <h2 className={styles.renewModalTitle}>Renew Contract</h2>
                <p className={styles.renewModalSubtitle}>
                  Select one or more contracts below to initiate the renewal process.
                </p>
              </div>
              <button type="button" className={styles.renewCloseBtn} onClick={handleClose} aria-label="Close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Contract list */}
            <div className={styles.renewTableWrapper}>
              {renewableContracts.length === 0 ? (
                <p className={styles.renewEmpty}>No expiring or expired contracts found.</p>
              ) : (
                <table className={styles.renewTable}>
                  <thead>
                    <tr>
                      <th></th>
                      <th>CONTRACT ID</th>
                      <th>TYPE</th>
                      <th>STATUS</th>
                      <th>END DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renewableContracts.map((c) => (
                      <tr
                        key={c.id}
                        className={selectedIds.has(c.id) ? styles.renewRowSelected : ""}
                        onClick={() => toggleId(c.id)}
                      >
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedIds.has(c.id)}
                            onChange={() => toggleId(c.id)}
                            onClick={(e) => e.stopPropagation()}
                            className={styles.renewRadio}
                          />
                        </td>
                        <td className={styles.renewId}>{c.id}</td>
                        <td>{c.type}</td>
                        <td>
                          <span
                            className={`${styles.statusBadge} ${
                              c.status === "EXPIRING"
                                ? styles.statusExpiring
                                : styles.statusExpired
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td>{c.endDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Confirmation checkbox */}
            <div className={styles.renewConfirmRow}>
              <input
                type="checkbox"
                id="renew-confirm"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className={styles.renewCheckbox}
              />
              <label htmlFor="renew-confirm" className={styles.renewConfirmLabel}>
                I acknowledge that renewing this contract will initiate a new agreement
                and the selected contract&apos;s status will be updated to{" "}
                <strong>Pending</strong>.
              </label>
            </div>

            {/* Footer */}
            <div className={styles.renewModalFooter}>
              <button type="button" className={styles.renewCancelBtn} onClick={handleClose}>
                Cancel
              </button>
              <button
                type="button"
                className={`${styles.renewSubmitBtn}${!canSubmit ? ` ${styles.renewSubmitDisabled}` : ""}`}
                disabled={!canSubmit}
                onClick={handleSubmit}
              >
                Request Renewal
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}