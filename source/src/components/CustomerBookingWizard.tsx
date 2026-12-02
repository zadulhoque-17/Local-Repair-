import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ServiceItem, Technician } from '../types';
import { DHAKA_AREAS } from '../data/initialData';
import { api } from '../services/api';
import { InitialsAvatar } from './InitialsAvatar';
import {
  Wind,
  Zap,
  Cable,
  Fan,
  RotateCw,
  BatteryCharging,
  Flame,
  Gauge,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Wrench,
  Check,
} from 'lucide-react';

interface CustomerBookingWizardProps {
  onFinish: (bookingId: string) => void;
  onCancel: () => void;
}

export const CustomerBookingWizard: React.FC<CustomerBookingWizardProps> = ({
  onFinish,
  onCancel,
}) => {
  const { services, technicians, currentUser, createBooking, createJobPost, showToast } = useApp();

  // Step state: 1 (Service) -> 2 (Schedule & Area) -> 3 (Hire & Confirm)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Selected Service
  const [selectedService, setSelectedService] = useState<ServiceItem>(services[0]);

  // Step 2: Location & Schedule (NO PREFILLED PLACEHOLDERS - starts clean)
  const [area, setArea] = useState<string>(currentUser.area || DHAKA_AREAS[0]);
  const [address, setAddress] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>(currentUser.id !== 'guest' ? currentUser.phone : '');
  const [customerName, setCustomerName] = useState<string>(currentUser.id !== 'guest' ? currentUser.name : '');
  const [bookingDate, setBookingDate] = useState<string>('');
  const [timeSlot, setTimeSlot] = useState<string>('11:00 AM - 1:00 PM');
  const [problemNotes, setProblemNotes] = useState<string>('');

  // Step 3: Pathway selection (Direct Booking vs Open Bidding)
  const [bookingPathway, setBookingPathway] = useState<'direct' | 'open_bidding'>('direct');
  const [selectedTech, setSelectedTech] = useState<Technician>(technicians[0]);
  const [customBudgetMin, setCustomBudgetMin] = useState<number>(services[0].minPrice);
  const [customBudgetMax, setCustomBudgetMax] = useState<number>(services[0].maxPrice);

  // Field touch tracking for immediate client-side validation
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [stepErrors, setStepErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper validation
  const validateField = (field: string, value: string) => {
    const bdPhoneRegex = /^01[3-9]\d{8}$/;
    let error = '';

    if (field === 'customerName') {
      if (!value.trim()) error = 'Full name is required';
      else if (value.trim().length < 3) error = 'Minimum 3 characters required';
    }

    if (field === 'customerPhone') {
      const clean = value.trim().replace(/\s+/g, '');
      if (!clean) error = 'Mobile phone number is required';
      else if (!bdPhoneRegex.test(clean)) error = 'Enter valid 11-digit Bangladeshi mobile number (e.g. 01712345678)';
    }

    if (field === 'address') {
      if (!value.trim()) error = 'House, Flat & Road address is required';
      else if (value.trim().length < 8) error = 'Address too short (minimum 8 characters required)';
    }

    if (field === 'bookingDate') {
      if (!value) error = 'Please select an appointment date';
    }

    setStepErrors((prev) => ({ ...prev, [field]: error }));
    return error === '';
  };

  const markTouched = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Icon helper
  const renderIcon = (name: string) => {
    const props = { className: 'w-7 h-7' };
    switch (name) {
      case 'Wind':
        return <Wind {...props} className="text-sky-600" />;
      case 'Fan':
        return <Fan {...props} className="text-sky-600" />;
      case 'Gauge':
        return <Gauge {...props} className="text-sky-600" />;
      case 'Zap':
        return <Zap {...props} className="text-amber-600" />;
      case 'Cable':
        return <Cable {...props} className="text-amber-600" />;
      case 'RotateCw':
        return <RotateCw {...props} className="text-emerald-600" />;
      case 'BatteryCharging':
        return <BatteryCharging {...props} className="text-emerald-600" />;
      case 'Flame':
        return <Flame {...props} className="text-rose-600" />;
      default:
        return <Zap {...props} className="text-blue-600" />;
    }
  };

  const handleProceedFromStep1 = () => {
    setCustomBudgetMin(selectedService.minPrice);
    setCustomBudgetMax(selectedService.maxPrice);
    setCurrentStep(2);
  };

  // Step 2 Validation
  const handleProceedFromStep2 = () => {
    setTouched({
      customerName: true,
      customerPhone: true,
      address: true,
      bookingDate: true,
    });

    const v1 = validateField('customerName', customerName);
    const v2 = validateField('customerPhone', customerPhone);
    const v3 = validateField('address', address);
    const v4 = validateField('bookingDate', bookingDate);

    if (v1 && v2 && v3 && v4) {
      setCurrentStep(3);
    } else {
      showToast(
        'Required Fields Missing',
        'Please correct the highlighted fields before proceeding.',
        'error'
      );
    }
  };

  // Step 3 Completion
  const handleConfirmOrder = async () => {
    setIsSubmitting(true);

    try {
      if (bookingPathway === 'direct') {
        const newBooking = createBooking({
          customerId: currentUser.id || 'cust-demo',
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          technicianId: selectedTech.id,
          technicianName: selectedTech.name,
          technicianPhone: selectedTech.phone,
          technicianAvatar: '',
          serviceId: selectedService.id,
          serviceTitle: selectedService.title,
          serviceTitleBn: selectedService.title,
          category: selectedService.category,
          date: bookingDate,
          timeSlot: timeSlot,
          area: area,
          address: address.trim(),
          notes: problemNotes.trim(),
          estimatedMin: selectedService.minPrice,
          estimatedMax: selectedService.maxPrice,
          finalAmount: Math.round((selectedService.minPrice + selectedService.maxPrice) / 2),
          platformFee: 50,
          paymentStatus: 'unpaid',
        });

        // Backend coordination
        try {
          await api.createBooking({
            id: newBooking.id,
            customerId: currentUser.id || 'cust-demo',
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            technicianId: selectedTech.id,
            technicianName: selectedTech.name,
            technicianPhone: selectedTech.phone,
            technicianAvatar: '',
            serviceTitle: selectedService.title,
            serviceTitleBn: selectedService.title,
            category: selectedService.category,
            date: bookingDate,
            timeSlot,
            area,
            address: address.trim(),
            notes: problemNotes.trim(),
            estimatedMin: selectedService.minPrice,
            estimatedMax: selectedService.maxPrice,
            finalAmount: Math.round((selectedService.minPrice + selectedService.maxPrice) / 2),
            platformFee: 50,
          });
        } catch (apiErr) {
          console.warn('API sync deferred to local session:', apiErr);
        }

        setIsSubmitting(false);
        onFinish(newBooking.id);
      } else {
        // Post as open job
        const newJob = createJobPost({
          customerId: currentUser.id || 'cust-demo',
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          title: `${selectedService.title} - ${area}`,
          category: selectedService.category,
          description: problemNotes.trim() || `Need certified repair for ${selectedService.title} in ${area}.`,
          area,
          address: address.trim(),
          urgency: 'today',
          budgetMin: customBudgetMin,
          budgetMax: customBudgetMax,
          preferredDate: bookingDate,
          preferredTimeSlot: timeSlot,
        });

        // Backend coordination
        try {
          await api.createJob({
            id: newJob.id,
            customerId: currentUser.id || 'cust-demo',
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            title: `${selectedService.title} - ${area}`,
            category: selectedService.category,
            description: problemNotes.trim() || `Need certified repair for ${selectedService.title} in ${area}.`,
            area,
            address: address.trim(),
            urgency: 'today',
            budgetMin: customBudgetMin,
            budgetMax: customBudgetMax,
            preferredDate: bookingDate,
            preferredTimeSlot: timeSlot,
          });
        } catch (apiErr) {
          console.warn('API sync deferred to local session:', apiErr);
        }

        setIsSubmitting(false);
        onFinish(newJob.id);
      }
    } catch (err) {
      setIsSubmitting(false);
      showToast('Error', 'An unexpected error occurred. Please try again.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Step Stepper Header (Clear progress indicator) */}
      <div className="mb-8">
        <div className="flex items-center justify-between max-w-xl mx-auto mb-4">
          {/* Step 1 Indicator */}
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm transition-all ${
                currentStep >= 1
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {currentStep > 1 ? <Check className="w-5 h-5" /> : '1'}
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2">
              1. Choose Service
            </span>
          </div>

          <div className={`flex-1 h-1 mx-3 rounded ${currentStep >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`} />

          {/* Step 2 Indicator */}
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm transition-all ${
                currentStep >= 2
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {currentStep > 2 ? <Check className="w-5 h-5" /> : '2'}
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2">
              2. Time & Area
            </span>
          </div>

          <div className={`flex-1 h-1 mx-3 rounded ${currentStep >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`} />

          {/* Step 3 Indicator */}
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm transition-all ${
                currentStep >= 3
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              3
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2">
              3. Hire & Confirm
            </span>
          </div>
        </div>
      </div>

      {/* STEP 1: Select Service & Upfront Rate Inspection */}
      {currentStep === 1 && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm animate-in fade-in">
          <div className="mb-6">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Step 1 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              What Service Do You Need Today?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select a category to view the verified standard rate range in Dhaka before committing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {services.map((s) => {
              const isSelected = selectedService.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedService(s)}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-4 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/50 shadow-md ring-2 ring-blue-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 shrink-0">
                    {renderIcon(s.iconName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {s.title}
                      </h3>
                      {s.popular && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full shrink-0">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {s.description}
                    </p>
                    <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-slate-200/60">
                      <span className="text-xs text-slate-500 font-medium">Standard Rate:</span>
                      <span className="text-base font-extrabold text-blue-700 font-mono">
                        ৳{s.minPrice} - ৳{s.maxPrice} <span className="text-xs font-normal text-slate-400">BDT</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              onClick={onCancel}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleProceedFromStep1}
              className="px-8 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center gap-2"
            >
              <span>Continue to Step 2 →</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Time Slot & Dhaka Neighborhood */}
      {currentStep === 2 && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm animate-in fade-in">
          <div className="mb-6">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Step 2 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              Appointment Schedule & Dhaka Address
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Service: <strong>{selectedService.title}</strong> (৳{selectedService.minPrice} - ৳{selectedService.maxPrice} BDT)
            </p>
          </div>

          <div className="space-y-5 mb-8">
            {/* Customer Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Your Full Name *</span>
                  {touched.customerName && !stepErrors.customerName && customerName.trim() && (
                    <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Valid
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tanvir Ahmed"
                  value={customerName}
                  onBlur={() => {
                    markTouched('customerName');
                    validateField('customerName', customerName);
                  }}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (touched.customerName) validateField('customerName', e.target.value);
                  }}
                  className={`w-full p-3 text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                    touched.customerName && stepErrors.customerName
                      ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                      : 'border-slate-300 focus:ring-blue-500'
                  }`}
                />
                {touched.customerName && stepErrors.customerName && (
                  <p className="text-xs text-rose-600 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {stepErrors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Contact Phone (11 Digits) *</span>
                  </span>
                  {touched.customerPhone && !stepErrors.customerPhone && customerPhone.trim() && (
                    <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Valid
                    </span>
                  )}
                </label>
                <input
                  type="tel"
                  placeholder="017XXXXXXXX"
                  value={customerPhone}
                  maxLength={11}
                  onBlur={() => {
                    markTouched('customerPhone');
                    validateField('customerPhone', customerPhone);
                  }}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (touched.customerPhone) validateField('customerPhone', e.target.value);
                  }}
                  className={`w-full p-3 text-sm font-mono bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                    touched.customerPhone && stepErrors.customerPhone
                      ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                      : 'border-slate-300 focus:ring-blue-500'
                  }`}
                />
                {touched.customerPhone && stepErrors.customerPhone && (
                  <p className="text-xs text-rose-600 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {stepErrors.customerPhone}
                  </p>
                )}
              </div>
            </div>

            {/* Dhaka Area & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Dhaka Area *</span>
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full p-3 text-sm bg-white border border-slate-300 rounded-xl font-medium text-slate-900"
                >
                  {DHAKA_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>House, Flat & Road Address *</span>
                  {touched.address && !stepErrors.address && address.trim() && (
                    <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Valid
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  placeholder="e.g. House 14, Road 7/A, Flat 4-B"
                  value={address}
                  onBlur={() => {
                    markTouched('address');
                    validateField('address', address);
                  }}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (touched.address) validateField('address', e.target.value);
                  }}
                  className={`w-full p-3 text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                    touched.address && stepErrors.address
                      ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                      : 'border-slate-300 focus:ring-blue-500'
                  }`}
                />
                {touched.address && stepErrors.address && (
                  <p className="text-xs text-rose-600 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {stepErrors.address}
                  </p>
                )}
              </div>
            </div>

            {/* Date and Time Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Preferred Date *</span>
                  </span>
                  {touched.bookingDate && !stepErrors.bookingDate && bookingDate && (
                    <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Valid
                    </span>
                  )}
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onBlur={() => {
                    markTouched('bookingDate');
                    validateField('bookingDate', bookingDate);
                  }}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    if (touched.bookingDate) validateField('bookingDate', e.target.value);
                  }}
                  className={`w-full p-3 text-sm bg-white border rounded-xl text-slate-900 font-mono focus:outline-none focus:ring-2 ${
                    touched.bookingDate && stepErrors.bookingDate
                      ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                      : 'border-slate-300 focus:ring-blue-500'
                  }`}
                />
                {touched.bookingDate && stepErrors.bookingDate && (
                  <p className="text-xs text-rose-600 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {stepErrors.bookingDate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Convenient Time Slot</span>
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full p-3 text-sm bg-white border border-slate-300 rounded-xl font-medium text-slate-900"
                >
                  <option value="9:00 AM - 11:00 AM">9:00 AM - 11:00 AM (Morning)</option>
                  <option value="11:00 AM - 1:00 PM">11:00 AM - 1:00 PM (Midday)</option>
                  <option value="2:00 PM - 4:00 PM">2:00 PM - 4:00 PM (Afternoon)</option>
                  <option value="4:00 PM - 6:00 PM">4:00 PM - 6:00 PM (Late Afternoon)</option>
                  <option value="6:00 PM - 8:00 PM">6:00 PM - 8:00 PM (Evening)</option>
                </select>
              </div>
            </div>

            {/* Symptoms / Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Problem Symptoms / Details (Optional)
              </label>
              <textarea
                placeholder="Describe any specific issues (e.g., water leakage, circuit tripping, weird noises)..."
                value={problemNotes}
                onChange={(e) => setProblemNotes(e.target.value)}
                rows={2}
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={handleProceedFromStep2}
              className="px-8 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center gap-2"
            >
              <span>Continue to Step 3 →</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Choice of Pathway & Confirmation */}
      {currentStep === 3 && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm animate-in fade-in">
          <div className="mb-6">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Step 3 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              How Would You Like to Hire?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose between booking an admin-verified technician directly or posting for competitive bids.
            </p>
          </div>

          {/* Dual Choice Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div
              onClick={() => setBookingPathway('direct')}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                bookingPathway === 'direct'
                  ? 'border-blue-600 bg-blue-50/50 shadow-md ring-2 ring-blue-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-slate-900 text-base mb-1">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Book Verified Tech Directly</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose an admin-approved technician with verified NID, background check, and fixed hourly rate.
              </p>
            </div>

            <div
              onClick={() => setBookingPathway('open_bidding')}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                bookingPathway === 'open_bidding'
                  ? 'border-emerald-600 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-slate-900 text-base mb-1">
                <Wrench className="w-5 h-5 text-emerald-600" />
                <span>Post for Open Bids</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Local technicians in {area} will submit competitive price quotes. You hire the best offer.
              </p>
            </div>
          </div>

          {/* If Pathway is Direct: Choose Technician list (Initials Avatar used, no AI stock faces) */}
          {bookingPathway === 'direct' ? (
            <div className="space-y-4 mb-8">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Select from Verified Technicians serving {area}:
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {technicians
                  .filter((t) => t.verificationStatus === 'verified')
                  .map((t) => {
                    const isSelected = selectedTech.id === t.id;
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTech(t)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between gap-4 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/60 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <InitialsAvatar name={t.name} size="md" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-sm font-bold text-slate-900">{t.name}</h4>
                              <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            </div>
                            <p className="text-xs text-slate-500">
                              {t.experienceYears} Years Exp · ★ {t.rating} ({t.completedJobs} jobs)
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Serving: {t.areasServed.join(', ')}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-slate-500">Rate:</span>
                          <p className="text-base font-extrabold text-blue-700 font-mono">
                            ৳{t.hourlyRate} <span className="text-[10px] text-slate-400 font-normal">BDT/hr</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            /* Open Bidding Budget Setting */
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 mb-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Set Your Budget Range in BDT:</span>
                <span className="text-base font-mono font-bold text-blue-700">
                  ৳{customBudgetMin} - ৳{customBudgetMax} BDT
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-500">Minimum Budget</span>
                  <input
                    type="number"
                    step={50}
                    value={customBudgetMin}
                    onChange={(e) => setCustomBudgetMin(Number(e.target.value))}
                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-xl font-mono text-slate-900"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500">Maximum Budget</span>
                  <input
                    type="number"
                    step={50}
                    value={customBudgetMax}
                    onChange={(e) => setCustomBudgetMax(Number(e.target.value))}
                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-xl font-mono text-slate-900"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Technicians in {area} will review this range and submit their quotations within 15 minutes.
              </p>
            </div>
          )}

          {/* Final Summary Card */}
          <div className="p-4 rounded-2xl bg-slate-100/80 border border-slate-200 text-xs text-slate-700 space-y-1.5 mb-6">
            <div className="flex justify-between">
              <span>Service:</span>
              <strong className="text-slate-900">{selectedService.title}</strong>
            </div>
            <div className="flex justify-between">
              <span>Customer:</span>
              <strong className="text-slate-900">{customerName} ({customerPhone})</strong>
            </div>
            <div className="flex justify-between">
              <span>Date & Time:</span>
              <strong className="text-slate-900">{bookingDate} ({timeSlot})</strong>
            </div>
            <div className="flex justify-between">
              <span>Location:</span>
              <strong className="text-slate-900">{address}, {area}</strong>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-blue-900">
              <span>Estimated Payable:</span>
              <span className="font-mono">৳{selectedService.minPrice} - ৳{selectedService.maxPrice} BDT</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              onClick={handleConfirmOrder}
              disabled={isSubmitting}
              className="px-8 py-3.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? 'Confirming...'
                  : bookingPathway === 'direct'
                  ? 'Confirm Appointment'
                  : 'Publish Job for Quotes'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
