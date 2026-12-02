import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DHAKA_AREAS } from '../data/initialData';
import { api } from '../services/api';
import { InitialsAvatar } from './InitialsAvatar';
import { X, User, Phone, MapPin, Wrench, DollarSign, CheckCircle2, AlertCircle, Save } from 'lucide-react';

interface ProfileEditModalProps {
  onClose: () => void;
  onUpdated: () => void;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ onClose, onUpdated }) => {
  const { currentUser, loginUser, technicians, showToast } = useApp();
  const isTechnician = currentUser.role === 'technician';

  // Find technician details if technician
  const techProfile = technicians.find(
    (t) => t.id === currentUser.id || t.phone === currentUser.phone
  );

  // Form fields initialized with user's current data
  const [name, setName] = useState(currentUser.name || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [area, setArea] = useState(currentUser.area || DHAKA_AREAS[0]);
  const [address, setAddress] = useState(currentUser.address || '');

  // Tech specific fields
  const [hourlyRate, setHourlyRate] = useState<number>(techProfile?.hourlyRate || 550);
  const [experienceYears, setExperienceYears] = useState<number>(techProfile?.experienceYears || 5);
  const [bio, setBio] = useState<string>(techProfile?.bio || '');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};
    if (!name.trim()) errs.name = 'Full name is required';

    const bdPhoneRegex = /^01[3-9]\d{8}$/;
    if (!phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (!bdPhoneRegex.test(phone.trim().replace(/\s+/g, ''))) {
      errs.phone = 'Enter valid 11-digit mobile number (e.g. 01712345678)';
    }

    if (isTechnician && hourlyRate <= 0) {
      errs.hourlyRate = 'Rate must be greater than 0';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const updatedUser = {
        ...currentUser,
        name: name.trim(),
        nameBn: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        area,
        address: address.trim(),
      };

      // Call backend
      if (isTechnician && techProfile) {
        await api.updateTechnicianProfile(techProfile.id, {
          name: name.trim(),
          phone: phone.trim(),
          hourlyRate,
          experienceYears,
          bio: bio.trim(),
        });
      } else {
        await api.updateUserProfile(currentUser.id, updatedUser);
      }

      // Update in AppContext
      loginUser(updatedUser);

      showToast(
        'Profile Updated',
        'Your profile details have been saved successfully.',
        'success'
      );

      setIsSubmitting(false);
      onUpdated();
      onClose();
    } catch (err) {
      setIsSubmitting(false);
      showToast('Error', 'Failed to update profile. Please try again.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 pb-6 border-b border-slate-200">
          <InitialsAvatar name={name || currentUser.name} size="lg" />
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Edit Profile Details
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentUser.role.toUpperCase()} ACCOUNT · {currentUser.id}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pt-6 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              className={`w-full p-3 bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                errors.name ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'
              }`}
            />
            {errors.name && (
              <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone (11 Digits)
              </label>
              <input
                type="tel"
                value={phone}
                maxLength={11}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors({ ...errors, phone: '' });
                }}
                className={`w-full p-3 font-mono bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.phone ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'
                }`}
              />
              {errors.phone && (
                <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dhaka Area
              </label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full p-3 bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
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
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Address (Street / Building)
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-3 bg-white border border-slate-300 rounded-xl text-slate-900"
              placeholder="e.g. House 24, Flat 4B, Road 7/A"
            />
          </div>

          {/* Technician Specific rate & bio */}
          {isTechnician && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hourly Rate (৳ BDT)
                  </label>
                  <input
                    type="number"
                    step={50}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number(e.target.value))}
                    className="w-full p-3 font-mono font-bold text-blue-700 bg-white border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full p-3 font-mono bg-white border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  About Your Experience
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl text-slate-900"
                />
              </div>
            </>
          )}

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
