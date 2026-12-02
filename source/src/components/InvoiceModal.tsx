import React from 'react';
import { Booking } from '../types';
import { useApp } from '../context/AppContext';
import { X, Printer, Download, ShieldCheck, CheckCircle2, QrCode } from 'lucide-react';

interface InvoiceModalProps {
  booking: Booking;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ booking, onClose }) => {
  const baseLabor = booking.finalAmount || booking.estimatedMin || 850;
  const platformFee = booking.platformFee || 50;
  const totalAmount = baseLabor + platformFee;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 relative p-6 sm:p-8">
        {/* Screen Action Bar (Hidden when printing) */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center text-xs">
              LR
            </span>
            <span className="font-extrabold text-slate-900 text-base">
              Official Service Invoice & Voucher
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Export to PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
              aria-label="Close invoice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Document Body */}
        <div id="printable-invoice" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-300 font-sans text-slate-800 text-xs">
          {/* Top Document Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-base">
                  LR
                </div>
                <div>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">
                    LocalRepair
                  </h1>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    Verified Repair Marketplace · Dhaka, Bangladesh
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Protocol Pioneers · Support: 01700-000000 · support@localrepair.com.bd
              </p>
            </div>

            <div className="sm:text-right space-y-1">
              <span className="inline-block px-2.5 py-1 text-[11px] font-extrabold uppercase bg-emerald-100 text-emerald-900 rounded-md">
                {booking.paymentStatus === 'paid_online' ? 'PAID INVOICE' : 'SERVICE VOUCHER'}
              </span>
              <p className="font-mono text-xs font-bold text-slate-900">
                Invoice #{booking.id.replace('LR-BK-', 'INV-')}
              </p>
              <p className="text-[11px] text-slate-500">
                Issued: {booking.paidAt || booking.createdAt}
              </p>
            </div>
          </div>

          {/* Customer & Technician Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                Billed To (Customer):
              </span>
              <p className="text-sm font-bold text-slate-900">{booking.customerName}</p>
              <p className="text-slate-600 mt-0.5">{booking.address}</p>
              <p className="text-slate-600">{booking.area}, Dhaka</p>
              <p className="font-mono text-slate-700 mt-1">Phone: {booking.customerPhone}</p>
            </div>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                Verified Technician Assigned:
              </span>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <span>{booking.technicianName}</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600 inline" />
              </p>
              <p className="text-slate-600">Category: {booking.category.toUpperCase()} Specialist</p>
              <p className="text-slate-600 font-mono">Contact: {booking.technicianPhone}</p>
              <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                ✓ Smart NID & Trade Background Checked
              </p>
            </div>
          </div>

          {/* Service Details Table */}
          <div className="py-6 border-b border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-2">Description of Service</th>
                  <th className="py-2 text-center">Date & Time</th>
                  <th className="py-2 text-right">Amount (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                <tr>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-slate-900">{booking.serviceTitle}</p>
                    {booking.notes && (
                      <p className="text-[11px] text-slate-500 italic mt-0.5">"{booking.notes}"</p>
                    )}
                  </td>
                  <td className="py-3 text-center font-mono text-[11px]">
                    {booking.date} ({booking.timeSlot})
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-slate-900">
                    ৳{baseLabor}.00
                  </td>
                </tr>

                <tr>
                  <td className="py-2.5 pr-4 text-slate-600">
                    LocalRepair Platform Verification & Guarantee Fee
                  </td>
                  <td className="py-2.5 text-center text-slate-400 font-mono">-</td>
                  <td className="py-2.5 text-right font-mono text-slate-800">
                    ৳{platformFee}.00
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals & Payment Summary */}
          <div className="py-6 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            {/* Payment Method Details */}
            <div className="space-y-1.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                Payment Breakdown:
              </span>
              <p className="font-bold text-slate-900 capitalize">
                Method: {booking.paymentMethod ? booking.paymentMethod.toUpperCase() : 'Cash on Service'}
              </p>
              {booking.transactionId && (
                <p className="font-mono text-[11px] text-slate-700">
                  Transaction ID: <strong>{booking.transactionId}</strong>
                </p>
              )}
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {booking.paymentStatus === 'paid_online'
                    ? 'Payment Settled Digitally'
                    : 'To be collected upon completion'}
                </span>
              </p>
            </div>

            {/* Total Math */}
            <div className="space-y-2 text-right">
              <div className="flex justify-between sm:justify-end gap-6 text-slate-600">
                <span>Subtotal (Labor):</span>
                <span className="font-mono font-bold">৳{baseLabor}.00</span>
              </div>
              <div className="flex justify-between sm:justify-end gap-6 text-slate-600">
                <span>Platform Trust Fee:</span>
                <span className="font-mono font-bold">৳{platformFee}.00</span>
              </div>
              <div className="flex justify-between sm:justify-end gap-6 pt-2 border-t border-slate-300 text-sm font-extrabold text-slate-900">
                <span>Total Amount:</span>
                <span className="font-mono text-blue-700 text-base">৳{totalAmount}.00 BDT</span>
              </div>
            </div>
          </div>

          {/* Footer Seals & Verification */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div className="space-y-1 text-center sm:text-left">
              <p className="font-bold text-slate-700">LocalRepair Quality Assurance Guarantee</p>
              <p>7-Day Service Warranty on all electrical wiring and AC chemical wash jobs.</p>
              <p className="text-[10px] text-slate-400">Electronic Computer Generated Receipt · No physical signature required</p>
            </div>

            <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
              <QrCode className="w-8 h-8 text-slate-700" />
              <div className="text-[10px] text-left">
                <span className="font-mono font-bold block">VERIFIED #LR-2026</span>
                <span className="text-slate-400">Scan to audit record</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
