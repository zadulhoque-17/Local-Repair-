import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ServiceCategory } from '../types';
import { DHAKA_AREAS } from '../data/initialData';
import { X, Wrench, AlertCircle, Calendar, Clock, DollarSign, UploadCloud, MapPin, Phone, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface PostJobModalProps {
  onClose: () => void;
  onJobCreated: (jobId: string) => void;
}

export const PostJobModal: React.FC<PostJobModalProps> = ({ onClose, onJobCreated }) => {
  const { currentUser, createJobPost, showToast } = useApp();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('ac');
  const [description, setDescription] = useState('');
  const [area, setArea] = useState(currentUser.area || DHAKA_AREAS[0]);
  const [address, setAddress] = useState(currentUser.address || '');
  const [urgency, setUrgency] = useState<'emergency' | 'today' | 'flexible'>('today');
  const [budgetMin, setBudgetMin] = useState<number | ''>('');
  const [budgetMax, setBudgetMax] = useState<number | ''>('');
  const [customerPhone, setCustomerPhone] = useState(currentUser.id !== 'guest' ? currentUser.phone : '');
  const [hasSamplePhoto, setHasSamplePhoto] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};

    if (!title.trim()) {
      errs.title = 'Job title is required';
    } else if (title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters';
    }

    if (!description.trim()) {
      errs.description = 'Problem details are required';
    }

    if (!address.trim()) {
      errs.address = 'Address is required';
    }

    const bdPhoneRegex = /^01[3-9]\d{8}$/;
    if (!customerPhone.trim()) {
      errs.customerPhone = 'Phone is required';
    } else if (!bdPhoneRegex.test(customerPhone.trim().replace(/\s+/g, ''))) {
      errs.customerPhone = 'Valid 11-digit phone required (013-019)';
    }

    if (budgetMin === '' || Number(budgetMin) <= 0) {
      errs.budgetMin = 'Min budget is required';
    }

    if (budgetMax === '' || Number(budgetMax) <= 0) {
      errs.budgetMax = 'Max budget is required';
    } else if (budgetMin !== '' && Number(budgetMax) < Number(budgetMin)) {
      errs.budgetMax = 'Max budget must be >= Min budget';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      showToast('Validation Error', 'Please fix highlighted errors before submitting.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const newJob = createJobPost({
        customerId: currentUser.id,
        customerName: currentUser.name,
        customerPhone: customerPhone.trim(),
        title: title.trim(),
        category,
        description: description.trim(),
        area,
        address: address.trim(),
        urgency,
        budgetMin: Number(budgetMin) || 500,
        budgetMax: Number(budgetMax) || 1000,
        preferredDate: new Date().toISOString().split('T')[0],
        preferredTimeSlot: urgency === 'emergency' ? 'Within 2 Hours' : 'Today (Afternoon)',
        imageUrl: hasSamplePhoto ? '/src/assets/images/ac_service_action_1794425281681.jpg' : undefined,
      });

      setIsSubmitting(false);
      onJobCreated(newJob.id);
    } catch (err) {
      setIsSubmitting(false);
      showToast('Error', 'Failed to publish job', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 mb-1">
            <Wrench className="w-4 h-4" />
            <span>Open Competitive Bidding</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Post a Repair Job for Bids
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Post your requirements to receive competitive quotes from verified local technicians in Dhaka.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {/* Job Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Job Title / Main Problem
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: '' });
              }}
              placeholder="e.g., Master Bedroom Split AC Jet Wash & Fan Noise Fix"
              className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-400 focus:ring-rose-500'
                  : 'border-slate-300 focus:ring-blue-500'
              }`}
            />
            {errors.title && (
              <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.title}
              </p>
            )}
          </div>

          {/* Category & Urgency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ac">Air Conditioning</option>
                <option value="electrical">Electrical & Wiring</option>
                <option value="appliances">Home Appliances</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Urgency Level
              </label>
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setUrgency('emergency')}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all ${
                    urgency === 'emergency'
                      ? 'bg-rose-600 text-white shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Emergency
                </button>
                <button
                  type="button"
                  onClick={() => setUrgency('today')}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all ${
                    urgency === 'today'
                      ? 'bg-blue-600 text-white shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setUrgency('flexible')}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all ${
                    urgency === 'flexible'
                      ? 'bg-slate-800 text-white shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Flexible
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Detailed Description
            </label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              rows={3}
              placeholder="Describe symptoms, equipment brand, floor level, tools required..."
              className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-400 focus:ring-rose-500'
                  : 'border-slate-300 focus:ring-blue-500'
              }`}
            />
            {errors.description && (
              <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.description}
              </p>
            )}
          </div>

          {/* Budget Range (BDT) */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
              <span>Estimated Budget Range (BDT ৳)</span>
              <span className="text-blue-700 font-mono font-bold">
                {budgetMin || budgetMax ? `৳${budgetMin || 0} - ৳${budgetMax || 0} BDT` : 'Enter budget'}
              </span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-slate-500 font-medium">Min Budget (৳)</span>
                <input
                  type="number"
                  step={50}
                  value={budgetMin}
                  placeholder="e.g. 500"
                  onChange={(e) => {
                    setBudgetMin(e.target.value === '' ? '' : Number(e.target.value));
                    if (errors.budgetMin) setErrors({ ...errors, budgetMin: '' });
                  }}
                  className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2 text-slate-800 font-mono ${
                    errors.budgetMin ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300'
                  }`}
                />
                {errors.budgetMin && (
                  <p className="text-[10px] text-rose-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.budgetMin}
                  </p>
                )}
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-medium">Max Budget (৳)</span>
                <input
                  type="number"
                  step={50}
                  value={budgetMax}
                  placeholder="e.g. 1200"
                  onChange={(e) => {
                    setBudgetMax(e.target.value === '' ? '' : Number(e.target.value));
                    if (errors.budgetMax) setErrors({ ...errors, budgetMax: '' });
                  }}
                  className={`w-full text-xs sm:text-sm bg-white border rounded-lg p-2 text-slate-800 font-mono ${
                    errors.budgetMax ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300'
                  }`}
                />
                {errors.budgetMax && (
                  <p className="text-[10px] text-rose-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.budgetMax}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Area & Address */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dhaka Area
              </label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2 text-slate-800 font-medium"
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
                Address & Contact Phone
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Road & Flat no"
                  className="text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2 text-slate-800"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  maxLength={11}
                  className="text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2 text-slate-800 font-mono"
                />
              </div>
              {errors.customerPhone && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.customerPhone}
                </p>
              )}
            </div>
          </div>

          {/* Photo attachment toggle simulation */}
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <div className="flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-blue-600" />
              <span>Attach sample diagnostic photo</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasSamplePhoto}
                onChange={(e) => setHasSamplePhoto(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              <span className="text-slate-600">Attached</span>
            </label>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Quotes arrive within ~15 mins
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
              >
                {isSubmitting ? 'Posting...' : 'Publish Job Post'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
