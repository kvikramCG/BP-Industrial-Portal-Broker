"use client";

import styles from "../../../styles/pricing-intelligence.module.css";
import {
  RANGE_COLORS,
  LEGEND_LABELS,
  PRICE_RANGES,
  type TermLength,
  type PriceRange,
} from "../data/pricingData";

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

interface PriceMatrixProps {
  selectedTerm: TermLength;
  onTermSelectAction: (term: TermLength) => void;
  onRequestQuoteAction: () => void;
  pricingData: PricingResponse | null;
}

function normalizePriceRange(priceRange: string): PriceRange {
  switch (priceRange) {
    case "VeryHigh":
      return "veryHigh";
    case "High":
      return "high";
    case "Medium":
      return "medium";
    case "Low":
      return "low";
    case "VeryLow":
      return "veryLow";
    case "LowestPrice":
      return "lowest";
    default:
      return "low";
  }
}

export function PriceMatrix({
  selectedTerm,
  pricingData,
  onTermSelectAction,
  onRequestQuoteAction,
}: PriceMatrixProps) {
  const termColumns = pricingData?.termColumns ?? [];
  const rows = pricingData?.rows ?? [];
  const recommendedTerm = termColumns.find((term) => term.isRecommended);
  const recommendedTermLabel = recommendedTerm
    ? `${recommendedTerm.termMonths} Month`
    : null;

  return (
    <div className={styles.matrixCard}>
      <div className={styles.matrixHeader}>
        <span className={styles.matrixTitle}>
          Indicative Energy Price Matrix ($/MWh)
        </span>
        <button className={styles.requestQuoteBtn} onClick={onRequestQuoteAction}>
          Request Formal Quote
        </button>
      </div>

      {/* Price table */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={`${styles.th} ${styles.thFirst}`}>Term Length</th>

            {termColumns.map((term) => {
              const termLabel = `${term.termMonths} Month`;
              const isRecommendedColumn = recommendedTermLabel === termLabel;
              return (
                <th
                  key={term.termMonths}
                  className={`${styles.th} ${
                    isRecommendedColumn ? styles.recommendedHeader : ""
                  }`}
                >
                  <div className={styles.radioCell}>
                    <button
                      type="button"
                      className={styles.radioOuter}
                      onClick={() => onTermSelectAction(termLabel as TermLength)}
                      aria-pressed={selectedTerm === termLabel}
                    >
                      {selectedTerm === termLabel && (
                        <span className={styles.radioInner} />
                      )}
                    </button>

                    <span>{term.termMonths} Month</span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => {
            const isLastRow = rowIndex === rows.length - 1;
            return (
              <tr key={row.label}>
                <td className={styles.rowLabel}>{row.label}</td>
                {row.prices.map((priceItem, priceIndex) => {
                  const term = termColumns[priceIndex];
                  const termLabel = term ? `${term.termMonths} Month` : "";
                  const range = normalizePriceRange(priceItem.priceRange);
                  const isRecommendedColumn = recommendedTermLabel === termLabel;
                  return (
                    <td
                      key={`${row.label}-${priceIndex}`}
                      className={`${styles.priceCell} ${
                        isRecommendedColumn ? styles.recommendedCell : ""
                      } ${
                        isRecommendedColumn && isLastRow
                          ? styles.recommendedCellLastRow
                          : ""
                      }`}
                    >
                      <span
                        className={`${styles.pricePill} ${styles[range]}`}
                      >
                        <span
                          className={styles.dot}
                          style={{ backgroundColor: RANGE_COLORS[range] }}
                        />
                        ${priceItem.price.toFixed(2)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Legend */}
      <div className={styles.legend}>
        <span className={styles.legendLabel}>Price Range:</span>
        {PRICE_RANGES.map((range) => (
          <span key={range} className={styles.legendItem}>
            <span
              className={styles.dot}
              style={{ backgroundColor: RANGE_COLORS[range] }}
            />
            {LEGEND_LABELS[range]}
          </span>
        ))}
      </div>
    </div>
  );
}
