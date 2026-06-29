import { AllUsersSection } from "../components/account-management/all-users-section";

const accountSummaryItems = [
  { label: "Total Users", value: "4" },
  { label: "Active Users", value: "4" },
  { label: "Admin Users", value: "2" },
  { label: "Pending Invitations", value: "1" },
];

export default function AccountManagementPage() {
  return (
    <div
      style={{
        background: "#F8F8F8",
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        padding: "16px",
      }}
    >
      <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <h1
          style={{
            color: "#2a2d38",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: "27px",
            fontWeight: 700,
            lineHeight: 1.1,
            margin: 0,
          }}
        >
          Account Management
        </h1>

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
          {accountSummaryItems.map((item) => (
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
      </section>
      <AllUsersSection />
    </div>
  );
}
