"use client";

import { useState } from "react";
import { ChevronDown, Navigation, RefreshCw, Search, UserRoundCog, UserRoundX } from "lucide-react";
import styles from "@/styles/all-users-section.module.css";

type UserRow = {
  name: string;
  accountLevel: "ADMIN" | "SUPER ADMIN";
  email: string;
  phone: string;
  createdOn: string;
  lastLogin: string;
  lastLogout: string;
  status: "active" | "muted" | "pending";
};

const users: UserRow[] = [
  {
    name: "Maria Smith",
    accountLevel: "ADMIN",
    email: "Maria.Smith@example.com",
    phone: "678-785-5354",
    createdOn: "8/18/2025",
    lastLogin: "8/18/2025 3:00 PM",
    lastLogout: "8/18/2025 3:00 PM",
    status: "pending",
  },
  {
    name: "Alex Johnson",
    accountLevel: "SUPER ADMIN",
    email: "Alex.Johnson@example.com",
    phone: "678-785-5452",
    createdOn: "8/16/2025",
    lastLogin: "8/16/2025 3:00 PM",
    lastLogout: "8/16/2025 3:00 PM",
    status: "active",
  },
  {
    name: "Emily Davis",
    accountLevel: "ADMIN",
    email: "Emily.Davis@example.com",
    phone: "678-785-5451",
    createdOn: "8/12/2025",
    lastLogin: "8/12/2025 3:00 PM",
    lastLogout: "8/12/2025 3:00 PM",
    status: "muted",
  },
  {
    name: "David Brown",
    accountLevel: "SUPER ADMIN",
    email: "David.Brown@example.com",
    phone: "678-785-5054",
    createdOn: "8/11/2025",
    lastLogin: "8/11/2025 3:00 PM",
    lastLogout: "8/11/2025 3:00 PM",
    status: "active",
  },
];

