'use client'

import React from 'react';
import { Download, Printer } from 'lucide-react';
import { type InvoiceData } from '@/types/invoice';

interface InvoiceDisplayProps {
  data: InvoiceData;
}

export default function InvoiceDisplay({ data }: InvoiceDisplayProps) {
  // Logic to toggle between Green "PAID" and Orange "PARTIALLY PAID" badges
  const balanceDue = data.grandTotal - data.amountPaid;
  const isPaid = balanceDue <= 0;

  // Format rental dates for display
  const formatRentalDates = (start?: string, end?: string) => {
    if (start && end) {
      return `${start} to ${end}`;
    }
    return start || 'N/A';
  };

  return (
    <div className="max-w-4xl mx-auto p-12 bg-white shadow-lg my-10 font-sans border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-start mb-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded font-bold w-12 h-12 flex items-center justify-center">
            I
          </div>
          <h1 className="text-xl font-bold text-gray-800">Invincible Rentals Pvt. Ltd.</h1>
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">TAX INVOICE</h2>
          <span className={`px-4 py-1 rounded font-bold text-white ${
            isPaid ? 'bg-green-600' : 'bg-yellow-500'
          }`}>
            {isPaid ? 'PAID' : 'PARTIALLY PAID'}
          </span>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-12 mb-10 text-sm border-t pt-8">
        <div>
          <h3 className="font-bold text-gray-500 uppercase tracking-wide mb-2">Vendor Details:</h3>
          <p className="font-bold">Invincible Rentals Pvt. Ltd.</p>
          <p>123 Business Park, Ahmedabad, Gujarat - 380015</p>
          <p>GSTIN: 244BCDE1234FT25</p>
          <p>Email: support@invinciblerentals.com</p>
          <p>Phone: +91 98765 43210</p>
        </div>
        <div className="text-right">
          <h3 className="font-bold text-gray-500 uppercase tracking-wide mb-2">Billed To:</h3>
          <p className="font-bold text-lg">{data.clientName}</p>
          <p>{data.clientAddress}</p>
          {data.clientEmail && <p>Email: {data.clientEmail}</p>}
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 bg-gray-50 p-6 rounded mb-8 text-sm border">
        <div>
          <p>Invoice No: <span className="font-bold">{data.invoiceNo}</span></p>
          <p>Rental Order ID: <span className="font-bold">{data.rentalOrderId}</span></p>
        </div>
        <div className="text-right">
          <p>Invoice Date: <span className="font-bold">{data.invoiceDate}</span></p>
          <p>Due Date: <span className="font-bold text-red-600">{data.paymentDueDate}</span></p>
        </div>
      </div>

      {/* Table */}
      <table className="w-full mb-10 text-sm">
        <thead>
          <tr className="bg-gray-100 text-gray-700">
            <th className="p-3 border text-left">#</th>
            <th className="p-3 border text-left">Product Name</th>
            <th className="p-3 border text-center">Rental Dates</th>
            <th className="p-3 border text-center">Qty</th>
            <th className="p-3 border text-center">Rate</th>
            <th className="p-3 border text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, idx) => (
            <tr key={idx}>
              <td className="p-3 border">{idx + 1}</td>
              <td className="p-3 border font-semibold">{item.name}</td>
              <td className="p-3 border text-center text-xs">
                {formatRentalDates(item.rentalStart, item.rentalEnd)}
              </td>
              <td className="p-3 border text-center">{item.qty}</td>
              <td className="p-3 border text-center">₹{item.rate}/day</td>
              <td className="p-3 border text-right">₹{item.amount.toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals Section */}
      <div className="flex justify-end mb-10">
        <div className="w-1/2 space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-bold">₹{data.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between">
            <span>Security Deposit</span>
            <span>₹{data.securityDeposit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-gray-500 italic">
            <span>CGST @ 9%</span>
            <span>₹{data.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-gray-500 italic">
            <span>SGST @ 9%</span>
            <span>₹{data.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          {data.damagePenalty && data.damagePenalty > 0 && (
            <div className="flex justify-between text-orange-700 font-semibold">
              <span>Damage Penalty:</span>
              <span>₹{data.damagePenalty.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold pt-4 border-t bg-blue-50 p-3 rounded text-blue-900">
            <span>Grand Total</span>
            <span>₹{data.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="grid grid-cols-2 gap-8 mb-10 text-sm">
        <div>
          <h3 className="font-bold text-gray-700 mb-3">Payment Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Amount Paid:</span>
              <span className="font-bold">₹{data.amountPaid.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            {data.paymentMode && (
              <div className="flex justify-between">
                <span>Payment Mode:</span>
                <span>{data.paymentMode}</span>
              </div>
            )}
            <div className={`flex justify-between p-2 rounded ${isPaid ? 'bg-green-50' : 'bg-yellow-50'}`}>
              <span className="font-bold">Balance Due:</span>
              <span className={`font-bold ${isPaid ? 'text-green-700' : 'text-yellow-700'}`}>
                ₹{balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-gray-700 mb-3">Payment Status</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Amount Paid:</span>
              <span className="font-bold">₹{data.amountPaid.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            {data.paymentMode && (
              <div className="flex justify-between">
                <span>Payment Mode:</span>
                <span>{data.paymentMode}</span>
              </div>
            )}
            <div className={`p-2 rounded ${isPaid ? 'bg-green-100' : 'bg-yellow-100'}`}>
              <span className={`font-bold ${isPaid ? 'text-green-700' : 'text-yellow-700'}`}>
                {isPaid ? 'PAID' : 'PARTIALLY PAID'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Balance Due:</span>
              <span className="font-bold">₹{balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="mb-8 text-sm text-gray-600 space-y-1">
        <p className="font-bold text-gray-700 mb-2">Notes:</p>
        <p>• Security deposit is refundable after successful return.</p>
        <p>• Late return will attract ₹200/day penalty.</p>
        <p>• Any damage will be charged separately.</p>
      </div>

      {/* Signature */}
      <div className="mb-8">
        <p className="text-sm font-bold mb-2">For Invincible Rentals Pvt. Ltd.</p>
        <div className="border-t border-gray-300 pt-2 w-64">
          <p className="text-xs text-gray-500">Authorized Signatory</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 no-print border-t pt-8">
        <button
          onClick={() => window.print()}
          className="bg-blue-700 text-white px-6 py-2 rounded flex items-center gap-2 hover:bg-blue-800 transition"
        >
          <Printer size={18} /> Print Invoice
        </button>
        <button
          onClick={() => {
            // PDF download functionality can be added here
            window.print();
          }}
          className="bg-gray-700 text-white px-6 py-2 rounded flex items-center gap-2 hover:bg-gray-800 transition"
        >
          <Download size={18} /> Download PDF
        </button>
      </div>
    </div>
  );
}

