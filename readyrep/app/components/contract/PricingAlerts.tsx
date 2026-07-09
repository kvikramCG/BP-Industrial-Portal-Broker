"use client";

import { useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { CustomSelect } from "../ui/custom-select";
import styles from "../../../styles/pricing-intelligence.module.css";

const FREQUENCY_OPTIONS = [
  { label: "Daily", value: "daily" },
  { label: "Weekly (Best for trends)", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

export function PricingAlerts() {
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [frequency, setFrequency] = useState("weekly");

  return (
    <div className={styles.alertsCard}>
      <div className={styles.alertsTitle}>
        <img width="20px" height="20px" src="/Images/Contracts/Pricing Alerts Icon.svg" alt="Pricing Alerts Icon" />
        Pricing Alerts
      </div>

      <div className={styles.alertsNote}>
        <img width="12px" height="12px" src="/Images/Contracts/Pricing Alerts Info Icon.svg" alt="Pricing Alerts Info Icon" />
        You will receive notifications for pricing updates that match your
        preferences.
      </div>

      <div className={styles.alertsPreferenceLabel}>Preference</div>

      <div
        className={`${styles.alertsOption} ${emailEnabled ? styles.alertsOptionActive : ""}`}
        onClick={() => setEmailEnabled(!emailEnabled)}
      >
        <div className={styles.alertsOptionLeft}>
          <img width="20px" height="20px" src="/Images/Contracts/Mail.svg" alt="Mail Icon" />
          <div>
            <div className={styles.alertsOptionName}>Email</div>
            <div className={styles.alertsOptionDesc}>
              Receive alerts in your inbox.
            </div>
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={emailEnabled}
            onCheckedChange={(v) => setEmailEnabled(!!v)}
          />
        </div>
      </div>

      {/* SMS option */}
      <div
        className={`${styles.alertsOption} ${smsEnabled ? styles.alertsOptionActive : ""}`}
        onClick={() => setSmsEnabled(!smsEnabled)}
      >
        <div className={styles.alertsOptionLeft}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect
              x="3"
              y="1.5"
              width="12"
              height="15"
              rx="2"
              stroke={smsEnabled ? "#007F00" : "#9ca3af"}
              strokeWidth="1.5"
            />
            <path
              d="M6 6h6M6 9h4"
              stroke={smsEnabled ? "#007F00" : "#9ca3af"}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle
              cx="9"
              cy="13.5"
              r="0.75"
              fill={smsEnabled ? "#007F00" : "#9ca3af"}
            />
          </svg>
          <div>
            <div className={styles.alertsOptionName}>SMS</div>
            <div className={styles.alertsOptionDesc}>
              Receive alerts via text message.
            </div>
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={smsEnabled}
            onCheckedChange={(v) => setSmsEnabled(!!v)}
          />
        </div>
      </div>

      {/* Alert frequency */}
      <div className={styles.alertsFreqLabel}>Alert Frequency</div>
      <CustomSelect
        value={frequency}
        options={FREQUENCY_OPTIONS}
        onChange={setFrequency}
      />

      {/* CTA */}
      <button className={styles.alertsSetBtn}>
        <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
          <path
            d="M9 17.25C9.9375 17.25 10.6875 16.5 10.6875 15.5625H7.3125C7.3125 16.5 8.0625 17.25 9 17.25ZM14.0625 12.1875V7.875C14.0625 5.4225 12.7575 3.36 10.6875 2.835V2.25C10.6875 1.6575 10.1925 1.125 9.5625 1.125H8.4375C7.8075 1.125 7.3125 1.6575 7.3125 2.25V2.835C5.2425 3.36 3.9375 5.3775 3.9375 7.875V12.1875L2.8125 13.3125V13.875H15.1875V13.3125L14.0625 12.1875Z"
            fill="white"
          />
        </svg>
        Set pricing alert
      </button>
    </div>
  );
}
