import React, { useState } from 'react';
import { Technician, ServiceItem } from '../types';
import { useApp } from '../context/AppContext';
import { DHAKA_AREAS } from '../data/initialData';
import { InitialsAvatar } from './InitialsAvatar';
import { X, Calendar, Clock, MapPin, Phone, ShieldCheck, CheckCircle2, AlertCircle, Calculator } from 'lucide-react';

interface BookingModalProps {
  technician?: Technician | null;
  service?: ServiceItem | null;
  onClose: () => void;
  onBookingSuccess: (bookingId: string) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  technician,
  service,
  onClose,
  onBookingSuccess,
}) => {
  const {
    currentUser,
    services,
    technicians,
    createBooking,
    showToast,
  } = useApp();

  // Selected technician and service
  const [selectedTechId, setSelectedTechId] = useState<string>(
    technician?.id || technicians[0].id
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    service?.id || services[0].id
  );

  // Form fields
  const [customerName, setCustomerName] = useState(currentUser.id === 'guest' ? '' : currentUser.name);
  const [customerPhone, setCustomerPhone] = useState(currentUser.id === 'guest' ? '' : (currentUser.phone || ''));
  const [selectedArea, setSelectedArea] = useState(currentUser.area || DHAKA_AREAS[0]);
  const [address, setAddress] = useState(currentUser.address || '');
  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 12:00 PM');
  const [notes, setNotes] = useState('');

  // Validation errors object
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentTech =
    technicians.find((t) => t.id === selectedTechId) || technicians[0];
  const currentService =
    services.find((s) => s.id === selectedServiceId) || services[0];

  const minEst = currentService.minPrice;
  const maxEst = currentService.maxPrice;
  const platformFee = 50;

  // Client-side form validation
  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};

    if (!customerName.trim()) {
      errs.customerName = 'Customer name is required';
    }

    // Bangladeshi phone regex: 11 digits, starts with 013-019
    const bdPhoneRegex = /^01[3-9]\d{8}$/;
    if (!customerPhone.trim()) {
      errs.customerPhone = 'Phone number is required';
    } else if (!bdPhoneRegex.test(customerPhone.trim().replace(/\s+/g, ''))) {
      errs.customerPhone = 'Enter valid 11-digit Bangladesh phone (e.g., 01712345678)';
    }

    if (!address.trim()) {
      errs.address = 'Full street and house address is required';
    } else if (address.trim().length < 8) {
      errs.address = 'Address must be at least 8 characters';
    }

    if (!bookingDate) {
      errs.bookingDate = 'Booking date is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      showToast(
        'Form Validation Error',
        'Please correct highlighted errors before submitting.',
        'error'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const newBooking = createBooking({
        customerId: currentUser.id,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        technicianId: currentTech.id,
        technicianName: currentTech.name,
        technicianPhone: currentTech.phone,
        technicianAvatar: currentTech.avatar,
        serviceId: currentService.id,
        serviceTitle: currentService.title,
        category: currentService.category,
        date: bookingDate,
        timeSlot: timeSlot,
        area: selectedArea,
        address: address.trim(),
        notes: notes.trim(),
        estimatedMin: minEst,
        estimatedMax: maxEst,
        finalAmount: Math.round((minEst + maxEst) / 2),
        platformFee: platformFee,
        paymentStatus: 'unpaid',
      });

      setIsSubmitting(false);
      onBookingSuccess(newBooking.id);
    } catch (err) {
      setIsSubmitting(false);
      showToast('Booking failed', 'An unexpected error occurred', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close booking modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Direct Verified Booking</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Confirm Service Appointment
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Standard price range verified. No payment required until inspection or completion.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          {/* Selected Technician Card */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <InitialsAvatar
                name={currentTech.name}
                size="md"
                className="rounded-xl shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-slate-900">
                    {currentTech.name}
                  </h4>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xs text-slate-500">
                  {currentTech.experienceYears} yrs exp · ★ {currentTech.rating} ({currentTech.completedJobs} jobs)
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-slate-500">Listed Rate:</span>
              <p className="text-sm font-extrabold text-blue-700 font-mono">
                ৳{currentTech.hourlyRate} <span className="text-[10px] text-slate-400">BDT/hr</span>
              </p>
            </div>
          </div>

          {/* Service Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Service Category
            </label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} (৳{s.minPrice} - ৳{s.maxPrice})
                </option>
              ))}
            </select>
          </div>

          {/* Upfront Price Transparency Box */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-bold text-blue-900 mb-1">
              <span className="flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-blue-600" />
                <span>Upfront Price Estimate</span>
              </span>
              <span className="text-blue-700 font-mono text-sm">
                ৳{minEst} - ৳{maxEst} BDT
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Covers initial inspection and standard labor. Any replacement materials must be pre-approved by you.
            </p>
          </div>

          {/* Date and Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Appointment Date</span>
              </label>
              <input
                type="date"
                value={bookingDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  setBookingDate(e.target.value);
                  if (errors.bookingDate) setErrors({ ...errors, bookingDate: '' });
                }}
                className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 ${
                  errors.bookingDate
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-blue-500'
                }`}
              />
              {errors.bookingDate && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.bookingDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Preferred Time Slot</span>
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="9:00 AM - 11:00 AM">9:00 AM - 11:00 AM (Morning)</option>
                <option value="11:00 AM - 1:00 PM">11:00 AM - 1:00 PM (Midday)</option>
                <option value="2:00 PM - 4:00 PM">2:00 PM - 4:00 PM (Afternoon)</option>
                <option value="4:00 PM - 6:00 PM">4:00 PM - 6:00 PM (Late Afternoon)</option>
                <option value="6:00 PM - 8:00 PM">6:00 PM - 8:00 PM (Evening)</option>
              </select>
            </div>
          </div>

          {/* Customer Name & Phone (with BD format validation) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Your Full Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName) setErrors({ ...errors, customerName: '' });
                }}
                placeholder="e.g. Asif Rahman"
                className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 ${
                  errors.customerName
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-blue-500'
                }`}
              />
              {errors.customerName && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.customerName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Mobile Phone (11 Digits)</span>
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (errors.customerPhone) setErrors({ ...errors, customerPhone: '' });
                }}
                placeholder="01712345678"
                maxLength={11}
                className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2.5 text-slate-800 font-mono focus:outline-none focus:ring-2 ${
                  errors.customerPhone
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-blue-500'
                }`}
              />
              {errors.customerPhone && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.customerPhone}
                </p>
              )}
            </div>
          </div>

          {/* Area and Detailed Address */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Dhaka Area</span>
              </label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                {DHAKA_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Flat, House & Road Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors({ ...errors, address: '' });
                }}
                placeholder="e.g., House 24, Flat 4B, Road 7/A"
                className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 ${
                  errors.address
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-blue-500'
                }`}
              />
              {errors.address && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.address}
                </p>
              )}
            </div>
          </div>

          {/* Specific problem notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Problem Description / Symptoms (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="e.g., AC cooling dropped suddenly, strange water dripping..."
              className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit & Cancel */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              <span>Platform Fee: ৳50 BDT</span>
              <span className="mx-1.5">·</span>
              <span className="text-emerald-700 font-semibold">Pay After Inspection</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] rounded-xl transition-all shadow-md shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Confirming...' : 'Confirm Appointment'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
