"use client";

import React from "react";
import SkeletonCard from "../ui/skeleton-card";
import styles from "../../../styles/contracts.module.css";

export interface InvoiceDetail {
  invoiceId: string;
  contractId: string;
  date: string;
  chargeBreakdown: {
    energyCharge: number;
    capacityCharge: number;
    renewableEnergyCharge: number;
    losses: number;
    transmissionCharge: number;
    taxes: number;
    total: number;
  };
  meterCharges: { meterId: string; usageMWh: number; amount: number }[];
  totalMeterCharges: number;
}

interface InvoiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  detail: InvoiceDetail | null;
  loading: boolean;
  error: string | null;
}

const fmt = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  isOpen,
  onClose,
  detail,
  loading,
  error,
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.invDetailOverlay} onClick={onClose}>
      <div className={styles.invDetailModal} onClick={(e) => e.stopPropagation()}>

        {/* ── Title bar ── */}
        <div className={styles.invDetailTitleBar}>
          <span className={styles.invDetailTitle}>Invoice</span>
          <button type="button" className={styles.invDetailClose} onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className={styles.invDetailContent}>

            {/* ── Invoice ID / Date ── */}
            <div className={styles.invDetailHeader}>
            <div className={styles.invDetailHeaderLeft}>
                <span className={styles.invDetailLabel1}>Invoice ID</span>
                <span className={styles.invDetailValue}>{detail?.invoiceId ?? "—"}</span>
            </div>
            <div className={styles.invDetailHeaderRight}>
                <span className={styles.invDetailLabel2}>Date</span>
                <span className={styles.invDetailValue}>{detail?.date ?? "—"}</span>
            </div>
            </div>

            <div>
                {loading ? (
                <div className={styles.modalLoading}>
                    {Array.from({ length: 7 }).map((_, i) => (
                    <SkeletonCard key={`id-sk-${i}`} height={36} />
                    ))}
                </div>
                ) : error ? (
                <p className={styles.modalError}>{error}</p>
                ) : detail ? (
                <>
                    <div className={styles.invDetailSectionTitle}>Invoice charge breakdown</div>
                    <table className={styles.invDetailTable}>
                    <tbody>
                        <tr><td>Energy charge</td><td>{fmt(detail.chargeBreakdown.energyCharge)}</td></tr>
                        <tr><td>Capacity charge</td><td>{fmt(detail.chargeBreakdown.capacityCharge)}</td></tr>
                        <tr><td>Renewable energy charge</td><td>{fmt(detail.chargeBreakdown.renewableEnergyCharge)}</td></tr>
                        <tr><td>Losses</td><td>{fmt(detail.chargeBreakdown.losses)}</td></tr>
                        <tr><td>Transmission charge</td><td>{fmt(detail.chargeBreakdown.transmissionCharge)}</td></tr>
                        <tr><td>Taxes</td><td>{fmt(detail.chargeBreakdown.taxes)}</td></tr>
                        <tr className={styles.invDetailTotalRow}><td>Total</td><td>{fmt(detail.chargeBreakdown.total)}</td></tr>
                    </tbody>
                    </table>

                    <div className={styles.invDetailSectionDivider}>
                        <div className={styles.invDetailSectionTitleTop}>Meter-level charges</div>
                        <table className={`${styles.invDetailTable} ${styles.invDetailMeterTable}`}>
                        <thead>
                            <tr><th>METER ID</th><th>USAGE</th><th>AMOUNT</th></tr>
                        </thead>
                        <tbody>
                            {detail.meterCharges.map((m) => (
                            <tr key={m.meterId}>
                                <td>{m.meterId}</td>
                                <td>{m.usageMWh} MWh</td>
                                <td>{fmt(m.amount)}</td>
                            </tr>
                            ))}
                            <tr className={styles.invDetailTotalRow2}>
                            <td colSpan={2}>Total meter charges</td>
                            <td>{fmt(detail.totalMeterCharges)}</td>
                            </tr>
                        </tbody>
                        </table>
                    </div>
                </>
                ) : null}
            </div>

            <div className={styles.invDetailFooter}>
            <button type="button" className={styles.invDetailBtnClose} onClick={onClose}>Close</button>
            <button type="button" className={styles.invDetailBtnDownload}>Download Invoice</button>
            </div>
        </div>
      </div>
    </div>
  );
};


