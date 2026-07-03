import { AllUsersSection } from "../components/account-management/all-users-section";
import { AccountSummaryHero } from "../components/account-management/account-summary-hero";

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

        <AccountSummaryHero />
      </section>
      <AllUsersSection />
    </div>
  );
}
