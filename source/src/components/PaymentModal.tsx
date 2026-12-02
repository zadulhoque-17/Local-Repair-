import React, { useState } from 'react';
import { Booking, PaymentMethod } from '../types';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck, CheckCircle2, Lock, Smartphone, CreditCard, Banknote, ArrowRight, Printer, AlertCircle } from 'lucide-react';

interface PaymentModalProps {
  booking: Booking;
  onClose: () => void;
  onPaymentSuccess: (bookingId: string, method: PaymentMethod, txId: string) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  booking,
  onClose,
  onPaymentSuccess,
}) => {
  const { showToast } = useApp();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('bkash');
  const [step, setStep] = useState<'details' | 'otp' | 'pin' | 'receipt'>('details');

  // Input states
  const [walletPhone, setWalletPhone] = useState('01712345678');
  const [otpCode, setOtpCode] = useState('5832');
  const [pinCode, setPinCode] = useState('');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('789');

  const [generatedTxId, setGeneratedTxId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const baseLabor = booking.finalAmount || booking.estimatedMin || 850;
  const platformFee = booking.platformFee || 50;
  const totalAmount = baseLabor + platformFee;

  const handleProceedToOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedMethod === 'cash') {
      // Cash on delivery directly finishes
      const tx = `CASH-${Date.now().toString().slice(-6)}`;
      setGeneratedTxId(tx);
      onPaymentSuccess(booking.id, 'cash', tx);
      setStep('receipt');
      return;
    }

    if (selectedMethod === 'card') {
      if (cardNumber.replace(/\s+/g, '').length < 16) {
        setErrorMsg('Enter valid 16-digit card number');
        return;
      }
      setStep('pin');
      return;
    }

    // bKash / Nagad wallet number validation
    const bdPhoneRegex = /^01[3-9]\d{8}$/;
    if (!bdPhoneRegex.test(walletPhone.trim())) {
      setErrorMsg('Enter valid 11-digit mobile wallet number');
      return;
    }

    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length < 4) {
      setErrorMsg('Enter 4-digit verification code');
      return;
    }
    setErrorMsg('');
    setStep('pin');
  };

  const handleConfirmPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode.length < 4) {
      setErrorMsg('Enter valid security PIN');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const prefix = selectedMethod === 'bkash' ? 'BKH' : selectedMethod === 'nagad' ? 'NGD' : 'CRD';
      const tx = `${prefix}${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      setGeneratedTxId(tx);
      onPaymentSuccess(booking.id, selectedMethod, tx);
      setStep('receipt');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close payment modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>100% Encrypted Gateway</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {step === 'receipt' ? 'Official Payment Receipt' : 'Complete Service Payment'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Booking ID: <strong className="font-mono text-slate-700">{booking.id}</strong>
          </p>
        </div>

        {/* STEP 1: Details & Method Selection */}
        {step === 'details' && (
          <form onSubmit={handleProceedToOtp} className="space-y-4 pt-4">
            {/* Bill Breakdown Box */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{booking.serviceTitle} (Technician Labor):</span>
                <span className="font-mono font-medium text-slate-900">৳{baseLabor} BDT</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Trust Fee:</span>
                <span className="font-mono font-medium text-slate-900">৳{platformFee} BDT</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-bold text-sm">
                <span className="text-slate-900">Total Amount Payable:</span>
                <span className="text-blue-700 font-mono text-lg">৳{totalAmount} BDT</span>
              </div>
            </div>

            {/* Payment Method Selector (Aligned with Survey Q14) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Select Payment Method (Survey: 50% bKash, 33% Nagad)
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {/* bKash Option */}
                <button
                  type="button"
                  onClick={() => setSelectedMethod('bkash')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                    selectedMethod === 'bkash'
                      ? 'border-[#E2136E] bg-[#FFF0F5] shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-[#E2136E] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    ৳
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">bKash</span>
                    <span className="text-[10px] text-slate-500">Instant 50% users</span>
                  </div>
                </button>

                {/* Nagad Option */}
                <button
                  type="button"
                  onClick={() => setSelectedMethod('nagad')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                    selectedMethod === 'nagad'
                      ? 'border-[#F7931E] bg-[#FFF8F0] shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-[#F7931E] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    ৳
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Nagad</span>
                    <span className="text-[10px] text-slate-500">Post Office 33%</span>
                  </div>
                </button>

                {/* Debit/Credit Card */}
                <button
                  type="button"
                  onClick={() => setSelectedMethod('card')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                    selectedMethod === 'card'
                      ? 'border-blue-600 bg-blue-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Card</span>
                    <span className="text-[10px] text-slate-500">Visa / Master / DBBL</span>
                  </div>
                </button>

                {/* Cash on Service */}
                <button
                  type="button"
                  onClick={() => setSelectedMethod('cash')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                    selectedMethod === 'cash'
                      ? 'border-emerald-600 bg-emerald-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    <Banknote className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Cash</span>
                    <span className="text-[10px] text-slate-500">Pay After Work</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Method Inputs */}
            {(selectedMethod === 'bkash' || selectedMethod === 'nagad') && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {selectedMethod === 'bkash' ? 'bKash Account Number' : 'Nagad Account Number'}
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={walletPhone}
                    onChange={(e) => setWalletPhone(e.target.value)}
                    maxLength={11}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg font-mono text-slate-800"
                    placeholder="01712345678"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  A 4-digit verification OTP will be simulated for demonstration.
                </p>
              </div>
            )}

            {selectedMethod === 'card' && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                    placeholder="4111 2222 3333 4444"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Expiry</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      maxLength={4}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                      placeholder="123"
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedMethod === 'cash' && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  You will hand over ৳{totalAmount} BDT directly to {booking.technicianName} once you are fully satisfied.
                </p>
              </div>
            )}

            {errorMsg && (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errorMsg}
              </p>
            )}

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-6 py-2.5 text-xs sm:text-sm font-bold text-white rounded-xl transition-all shadow-md flex items-center gap-1.5 ${
                  selectedMethod === 'bkash'
                    ? 'bg-[#E2136E] hover:bg-[#c71060]'
                    : selectedMethod === 'nagad'
                    ? 'bg-[#F7931E] hover:bg-[#e08112]'
                    : selectedMethod === 'cash'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                <span>
                  {selectedMethod === 'cash' ? 'Confirm Cash on Service' : 'Proceed to Verification'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: OTP Entry */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-4 text-xs">
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-2">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Enter Verification OTP
              </h3>
              <p className="text-slate-500 mt-1">
                Sent to <strong>{walletPhone}</strong> via {selectedMethod.toUpperCase()}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 text-center mb-1">
                4-Digit OTP Code (Demo prefilled)
              </label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                maxLength={6}
                className="w-48 mx-auto block text-center text-xl font-bold tracking-widest font-mono bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-600 text-center flex items-center justify-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errorMsg}
              </p>
            )}

            <div className="pt-4 flex items-center justify-between border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-6 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
              >
                Verify Code
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: PIN Entry */}
        {step === 'pin' && (
          <form onSubmit={handleConfirmPin} className="space-y-4 pt-4 text-xs">
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                {selectedMethod.toUpperCase()} PIN
              </h3>
              <p className="text-slate-500 mt-1">
                Enter secret PIN to authorize ৳{totalAmount} BDT
              </p>
            </div>

            <div>
              <input
                type="password"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                maxLength={5}
                placeholder="•••••"
                className="w-40 mx-auto block text-center text-2xl font-bold tracking-widest font-mono bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
              />
              <span className="block text-center text-[11px] text-slate-400 mt-1">
                Enter any 4-5 digit demo PIN
              </span>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-600 text-center flex items-center justify-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errorMsg}
              </p>
            )}

            <div className="pt-4 flex items-center justify-between border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : `Pay ৳${totalAmount} BDT`}
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: Official Receipt / Invoice */}
        {step === 'receipt' && (
          <div className="pt-4 space-y-4 text-xs">
            <div className="text-center py-2 bg-emerald-50 rounded-xl p-4 border border-emerald-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-base font-extrabold text-emerald-950">
                Payment Completed Successfully!
              </h3>
              <p className="text-emerald-800 text-[11px] mt-0.5">
                {selectedMethod === 'cash'
                  ? 'Recorded as Cash on Service'
                  : `Transaction ID: ${generatedTxId}`}
              </p>
            </div>

            {/* Printable Receipt Paper */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-300 font-mono text-[11px] space-y-2">
              <div className="flex justify-between border-b border-slate-300 pb-2">
                <span>LOCALREPAIR INVOICE</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span className="font-bold">{booking.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Technician:</span>
                <span className="font-bold">{booking.technicianName}</span>
              </div>
              <div className="flex justify-between">
                <span>Service:</span>
                <span>{booking.serviceTitle}</span>
              </div>
              <div className="flex justify-between">
                <span>Area:</span>
                <span>{booking.area}</span>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-2 flex justify-between font-bold text-xs">
                <span>Total Paid:</span>
                <span className="text-blue-700">৳{totalAmount} BDT ({selectedMethod.toUpperCase()})</span>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-slate-200">
              <button
                onClick={() => window.print()}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={onClose}
                className="px-6 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
