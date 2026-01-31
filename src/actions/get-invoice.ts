// src/actions/get-invoice.ts
'use server'

import { prisma } from "@/lib/prisma";
import { calculateInvoiceTotals, type InvoiceItem as CalcItem } from "@/lib/invoice";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { type InvoiceData } from "@/types/invoice";

export async function getInvoiceByOrderId(orderId: string): Promise<InvoiceData | { error: string }> {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return { error: "You must be logged in to view invoices" };
    }

    // Fetch the order with all related data
    const order = await prisma.rentalOrder.findUnique({
      where: { id: orderId },
      include: {
        lines: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });

    if (!order) {
      return { error: "Order not found" };
    }

    // Check if user has access (owner or admin)
    if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
      return { error: "You don't have permission to view this invoice" };
    }

    // Convert order lines to invoice items
    const invoiceItems: CalcItem[] = order.lines.map((line) => ({
      rate: line.price,
      qty: line.quantity,
      productId: line.productId,
      productName: line.product.name,
    }));

    // Calculate totals using your helper function
    // For now, using a default security deposit - you might want to store this in the order
    const securityDeposit = 1000; // You can add this to your schema later
    const totals = calculateInvoiceTotals(invoiceItems, securityDeposit);

    // Format dates
    const formatDate = (date: Date) => {
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(date);
    };

    // Generate invoice number (you might want to store this in the database)
    const invoiceNo = `INV-${new Date().getFullYear()}-${String(order.id).slice(-4).toUpperCase()}`;

    // Build invoice data
    const invoiceData: InvoiceData = {
      invoiceNo,
      invoiceDate: formatDate(order.createdAt),
      rentalOrderId: order.id,
      paymentDueDate: formatDate(new Date(order.endDate.getTime() + 2 * 24 * 60 * 60 * 1000)), // 2 days after end date
      clientName: order.user.name,
      clientCompany: order.user.company || undefined,
      clientAddress: order.user.email, // You might want to add address to User model
      clientGstin: order.user.gstin || undefined,
      clientEmail: order.user.email,
      items: order.lines.map((line, idx) => ({
        name: line.product.name,
        qty: line.quantity,
        rate: line.price,
        amount: line.price * line.quantity,
        rentalStart: formatDate(order.startDate),
        rentalEnd: formatDate(order.endDate),
      })),
      subtotal: totals.subtotal,
      securityDeposit: totals.securityDeposit,
      cgst: totals.cgst,
      sgst: totals.sgst,
      grandTotal: totals.grandTotal,
      amountPaid: order.paymentStatus === "PAID" ? totals.grandTotal : 
                  order.paymentStatus === "PARTIALLY_PAID" ? totals.grandTotal * 0.5 : 0,
      paymentMode: order.paymentStatus === "PAID" || order.paymentStatus === "PARTIALLY_PAID" ? "Online (UPI)" : undefined,
      paymentStatus: order.paymentStatus,
    };

    return invoiceData;
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return { error: "Failed to fetch invoice" };
  }
}

// Generate sample invoice data for demo purposes
export async function getSampleInvoice(): Promise<InvoiceData> {
  const sampleItems: CalcItem[] = [
    { rate: 500, qty: 2, productName: "DSLR Camera" },
    { rate: 300, qty: 5, productName: "Trekking Tent (2P)" },
  ];

  const securityDeposit = 1000;
  const totals = calculateInvoiceTotals(sampleItems, securityDeposit);

  return {
    invoiceNo: "INV-2026-0045",
    invoiceDate: "20-Jan-2026",
    rentalOrderId: "RENT-1023",
    paymentDueDate: "22-Jan-2026",
    clientName: "Aastha Bhatt",
    clientCompany: "Orion Adventures",
    clientAddress: "45, Green Avenue, Ahmedabad, Gujarat - 380051",
    clientGstin: "24XYZDE5678K129",
    clientEmail: "aastha@orion.com",
    items: [
      {
        name: "DSLR Camera",
        qty: 2,
        rate: 500,
        amount: 1000,
        rentalStart: "20-Jan-2026",
        rentalEnd: "23-Jan-2026",
      },
      {
        name: "Trekking Tent (2P)",
        qty: 5,
        rate: 300,
        amount: 1500,
        rentalStart: "20-Jan-2026",
        rentalEnd: "25-Jan-2026",
      },
    ],
    subtotal: totals.subtotal,
    securityDeposit: totals.securityDeposit,
    cgst: totals.cgst,
    sgst: totals.sgst,
    grandTotal: totals.grandTotal,
    amountPaid: 2000, // For PARTIALLY PAID example, or 3950 for PAID
    paymentMode: "Online (UPI)",
    paymentStatus: "PARTIALLY_PAID",
  };
}

