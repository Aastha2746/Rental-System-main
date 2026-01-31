// src/app/invoice/page.tsx
'use client'

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import InvoiceDisplay from "@/components/invoice/InvoiceDisplay";
import InvoiceForm from "@/components/invoice/InvoiceForm";
import { generateInvoiceFromItems } from "@/actions/generate-invoice";
import { getSampleInvoice, getInvoiceByOrderId } from "@/actions/get-invoice";
import { type InvoiceData } from "@/types/invoice";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function InvoicePage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const showForm = searchParams.get('form') === 'true';
  const paymentSuccess = searchParams.get('payment') === 'success';
  const paymentType = searchParams.get('type');
  
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInvoiceForm, setShowInvoiceForm] = useState(showForm || false);

  // Load invoice from payment or orderId if provided
  useEffect(() => {
    // Check if coming from payment
    if (paymentSuccess) {
      const storedData = sessionStorage.getItem('invoiceData');
      if (storedData) {
        try {
          const data = JSON.parse(storedData);
          setInvoiceData(data);
          sessionStorage.removeItem('invoiceData'); // Clean up
          toast.success(`Payment successful! ${paymentType === 'deposit' ? 'Deposit' : 'Full'} payment processed.`);
        } catch (err) {
          console.error("Error parsing invoice data:", err);
          toast.error("Failed to load invoice data");
        }
      }
    } else if (orderId && !showInvoiceForm) {
      loadInvoiceFromOrder();
    } else if (!orderId && !showInvoiceForm && !invoiceData && !paymentSuccess) {
      // Load sample invoice on initial load if no orderId and no payment
      loadSampleInvoice();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, showInvoiceForm, paymentSuccess, paymentType]);

  async function loadInvoiceFromOrder() {
    setLoading(true);
    setError(null);

    try {
      const result = await getInvoiceByOrderId(orderId!);
      
      if ('error' in result) {
        setError(result.error);
        toast.error(result.error);
      } else {
        setInvoiceData(result);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load invoice";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function loadSampleInvoice() {
    setLoading(true);
    try {
      const result = await getSampleInvoice();
      setInvoiceData(result);
    } catch (err) {
      console.error("Error loading sample invoice:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateInvoice(formData: {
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
    amountPaid?: number;
    paymentMode?: string;
  }) {
    setLoading(true);
    setError(null);

    try {
      // Call backend to generate invoice
      const result = await generateInvoiceFromItems(formData);

      if ('error' in result) {
        setError(result.error);
        toast.error(result.error);
      } else {
        setInvoiceData(result);
        setShowInvoiceForm(false);
        toast.success("Invoice generated successfully!");
        // Scroll to top to show invoice
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate invoice";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  if (loading && !invoiceData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (error && !invoiceData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show form if user wants to create new invoice
  if (showInvoiceForm) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <InvoiceForm onGenerateInvoice={handleGenerateInvoice} />
        </div>
      </div>
    );
  }

  // Show invoice if we have data
  if (invoiceData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-4 flex gap-4">
            <Button
              onClick={() => setShowInvoiceForm(true)}
              variant="outline"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Create New Invoice
            </Button>
            <Button
              onClick={() => {
                setInvoiceData(null);
                setShowInvoiceForm(true);
              }}
            >
              Edit Invoice
            </Button>
          </div>
          <InvoiceDisplay data={invoiceData} />
        </div>
      </div>
    );
  }

  // Default: Show sample invoice with option to create new
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold mb-4">Invoice System</h1>
          <Button
            onClick={() => setShowInvoiceForm(true)}
            size="lg"
          >
            Create New Invoice
          </Button>
        </div>
        {invoiceData && <InvoiceDisplay data={invoiceData} />}
      </div>
    </div>
  );
}
