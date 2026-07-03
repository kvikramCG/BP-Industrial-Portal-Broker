"use client";

import { useEffect, useState } from "react";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

const DUMMY: { label: string; value: string }[] = [
  { label: "Total Users", value: "4" },
  { label: "Active Users", value: "4" },
  { label: "Admin Users", value: "2" },
  { label: "Pending Invitations", value: "1" },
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
          },
          {
            label: "Active Users",
            value:
              extractPrimitive(
                get("activeUsers", "ActiveUsers", "activeUserCount", "ActiveUserCount")
              ) ?? DUMMY[1].value,
          },
          {
            label: "Admin Users",
            value:
              extractPrimitive(
                get("adminUsers", "AdminUsers", "adminCount", "AdminCount", "adminUserCount", "AdminUserCount")
              ) ?? DUMMY[2].value,
          },
          {
            label: "Pending Invitations",
            value:
              extractPrimitive(
                get("pendingInvitations", "PendingInvitations", "pendingCount", "PendingCount", "pendingInvitationCount")
              ) ?? DUMMY[3].value,
          },
        ]);
      } catch {
        // keep dummy on error
      }
    };
    fetchSummary();
  }, []);

  return (
    <div
      style={{
        alignItems: "center",
        background: "#007F00",
        borderRadius: "6px",
        display: "grid",
        gap: "12px",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        minHeight: "88px",
        padding: "14px 16px 14px 20px",
        width: "100%",
        margin: "0 auto",
      }}
    >
      {summary.map((item) => (
        <div key={item.label} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <p
            style={{
              color: "#ffffff",
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: "13px",
              fontWeight: 500,
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            {item.label}
          </p>
          <p
            style={{
              color: "#ffffff",
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: "27px",
              fontWeight: 700,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
