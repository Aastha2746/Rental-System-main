// src/actions/create-order.ts
'use server'

import { prisma } from "@/lib/prisma";
import { calculateInvoiceTotals, type InvoiceItem } from "@/lib/invoice";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function createRentalOrder(
  items: InvoiceItem[],
  securityDeposit: number,
  startDate: Date,
  endDate: Date
) {
  try {
    // 1. Get the current user session
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return { error: "You must be logged in to create an order" };
    }

    // 2. Calculate invoice totals using your helper function
    const totals = calculateInvoiceTotals(items, securityDeposit);

    // 3. Create the order in the database
    const order = await prisma.rentalOrder.create({
      data: {
        userId: session.user.id,
        status: "DRAFT",
        totalAmount: totals.grandTotal,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        paymentStatus: "UNPAID",
        lines: {
          create: items
            .filter(item => item.productId) // Only include items with productId
            .map((item) => ({
              productId: item.productId!,
              quantity: item.qty,
              price: item.rate,
            })),
        },
      },
      include: {
        lines: true,
        user: true,
      },
    });

    return {
      success: true,
      order,
      totals, // Return the calculated totals
    };
  } catch (error) {
    console.error("Error creating order:", error);
    return { error: "Failed to create order" };
  }
}

