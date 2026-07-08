"use client";

import { useState, useMemo } from "react";
import { CustomSelect } from "../ui/custom-select";
import { PriceMatrix } from "./PriceMatrix";
import { PricingTrendChart } from "./PricingTrendChart";
import { SnapshotSidebar } from "./SnapshotSidebar";
import styles from "../../../styles/pricing-intelligence.module.css";
import {
  PRICE_DATA,
  TERM_LENGTHS,
  CUSTOMER_OPTIONS,
  PRICE_UNIT_OPTIONS,
  SNAPSHOT_OPTIONS,
  type TermLength,
  type SnapshotOption,
} from "../data/pricingData";

function getSnapshotDate(snapshot: SnapshotOption): Date {
  const now = new Date();
  switch (snapshot) {
    case "3 Days Ago": {
      const d = new Date(now);
      d.setDate(d.getDate() - 3);
      return d;
    }
    case "1 Week Ago": {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "1 Month Ago": {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      return d;
    }
    default:
      return now;
  }
}

export function PricingIntelligence() {
  const [customer, setCustomer] = useState("CID-10293");
  const [snapshot, setSnapshot] = useState<SnapshotOption>("Today");
  const [priceUnit, setPriceUnit] = useState("MWh");
  const [selectedTerm, setSelectedTerm] = useState<TermLength>("36 Month");

  const snapshotDate = useMemo(() => getSnapshotDate(snapshot), [snapshot]);

  const { lowestPrice, lowestTerm } = useMemo(() => {
    let min = Infinity;
    let term: TermLength = TERM_LENGTHS[0];
    for (const t of TERM_LENGTHS) {
      const price = PRICE_DATA["All Hours"][t];
      if (price < min) {
        min = price;
        term = t;
      }
    }
    return { lowestPrice: min, lowestTerm: term };
  }, []);

  return (
    <div className={styles.section}>
      <div className={styles.mainLayout}>
        <div className={styles.matrixSection}>
          <h2 className={styles.sectionTitle}>PRICING INTELLIGENCE</h2>
          <p className={styles.sectionSubtitle}>
            Indicative energy pricing to help you evaluate market opportunities
          </p>

          <div className={styles.controls}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>View pricing for</span>
              <CustomSelect
                value={customer}
                options={CUSTOMER_OPTIONS}
                onChange={setCustomer}
              />
            </div>

            <div className={styles.mainControlGroup}>
              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Pricing Snapshot</span>
                <div className={styles.snapshotToggle}>
                  {SNAPSHOT_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`${styles.snapshotBtn} ${
                        snapshot === opt ? styles.snapshotBtnActive : ""
                      }`}
                      onClick={() => setSnapshot(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Price Unit</span>
                <CustomSelect
                  value={priceUnit}
                  options={PRICE_UNIT_OPTIONS}
                  onChange={setPriceUnit}
                />
              </div>
            </div>
          </div>

          <PriceMatrix
            selectedTerm={selectedTerm}
            onTermSelect={setSelectedTerm}
            onRequestQuote={() => {
              /* TODO: open formal quote modal */
            }}
          />

          <PricingTrendChart />
        </div>

        <SnapshotSidebar
          snapshotDate={snapshotDate}
          lowestPrice={lowestPrice}
          lowestTerm={lowestTerm}
        />
      </div>
    </div>
  );
}
