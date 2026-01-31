'use client'

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Calculator } from "lucide-react";
import { toast } from "sonner";

interface InvoiceItem {
  name: string;
  rate: number;
  qty: number;
  rentalStart?: string;
  rentalEnd?: string;
}

interface InvoiceFormProps {
  onGenerateInvoice: (data: {
    items: InvoiceItem[];
    securityDeposit: number;
    clientName: string;
    clientAddress: string;
    clientEmail: string;
    amountPaid?: number;
    paymentMode?: string;
  }) => void;
}

export default function InvoiceForm({ onGenerateInvoice }: InvoiceFormProps) {
  const [items, setItems] = useState<InvoiceItem[]>([
    { name: "", rate: 0, qty: 0 }
  ]);
  const [securityDeposit, setSecurityDeposit] = useState<number>(0);
  const [clientName, setClientName] = useState<string>("");
  const [clientAddress, setClientAddress] = useState<string>("");
  const [clientEmail, setClientEmail] = useState<string>("");
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<string>("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate items
    const validItems = items.filter(item => item.name && item.rate > 0 && item.qty > 0);
    
    if (validItems.length === 0) {
      toast.error("Please add at least one item with name, rate, and quantity");
      return;
    }

    if (!clientName || !clientAddress || !clientEmail) {
      toast.error("Please fill in client name, address, and email");
      return;
    }

    // Call the callback with form data
    onGenerateInvoice({
      items: validItems,
      securityDeposit,
      clientName,
      clientAddress,
      clientEmail,
      amountPaid: amountPaid || 0,
      paymentMode: paymentMode || undefined,
    });
  };

  // Calculate preview totals (client-side preview)
  const calculatePreview = () => {
    const validItems = items.filter(item => item.name && item.rate > 0 && item.qty > 0);
    const subtotal = validItems.reduce((acc, item) => acc + (item.rate * item.qty), 0);
    const cgst = subtotal * 0.09;
    const sgst = subtotal * 0.09;
    const grandTotal = subtotal + cgst + sgst + securityDeposit;
    return { subtotal, cgst, sgst, grandTotal };
  };

  const preview = calculatePreview();

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Calculator className="w-6 h-6" />
            Create Invoice
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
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
                <h3 className="text-lg font-semibold">Invoice Items</h3>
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
              <h3 className="text-lg font-semibold">Payment Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Security Deposit (₹)</label>
                  <Input
                    type="number"
                    value={securityDeposit || ''}
                    onChange={(e) => setSecurityDeposit(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Amount Paid (₹)</label>
                  <Input
                    type="number"
                    value={amountPaid || ''}
                    onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Payment Mode</label>
                  <Input
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    placeholder="e.g., Online (UPI), Cash, Bank Transfer"
                  />
                </div>
              </div>
            </div>

            {/* Preview Totals */}
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
              <h4 className="font-semibold mb-2">Preview Totals:</h4>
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
              <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                <span>Grand Total:</span>
                <span>₹{preview.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full" size="lg">
              <Calculator className="w-5 h-5 mr-2" />
              Generate Invoice
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

