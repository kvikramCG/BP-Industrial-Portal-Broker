"use client";

import styles from "../../../styles/pricing-intelligence.module.css";
import {
  TERM_LENGTHS,
  ROW_LABELS,
  PRICE_DATA,
  RANGE_COLORS,
  LEGEND_LABELS,
  PRICE_RANGES,
  getPriceRange,
  type TermLength,
  type PriceRange,
} from "../data/pricingData";

interface PriceMatrixProps {
  selectedTerm: TermLength;
  onTermSelect: (term: TermLength) => void;
  onRequestQuote: () => void;
}

export function PriceMatrix({
  selectedTerm,
  onTermSelect,
  onRequestQuote,
}: PriceMatrixProps) {
  return (
    <div className={styles.matrixCard}>
      {/* Header */}
      <div className={styles.matrixHeader}>
        <span className={styles.matrixTitle}>
          Indicative Energy Price Matrix ($/MWh)
        </span>
        <button className={styles.requestQuoteBtn} onClick={onRequestQuote}>
          Request Formal Quote
        </button>
      </div>

      {/* Price table */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={`${styles.th} ${styles.thFirst}`}>Term Length</th>
            {TERM_LENGTHS.map((term) => (
              <th key={term} className={styles.th}>
                <div className={styles.radioCell}>
                  <button
                    type="button"
                    className={styles.radioOuter}
                    onClick={() => onTermSelect(term)}
                    aria-label={`Select ${term}`}
                    aria-pressed={selectedTerm === term}
                  >
                    {selectedTerm === term && (
                      <span className={styles.radioInner} />
                    )}
                  </button>
                  <span>{term}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROW_LABELS.map((row) => {
            const rowValues = TERM_LENGTHS.map((t) => PRICE_DATA[row][t]);
            return (
              <tr key={row}>
                <td className={styles.rowLabel}>{row}</td>
                {TERM_LENGTHS.map((term) => {
                  const value = PRICE_DATA[row][term];
                  const range = getPriceRange(value, rowValues);
                  const isSelected = selectedTerm === term;
                  return (
                    <td key={term} className={styles.priceCell}>
                      <span
                        className={`${styles.pricePill} ${styles[range as PriceRange]} ${
                          isSelected ? styles.selectedCol : ""
                        }`}
                      >
                        <span
                          className={styles.dot}
                          style={{ backgroundColor: RANGE_COLORS[range] }}
                        />
                        ${value.toFixed(2)}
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
