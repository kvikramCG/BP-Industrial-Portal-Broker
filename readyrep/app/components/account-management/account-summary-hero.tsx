"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "@/styles/account-summary.module.css";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

const DUMMY: { label: string; value: string; icon: string }[] = [
  { label: "Total Users", value: "4", icon: "/Images/home/Customer.svg" },
  { label: "Active Users", value: "4", icon: "/Images/home/Customer.svg" },
  { label: "Admin Users", value: "2", icon: "/Images/home/Admin.svg" },
  { label: "Pending Invitations", value: "1", icon: "/Images/home/Alert.svg" },
];

const extractPrimitive = (val: unknown): string | null => {
  if (val == null) return null;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "string") return val.trim() === "" ? null : val.trim();
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    for (const k of ["value", "Value", "count", "Count", "total", "Total"]) {
      if (obj[k] != null && typeof obj[k] !== "object") return String(obj[k]);
    }
    const keys = Object.keys(obj).filter((k) => k !== "$id" && k !== "$ref");
    if (keys.length === 1 && typeof obj[keys[0]] !== "object") return String(obj[keys[0]]);
  }
  return null;
};

const getToken = () =>
  typeof window !== "undefined" ? (sessionStorage.getItem("accessToken") ?? "") : "";

export function AccountSummaryHero() {
  const [summary, setSummary] = useState(DUMMY);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/GetAccountManagementSummary`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) return;
        const raw = (await res.json()) as Record<string, unknown>;
        const get = (...keys: string[]) => {
          for (const k of keys) if (raw[k] !== undefined) return raw[k];
          return undefined;
        };
        setSummary([
          {
            label: "Total Users",
            value:
              extractPrimitive(
                get("totalUsers", "TotalUsers", "userCount", "UserCount", "totalUserCount", "TotalUserCount")
              ) ?? DUMMY[0].value,
            icon: DUMMY[0].icon,
          },
          {
            label: "Active Users",
            value:
              extractPrimitive(
                get("activeUsers", "ActiveUsers", "activeUserCount", "ActiveUserCount")
              ) ?? DUMMY[1].value,
            icon: DUMMY[1].icon,
          },
          {
            label: "Admin Users",
            value:
              extractPrimitive(
                get("adminUsers", "AdminUsers", "adminCount", "AdminCount", "adminUserCount", "AdminUserCount")
              ) ?? DUMMY[2].value,
            icon: DUMMY[2].icon,
          },
          {
            label: "Pending Invitations",
            value:
              extractPrimitive(
                get("pendingInvitations", "PendingInvitations", "pendingCount", "PendingCount", "pendingInvitationCount")
              ) ?? DUMMY[3].value,
            icon: DUMMY[3].icon,
          },
        ]);
      } catch {
        // keep dummy on error
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className={styles.cardGrid}>
      {summary.map((item) => (
        <div key={item.label} className={styles.card}>
          <div className={styles.cardContent}>
            <Image
              src={item.icon}
              alt={item.label}
              width={36}
              height={36}
              className={styles.icon}
            />
            <div className={styles.textBlock}>
              <p className={styles.label}>{item.label}</p>
              <p className={styles.value}>{item.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}