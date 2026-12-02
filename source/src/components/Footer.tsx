import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, PhoneCall, Lock, Wrench } from 'lucide-react';

interface FooterProps {
  onOpenAdminAuth: () => void;
  onOpenTechRegister: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdminAuth, onOpenTechRegister }) => {
  const { setActiveTab, language } = useApp();
  const isBn = language === 'bn';

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow-sm">
                LR
              </span>
              <span className="text-xl font-extrabold text-white tracking-tight">
                LocalRepair
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              {isBn
                ? 'ঢাকার নির্ভরযোগ্য অন-ডিমান্ড বাসা ও অফিস মেরামত মার্কেটপ্লেস। স্বচ্ছ অগ্রিম মূল্য এবং এনআইডি যাচাইকৃত টেকনিশিয়ান।'
                : 'Verified on-demand home & office repair marketplace in Dhaka. Built with transparent upfront pricing and background-checked technicians.'}
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isBn ? 'এনআইডি ও পুলিশ ভেরিফায়েড টেকনিশিয়ান' : 'NID & Police Checked Technicians'}</span>
            </div>
          </div>

          {/* Service Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              {isBn ? 'ভেরিফায়েড সার্ভিসসমূহ' : 'Verified Services'}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors cursor-pointer">
                  {isBn ? 'এসি মাস্টার জেট কেমিক্যাল ওয়াশ' : 'AC Master Jet Chemical Wash'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors cursor-pointer">
                  {isBn ? 'এসি গ্যাস রিফিল ও লিক মেরামত' : 'AC Gas Refill & Leak Fix'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors cursor-pointer">
                  {isBn ? 'সার্কিট ব্রেকার ও ডিবি বক্স' : 'Circuit Breaker & DB Box'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors cursor-pointer">
                  {isBn ? 'সম্পূর্ণ বাসা ওয়্যারিং চেক' : 'Full House Wiring Inspection'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors cursor-pointer">
                  {isBn ? 'আইপিএস সেটআপ ও সিলিং ফ্যান' : 'IPS Setup & Ceiling Fan Fitting'}
                </button>
              </li>
            </ul>
          </div>

          {/* Dhaka Areas */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              {isBn ? 'ঢাকায় সার্ভিস এলাকা' : 'Coverage in Dhaka'}
            </h4>
            <p className="text-slate-400 leading-relaxed text-xs">
              {isBn
                ? 'ধানমন্ডি · গুলশান ১ ও ২ · বনানী · উত্তরা (সেক্টর ১-১৪) · মিরপুর (১-১৪) · মোহাম্মদপুর · বসুন্ধরা আবাসিক · বাড্ডা ও রামপুরা · বারিধারা ডিওএইচএস · মতিঝিল'
                : 'Dhanmondi · Gulshan 1 & 2 · Banani · Uttara (Sectors 1-14) · Mirpur (1-14) · Mohammadpur · Bashundhara R/A · Badda & Rampura · Baridhara DOHS · Motijheel'}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800">
              <button
                onClick={onOpenTechRegister}
                className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-bold hover:text-emerald-300 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{isBn ? 'ভেরিফায়েড টেকনিশিয়ান হিসেবে যোগ দিন →' : 'Join as a Verified Technician →'}</span>
              </button>
            </div>
          </div>

          {/* Customer Support & HQ */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              {isBn ? 'গ্রাহক সহায়তা ও অফিস' : 'Customer Support & HQ'}
            </h4>
            <div className="space-y-2 text-xs">
              <a
                href="tel:01700000000"
                className="inline-flex items-center gap-2 text-emerald-400 font-bold text-sm hover:underline"
              >
                <PhoneCall className="w-4 h-4" />
                <span>01700-000000 ({isBn ? 'হেল্পলাইন' : 'Helpline'})</span>
              </a>
              <p className="text-slate-400">support@localrepair.com.bd</p>
              <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-800 space-y-0.5">
                <p>{isBn ? 'লোকালরিপেয়ার টেকনোলজিস বিডি' : 'LocalRepair Technologies BD'}</p>
                <p>{isBn ? 'বাড়ি ১৪, রোড ১১, বনানী, ঢাকা ১২১৩' : 'House 14, Road 11, Banani, Dhaka 1213'}</p>
                <p>{isBn ? 'দৈনিক সেবা: সকাল ৮:০০ – রাত ১০:০০' : 'Daily Operations: 8:00 AM – 10:00 PM'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar with discreet staff access */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            {isBn
              ? '© ২০২৬ লোকালরিপেয়ার বাংলাদেশ। সর্বস্বত্ব সংরক্ষিত।'
              : '© 2026 LocalRepair Bangladesh. All rights reserved.'}
          </p>

          <div className="flex items-center gap-6">
            <span>{isBn ? 'বিকাশ ও নগদ সংযুক্ত' : 'bKash & Nagad Integrated'}</span>
            <span aria-hidden="true">·</span>
            {/* Dedicated discrete pathway for Admin Access */}
            <button
              onClick={onOpenAdminAuth}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isBn ? 'স্টাফ ও এডমিন লগইন' : 'Platform Staff & Admin Login'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
