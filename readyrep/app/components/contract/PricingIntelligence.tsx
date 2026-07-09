"use client";

import { useState, useMemo, useEffect } from "react";
import { CustomSelect } from "../ui/custom-select";
import { PriceMatrix } from "./PriceMatrix";
import axios from "axios";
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
import { ContractQuote } from "./ContractQuote";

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

interface PricingResponse {
  contractId: string;
  snapshot: string;
  snapshotLabel: string;
  termColumns: {
    termMonths: number;
    isRecommended: boolean;
  }[];
  rows: {
    label: string;
    prices: {
      price: number;
      priceRange: string;
    }[];
  }[];
}

export function PricingIntelligence() {
  const [customer, setCustomer] = useState("2453");
  const [snapshot, setSnapshot] = useState<SnapshotOption>("Today");
  const [priceUnit, setPriceUnit] = useState("MWh");
  const [selectedTerm, setSelectedTerm] = useState<TermLength>("36 Month");
  const [pricingData, setPricingData] = useState<PricingResponse | null>(null);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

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

  const snapshotParamMap: Record<SnapshotOption, string> = {
    "Today": "today",
    "3 Days Ago": "3days",
    "1 Week Ago": "1week",
    "1 Month Ago": "1month",
  };

  useEffect(() => {
    const fetchPricingData = async() => {
        try{
            const snapshotParam = snapshotParamMap[snapshot];
            const response = await axios.get(
              `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetPricingIntelligence?ContractId=${customer}&Snapshot=${snapshotParam}`,
              { headers: { Authorization: `Bearer ${sessionStorage.getItem("accessToken")}` } }
            );
            setPricingData(response.data);
        }catch(err : any){
            console.error("Error fetching pricing data:", err);
        }
    }
    fetchPricingData();
  },[customer, snapshot]);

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
            pricingData={pricingData}
            selectedTerm={selectedTerm}
            onTermSelectAction={setSelectedTerm}
            onRequestQuoteAction={() => setIsQuoteModalOpen(true)} 
          />

          <ContractQuote isOpen={isQuoteModalOpen} onClose={() => setIsQuoteModalOpen(false)} />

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
