// src/actions/generate-invoice.ts
'use server'

import { calculateInvoiceTotals, type InvoiceItem } from "@/lib/invoice";
import { type InvoiceData } from "@/types/invoice";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface GenerateInvoiceInput {
  items: Array<{
    name: string;
    rate: number;
    qty: number;
    rentalStart?: string;
    rentalEnd?: string;
  }>;
  securityDeposit: number;
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  invoiceDate?: string;
  paymentDueDate?: string;
  amountPaid?: number;
  paymentMode?: string;
}

export async function generateInvoiceFromItems(input: GenerateInvoiceInput): Promise<InvoiceData | { error: string }> {
  try {
    // Get session (optional - for user info)
    const session = await getServerSession(authOptions);
    
    // Convert items to InvoiceItem format for calculation
    const invoiceItems: InvoiceItem[] = input.items.map(item => ({
      rate: item.rate,
      qty: item.qty,
      productName: item.name,
    }));

    // Calculate totals using backend function
    const totals = calculateInvoiceTotals(invoiceItems, input.securityDeposit);

    // Generate invoice number
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const invoiceNo = `INV-${year}-${randomNum}`;

    // Generate rental order ID
    const rentalOrderId = `RENT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;

    // Format dates
    const formatDate = (dateStr?: string) => {
      if (dateStr) return dateStr;
      const date = new Date();
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(date);
    };

    // Calculate payment status
    const amountPaid = input.amountPaid || 0;
    const balanceDue = totals.grandTotal - amountPaid;
    const paymentStatus = balanceDue <= 0 ? "PAID" : amountPaid > 0 ? "PARTIALLY_PAID" : "UNPAID";

    // Build invoice data
    const invoiceData: InvoiceData = {
      invoiceNo,
      invoiceDate: formatDate(input.invoiceDate),
      rentalOrderId,
      paymentDueDate: formatDate(input.paymentDueDate),
      clientName: input.clientName,
      clientAddress: input.clientAddress,
      clientEmail: input.clientEmail,
      items: input.items.map((item, idx) => ({
        name: item.name,
        qty: item.qty,
        rate: item.rate,
        amount: item.rate * item.qty,
        rentalStart: item.rentalStart,
        rentalEnd: item.rentalEnd,
      })),
      subtotal: totals.subtotal,
      securityDeposit: totals.securityDeposit,
      cgst: totals.cgst,
      sgst: totals.sgst,
      grandTotal: totals.grandTotal,
      amountPaid,
      paymentMode: input.paymentMode,
      paymentStatus,
    };

    return invoiceData;
  } catch (error) {
    console.error("Error generating invoice:", error);
    return { error: "Failed to generate invoice" };
  }
}

