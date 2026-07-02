"use client";

import React from "react";
import SkeletonCard from "../ui/skeleton-card";
import "../../../styles/contracts-module.css";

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

const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  isOpen,
  onClose,
  detail,
  loading,
  error,
}) => {
  if (!isOpen) return null;

  return (
    <div className="inv-detail-overlay" onClick={onClose}>
      <div className="inv-detail-modal" onClick={(e) => e.stopPropagation()}>

        {/* ── Title bar ── */}
        <div className="inv-detail-title-bar">
          <span className="inv-detail-title">Invoice</span>
          <button type="button" className="inv-detail-close" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="inv-detail-content">

            {/* ── Invoice ID / Date ── */}
            <div className="inv-detail-header">
            <div className="inv-detail-header-left">
                <span className="inv-detail-label-1">Invoice ID</span>
                <span className="inv-detail-value">{detail?.invoiceId ?? "—"}</span>
            </div>
            <div className="inv-detail-header-right">
                <span className="inv-detail-label-2">Date</span>
                <span className="inv-detail-value">{detail?.date ?? "—"}</span>
            </div>
            </div>

            <div>
                {loading ? (
                <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 10 }}>
                    {Array.from({ length: 7 }).map((_, i) => (
                    <SkeletonCard key={`id-sk-${i}`} height={36} />
                    ))}
                </div>
                ) : error ? (
                <p style={{ color: "red", padding: "20px" }}>{error}</p>
                ) : detail ? (
                <>
                    <div className="inv-detail-section-title">Invoice charge breakdown</div>
                    <table className="inv-detail-table">
                    <tbody>
                        <tr><td>Energy charge</td><td>{fmt(detail.chargeBreakdown.energyCharge)}</td></tr>
                        <tr><td>Capacity charge</td><td>{fmt(detail.chargeBreakdown.capacityCharge)}</td></tr>
                        <tr><td>Renewable energy charge</td><td>{fmt(detail.chargeBreakdown.renewableEnergyCharge)}</td></tr>
                        <tr><td>Losses</td><td>{fmt(detail.chargeBreakdown.losses)}</td></tr>
                        <tr><td>Transmission charge</td><td>{fmt(detail.chargeBreakdown.transmissionCharge)}</td></tr>
                        <tr><td>Taxes</td><td>{fmt(detail.chargeBreakdown.taxes)}</td></tr>
                        <tr className="inv-detail-total-row"><td>Total</td><td>{fmt(detail.chargeBreakdown.total)}</td></tr>
                    </tbody>
                    </table>

                    <div className="inv-detail-section-divider">
                        <div className="inv-detail-section-title" style={{ marginTop: 20 }}>Meter-level charges</div>
                        <table className="inv-detail-table inv-detail-meter-table">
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
                            <tr className="inv-detail-total-row-2">
                            <td colSpan={2}>Total meter charges</td>
                            <td>{fmt(detail.totalMeterCharges)}</td>
                            </tr>
                        </tbody>
                        </table>
                    </div>
                </>
                ) : null}
            </div>

            <div className="inv-detail-footer">
            <button type="button" className="inv-detail-btn-close" onClick={onClose}>Close</button>
            <button type="button" className="inv-detail-btn-download">Download Invoice</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetailModal;
