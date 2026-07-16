"use client";

import { useEffect, useState } from "react";
import type React from "react";
import { ChevronDown, Search } from "lucide-react";
import styles from "@/styles/all-users-section.module.css";
import axios from "axios";
const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

type UserRow = {
  userId: string;
  name: string;
  accountLevel: "ADMIN" | "SUPER ADMIN";
  email: string;
  phone: string;
  createdOn: string;
  lastLogin: string;
  lastLogout: string;
  status: "active" | "inactive" | "pending";
};


const s = (val: unknown) => (val != null ? String(val).trim() : "");

const extractArray = (data: unknown): unknown[] => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.$values)) return obj.$values as unknown[];
    for (const k of [
      "data",
      "Data",
      "items",
      "Items",
      "results",
      "Results",
      "users",
      "Users",
      "value",
      "Value",
      "list",
      "List",
    ]) {
      if (Array.isArray(obj[k])) return obj[k] as unknown[];
    }
  }
  return [];
};

const normalizeUser = (item: unknown): UserRow | null => {
  if (!item || typeof item !== "object") return null;
  const obj = item as Record<string, unknown>;
  const firstName = s(obj.firstName ?? obj.FirstName ?? "");
  const lastName = s(obj.lastName ?? obj.LastName ?? "");
  const fullName =
    s(
      obj.name ??
        obj.Name ??
        obj.userName ??
        obj.UserName ??
        obj.fullName ??
        obj.FullName,
    ) || [firstName, lastName].filter(Boolean).join(" ");
  if (!fullName) return null;
  const rawLevel = s(
    obj.accountType ??
      obj.AccountType ??
      obj.accountLevel ??
      obj.AccountLevel ??
      "ADMIN",
  ).toUpperCase();

  const accountLevel: UserRow["accountLevel"] = rawLevel.includes("SUPER")
    ? "SUPER ADMIN"
    : "ADMIN";
  const rawStatus = s(obj.status ?? obj.Status ?? "active").toLowerCase();

  const status: UserRow["status"] =
    rawStatus === "pending"
      ? "pending"
      : rawStatus === "inactive"
        ? "inactive"
        : "active";
  return {
    userId: s(
      obj.userId ??
        obj.UserId ??
        obj.userID ??
        obj.UserID ??
        obj.id ??
        obj.Id ??
        obj.ID ??
        obj.user_id ??
        obj.accountId ??
        obj.AccountId,
    ),
    name: fullName,
    accountLevel,
    email: s(obj.email ?? obj.Email ?? obj.emailId ?? obj.EmailId),
    phone: s(obj.phone ?? obj.Phone ?? obj.phoneNumber ?? obj.PhoneNumber),
    createdOn: s(
      obj.createdOn ?? obj.CreatedOn ?? obj.createdDate ?? obj.CreatedDate,
    ),
    lastLogin: s(obj.lastLogin ?? obj.LastLogin),
    lastLogout: s(obj.lastLogout ?? obj.LastLogout),
    status,
  };
};

const getToken = () =>
  typeof window !== "undefined"
    ? (sessionStorage.getItem("accessToken") ?? "")
    : "";

// ── Custom deactivate icon (uses public/Images/home/Vector.svg) ──────────────
function UserSlashIcon({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <img
      src="/Images/home/Vector.svg"
      alt="Deactivate"
      width={size}
      height={size}
      className={className}
    />
  );
}

// ── Tooltip wrapper (position:fixed so it escapes table overflow) ───────────
function TooltipIcon({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      style={{ position: "relative", display: "inline-flex" }}
      onMouseEnter={(e) => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setPos({ x: r.left + r.width / 2, y: r.top });
      }}
      onMouseLeave={() => setPos(null)}
    >
      {children}
      {pos && (
        <div
          style={{
            position: "fixed",
            left: pos.x,
            top: pos.y - 8,
            transform: "translate(-50%, -100%)",
            background: "#3d3d3d",
            color: "#fff",
            fontSize: "11px",
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 500,
            padding: "5px 10px",
            borderRadius: "5px",
            whiteSpace: "nowrap",
            zIndex: 9999,
            pointerEvents: "none",
          }}
        >
          {label}
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: "50%",
              transform: "translateX(-50%)",
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: "5px solid #3d3d3d",
            }}
          />
        </div>
      )}
    </div>
  );
}

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

