import React, { useState } from 'react';
import InvoiceModal from './invoice-modal';

/**
 * Example usage of the InvoiceModal component
 * This demonstrates how to implement the modal in your Bills & Payments section
 */

export const InvoiceModalExample: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sample invoice data matching the screenshot
  const invoiceData = {
    invoiceId: 'INV006',
    invoiceDate: '5/1/2026',
    chargeBreakdown: [
      { label: 'Energy charge', amount: 400000 },
      { label: 'Capacity charge', amount: 20000 },
      { label: 'Renewable energy charge', amount: 8000 },
      { label: 'Losses', amount: 12000 },
      { label: 'Transmission charge', amount: 30000 },
      { label: 'Taxes', amount: 26000 },
    ],
    totalAmount: 496000,
    meterCharges: [
      { meterId: '00313867', usage: '500 MWh', amount: 206667 },
      { meterId: '00313868', usage: '700 MWh', amount: 289333 },
    ],
    totalMeterCharges: 496000,
  };

  const handleDownloadInvoice = () => {
    // Implement download logic here
    console.log('Downloading invoice:', invoiceData.invoiceId);
  };

  return (
    <div>
      {/* In your actual component, you would have an eye icon button instead */}
      <button onClick={() => setIsModalOpen(true)}>
        View Invoice
      </button>

      <InvoiceModal
        isOpen={isModalOpen}
        invoiceId={invoiceData.invoiceId}
        invoiceDate={invoiceData.invoiceDate}
        chargeBreakdown={invoiceData.chargeBreakdown}
        totalAmount={invoiceData.totalAmount}
        meterCharges={invoiceData.meterCharges}
        totalMeterCharges={invoiceData.totalMeterCharges}
        onClose={() => setIsModalOpen(false)}
        onDownload={handleDownloadInvoice}
      />
    </div>
  );
};

export default InvoiceModalExample;
