// src/app/payment/deposit/page.tsx
'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { processPayment } from "@/actions/process-payment";

interface InvoiceItem {
  name: string;
  rate: number;
  qty: number;
  rentalStart?: string;
  rentalEnd?: string;
}

export default function DepositPaymentPage() {
  const router = useRouter();
  const [items, setItems] = useState<InvoiceItem[]>([
    { name: "", rate: 0, qty: 0 }
  ]);
  const [securityDeposit, setSecurityDeposit] = useState<number>(0);
  const [clientName, setClientName] = useState<string>("");
  const [clientAddress, setClientAddress] = useState<string>("");
  const [clientEmail, setClientEmail] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const addItem = () => {
    setItems([...items, { name: "", rate: 0, qty: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    const validItems = items.filter(item => item.name && item.rate > 0 && item.qty > 0);
    
    if (validItems.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    if (!clientName || !clientAddress || !clientEmail) {
      toast.error("Please fill in all client information");
      return;
    }

    if (securityDeposit <= 0) {
      toast.error("Security deposit must be greater than 0");
      return;
    }

    setLoading(true);

    try {
      // Process payment - BACKEND CALCULATION HAPPENS HERE
      const result = await processPayment({
        items: validItems,
        securityDeposit,
        clientName,
        clientAddress,
        clientEmail,
        paymentType: 'deposit',
      });

      if ('error' in result) {
        toast.error(result.error);
        setLoading(false);
        return;
      }

      // Payment successful - redirect to invoice with data
      toast.success("Deposit payment processed successfully!");
      
      // Store invoice data in sessionStorage to pass to invoice page
      sessionStorage.setItem('invoiceData', JSON.stringify(result));
      
      // Redirect to invoice page
      router.push(`/invoice?payment=success&type=deposit`);
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Failed to process payment");
      setLoading(false);
    }
  };

  // Calculate preview (client-side only for display)
  const calculatePreview = () => {
    const validItems = items.filter(item => item.name && item.rate > 0 && item.qty > 0);
    const subtotal = validItems.reduce((acc, item) => acc + (item.rate * item.qty), 0);
    const cgst = subtotal * 0.09;
    const sgst = subtotal * 0.09;
    const grandTotal = subtotal + cgst + sgst + securityDeposit;
    return { subtotal, cgst, sgst, grandTotal, deposit: securityDeposit };
  };

  const preview = calculatePreview();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <CreditCard className="w-6 h-6" />
              Deposit Payment
            </CardTitle>
            <p className="text-gray-600 mt-2">Pay security deposit to confirm your rental</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePayment} className="space-y-6">
              {/* Client Information */}
              <div className="space-y-4 border-b pb-6">
                <h3 className="text-lg font-semibold">Client Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Client Name *</label>
                    <Input
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email *</label>
                    <Input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="client@example.com"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Address *</label>
                    <Input
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      placeholder="123 Street, City, State - PIN"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-4 border-b pb-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Rental Items</h3>
                  <Button type="button" onClick={addItem} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </Button>
                </div>

                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-4 p-4 border rounded-lg items-end">
                    <div className="col-span-12 md:col-span-4">
                      <label className="text-sm font-medium">Product Name</label>
                      <Input
                        value={item.name}
                        onChange={(e) => updateItem(index, 'name', e.target.value)}
                        placeholder="e.g., DSLR Camera"
                      />
                    </div>
                    <div className="col-span-6 md:col-span-2">
                      <label className="text-sm font-medium">Rate (₹)</label>
                      <Input
                        type="number"
                        value={item.rate || ''}
                        onChange={(e) => updateItem(index, 'rate', parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-6 md:col-span-2">
                      <label className="text-sm font-medium">Quantity</label>
                      <Input
                        type="number"
                        value={item.qty || ''}
                        onChange={(e) => updateItem(index, 'qty', parseInt(e.target.value) || 0)}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                    <div className="col-span-10 md:col-span-3">
                      <label className="text-sm font-medium">Total</label>
                      <Input
                        value={`₹${(item.rate * item.qty).toFixed(2)}`}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="col-span-2">
                      {items.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => removeItem(index)}
                          variant="destructive"
                          size="sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Security Deposit */}
              <div className="space-y-4 border-b pb-6">
                <h3 className="text-lg font-semibold">Security Deposit</h3>
                <div>
                  <label className="text-sm font-medium">Security Deposit Amount (₹) *</label>
                  <Input
                    type="number"
                    value={securityDeposit || ''}
                    onChange={(e) => setSecurityDeposit(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-blue-50 p-4 rounded-lg space-y-2 text-sm border border-blue-200">
                <h4 className="font-semibold mb-2 text-blue-900">Payment Summary:</h4>
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-medium">₹{preview.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>CGST @ 9%:</span>
                  <span>₹{preview.cgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>SGST @ 9%:</span>
                  <span>₹{preview.sgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2 text-blue-900">
                  <span>Grand Total:</span>
                  <span>₹{preview.grandTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-green-700 pt-2">
                  <span>Deposit Amount:</span>
                  <span>₹{preview.deposit.toFixed(2)}</span>
                </div>
                <div className="text-xs text-gray-600 pt-2 border-t">
                  <p>Note: You will pay the remaining balance after return inspection.</p>
                </div>
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Processing Payment..." : "Pay Deposit"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

