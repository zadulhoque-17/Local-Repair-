import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Technician } from '../types';
import { DHAKA_AREAS } from '../data/initialData';
import { TechnicianProfileModal } from './TechnicianProfileModal';
import { InitialsAvatar } from './InitialsAvatar';
import { ShieldCheck, Star, MapPin, Award, CheckCircle2, Search, ArrowRight, UserCheck } from 'lucide-react';

interface TechnicianDirectoryProps {
  onDirectBook: (technician: Technician) => void;
}

export const TechnicianDirectory: React.FC<TechnicianDirectoryProps> = ({ onDirectBook }) => {
  const { technicians, language } = useApp();
  const isBn = language === 'bn';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalTech, setActiveModalTech] = useState<Technician | null>(null);

  // Only display verified technicians in public directory
  const verifiedTechnicians = technicians.filter((t) => t.verificationStatus === 'verified');

  const filteredTechnicians = verifiedTechnicians.filter((tech) => {
    if (selectedCategory !== 'all' && tech.primaryCategory !== selectedCategory) {
      return false;
    }
    if (selectedArea !== 'all' && !tech.areasServed.includes(selectedArea)) {
      return false;
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName =
        tech.name.toLowerCase().includes(q) ||
        (tech.nameBn ? tech.nameBn.toLowerCase().includes(q) : false);
      const matchSpecialty =
        tech.specialties.some((s) => s.toLowerCase().includes(q)) ||
        (tech.specialtiesBn ? tech.specialtiesBn.some((s) => s.toLowerCase().includes(q)) : false);
      if (!matchName && !matchSpecialty) return false;
    }
    return true;
  });

  return (
    <section className="py-12 bg-slate-50 min-h-[600px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{isBn ? 'এডমিন যাচাইকৃত প্রোফাইল' : 'Admin Verified Profiles'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isBn ? 'ভেরিফায়েড টেকনিশিয়ান ডিরেক্টরি' : 'Verified Technician Directory'}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              {isBn
                ? 'ব্যাকগ্রাউন্ড-যাচাইকৃত পেশাদারদের রেটিং, স্বচ্ছ ঘণ্টার রেট এবং সম্পন্ন কাজের ইতিহাস দেখুন।'
                : 'Browse background-verified professionals with verified ratings, transparent hourly rates, and completed service history.'}
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs self-start md:self-auto text-xs font-medium text-slate-700">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>
              <strong>{verifiedTechnicians.length}</strong>{' '}
              {isBn ? 'জন সক্রিয় ভেরিফায়েড টেকনিশিয়ান' : 'Active Verified Technicians'}
            </span>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm mb-8 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'নাম বা দক্ষতা দিয়ে খুঁজুন (যেমন: ইনভার্টার এসি, ডিবি বক্স)...'
                    : 'Search by name or specialty (e.g. Inverter AC, DB Box)...'
                }
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category Filter */}
            <div className="sm:col-span-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full py-2 px-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="all">{isBn ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
                <option value="ac">{isBn ? 'এসি ও কুলিং' : 'Air Conditioning'}</option>
                <option value="electrical">{isBn ? 'ইলেকট্রিক্যাল ও ওয়্যারিং' : 'Electrical & Wiring'}</option>
                <option value="appliances">{isBn ? 'হোম অ্যাপ্লায়েন্স' : 'Home Appliances'}</option>
              </select>
            </div>

            {/* Dhaka Area Filter */}
            <div className="sm:col-span-3">
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full py-2 px-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="all">{isBn ? 'সকল ঢাকা এলাকা' : 'All Dhaka Areas'}</option>
                {DHAKA_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Technicians Grid */}
        {filteredTechnicians.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-lg mx-auto">
            <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              {isBn ? 'আপনার ফিল্টারের সাথে কোনো টেকনিশিয়ান মেলেনি' : 'No technicians match your filter'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isBn
                ? 'অনুসন্ধান শব্দ বা এলাকা নির্বাচন রিসেট করে আবার চেষ্টা করুন।'
                : 'Try resetting your search query or area selection.'}
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedArea('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              {isBn ? 'সব ফিল্টার রিসেট করুন' : 'Reset All Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTechnicians.map((tech) => (
              <div
                key={tech.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <InitialsAvatar name={tech.name} size="md" className="rounded-2xl" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-extrabold text-slate-900 text-base">
                            {isBn && tech.nameBn ? tech.nameBn : tech.name}
                          </h3>
                          <ShieldCheck
                            className="w-4 h-4 text-emerald-600 shrink-0"
                            aria-label={isBn ? 'এনআইডি যাচাইকৃত' : 'NID Verified'}
                          />
                        </div>
                        <p className="text-xs text-slate-500 font-medium">
                          {tech.primaryCategory === 'ac'
                            ? isBn ? 'এসি ও কুলিং বিশেষজ্ঞ' : 'AC & Cooling Specialist'
                            : tech.primaryCategory === 'electrical'
                            ? isBn ? 'সার্টিফায়েড ইলেকট্রিশিয়ান' : 'Certified Electrician'
                            : isBn ? 'অ্যাপ্লায়েন্স টেকনিশিয়ান' : 'Appliances Technician'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg text-xs font-bold text-amber-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{tech.rating > 0 ? tech.rating : '5.0'}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                    {isBn && tech.bioBn ? tech.bioBn : tech.bio}
                  </p>

                  {/* Specialties Pills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(isBn && tech.specialtiesBn?.length ? tech.specialtiesBn : tech.specialties)
                      .slice(0, 3)
                      .map((spec, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                        >
                          {spec}
                        </span>
                      ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-slate-500">{isBn ? 'ঘণ্টার রেট:' : 'Hourly Rate:'}</span>
                    <span className="text-base font-extrabold text-blue-700 font-mono">
                      ৳{tech.hourlyRate}{' '}
                      <span className="text-[10px] font-normal text-slate-400">
                        {isBn ? 'টাকা/ঘণ্টা' : 'BDT/hr'}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setActiveModalTech(tech)}
                      className="w-full py-2 px-3 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      {isBn ? 'প্রোফাইল দেখুন' : 'View Profile'}
                    </button>
                    <button
                      onClick={() => onDirectBook(tech)}
                      className="w-full py-2 px-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm shadow-blue-500/20 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>{isBn ? 'সরাসরি বুক করুন' : 'Direct Book'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeModalTech && (
        <TechnicianProfileModal
          technician={activeModalTech}
          onClose={() => setActiveModalTech(null)}
          onBookNow={(t: Technician) => {
            setActiveModalTech(null);
            onDirectBook(t);
          }}
        />
      )}
    </section>
  );
};
