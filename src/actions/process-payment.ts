// src/actions/process-payment.ts
'use server'

import { calculateInvoiceTotals, type InvoiceItem } from "@/lib/invoice";
import { type InvoiceData } from "@/types/invoice";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface ProcessPaymentInput {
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
  paymentType: 'deposit' | 'full';
  damagePenalty?: number; // For full payment - penalty if there's damage
  rentalStartDate?: Date;
  rentalEndDate?: Date;
}

export async function processPayment(input: ProcessPaymentInput): Promise<InvoiceData | { error: string }> {
  try {
    // Get session
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return { error: "You must be logged in to process payment" };
    }

    // Convert items to InvoiceItem format for backend calculation
    const invoiceItems: InvoiceItem[] = input.items.map(item => ({
      rate: item.rate,
      qty: item.qty,
      productName: item.name,
    }));

    // BACKEND CALCULATION - This runs on server, not visible to user
    const totals = calculateInvoiceTotals(invoiceItems, input.securityDeposit);

    // Calculate payment amount based on payment type
    let amountPaid = 0;
    let paymentStatus = "UNPAID";
    const penalty = input.damagePenalty || 0;
    const finalGrandTotal = totals.grandTotal + penalty; // Include penalty in grand total
    
    if (input.paymentType === 'deposit') {
      // Partial payment - deposit only
      amountPaid = input.securityDeposit;
      paymentStatus = "PARTIALLY_PAID";
    } else if (input.paymentType === 'full') {
      // Full payment - includes penalty if there's damage
      amountPaid = finalGrandTotal;
      paymentStatus = "PAID";
    }

    // Calculate balance due
    const balanceDue = finalGrandTotal - amountPaid;

    // Generate invoice number
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const invoiceNo = `INV-${year}-${randomNum}`;

    // Generate rental order ID
    const rentalOrderId = `RENT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;

    // Format dates
    const formatDate = (date?: Date | string) => {
      if (!date) {
        const d = new Date();
        return new Intl.DateTimeFormat('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }).format(d);
      }
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(dateObj);
    };

    // Calculate due date (2 days after invoice date)
    const invoiceDate = new Date();
    const dueDate = new Date(invoiceDate);
    dueDate.setDate(dueDate.getDate() + 2);

    // Build invoice data with backend calculations
    const invoiceData: InvoiceData = {
      invoiceNo,
      invoiceDate: formatDate(invoiceDate),
      rentalOrderId,
      paymentDueDate: formatDate(dueDate),
      clientName: input.clientName,
      clientAddress: input.clientAddress,
      clientEmail: input.clientEmail,
      items: input.items.map((item) => ({
        name: item.name,
        qty: item.qty,
        rate: item.rate,
        amount: item.rate * item.qty,
        rentalStart: item.rentalStart || formatDate(input.rentalStartDate),
        rentalEnd: item.rentalEnd || formatDate(input.rentalEndDate),
      })),
      // Backend calculated values
      subtotal: totals.subtotal,
      securityDeposit: totals.securityDeposit,
      cgst: totals.cgst,
      sgst: totals.sgst,
      damagePenalty: penalty > 0 ? penalty : undefined, // Include penalty if exists
      grandTotal: finalGrandTotal, // Includes penalty if applicable
      amountPaid,
      paymentMode: input.paymentType === 'deposit' ? 'Deposit Payment' : 'Full Payment',
      paymentStatus,
    };

    // Optionally save to database (you can uncomment this if you want to persist)
    /*
    await prisma.rentalOrder.create({
      data: {
        userId: session.user.id,
        status: "CONFIRMED",
        totalAmount: totals.grandTotal,
        startDate: input.rentalStartDate || new Date(),
        endDate: input.rentalEndDate || new Date(),
        paymentStatus,
        lines: {
          create: input.items.map((item) => ({
            productId: item.productId || 'temp-id', // You'll need to handle product IDs
            quantity: item.qty,
            price: item.rate,
          })),
        },
      },
    });
    */

    return invoiceData;
  } catch (error) {
    console.error("Error processing payment:", error);
    return { error: "Failed to process payment" };
  }
}