export function AllUsersSection() {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [accountType, setAccountType] = useState("admin");

  return (
    <section className={styles.sectionWrap}>
      <div className={styles.headerBar}>
        <h2 className={styles.title}>ALL USERS</h2>
        <button type="button" className={styles.inviteButton} onClick={() => setIsInviteOpen(true)}>
          Invite User
        </button>
      </div>

      <div className={styles.tablePanel}>
        <div className={styles.controlsRow}>
          <p className={styles.totalEntries}>
            Total entries: <span>5</span>
          </p>

          <div className={styles.controlsRight}>
            <div className={styles.recordsWrap}>
              <span className={styles.recordsLabel}>Show records</span>
              <button type="button" className={styles.recordsButton}>
                <span>10</span>
                <ChevronDown size={14} />
              </button>
            </div>

            <div className={styles.searchWrap}>
              <input type="text" placeholder="Search here..." aria-label="Search users" />
              <Search size={14} className={styles.searchIcon} />
            </div>
          </div>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.usersTable}>
            <thead>
              <tr>
                <th>NAME</th>
                <th>ACCOUNT LEVEL</th>
                <th>EMAIL ID</th>
                <th>PHONE</th>
                <th>CREATED ON</th>
                <th>LAST LOGIN</th>
                <th>LAST LOGOUT</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {users.map((row, index) => {
                const muted = row.status === "muted";
                const pending = row.status === "pending";
                return (
                  <tr key={`${row.name}-${index}`} className={index % 2 === 1 ? styles.altRow : ""}>
                    <td>{row.name}</td>
                    <td>
                      <span
                        className={`${styles.levelBadge} ${
                          row.accountLevel === "SUPER ADMIN" ? styles.superAdminBadge : styles.adminBadge
                        }`}
                      >
                        {row.accountLevel}
                      </span>
                    </td>
                    <td>{row.email}</td>
                    <td>{row.phone}</td>
                    <td>{row.createdOn}</td>
                    <td>{row.lastLogin}</td>
                    <td>{row.lastLogout}</td>
                    <td>
                      <div className={styles.actionGroup}>
                        {pending ? (
                          <button type="button" className={styles.iconButton} aria-label="Send invite">
                            <Navigation size={16} className={styles.iconGreen} />
                          </button>
                        ) : !muted ? (
                          <>
                            <button type="button" className={styles.iconButton} aria-label="Refresh user">
                              <RefreshCw size={16} className={styles.iconGreen} />
                            </button>
                            <button type="button" className={styles.iconButton} aria-label="Manage user">
                              <UserRoundCog size={16} className={styles.iconGreen} />
                            </button>
                            <button type="button" className={styles.iconButton} aria-label="Disable user">
                              <UserRoundX size={16} className={styles.iconOrange} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button type="button" className={styles.iconButton} aria-label="Refresh user">
                              <RefreshCw size={16} className={styles.iconMuted} />
                            </button>
                            <button type="button" className={styles.iconButton} aria-label="Manage user">
                              <UserRoundCog size={16} className={styles.iconMuted} />
                            </button>
                            <button type="button" className={styles.iconButton} aria-label="Disable user">
                              <UserRoundX size={16} className={styles.iconMuted} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className={styles.paginationRow}>
          <button type="button" className={styles.pageArrow} aria-label="Previous">
            <span className={styles.arrowSymbol}>←</span>
            <span>Previous</span>
          </button>
          <button type="button" className={`${styles.pageNumber} ${styles.pageActive}`}>
            1
          </button>
          <button type="button" className={styles.pageNumber}>
            2
          </button>
          <button type="button" className={styles.pageNumber}>
            3
          </button>
          <span className={styles.pageDots}>...</span>
          <button type="button" className={styles.pageNumber}>
            6
          </button>
          <button type="button" className={styles.pageNumber}>
            7
          </button>
          <button type="button" className={styles.pageArrow} aria-label="Next">
            <span>Next</span>
            <span className={styles.arrowSymbol}>→</span>
          </button>
        </div>
      </div>

      {isInviteOpen && (
        <div className={styles.inviteOverlay} onClick={() => setIsInviteOpen(false)}>
          <div className={styles.inviteModal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.inviteHeader}>
              <h3 className={styles.inviteTitle}>Invite User</h3>
              <button
                type="button"
                className={styles.closeModalButton}
                onClick={() => setIsInviteOpen(false)}
                aria-label="Close Invite User popup"
              >
                ×
              </button>
            </div>

            <form className={styles.inviteForm} onSubmit={(event) => event.preventDefault()}>
              <div className={styles.inputGrid}>
                <label className={styles.inputLabel}>
                  <span className={styles.requiredLabel}>
                    First Name <span>*</span>
                  </span>
                  <input type="text" className={styles.formInput} />
                </label>
                <label className={styles.inputLabel}>
                  <span className={styles.requiredLabel}>
                    Last Name <span>*</span>
                  </span>
                  <input type="text" className={styles.formInput} />
                </label>
                <label className={styles.inputLabel}>
                  <span className={styles.requiredLabel}>
                    Email <span>*</span>
                  </span>
                  <input type="email" className={styles.formInput} />
                </label>
                <label className={styles.inputLabel}>
                  <span className={styles.requiredLabel}>
                    Phone <span>*</span>
                  </span>
                  <input type="text" className={styles.formInput} />
                </label>
              </div>

              <div className={styles.accountTypeSection}>
                <p className={styles.accountTypeLabel}>
                  Account <span>*</span>
                </p>
                <div className={styles.radioRow}>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="accountType"
                      value="admin"
                      checked={accountType === "admin"}
                      onChange={() => setAccountType("admin")}
                    />
                    <span>Admin</span>
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="accountType"
                      value="super-admin"
                      checked={accountType === "super-admin"}
                      onChange={() => setAccountType("super-admin")}
                    />
                    <span>Super admin</span>
                  </label>
                </div>
              </div>

              <div className={styles.inviteFooter}>
                <button type="button" className={styles.cancelButton} onClick={() => setIsInviteOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.saveButton}>
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
