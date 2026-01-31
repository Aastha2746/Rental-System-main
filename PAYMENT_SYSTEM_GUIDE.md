# 💳 Payment System - Complete Guide

## 🎯 Overview

Your payment system now works with **backend calculations** that run automatically when users proceed with payment. The backend code is invisible to users - it processes in the server, and only the frontend invoice is displayed after payment.

---

## 🔄 How It Works

### Flow:
```
User fills payment form → Clicks "Pay" → 
Backend calculates (server-side) → 
Payment processed → 
Invoice displayed (with backend calculations)
```

### Key Points:
- ✅ **Backend calculations run on server** (not visible to user)
- ✅ **Frontend displays invoice** after payment
- ✅ **Two payment types**: Deposit & Full Payment
- ✅ **Automatic penalty calculation** for damage in full payment

---

## 📋 Payment Types

### 1. **Deposit Payment** (`/payment/deposit`)
- User pays security deposit only
- Partial payment
- Remaining balance due after return
- **Backend calculates**: Subtotal, CGST, SGST, Grand Total
- **User pays**: Security Deposit amount only

### 2. **Full Payment** (`/payment/full`)
- User pays complete amount after return inspection
- Includes damage penalty if applicable
- Full payment
- **Backend calculates**: Subtotal, CGST, SGST, Grand Total + Penalty
- **User pays**: Full amount (Grand Total + Penalty if damage exists)

---

## 🚀 How to Use

### Step 1: Deposit Payment
1. Go to: `http://localhost:3000/payment/deposit`
2. Fill in:
   - Client information (Name, Email, Address)
   - Rental items (Product, Rate, Quantity)
   - Security Deposit amount
3. Click **"Pay Deposit"**
4. Backend calculates totals (invisible to user)
5. Invoice displays with calculations

### Step 2: Full Payment (After Return)
1. Go to: `http://localhost:3000/payment/full`
2. Fill in:
   - Client information
   - Rental items
   - Security Deposit
   - **Check for damage** (checkbox)
   - **Enter penalty** if damage exists
3. Click **"Pay Full Amount"**
4. Backend calculates totals + penalty (invisible to user)
5. Invoice displays with all calculations

---

## 🔧 Backend Code Location

### Payment Processing:
- **File**: `src/actions/process-payment.ts`
- **Function**: `processPayment()`
- **What it does**:
  - Runs `calculateInvoiceTotals()` (your backend calculation)
  - Calculates payment amount based on type
  - Handles penalty for damage
  - Generates invoice data
  - Returns invoice to frontend

### Calculation Function:
- **File**: `src/lib/invoice.ts`
- **Function**: `calculateInvoiceTotals()`
- **What it does**:
  - Calculates subtotal (Rate × Qty)
  - Calculates CGST @ 9%
  - Calculates SGST @ 9%
  - Calculates Grand Total

---

## 📁 Files Created

1. **`src/actions/process-payment.ts`**
   - Server action for payment processing
   - Runs backend calculations
   - Handles both deposit and full payment

2. **`src/app/payment/deposit/page.tsx`**
   - Deposit payment page
   - User interface for deposit payment
   - Calls backend on submit

3. **`src/app/payment/full/page.tsx`**
   - Full payment page
   - Damage inspection section
   - Penalty input
   - Calls backend on submit

4. **Updated `src/app/invoice/page.tsx`**
   - Handles payment redirects
   - Displays invoice after payment
   - Shows backend calculations

---

## 💡 Key Features

### Backend (Server-Side):
- ✅ Calculations run on server (invisible)
- ✅ Secure payment processing
- ✅ Automatic tax calculations
- ✅ Penalty handling for damage
- ✅ Invoice generation

### Frontend (Client-Side):
- ✅ User-friendly payment forms
- ✅ Real-time preview (client-side only)
- ✅ Invoice display after payment
- ✅ Payment success notifications

---

## 🔐 Security

- ✅ Backend calculations are server-side only
- ✅ User cannot see or modify calculation logic
- ✅ Payment processing requires authentication
- ✅ Invoice data validated on server

---

## 📊 Calculation Flow

### Deposit Payment:
```
Items → Backend calculates totals → 
User pays deposit → 
Invoice shows: Grand Total, Amount Paid (deposit), Balance Due
```

### Full Payment:
```
Items → Backend calculates totals → 
Check damage → Add penalty → 
User pays full amount → 
Invoice shows: Grand Total + Penalty, Amount Paid (full), Balance Due (₹0)
```

---

## 🧪 Testing

### Test Deposit Payment:
1. Visit: `http://localhost:3000/payment/deposit`
2. Add items: DSLR Camera - ₹500, Qty: 2
3. Set Security Deposit: ₹1000
4. Click "Pay Deposit"
5. **Backend calculates** (you won't see this)
6. Invoice shows with calculations

### Test Full Payment with Damage:
1. Visit: `http://localhost:3000/payment/full`
2. Add same items
3. Check "Item(s) have physical damage"
4. Enter penalty: ₹500
5. Click "Pay Full Amount"
6. **Backend calculates** (Grand Total + Penalty)
7. Invoice shows with penalty included

---

## 🎨 What Users See

### Before Payment:
- Payment form
- Preview totals (client-side calculation)
- Payment button

### After Payment:
- Success message
- Invoice with backend calculations
- All totals (Subtotal, CGST, SGST, Grand Total)
- Payment status (PAID/PARTIALLY PAID)
- Balance due

---

## ✨ Summary

- **Backend code**: Runs on server, invisible to users
- **Frontend code**: Displays forms and invoices
- **Connection**: Backend calculations shown in invoice
- **Two payment types**: Deposit & Full (with damage penalty)
- **Secure**: All calculations server-side

**Everything is connected and working!** 🎉

