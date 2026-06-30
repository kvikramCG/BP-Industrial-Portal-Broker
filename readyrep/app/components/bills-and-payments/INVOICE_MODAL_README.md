# Invoice Modal Component

## Overview

The `InvoiceModal` is a reusable React component that displays detailed invoice information in a modal dialog. It shows invoice charges breakdown, meter-level charges, and provides options to download the invoice or close the modal.

## Component Location

```
app/components/bills-and-payments/invoice-modal.tsx
```

## Features

- ✅ Fully responsive modal design
- ✅ Invoice details display (Invoice ID & Date)
- ✅ Charge breakdown with line items
- ✅ Meter-level charges table
- ✅ Currency formatting (USD)
- ✅ Close and Download buttons
- ✅ Backdrop click to close
- ✅ Keyboard accessible

## Props

```typescript
interface InvoiceModalProps {
  isOpen: boolean;                    // Controls modal visibility
  invoiceId: string;                  // Invoice ID (e.g., "INV006")
  invoiceDate: string;                // Invoice date (e.g., "5/1/2026")
  chargeBreakdown: ChargeBreakdown[]; // Array of charges with labels and amounts
  totalAmount: number;                // Total invoice amount
  meterCharges: MeterCharge[];        // Array of meter usage details
  totalMeterCharges: number;          // Total of all meter charges
  onClose: () => void;                // Callback when modal closes
  onDownload: () => void;             // Callback when download is clicked
}

interface ChargeBreakdown {
  label: string;    // Charge label (e.g., "Energy charge")
  amount: number;   // Amount in cents or base currency unit
}

interface MeterCharge {
  meterId: string;  // Meter ID (e.g., "00313867")
  usage: string;    // Usage with unit (e.g., "500 MWh")
  amount: number;   // Charge amount
}
```

## Usage Example

### Basic Implementation

```tsx
import { useState } from 'react';
import InvoiceModal from '@/components/bills-and-payments/invoice-modal';

export function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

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

  const handleDownload = () => {
    console.log('Download invoice:', invoiceData.invoiceId);
    // Implement download logic here
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)}>View Invoice</button>
      
      <InvoiceModal
        isOpen={isOpen}
        invoiceId={invoiceData.invoiceId}
        invoiceDate={invoiceData.invoiceDate}
        chargeBreakdown={invoiceData.chargeBreakdown}
        totalAmount={invoiceData.totalAmount}
        meterCharges={invoiceData.meterCharges}
        totalMeterCharges={invoiceData.totalMeterCharges}
        onClose={() => setIsOpen(false)}
        onDownload={handleDownload}
      />
    </>
  );
}
```

### Integration with Tables

The component is already integrated with the Bills & Payments page. When you click the eye icon (👁️) in the Outstanding Invoices or Invoice History tables, the modal opens automatically with mock data.

```tsx
// In table-section.tsx, the eye icon button calls:
<button onClick={() => onViewDetails?.(row)}>
  <Eye size={14} color="#138f2d" />
</button>

// In index.tsx, handleViewInvoice processes the row data:
const handleViewInvoice = (row: any) => {
  const mockInvoiceData = { /* ... */ };
  setSelectedInvoiceData(mockInvoiceData);
  setIsInvoiceModalOpen(true);
};
```

## Styling

All styles are defined in `styles/bills-payments.module.css` with the following main classes:

- `.invoiceModalOverlay` - Backdrop overlay
- `.invoiceModal` - Main modal container
- `.modalHeader` - Header section
- `.modalBody` - Scrollable content area
- `.modalFooter` - Footer with buttons
- `.breakdownItem` - Individual charge line
- `.meterTable` - Meter charges table
- `.buttonClose` - Close button style
- `.buttonDownload` - Download button style

## CSS Classes Reference

### Modal Structure
```css
.invoiceModalOverlay    /* Fixed overlay backdrop */
.invoiceModal           /* Main container */
.modalHeader            /* Header with title and close button */
.modalBody              /* Scrollable body content */
.modalFooter            /* Footer with action buttons */
```

### Content Sections
```css
.invoiceDetailsContainer        /* Invoice ID and date row */
.invoiceBreakdownSection        /* Charge breakdown section */
.breakdownHeadingContainer      /* Section heading */
.breakdownItem                  /* Individual charge item */
.breakdownDivider              /* Line separator */
.totalContainer                 /* Total row */

.meterChargesSection           /* Meter charges section */
.meterTable                    /* Table structure */
.tableColumn                   /* Table column */
.tableColumnHeader             /* Table header cell */
.tableCell                     /* Table data cell */
.tableCellEven / Odd           /* Alternating row colors */
```

### Button Styles
```css
.buttonClose      /* White outlined button */
.buttonDownload   /* Green filled button */
```

## Currency Formatting

The component automatically formats all amounts as USD currency using the browser's `Intl.NumberFormat` API:

```
400000 → $400,000.00
20000  → $20,000.00
```

## Accessibility Features

- ✅ ARIA labels on buttons
- ✅ Semantic HTML structure
- ✅ Keyboard navigation support
- ✅ Proper heading hierarchy
- ✅ Focus management

## Interaction Flow

1. User clicks eye icon in table → `handleViewInvoice` is called
2. Component sets modal data and opens modal
3. User can:
   - View invoice details
   - Download invoice → `handleDownloadFromModal` is called
   - Click "Close" button → modal closes
   - Click backdrop → modal closes

## Notes for Implementation

### Adding Real API Integration

Replace the mock data in `handleViewInvoice` with actual API call:

```tsx
const handleViewInvoice = async (row: any) => {
  try {
    const response = await fetch(`/api/invoices/${row.invoiceId}`);
    const data = await response.json();
    setSelectedInvoiceData(data);
    setIsInvoiceModalOpen(true);
  } catch (error) {
    console.error('Failed to fetch invoice:', error);
  }
};
```

### Implementing Download

Add actual download logic in `handleDownloadFromModal`:

```tsx
const handleDownloadFromModal = () => {
  const element = document.createElement('a');
  element.href = `/api/invoices/${selectedInvoiceData.invoiceId}/download`;
  element.download = `Invoice-${selectedInvoiceData.invoiceId}.pdf`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};
```

## Browser Support

The component uses standard web APIs and CSS that are supported in all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Files Modified

1. `styles/bills-payments.module.css` - Added modal styling
2. `app/components/bills-and-payments/invoice-modal.tsx` - New component
3. `app/components/bills-and-payments/table-section.tsx` - Added callback props
4. `app/components/bills-and-payments/index.tsx` - Integrated modal with state management
