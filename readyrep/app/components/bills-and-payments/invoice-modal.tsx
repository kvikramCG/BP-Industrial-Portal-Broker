'use client';

import React from 'react';
import styles from '@/styles/bills-payments.module.css';

interface ChargeBreakdown {
  label: string;
  amount: number;
}

interface MeterCharge {
  meterId: string;
  usage: string;
  amount: number;
}

interface InvoiceModalProps {
  isOpen: boolean;
  invoiceId: string;
  invoiceDate: string;
  chargeBreakdown: ChargeBreakdown[];
  totalAmount: number;
  meterCharges: MeterCharge[];
  totalMeterCharges: number;
  onClose: () => void;
  onDownload: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  invoiceId,
  invoiceDate,
  chargeBreakdown,
  totalAmount,
  meterCharges,
  totalMeterCharges,
  onClose,
  onDownload,
}) => {
  if (!isOpen) return null;

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className={styles.invoiceModalOverlay} onClick={onClose}>
      <div
        className={styles.invoiceModal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalHeaderTitle}>Invoice</h2>
          <button
            className={styles.modalCloseBtn}
            onClick={onClose}
            aria-label="Close modal"
            type="button"
          >
            x
          </button>
        </div>

        {/* Modal Body */}
        <div className={styles.modalBody}>
          {/* Invoice Details */}
          <div className={styles.invoiceDetailsContainer}>
            <div className={styles.invoiceNumberContainer}>
              <div className={styles.invoiceLabel}>Invoice ID</div>
              <div className={styles.invoiceNumber}>{invoiceId}</div>
            </div>
            <div className={styles.invoiceDateContainer}>
              <div className={styles.dateLabel}>Date</div>
              <div className={styles.invoiceDate}>{invoiceDate}</div>
            </div>
          </div>

          {/* Invoice Breakdown Section */}
          <div className={styles.invoiceBreakdownSection}>
            <div className={styles.breakdownHeadingContainer}>
              <div className={styles.breakdownHeading}>
                Invoice charge breakdown
              </div>
            </div>

            <div className={styles.breakdownDetailsContainer}>
              {chargeBreakdown.map((charge, index) => (
                <div className={styles.breakdownItem} key={index}>
                  <span className={styles.breakdownItemLabel}>
                    {charge.label}
                  </span>
                  <span className={styles.breakdownItemValue}>
                    {formatCurrency(charge.amount)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total Container */}
            <div className={styles.totalContainer}>
              <div className={styles.totalLabel}>Total</div>
              <div className={styles.totalAmount}>
                {formatCurrency(totalAmount)}
              </div>
            </div>
          </div>

          {/* Meter Charges Section */}
          <div className={styles.meterChargesSection}>
            <div className={styles.meterChargesHeadingContainer}>
              <div className={styles.meterChargesHeading}>
                Meter-level charges
              </div>
            </div>

            <div className={styles.meterTableWrap}>
              <table className={styles.meterTable}>
                <thead>
                  <tr>
                    <th>METER ID</th>
                    <th className={styles.meterCellRight}>USAGE</th>
                    <th className={styles.meterCellRight}>AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  {meterCharges.map((meter, index) => (
                    <tr key={index}>
                      <td>{meter.meterId}</td>
                      <td className={styles.meterCellRight}>{meter.usage}</td>
                      <td className={styles.meterCellRight}>{formatCurrency(meter.amount)}</td>
                    </tr>
                  ))}
                  <tr className={styles.meterTotalRow}>
                    <td>Total meter charges</td>
                    <td />
                    <td className={styles.meterCellRight}>{formatCurrency(totalMeterCharges)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className={styles.modalFooter}>
          <div className={styles.buttonStack}>
            <button className={styles.buttonClose} onClick={onClose}>
              Close
            </button>
            <button className={styles.buttonDownload} onClick={onDownload}>
              Download Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
