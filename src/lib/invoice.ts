// Invoice Item Interface
export interface InvoiceItem {
  rate: number;
  qty: number;
  productId?: string; // Optional: for when creating orders
  productName?: string; // Optional: for display purposes
}

// Invoice Totals Result Interface
export interface InvoiceTotals {
  subtotal: number;
  cgst: number;
  sgst: number;
  securityDeposit: number;
  grandTotal: number;
}

// Calculation Helper
export const calculateInvoiceTotals = (
  items: InvoiceItem[], 
  securityDeposit: number
): InvoiceTotals => {
  // Sum up (Rate * Qty) for each item as seen in your image
  const subtotal = items.reduce((acc, item) => acc + (item.rate * item.qty), 0);
  
  // Apply the 9% tax rates mentioned in your design
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  
  // Final total including the refundable deposit
  const grandTotal = subtotal + cgst + sgst + securityDeposit;

  return {
    subtotal,
    cgst,
    sgst,
    securityDeposit,
    grandTotal,
  };
};