type UserRoles = {
  primaryAccountHolder: boolean;
  portalAdministrator: boolean;
  contractRenewalContact: boolean;
  billingContact: boolean;
  accountsPayableContact: boolean;
  taxExemptionContact: boolean;
  usageReportingContact: boolean;
};

type AddUserForm = {
  name: string;
  title: string;
  email: string;
  phone: string;
  roles: UserRoles;
};

const defaultUser: AddUserForm = {
  name: "",
  title: "",
  email: "",
  phone: "",
  roles: {
    primaryAccountHolder: true,
    portalAdministrator: true,
    contractRenewalContact: true,
    billingContact: false,
    accountsPayableContact: false,
    taxExemptionContact: false,
    usageReportingContact: true,
  },
};

export function AllUsersSection() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [showPageSizeMenu, setShowPageSizeMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [validationError, setValidationError] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [newUser, setNewUser] = useState(defaultUser);
  const [showInviteSuccess, setShowInviteSuccess] = useState(false);
  const [isInviting, setIsInviting] = useState(false);

  // ── Reset Password modal state ─────────────────────────────────────────
  const [resetPwRow, setResetPwRow] = useState<{
    userId: string;
    name: string;
  } | null>(null);
  const [resetPwForm, setResetPwForm] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [resetPwErrors, setResetPwErrors] = useState<{
    oldPassword?: string;
    newPassword?: string;
  }>({});
  const [isResetting, setIsResetting] = useState(false);
  const [showResetSuccess, setShowResetSuccess] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleAddUser = async () => {
    const user = newUser;

    if (!user.name.trim()) {
      setValidationError("Name is required.");
      return;
    }

    if (!user.title.trim()) {
      setValidationError("Title is required.");
      return;
    }

    if (!user.email.trim()) {
      setValidationError("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      setValidationError("Enter a valid email address.");
      return;
    }

    if (!user.phone.trim()) {
      setValidationError("Phone number is required.");
      return;
    }

    setValidationError("");

    try {
      setIsInviting(true);

      const { data } = await axios.post(
        `${BASE_URL}/api/InviteUser`,
        {
          name: user.name,
          title: user.title,
          emailId: user.email,
          phone: user.phone,

          primaryAccountHolder: user.roles.primaryAccountHolder,

          portalAdministrator: user.roles.portalAdministrator,

          contractRenewalContact: user.roles.contractRenewalContact,

          billingContact: user.roles.billingContact,

          accountsPayableContact: user.roles.accountsPayableContact,

          taxExemptionContact: user.roles.taxExemptionContact,

          usageReportingContact: user.roles.usageReportingContact,
        },
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "application/json",
          },
        },
      );

      console.log("Invite Success:", data);

      /*
      Sample response:

      {
        name: "Alex John",
        emailId: "abc@test.com",
        role: "billing",
        message: "Invitation 'abc@test.com' successfully."
      }
    */

      setShowInviteSuccess(true);

      await fetchUsersFromApi();
    } catch (error: any) {
      console.error("Invite Error:", error);

      setValidationError(
        error?.response?.data?.message ??
          "Failed to send invitation. Please try again.",
      );
    } finally {
      setIsInviting(false);
    }
  };

  // ── Fetch users (callable on mount + after invite) ────────────────────────
  const fetchUsersFromApi = async (): Promise<UserRow[]> => {
    try {
      const res = await fetch(`${BASE_URL}/api/GetAllUsers`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) return [];
      const data: unknown = await res.json();
      const items = extractArray(data);
      const normalized = items
        .map(normalizeUser)
        .filter((u): u is UserRow => u !== null);
      if (normalized.length > 0) setUsers(normalized);
      return normalized;
    } catch {
      return [];
    }
  };

  // ── Fetch users on mount ────────────────────────────────────────────────
  useEffect(() => {
    fetchUsersFromApi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Derived: search + pagination ───────────────────────────────────────
  const filtered = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q) ||
      u.accountLevel.toLowerCase().includes(q) ||
      u.status.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePageSize = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    setShowPageSizeMenu(false);
  };

  // ── Invite form ────────────────────────────────────────────────────────

  const closeInviteModal = () => {
    setIsInviteOpen(false);

    setNewUser(defaultUser);
    setValidationError("");
    setShowInviteSuccess(false);
  };

  const closeResetPwModal = () => {
    setResetPwRow(null);
    setResetPwForm({ oldPassword: "", newPassword: "" });
    setResetPwErrors({});
  };

  // ── Resend Invite ──────────────────────────────────────────────────
  const handleResendInvite = async (row: UserRow) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/api/ReSendInviteUser`,
        null,
        {
          params: {
            userId: row.userId,
            name: row.name,
            emailId: row.email,
          },
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );

      if (data === true) {
        alert("Invitation resent successfully.");
      } else {
        setActionError("Failed to resend invitation.");
      }
    } catch (error) {
      console.error(error);
      setActionError("Failed to resend invitation.");
    }
  };

  // ── Deactivate ─────────────────────────────────────────────────────────
  const handleDeactivate = async (userId: string, email: string) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/api/DeactivateUser`,
        null,
        {
          params: {
            userId,
          },
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );

      /*
    Response:

    {
      userId: "10",
      name: "Manas Arora",
      status: "Inactive",
      message: "User 'Manas Arora' has been deactivated successfully."
    }
    */

      setUsers((prev) =>
        prev.map((u) =>
          u.userId === userId || u.email === email
            ? {
                ...u,
                status:
                  data?.status?.toLowerCase() === "inactive"
                    ? "inactive"
                    : "active",
              }
            : u,
        ),
      );
    } catch (error: any) {
      setActionError(
        error?.response?.data?.message || "Failed to deactivate user.",
      );
    }
  };
  // ── Activate Account ───────────────────────────────────────────────────
  const handleActivateAccount = async (userId: string, email: string) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/api/DeactivateUser`,
        null,
        {
          params: {
            userId,
          },
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );
      if (!data?.status) {
        setActionError("Failed to activate account.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.userId === userId || u.email === email
            ? {
                ...u,
                status: data.status.toLowerCase() as UserRow["status"],
              }
            : u,
        ),
      );
    } catch {
      setActionError("Network error. Could not activate account.");
    }
  };
  // ── Change Permission ──────────────────────────────────────────────────
const handleChangePermission = async (
  userId: string,
  email: string,
  currentLevel: "ADMIN" | "SUPER ADMIN",
) => {
const newLevel = "ADMIN";
  try {
    const { data } = await axios.post(
      `${BASE_URL}/api/ChangePermission`,
      {
        UserId: userId,
        AccountLevel: newLevel,
      },
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
      },
    );

    console.log("Change Permission Response:", data);

    /*
    Response:

    {
      userId: "10",
      name: "Manas Arora",
      message:
        "Permission for 'Manas Arora'
         changed from 'super admin'
         to 'ADMIN' successfully."
    }
    */

    setUsers((prev) =>
  prev.map((u) =>
    u.userId === userId || u.email === email
      ? {
          ...u,
          accountLevel: "ADMIN",
        }
      : u,
  ),
);
  } catch (error: any) {
    setActionError(
      error?.response?.data?.message ||
        "Failed to change permission.",
    );
  }
};

  // ── Reset Password ─────────────────────────────────────────────────────
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { oldPassword?: string; newPassword?: string } = {};
    if (!resetPwForm.oldPassword.trim())
      errs.oldPassword = "Old password is required.";
    if (!resetPwForm.newPassword.trim())
      errs.newPassword = "New password is required.";
    setResetPwErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setIsResetting(true);
    try {
      const res = await fetch(`${BASE_URL}/api/ResetAmPassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          userId: resetPwRow!.userId,
          oldPassword: resetPwForm.oldPassword,
          newPassword: resetPwForm.newPassword,
        }),
      });
      if (!res.ok) {
        setResetPwErrors({ oldPassword: "Incorrect old password." });
        return;
      }
      closeResetPwModal();
      setShowResetSuccess(true);
    } catch {
      setActionError("Network error. Could not reset password.");
    } finally {
      setIsResetting(false);
    }
  };

  // ── Pagination helpers ─────────────────────────────────────────────────
  const getPageNumbers = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("...");
      for (
        let i = Math.max(2, safePage - 1);
        i <= Math.min(totalPages - 1, safePage + 1);
        i++
      ) {
        pages.push(i);
      }
      if (safePage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <>
      <section className={styles.sectionWrap}>
        <div className={styles.headerBar}>
          <h2 className={styles.title}>ALL USERS</h2>
          <button
            type="button"
            className={styles.inviteButton}
            onClick={() => setIsInviteOpen(true)}
          >
            Add New User
          </button>
        </div>

        <div className={styles.tablePanel}>
          <div className={styles.controlsRow}>
            <p className={styles.totalEntries}>
              Total entries: <span>{filtered.length}</span>
            </p>

            <div className={styles.controlsRight}>
              {/* Show records dropdown */}
              <div
                className={styles.recordsWrap}
                style={{ position: "relative" }}
              >
                <span className={styles.recordsLabel}>Show records</span>
                <button
                  type="button"
                  className={styles.recordsButton}
                  onClick={() => setShowPageSizeMenu((v) => !v)}
                >
                  <span>{pageSize}</span>
                  <ChevronDown size={14} />
                </button>
                {showPageSizeMenu && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      right: 0,
                      background: "#fff",
                      border: "1px solid #ddd",
                      borderRadius: "6px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                      zIndex: 100,
                      minWidth: "80px",
                      overflow: "hidden",
                    }}
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handlePageSize(size)}
                        style={{
                          display: "block",
                          width: "100%",
                          padding: "8px 14px",
                          textAlign: "left",
                          background:
                            size === pageSize ? "#f0f7f0" : "transparent",
                          border: "none",
                          cursor: "pointer",
                          fontFamily: "var(--font-inter), sans-serif",
                          fontSize: "13px",
                          color: "#444",
                          fontWeight: size === pageSize ? 700 : 400,
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search */}
              <div className={styles.searchWrap}>
                <input
                  type="text"
                  placeholder="Search here..."
                  aria-label="Search users"
                  value={searchQuery}
                  onChange={handleSearch}
                />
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
                  <th>IS ACTIVE</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      style={{
                        textAlign: "center",
                        padding: "20px",
                        color: "#888",
                      }}
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row, index) => {
                    const inactive = row.status === "inactive";
                    const pending = row.status === "pending";
                    return (
                      <tr
                        key={`${row.name}-${index}`}
                        className={index % 2 === 1 ? styles.altRow : ""}
                      >
                        <td>{row.name}</td>
                        <td>
                          <span
                            className={`${styles.levelBadge} ${
                              row.accountLevel === "SUPER ADMIN"
                                ? styles.superAdminBadge
                                : styles.adminBadge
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
                          <span
  className={
    row.status === "active"
      ? styles.activeStatus
      : row.status === "pending"
        ? styles.pendingStatus
        : styles.inactiveStatus
  }
>
                            {row.status === "active"
                              ? "ACTIVE"
                              : row.status === "pending"
                                ? "PENDING"
                                : "INACTIVE"}
                          </span>
                        </td>

                        <td>
                          <div className={styles.actionGroup}>
                            {pending ? (
                              <TooltipIcon label="Resend invite">
                                <button
                                  type="button"
                                  className={styles.iconButton}
                                  aria-label="Resend invite"
                                  onClick={() => handleResendInvite(row)}
                                >
                                  <img
                                    src="/Images/home/Vector (6).svg"
                                    alt="Resend invite"
                                    width={20}
                                    height={20}
                                    className={styles.actionIcon}
                                  />
                                </button>
                              </TooltipIcon>
                            ) : !inactive ? (
                              <>
                                <TooltipIcon label="Reset password">
                                  <button
                                    type="button"
                                    className={styles.iconButton}
                                    aria-label="Reset password"
                                    onClick={() =>
                                      setResetPwRow({
                                        userId: row.userId,
                                        name: row.name,
                                      })
                                    }
                                  >
                                    <img
                                      src="/Images/home/Vector (4).svg"
                                      alt="Reset password"
                                      width={20}
                                      height={20}
                                      className={styles.actionIcon}
                                    />
                                  </button>
                                </TooltipIcon>
                                <TooltipIcon label="Change permission">
                                  {row.accountLevel === "ADMIN" ? (
                                    <button
                                      type="button"
                                      className={`${styles.iconButton} ${styles.iconButtonDisabled}`}
                                      aria-label="Change permission"
                                      disabled
                                    >
                                      <img
                                        src="/Images/home/Vector (2).svg"
                                        alt="Change permission"
                                        width={22}
                                        height={22}
                                        className={styles.actionIconLg}
                                      />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className={styles.iconButton}
                                      aria-label="Change permission"
                                      onClick={() =>
                                        handleChangePermission(
                                          row.userId,
                                          row.email,
                                          row.accountLevel,
                                        )
                                      }
                                    >
                                      <img
                                        src="/Images/home/Vector (1).svg"
                                        alt="Change permission"
                                        width={22}
                                        height={22}
                                        className={styles.actionIconLg}
                                      />
                                    </button>
                                  )}
                                </TooltipIcon>
                                <TooltipIcon label="Deactivate">
                                  <button
                                    type="button"
                                    className={styles.iconButton}
                                    aria-label="Deactivate"
                                    onClick={() =>
                                      handleDeactivate(row.userId, row.email)
                                    }
                                  >
                                    <UserSlashIcon
                                      size={20}
                                      className={styles.actionIcon}
                                    />
                                  </button>
                                </TooltipIcon>
                              </>
                            ) : (
                              <>
                                <TooltipIcon label="Reset password">
                                  <button
                                    type="button"
                                    className={`${styles.iconButton} ${styles.iconButtonDisabled}`}
                                    aria-label="Reset password"
                                    disabled
                                  >
                                    <img
                                      src="/Images/home/Vector (5).svg"
                                      alt="Reset password"
                                      width={20}
                                      height={20}
                                      className={styles.actionIcon}
                                    />
                                  </button>
                                </TooltipIcon>
                                <TooltipIcon label="Change permission">
                                  <button
                                    type="button"
                                    className={`${styles.iconButton} ${styles.iconButtonDisabled}`}
                                    aria-label="Change permission"
                                    disabled
                                  >
                                    <img
                                      src="/Images/home/Vector (2).svg"
                                      alt="Change permission"
                                      width={22}
                                      height={22}
                                      className={styles.actionIconLg}
                                    />
                                  </button>
                                </TooltipIcon>
                                <TooltipIcon label="Activate Account">
                                  <button
                                    type="button"
                                    className={styles.iconButton}
                                    aria-label="Activate Account"
                                    onClick={() =>
                                      handleActivateAccount(
                                        row.userId,
                                        row.email,
                                      )
                                    }
                                  >
                                    <img
                                      src="/Images/home/Vector (3).svg"
                                      alt="Activate Account"
                                      width={20}
                                      height={20}
                                      className={styles.actionIcon}
                                    />
                                  </button>
                                </TooltipIcon>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={styles.paginationRow}>
            <button
              type="button"
              className={styles.pageArrow}
              aria-label="Previous"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <span className={styles.arrowSymbol}>←</span>
              <span>Previous</span>
            </button>

            {getPageNumbers().map((p, i) =>
              p === "..." ? (
                <span key={`dots-${i}`} className={styles.pageDots}>
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  className={`${styles.pageNumber} ${p === safePage ? styles.pageActive : ""}`}
                  onClick={() => setCurrentPage(p as number)}
                >
                  {p}
                </button>
              ),
            )}

            <button
              type="button"
              className={styles.pageArrow}
              aria-label="Next"
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              <span>Next</span>
              <span className={styles.arrowSymbol}>→</span>
            </button>
          </div>
        </div>

        {/* ── Invite User modal ─────────────────────────────────────────── */}
        {isInviteOpen && (
          <div className={styles.inviteOverlay} onClick={closeInviteModal}>
            <div
              className={styles.newUserModal}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className={styles.newUserHeader}>
                <h3>Add New User</h3>

                <button
                  type="button"
                  className={styles.closeModalButton}
                  onClick={closeInviteModal}
                >
                  ×
                </button>
              </div>

              {/* User Card */}
              <div className={styles.userCard}>
                <div className={styles.userCardHeader}>
                  <span>User 1</span>

                  <button type="button" className={styles.removeUserBtn}>
                    Remove
                  </button>
                </div>

                <div className={styles.userGrid}>
                  <div>
                    <label>Name *</label>
                    <input
                      value={newUser.name}
                      onChange={(e) =>
                        setNewUser({
                          ...newUser,
                          name: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label>Title *</label>
                    <input
                      value={newUser.title}
                      onChange={(e) =>
                        setNewUser({
                          ...newUser,
                          title: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label>Email address *</label>
                    <input
                      value={newUser.email}
                      onChange={(e) =>
                        setNewUser({
                          ...newUser,
                          email: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label>Phone number *</label>
                    <input
                      value={newUser.phone}
                      onChange={(e) =>
                        setNewUser({
                          ...newUser,
                          phone: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Add another user */}
              <button type="button" className={styles.addAnotherUser}>
                + Add another user
              </button>

              {/* Roles */}
              <div className={styles.rolesSection}>
                <h4>Assign User Roles</h4>

                <p>
                  Select all roles that apply to this user. You can assign
                  multiple roles or add additional users later.
                </p>

                {/* Account Management */}
                <div className={styles.roleBlock}>
                  <h5>Account Management</h5>

                  <div className={styles.roleGrid}>
                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.primaryAccountHolder}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              primaryAccountHolder: e.target.checked,
                            },
                          })
                        }
                      />
                      Primary Account Holder
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.portalAdministrator}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              portalAdministrator: e.target.checked,
                            },
                          })
                        }
                      />
                      Portal Administrator
                    </label>
                  </div>
                </div>

                {/* Billing */}
                <div className={styles.roleBlock}>
                  <h5>Billing & Contracts</h5>

                  <div className={styles.roleGrid}>
                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.contractRenewalContact}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              contractRenewalContact: e.target.checked,
                            },
                          })
                        }
                      />
                      Contract / Renewal Contact
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.billingContact}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              billingContact: e.target.checked,
                            },
                          })
                        }
                      />
                      Billing Contact
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.accountsPayableContact}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              accountsPayableContact: e.target.checked,
                            },
                          })
                        }
                      />
                      Accounts Payable Contact
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.taxExemptionContact}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              taxExemptionContact: e.target.checked,
                            },
                          })
                        }
                      />
                      Tax Exemption Contact
                    </label>
                  </div>
                </div>

                {/* Reporting */}
                <div className={styles.roleBlock}>
                  <h5>Reporting</h5>

                  <div className={styles.roleGrid}>
                    <label>
                      <input
                        type="checkbox"
                        checked={newUser.roles.usageReportingContact}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            roles: {
                              ...newUser.roles,
                              usageReportingContact: e.target.checked,
                            },
                          })
                        }
                      />
                      Usage / Reporting Contact
                    </label>
                  </div>
                </div>
              </div>
              {validationError && (
                <p
                  style={{
                    color: "#d32f2f",
                    fontSize: "12px",
                    padding: "0 18px",
                    margin: "0 0 10px",
                  }}
                >
                  {validationError}
                </p>
              )}
              {showInviteSuccess && (
                <div className={styles.invitationSentBanner}>
                  <div className={styles.invitationSentIcon}>✓</div>

                  <div>
                    <p className={styles.invitationSentTitle}>
                      Invitation Sent Successfully
                    </p>

                    <p className={styles.invitationSentText}>
                      An invitation email has been sent to{" "}
                      <strong>{newUser.email}</strong>.
                    </p>

                    <p className={styles.invitationSentSubText}>
                      The user can use the link in the email to create a
                      password and access the portal.
                    </p>
                  </div>
                </div>
              )}
              {/* Footer */}
              <div className={styles.newUserFooter}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeInviteModal}
                >
                  {showInviteSuccess ? "Close" : "Cancel"}
                </button>

                <button
                  type="button"
                  className={styles.addUserButton}
                  onClick={handleAddUser}
                  disabled={isInviting || showInviteSuccess}
                >
                  {isInviting
                    ? "Sending..."
                    : showInviteSuccess
                      ? "Invitation Sent"
                      : "Add User"}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* ── Reset Password modal ───────────────────────────────────────── */}
        {resetPwRow && (
          <div className={styles.inviteOverlay} onClick={closeResetPwModal}>
            <div
              className={styles.resetPwModal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.inviteHeader}>
                <h3 className={styles.inviteTitle}>Reset Password</h3>
                <button
                  type="button"
                  className={styles.closeModalButton}
                  onClick={closeResetPwModal}
                  aria-label="Close Reset Password popup"
                >
                  ×
                </button>
              </div>
              <form
                className={styles.resetPwForm}
                onSubmit={handleResetPasswordSubmit}
                noValidate
              >
                <p className={styles.resetPwUser}>
                  Resetting password for: <strong>{resetPwRow.name}</strong>
                </p>
                <div className={styles.resetPwFields}>
                  <label className={styles.inputLabel}>
                    <span className={styles.requiredLabel}>
                      Old Password <span>*</span>
                    </span>
                    <input
                      type="password"
                      className={styles.formInput}
                      value={resetPwForm.oldPassword}
                      onChange={(e) => {
                        setResetPwForm((p) => ({
                          ...p,
                          oldPassword: e.target.value,
                        }));
                        setResetPwErrors((p) => ({
                          ...p,
                          oldPassword: undefined,
                        }));
                      }}
                    />
                    {resetPwErrors.oldPassword && (
                      <span className={styles.fieldError}>
                        {resetPwErrors.oldPassword}
                      </span>
                    )}
                  </label>
                  <label className={styles.inputLabel}>
                    <span className={styles.requiredLabel}>
                      New Password <span>*</span>
                    </span>
                    <input
                      type="password"
                      className={styles.formInput}
                      value={resetPwForm.newPassword}
                      onChange={(e) => {
                        setResetPwForm((p) => ({
                          ...p,
                          newPassword: e.target.value,
                        }));
                        setResetPwErrors((p) => ({
                          ...p,
                          newPassword: undefined,
                        }));
                      }}
                    />
                    {resetPwErrors.newPassword && (
                      <span className={styles.fieldError}>
                        {resetPwErrors.newPassword}
                      </span>
                    )}
                  </label>
                </div>
                <div className={styles.inviteFooter}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={closeResetPwModal}
                    disabled={isResetting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.saveButton}
                    disabled={isResetting}
                  >
                    {isResetting ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      {showResetSuccess && (
        <div className={styles.successToast}>
          <p className={styles.successToastText}>Password reset successfully</p>
          <div className={styles.successToastFooter}>
            <button
              type="button"
              className={styles.successToastOk}
              onClick={() => setShowResetSuccess(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* ── Error toast ──────────────────────────────────────────────────── */}
      {actionError && (
        <div className={styles.errorToast}>
          <div className={styles.errorToastContent}>
            <span className={styles.errorToastIcon}>&#9888;</span>
            <p className={styles.errorToastText}>{actionError}</p>
          </div>
          <div className={styles.errorToastFooter}>
            <button
              type="button"
              className={styles.errorToastOk}
              onClick={() => setActionError(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </>
  );
}
