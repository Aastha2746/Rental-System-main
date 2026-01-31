// Invoice Data Types
export interface InvoiceItem {
  name: string;
  qty: number;
  rate: number;
  amount: number;
  rentalStart?: string;
  rentalEnd?: string;
}

export interface InvoiceData {
  invoiceNo: string;
  invoiceDate: string;
  rentalOrderId: string;
  paymentDueDate: string;
  clientName: string;
  clientCompany?: string;
  clientAddress: string;
  clientGstin?: string;
  clientEmail?: string;
  items: InvoiceItem[];
  subtotal: number;
  securityDeposit: number;
  cgst: number;
  sgst: number;
  damagePenalty?: number; // Optional penalty for damage
  grandTotal: number;
  amountPaid: number;
  paymentMode?: string;
  paymentStatus?: string;
}

