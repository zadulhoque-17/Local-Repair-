import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DHAKA_AREAS } from '../data/initialData';
import { ShieldCheck, ArrowRight, Calculator, CheckCircle2 } from 'lucide-react';
import heroTechImg from '../assets/images/hero_technician_repair_1794425281049.jpg';

interface HeroSectionProps {
  onStartBooking: () => void;
  onExploreDirectory: () => void;
  onTechnicianJoin: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartBooking,
  onExploreDirectory,
}) => {
  const { services, language } = useApp();
  const isBn = language === 'bn';

  const [selectedServiceId, setSelectedServiceId] = useState(services[0].id);
  const [selectedArea, setSelectedArea] = useState(DHAKA_AREAS[0]);

  const activeService = services.find((s) => s.id === selectedServiceId) || services[0];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/70 to-emerald-50/40 pt-8 sm:pt-12 pb-12 sm:pb-16 border-b border-slate-200">
      {/* Subtle ambient background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-blue-200/35 to-emerald-200/25 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Value proposition */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/90 border border-blue-200 text-blue-800 rounded-full text-xs sm:text-sm font-bold shadow-xs self-start">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                {isBn
                  ? 'ঢাকায় এনআইডি ও দক্ষতা যাচাইকৃত রিপেয়ার মার্কেটপ্লেস'
                  : 'NID & Trade-Verified Repair Marketplace in Dhaka'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.14] text-balance">
              {isBn ? 'বিশ্বস্ত এসি ও ইলেকট্রিক্যাল মেরামত, ' : 'Reliable AC & Electrical Repair, '}
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-emerald-600 bg-clip-text text-transparent">
                {isBn ? '১০০% স্বচ্ছ ও নির্ধারিত মূল্যে।' : 'With 100% Upfront Pricing.'}
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-xl leading-relaxed">
              {isBn
                ? 'অযাচাইকৃত কারিগর ও অতিরিক্ত খরচের দুশ্চিন্তা ছাড়ুন। মাত্র ৩টি সহজ ধাপে স্বচ্ছ রেট কার্ড দেখে এনআইডি-ভেরিফায়েড ইলেকট্রিশিয়ান ও এসি টেকনিশিয়ান বুক করুন।'
                : 'Say goodbye to unverified informal technicians and surprise fees. Book background-checked electricians and AC experts with transparent rate cards in 3 simple steps.'}
            </p>

            {/* Clear Primary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <button
                onClick={onStartBooking}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 sm:py-4 text-sm sm:text-base font-extrabold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:-translate-y-0.5 active:scale-[0.99] rounded-2xl shadow-lg shadow-blue-600/25 transition-all duration-200 cursor-pointer"
              >
                <span>{isBn ? '৩ ধাপে মেরামত বুক করুন' : 'Book Repair in 3 Steps'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={onExploreDirectory}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 text-sm sm:text-base font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 hover:-translate-y-0.5 rounded-2xl shadow-xs transition-all duration-200 cursor-pointer"
              >
                <span>{isBn ? 'ভেরিফায়েড টেকনিশিয়ান দেখুন' : 'Browse Verified Techs'}</span>
              </button>
            </div>

            {/* Clean unboxed reassurance line */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-3 border-t border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{isBn ? 'কোনো গোপন চার্জ নেই' : 'No Hidden Charges'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{isBn ? 'বিকাশ, নগদ ও ক্যাশ' : 'bKash, Nagad & Cash'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{isBn ? 'কাজ যাচাইয়ের পর পেমেন্ট' : 'Pay After Inspection'}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Theme-authentic Dhaka Verified Technician Photography */}
          <div className="lg:col-span-6 flex">
            <div className="group relative w-full min-h-[260px] sm:min-h-[340px] lg:min-h-[400px] rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900">
              <img
                src={heroTechImg}
                alt="Verified Bangladeshi AC technician inspecting a split air conditioner with a homeowner in Dhaka"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/20 to-transparent" />

              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/70 backdrop-blur-xs px-2.5 py-1 rounded-full border border-emerald-400/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isBn ? 'ভেরিফায়েড ঢাকা ফিল্ড টিম' : 'Verified Dhaka Field Team'}</span>
                  </span>
                  <p className="text-white font-extrabold text-base sm:text-lg mt-2 leading-snug">
                    {isBn
                      ? 'এনআইডি-যাচাইকৃত দক্ষ কারিগর ও নির্ভরযোগ্য সেবা'
                      : 'NID-Checked Specialists & Uniformed Home Visits'}
                  </p>
                </div>

                <div className="bg-white/95 backdrop-blur-xs rounded-2xl px-3.5 py-2 text-slate-900 shadow-md self-start sm:self-auto shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    {isBn ? 'সাধারণ ভিজিট' : 'Standard Visit'}
                  </span>
                  <span className="text-sm font-black text-blue-700 font-mono tabular-nums">
                    {isBn ? '৳৩০০ টাকা থেকে শুরু' : 'From ৳300 BDT'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Responsive Instant Price Estimator Bar */}
        <div className="mt-8 sm:mt-10 bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 shadow-lg p-5 sm:p-6 hover:shadow-xl transition-all duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white flex items-center justify-center shadow-xs">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {isBn ? 'তাৎক্ষণিক মূল্য অনুমান ক্যালকুলেটর' : 'Instant Price Estimator'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {isBn
                    ? 'বুকিং নিশ্চিত করার আগেই ঢাকার নির্ধারিত খরচের সীমা দেখে নিন'
                    : 'Check transparent Dhaka rate ranges before confirming any visit'}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-auto">
              {isBn ? 'অতিরিক্ত বিলমুক্ত নিশ্চয়তা' : 'Zero Overcharging Guarantee'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {isBn ? 'প্রয়োজনীয় সার্ভিস নির্বাচন করুন' : 'Select Service Need'}
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-3 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {isBn && s.titleBn ? s.titleBn : s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {isBn ? 'ঢাকার এলাকা' : 'Dhaka Area'}
              </label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-3 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {DHAKA_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 bg-gradient-to-r from-blue-50 to-slate-50 rounded-2xl px-4 py-2.5 border border-blue-200/80">
              <span className="text-[11px] font-semibold text-slate-500 block">
                {isBn
                  ? `নির্ধারিত শ্রম ও পরিদর্শন (${activeService.turnaroundTimeBn || activeService.turnaroundTime})`
                  : `Upfront Labor & Inspection (${activeService.turnaroundTime})`}
              </span>
              <span className="text-xl sm:text-2xl font-black text-blue-700 font-mono tabular-nums">
                ৳{activeService.minPrice} - ৳{activeService.maxPrice}{' '}
                <span className="text-xs font-semibold text-slate-500">{isBn ? 'টাকা' : 'BDT'}</span>
              </span>
            </div>

            <div className="md:col-span-2">
              <button
                onClick={onStartBooking}
                className="w-full py-3.5 px-4 text-sm font-extrabold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:-translate-y-0.5 rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{isBn ? 'বুক করুন' : 'Book Rate'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

