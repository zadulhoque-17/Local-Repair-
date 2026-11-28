/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServiceCatalog } from './components/ServiceCatalog';
import { TechnicianDirectory } from './components/TechnicianDirectory';
import { CustomerBookingWizard } from './components/CustomerBookingWizard';
import { TechnicianPortalView } from './components/TechnicianPortalView';
import { MyBookingsView } from './components/MyBookingsView';
import { AdminVerificationPanel } from './components/AdminVerificationPanel';
import { AuthModal } from './components/AuthModal';
import { ProfileEditModal } from './components/ProfileEditModal';
import { ToastContainer } from './components/Toast';
import { Footer } from './components/Footer';
import { Technician, ServiceItem } from './types';
import customerTrustImg from './assets/images/bangladesh_customer_trust_1794425282271.jpg';
import electricalPanelImg from './assets/images/electrical_db_box_1794425281898.jpg';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  PhoneCall,
  UserCheck,
  Star,
  Wrench,
  PlusCircle,
  HelpCircle,
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, showToast, language } = useApp();
  const isBn = language === 'bn';

  // Auth modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authRole, setAuthRole] = useState<'customer' | 'technician' | 'admin'>('customer');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Customer booking wizard state
  const [isBookingWizardOpen, setIsBookingWizardOpen] = useState(false);

  // Profile edit modal state
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);

  const handleOpenAuth = (role: 'customer' | 'technician' | 'admin' = 'customer', mode: 'login' | 'register' = 'login') => {
    setAuthRole(role);
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleStartBooking = () => {
    if (currentUser.id === 'guest') {
      showToast(
        isBn ? 'সাইন ইন প্রয়োজন' : 'Sign In Required',
        isBn
          ? 'ভেরিফায়েড টেকনিশিয়ান বুক করতে অনুগ্রহ করে সাইন ইন বা নিবন্ধন করুন।'
          : 'Please sign in or register to book a verified technician.',
        'info'
      );
      handleOpenAuth('customer', 'login');
      return;
    }
    setIsBookingWizardOpen(true);
  };

  const handleNavigate = (tab: string) => {
    setIsBookingWizardOpen(false);
    setIsProfileEditOpen(false);
    setIsAuthModalOpen(false);
    setActiveTab(tab as any);
  };

  const handleLogoutReset = () => {
    setIsBookingWizardOpen(false);
    setIsProfileEditOpen(false);
    setIsAuthModalOpen(false);
    setActiveTab('home');
  };

  const handleAuthSuccess = (role: string) => {
    if (role === 'admin') {
      setActiveTab('admin');
    } else if (role === 'technician') {
      setActiveTab('post-job');
    } else {
      setActiveTab('home');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased selection:bg-blue-100 selection:text-blue-900 w-full max-w-full overflow-x-hidden">
      {/* 1. Clean, uncluttered Navigation Bar */}
      <Navbar
        onOpenAuth={handleOpenAuth}
        onOpenBookingWizard={handleStartBooking}
        onOpenProfileEdit={() => setIsProfileEditOpen(true)}
        onNavigate={handleNavigate}
        onLogout={handleLogoutReset}
      />

      {/* 2. Step-by-Step Customer Booking Wizard (Overlay when active) */}
      {isBookingWizardOpen ? (
        <main className="flex-1 py-6 bg-slate-100 w-full max-w-full overflow-x-hidden">
          <CustomerBookingWizard
            onFinish={(id) => {
              setIsBookingWizardOpen(false);
              setActiveTab('my-bookings');
            }}
            onCancel={() => setIsBookingWizardOpen(false)}
          />
        </main>
      ) : (
        /* Standard View Routing */
        <main className="flex-1 w-full max-w-full overflow-x-hidden">
          {/* A. If Technician Logged In -> Dedicated Technician Portal */}
          {currentUser.role === 'technician' && activeTab === 'post-job' && (
            <TechnicianPortalView />
          )}

          {/* B. If Admin Logged In -> Dedicated Admin Verification Panel */}
          {currentUser.role === 'admin' && activeTab === 'admin' && (
            <AdminVerificationPanel />
          )}

          {/* C. Customer Bookings / Invoices View */}
          {activeTab === 'my-bookings' && (
            <MyBookingsView
              onOpenAuth={handleOpenAuth}
              onStartBooking={handleStartBooking}
            />
          )}

          {/* D. Public Technician Directory */}
          {activeTab === 'directory' && (
            <TechnicianDirectory
              onDirectBook={(tech) => {
                handleStartBooking();
              }}
            />
          )}

          {/* E. Home Landing View */}
          {activeTab === 'home' && (
            <div>
              {/* Hero with Upfront Price Estimator */}
              <HeroSection
                onStartBooking={handleStartBooking}
                onExploreDirectory={() => handleNavigate('directory')}
                onTechnicianJoin={() => handleOpenAuth('technician', 'register')}
              />

              {/* Standard Service Catalog with Transparent Pricing */}
              <ServiceCatalog
                onSelectServiceToBook={(s) => {
                  handleStartBooking();
                }}
              />

              {/* Step-by-Step Practical Customer Process */}
              <section className="py-14 sm:py-16 bg-gradient-to-b from-slate-50 via-white to-blue-50/40 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                      {isBn ? 'লোকালরিপেয়ার কীভাবে কাজ করে' : 'How LocalRepair Works'}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                      {isBn ? '৩টি সহজ ধাপে নির্ভরযোগ্য মেরামত সেবা' : 'Simple, Reliable Repairs in 3 Easy Steps'}
                    </h2>
                    <p className="text-sm text-slate-600 mt-2">
                      {isBn
                        ? 'ঢাকার স্বচ্ছ বাজারমূল্য, যাচাইকৃত টেকনিশিয়ানের উপস্থিতি এবং মানসম্মত কাজের নিশ্চয়তা।'
                        : 'Transparent Dhaka market pricing, verified technician arrival, and guaranteed work completion.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                    {/* Step 1 */}
                    <div className="group bg-gradient-to-b from-white to-blue-50/30 p-7 rounded-3xl border border-slate-200 hover:border-blue-300 flex flex-col justify-between shadow-xs hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white font-extrabold flex items-center justify-center text-xl mb-5 shadow-md shadow-blue-600/20 group-hover:scale-110 transition-transform duration-300">
                          1
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                          {isBn ? '১. সার্ভিস বাছাই ও রেট দেখুন' : '1. Select Service & Check Rate'}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {isBn
                            ? 'প্রয়োজনীয় মেরামত ক্যাটাগরি নির্বাচন করুন এবং বুকিংয়ের আগেই ঢাকার নির্ধারিত মূল্য তালিকা দেখে নিন।'
                            : 'Choose the repair category and inspect standard Dhaka market rates upfront before booking.'}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-200/80 text-xs font-semibold text-blue-700">
                        {isBn ? '✓ স্বচ্ছ পূর্বনির্ধারিত মূল্যসীমা' : '✓ Guaranteed Upfront Range'}
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="group bg-gradient-to-b from-white to-emerald-50/30 p-7 rounded-3xl border border-slate-200 hover:border-emerald-300 flex flex-col justify-between shadow-xs hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 text-white font-extrabold flex items-center justify-center text-xl mb-5 shadow-md shadow-emerald-600/20 group-hover:scale-110 transition-transform duration-300">
                          2
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                          {isBn ? '২. যাচাইকৃত উপস্থিতি ও পরিদর্শন' : '2. Verified Arrival & Inspection'}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {isBn
                            ? 'এডমিন কর্তৃক যাচাইকৃত টেকনিশিয়ান নিরাপদ টুলসসহ আপনার নির্ধারিত সময়েই পৌঁছে যাবেন।'
                            : 'Admin-inspected technician arrives on your scheduled slot with insulated tools.'}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-200/80 text-xs font-semibold text-emerald-700">
                        {isBn ? '✓ এনআইডি ও দক্ষতা যাচাইকৃত' : '✓ NID & Skill Verified'}
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="group bg-gradient-to-b from-white to-purple-50/30 p-7 rounded-3xl border border-slate-200 hover:border-purple-300 flex flex-col justify-between shadow-xs hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-extrabold flex items-center justify-center text-xl mb-5 shadow-md shadow-purple-600/20 group-hover:scale-110 transition-transform duration-300">
                          3
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                          {isBn ? '৩. কাজ যাচাই, পেমেন্ট ও ডিজিটাল রসিদ' : '3. Inspect, Pay & Digital Receipt'}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {isBn
                            ? 'সন্তুষ্ট হলে বিকাশ, নগদ, কার্ড বা ক্যাশে পেমেন্ট করুন এবং প্রিন্টযোগ্য অফিশিয়াল ইনভয়েস পান।'
                            : 'Pay only when satisfied via bKash, Nagad, Card or Cash. Receive an official printable invoice.'}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-200/80 text-xs font-semibold text-purple-700">
                        {isBn ? '✓ বিকাশ, নগদ ও ক্যাশ অন সার্ভিস' : '✓ bKash, Nagad & Cash on Service'}
                      </div>
                    </div>
                  </div>

                  {/* Verified Dhaka Field Standards Showcase (2 Theme-Authentic Photos) */}
                  <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    <div className="group relative rounded-3xl overflow-hidden border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-slate-800 to-blue-950 aspect-[16/10]">
                      <img
                        src={customerTrustImg}
                        alt="Verified technician presenting transparent digital job summary to a Dhaka homeowner"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-200 bg-blue-950/70 px-2.5 py-0.5 rounded-full border border-blue-400/30">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isBn ? 'জবাবদিহিতামূলক হোম ভিজিট' : 'Accountable Home Visits'}</span>
                        </span>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white mt-2">
                          {isBn
                            ? 'স্বচ্ছ কাজের হিসাব ও ডিজিটাল ইনভয়েস'
                            : 'Transparent Job Sign-Off & Digital Invoices'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-200 mt-1">
                          {isBn
                            ? 'প্রতিটি সম্পন্ন মেরামতে থাকে বিস্তারিত বিলের হিসাব ও দ্বিমুখী ভেরিফায়েড রেটিং।'
                            : 'Every completed repair includes itemized pricing and verified two-way customer ratings.'}
                        </p>
                      </div>
                    </div>

                    <div className="group relative rounded-3xl overflow-hidden border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-slate-800 to-emerald-950 aspect-[16/10]">
                      <img
                        src={electricalPanelImg}
                        alt="Certified electrician testing a residential circuit breaker DB box with a digital multimeter"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200 bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{isBn ? 'সর্বোচ্চ নিরাপত্তা মানদণ্ড' : 'Safety-First Standards'}</span>
                        </span>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white mt-2">
                          {isBn
                            ? 'আধুনিক যন্ত্রপাতি ও সনদপ্রাপ্ত দক্ষতা'
                            : 'Diagnostic Tools & Trade-Certified Precision'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-200 mt-1">
                          {isBn
                            ? 'ডিবি বক্স সেফটি অডিট, এসি জেট ওয়াশ ও যন্ত্রপাতি মেরামতে প্রশিক্ষিত কারিগর।'
                            : 'Qualified technicians equipped for DB box safety audits, AC jet washing, and appliance repairs.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Call to action for Technicians Banner */}
              <section className="py-14 bg-gradient-to-r from-slate-900 via-blue-950 to-emerald-950 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="space-y-2 max-w-xl text-center md:text-left">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      {isBn
                        ? 'ঢাকার দক্ষ ইলেকট্রিশিয়ান ও এসি টেকনিশিয়ানদের জন্য'
                        : 'For Skilled Electricians & AC Technicians in Dhaka'}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold">
                      {isBn
                        ? 'মধ্যস্থতাকারী বা কমিশন ছাড়াই আপনার কাজের পরিধি বাড়ান'
                        : 'Grow Your Client Base Without Middlemen or Commissions'}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {isBn
                        ? 'আপনার জাতীয় পরিচয়পত্র ও ট্রেড সার্টিফিকেট জমা দিন। প্ল্যাটফর্ম এডমিনের ভেরিফিকেশন পেয়ে নিয়মিত কাজ শুরু করুন।'
                        : 'Submit your National ID and vocational trade certificate. Get verified by our platform administration and earn steady jobs.'}
                    </p>
                  </div>

                  <button
                    onClick={() => handleOpenAuth('technician', 'register')}
                    className="px-8 py-4 text-sm font-extrabold text-slate-900 bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 hover:-translate-y-0.5 rounded-2xl shadow-lg transition-all duration-200 shrink-0 cursor-pointer"
                  >
                    {isBn ? 'টেকনিশিয়ান হিসেবে নিবন্ধন করুন →' : 'Register as a Technician →'}
                  </button>
                </div>
              </section>
            </div>
          )}
        </main>
      )}

      {/* Auth Modal (Customer, Technician, Admin separate access) */}
      {isAuthModalOpen && (
        <AuthModal
          initialRole={authRole}
          initialMode={authMode}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* Profile Edit Modal */}
      {isProfileEditOpen && (
        <ProfileEditModal
          onClose={() => setIsProfileEditOpen(false)}
          onUpdated={() => {}}
        />
      )}

      {/* Floating Notifications */}
      <ToastContainer />

      {/* Footer with Discreet Staff & Admin Access */}
      <Footer
        onOpenAdminAuth={() => handleOpenAuth('admin', 'login')}
        onOpenTechRegister={() => handleOpenAuth('technician', 'register')}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
