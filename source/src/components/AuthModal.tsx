import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DHAKA_AREAS } from '../data/initialData';
import { api } from '../services/api';
import {
  X,
  User,
  Wrench,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Phone,
  Lock,
  ArrowRight,
  FileText,
  Building2,
  Home,
  Check,
} from 'lucide-react';

interface AuthModalProps {
  initialRole?: 'customer' | 'technician' | 'admin';
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (role: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialRole = 'customer',
  initialMode = 'login',
  onClose,
  onSuccess,
}) => {
  const { loginUser, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'customer' | 'technician' | 'admin'>(initialRole);
  const [isRegister, setIsRegister] = useState<boolean>(initialMode === 'register');

  // Form fields - All start completely blank (no prefilled values)
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState(DHAKA_AREAS[0]);
  const [address, setAddress] = useState('');
  const [customerType, setCustomerType] = useState<'household' | 'office'>('household');

  // Technician fields
  const [primaryCategory, setPrimaryCategory] = useState<'ac' | 'electrical' | 'appliances'>('ac');
  const [experienceYears, setExperienceYears] = useState<number | ''>('');
  const [hourlyRate, setHourlyRate] = useState<number | ''>('');
  const [nidNumber, setNidNumber] = useState('');

  // Admin PIN
  const [adminPin, setAdminPin] = useState('');

  // Specific inline error tracking
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};
    const bdPhoneRegex = /^01[3-9]\d{8}$/;

    if (activeTab === 'admin') {
      if (!adminPin.trim()) {
        errs.adminPin = 'Enter Admin PIN (Demo: 2026)';
      } else if (adminPin !== '2026' && adminPin !== 'admin') {
        errs.adminPin = 'Invalid Admin PIN (Demo PIN: 2026)';
      }
      setErrors(errs);
      return Object.keys(errs).length === 0;
    }

    if (!phone.trim()) {
      errs.phone = 'Mobile phone number is required';
    } else if (!bdPhoneRegex.test(phone.trim().replace(/\s+/g, ''))) {
      errs.phone = 'Enter valid 11-digit phone number (e.g. 01712345678)';
    }

    if (isRegister) {
      if (!name.trim()) {
        errs.name = 'Full name is required';
      } else if (name.trim().length < 3) {
        errs.name = 'Name must be at least 3 characters';
      }

      if (activeTab === 'customer' && !address.trim()) {
        errs.address = 'Street/House address is required';
      }

      if (activeTab === 'technician') {
        if (experienceYears === '' || Number(experienceYears) < 1) {
          errs.experienceYears = 'Years of experience required (min 1)';
        }
        if (hourlyRate === '' || Number(hourlyRate) < 100) {
          errs.hourlyRate = 'Hourly rate required (min 100 BDT)';
        }
        if (!nidNumber.trim()) {
          errs.nidNumber = 'National ID (NID) is required';
        } else if (nidNumber.trim().length < 10) {
          errs.nidNumber = 'NID must be at least 10 digits';
        }
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Admin Login
      if (activeTab === 'admin') {
        const res = await api.login('01700000000', 'admin', '2026');
        if (res.success && res.user) {
          loginUser(res.user);
          showToast('Admin Session Granted', 'Welcome to the platform verification console.', 'success');
          setIsSubmitting(false);
          onSuccess('admin');
          onClose();
        } else {
          setErrorMsg(res.message || 'Admin authentication failed.');
          setIsSubmitting(false);
        }
        return;
      }

      // 2. Customer or Technician Register
      if (isRegister) {
        if (activeTab === 'customer') {
          const res = await api.registerCustomer({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            area,
            address: address.trim(),
            customerType,
          });

          if (res.success && res.user) {
            loginUser(res.user);
            showToast('Account Created', `Welcome to LocalRepair, ${res.user.name}!`, 'success');
            setIsSubmitting(false);
            onSuccess('customer');
            onClose();
          } else {
            setErrorMsg(res.message || 'Registration failed. Mobile number may already exist.');
            setIsSubmitting(false);
          }
        } else {
          // Technician Registration
          const res = await api.registerTechnician({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            primaryCategory,
            experienceYears: Number(experienceYears),
            hourlyRate: Number(hourlyRate),
            areasServed: [area],
            nidNumber: nidNumber.trim(),
            tradeCertName: 'BMET / Trade Vocational Certificate',
          });

          if (res.success && (res.user || res.technician)) {
            const techUser = res.user || {
              id: res.technician?.id || `tech-${Date.now().toString().slice(-4)}`,
              name: name.trim(),
              phone: phone.trim(),
              email: email.trim(),
              role: 'technician',
              area,
              verificationStatus: 'pending',
            };
            loginUser(techUser);
            showToast(
              'Technician Profile Submitted',
              'Your National ID and trade documents are queued for admin review.',
              'success'
            );
            setIsSubmitting(false);
            onSuccess('technician');
            onClose();
          } else {
            setErrorMsg(res.message || 'Failed to submit technician application.');
            setIsSubmitting(false);
          }
        }
        return;
      }

      // 3. Customer or Technician Login
      const res = await api.login(phone.trim(), activeTab);
      if (res.success && res.user) {
        loginUser(res.user);
        showToast('Login Successful', `Welcome back, ${res.user.name}!`, 'success');
        setIsSubmitting(false);
        onSuccess(activeTab);
        onClose();
      } else {
        // Clear message stating account does not exist
        setErrorMsg(
          res.message ||
            `No registered ${activeTab} account found with phone ${phone}. Please switch to "Register Now" to create one.`
        );
        setIsSubmitting(false);
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'An error occurred during authentication. Please retry.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Portal Selection Tabs (HCI principle: Role-based pathways) */}
        <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('customer');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'customer'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Customer Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('technician');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'technician'
                ? 'bg-white text-emerald-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Technician Hub</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('admin');
              setErrorMsg('');
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'admin'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Separate Staff Access"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Staff Admin</span>
          </button>
        </div>

        {/* Modal Title */}
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {activeTab === 'admin'
              ? 'Platform Staff Administration'
              : activeTab === 'technician'
              ? (isRegister
                  ? 'Technician Onboarding & NID Submission'
                  : 'Technician Portal Login')
              : (isRegister
                  ? 'Create Customer Account'
                  : 'Customer Login')}
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {activeTab === 'admin'
              ? 'Restricted to platform administration for technician document audit and verification.'
              : activeTab === 'technician'
              ? 'Get steady repair jobs in Dhaka, transparent upfront rates, and verified trust badge.'
              : 'Book verified electricians and AC experts in Dhaka with guaranteed upfront pricing.'}
          </p>
        </div>

        {/* Mode Toggle (Login vs Register) */}
        {activeTab !== 'admin' && (
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 text-xs">
            <span className="text-slate-600 font-medium">
              {isRegister
                ? 'Already have an account?'
                : 'First time using LocalRepair?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setErrorMsg('');
              }}
              className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
            >
              {isRegister ? 'Sign In instead' : 'Register Now'}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Admin Mode PIN */}
          {activeTab === 'admin' && (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 text-xs text-purple-900">
                <span className="font-bold block mb-1">Administrative Security Check</span>
                <p className="leading-relaxed">
                  Enter the administrative staff passcode to review pending technician NID submissions and license approvals.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Admin PIN Code *</span>
                  <span className="text-[11px] font-mono text-purple-600">Demo PIN: 2026</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="password"
                    value={adminPin}
                    onChange={(e) => {
                      setAdminPin(e.target.value);
                      if (errors.adminPin) setErrors({ ...errors, adminPin: '' });
                    }}
                    placeholder="Enter PIN (e.g. 2026)"
                    className={`w-full pl-9 pr-4 py-3 font-mono text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.adminPin ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-purple-500'
                    }`}
                  />
                </div>
                {errors.adminPin && (
                  <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.adminPin}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Customer / Technician Form Fields */}
          {activeTab !== 'admin' && (
            <>
              {/* Registration Specific: Name Field */}
              {isRegister && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                    <span>Full Name *</span>
                    {name.trim().length >= 3 && (
                      <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Valid
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors({ ...errors, name: '' });
                    }}
                    placeholder="e.g. Asif Rahman"
                    className={`w-full px-4 py-3 text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.name ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.name}
                    </p>
                  )}
                </div>
              )}

              {/* Phone Number Field (Used for both login & register) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Phone Number (11 Digits) *</span>
                  </span>
                  {phone.length === 11 && /^01[3-9]\d{8}$/.test(phone) && (
                    <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Valid
                    </span>
                  )}
                </label>
                <input
                  type="tel"
                  maxLength={11}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors({ ...errors, phone: '' });
                  }}
                  placeholder="017XXXXXXXX"
                  className={`w-full px-4 py-3 font-mono text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.phone ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'
                  }`}
                />
                {errors.phone && (
                  <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.phone}
                  </p>
                )}
                {!isRegister && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Demo accounts: Customer <code className="font-mono text-slate-600">01712345678</code> · Tech <code className="font-mono text-slate-600">01711223344</code>
                  </p>
                )}
              </div>

              {/* Customer Registration Fields */}
              {isRegister && activeTab === 'customer' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Account Type
                      </label>
                      <select
                        value={customerType}
                        onChange={(e) => setCustomerType(e.target.value as any)}
                        className="w-full p-3 text-sm bg-white border border-slate-300 rounded-xl font-medium text-slate-900"
                      >
                        <option value="household">Household</option>
                        <option value="office">Corporate / Office</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Dhaka Area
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
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Street & Building Address *</span>
                      {address.trim() && (
                        <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Valid
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address) setErrors({ ...errors, address: '' });
                      }}
                      placeholder="Road 7/A, House 24, Flat 4B"
                      className={`w-full px-4 py-3 text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.address ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'
                      }`}
                    />
                    {errors.address && (
                      <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.address}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Technician Registration Fields */}
              {isRegister && activeTab === 'technician' && (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Primary Trade
                      </label>
                      <select
                        value={primaryCategory}
                        onChange={(e) => setPrimaryCategory(e.target.value as any)}
                        className="w-full p-3 text-sm bg-white border border-slate-300 rounded-xl font-medium text-slate-900"
                      >
                        <option value="ac">Air Conditioning (HVAC)</option>
                        <option value="electrical">Electrical & Wiring</option>
                        <option value="appliances">Home Appliances</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                        <span>Experience (Yrs) *</span>
                        {Number(experienceYears) >= 1 && (
                          <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Valid
                          </span>
                        )}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={experienceYears}
                        onChange={(e) => {
                          setExperienceYears(e.target.value === '' ? '' : Number(e.target.value));
                          if (errors.experienceYears) setErrors({ ...errors, experienceYears: '' });
                        }}
                        placeholder="e.g. 5"
                        className={`w-full p-3 text-sm font-mono bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                          errors.experienceYears ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-emerald-500'
                        }`}
                      />
                      {errors.experienceYears && (
                        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.experienceYears}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                        <span>Hourly Rate (৳ BDT) *</span>
                        {Number(hourlyRate) >= 100 && (
                          <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Valid
                          </span>
                        )}
                      </label>
                      <input
                        type="number"
                        step={50}
                        min={100}
                        value={hourlyRate}
                        onChange={(e) => {
                          setHourlyRate(e.target.value === '' ? '' : Number(e.target.value));
                          if (errors.hourlyRate) setErrors({ ...errors, hourlyRate: '' });
                        }}
                        placeholder="e.g. 550"
                        className={`w-full p-3 text-sm font-mono bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                          errors.hourlyRate ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-emerald-500'
                        }`}
                      />
                      {errors.hourlyRate && (
                        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.hourlyRate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                        <span>National ID (NID) *</span>
                        {nidNumber.trim().length >= 10 && (
                          <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Valid
                          </span>
                        )}
                      </label>
                      <input
                        type="text"
                        value={nidNumber}
                        maxLength={17}
                        onChange={(e) => {
                          setNidNumber(e.target.value);
                          if (errors.nidNumber) setErrors({ ...errors, nidNumber: '' });
                        }}
                        placeholder="10-17 digit NID"
                        className={`w-full p-3 text-sm font-mono bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                          errors.nidNumber ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-emerald-500'
                        }`}
                      />
                      {errors.nidNumber && (
                        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.nidNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                    <span className="font-bold text-slate-700 block">Verification Requirement:</span>
                    <p>
                      All technician registrations undergo manual verification by the platform administration before badges are activated.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Form Level Error Message */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block">Action Required</span>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 px-4 text-sm font-bold text-white rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                activeTab === 'admin'
                  ? 'bg-purple-700 hover:bg-purple-800 shadow-purple-600/20'
                  : activeTab === 'technician'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
              }`}
            >
              <span>
                {isSubmitting
                  ? 'Processing...'
                  : activeTab === 'admin'
                  ? 'Authenticate Staff Access'
                  : isRegister
                  ? 'Complete Registration'
                  : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
