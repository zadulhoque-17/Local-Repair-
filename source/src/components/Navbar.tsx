import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InitialsAvatar } from './InitialsAvatar';
import { NotificationDropdown } from './NotificationDropdown';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ShieldCheck, LogOut, Wrench, Calendar, PlusCircle, Menu, X, Home, Users } from 'lucide-react';

interface NavbarProps {
  onOpenAuth: (role?: 'customer' | 'technician' | 'admin', mode?: 'login' | 'register') => void;
  onOpenBookingWizard: () => void;
  onOpenProfileEdit?: () => void;
  onNavigate?: (tab: string) => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenBookingWizard,
  onOpenProfileEdit,
  onNavigate,
  onLogout,
}) => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    logoutUser,
    bookings,
    technicians,
    showToast,
    language,
  } = useApp();

  const isBn = language === 'bn';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLoggedIn = currentUser.id !== 'guest';

  // Count active pending bookings strictly for this specific user
  const pendingBookingsCount = bookings.filter((b) => {
    if (!isLoggedIn) return false;
    if (currentUser.role === 'admin') {
      return b.status !== 'completed' && b.status !== 'cancelled';
    }
    if (currentUser.role === 'technician') {
      return (
        (b.technicianId === currentUser.id || (currentUser.phone && b.technicianPhone === currentUser.phone)) &&
        b.status !== 'completed' &&
        b.status !== 'cancelled'
      );
    }
    const isMy =
      b.customerId === currentUser.id ||
      (currentUser.phone && b.customerPhone === currentUser.phone) ||
      (b.customerName && currentUser.name && b.customerName.toLowerCase() === currentUser.name.toLowerCase());
    return isMy && b.status !== 'completed' && b.status !== 'cancelled';
  }).length;

  const pendingVerificationsCount = technicians.filter(
    (t) => t.verificationStatus === 'pending'
  ).length;

  const handleTabClick = (tab: string) => {
    setIsMobileMenuOpen(false);
    setActiveTab(tab as any);
    if (onNavigate) {
      onNavigate(tab);
    }
  };

  const handleBookServiceClick = () => {
    setIsMobileMenuOpen(false);
    if (!isLoggedIn) {
      showToast(
        isBn ? 'অ্যাকাউন্ট প্রয়োজন' : 'Account Required',
        isBn
          ? 'ভেরিফায়েড টেকনিশিয়ান বুক করতে অনুগ্রহ করে সাইন ইন বা রেজিস্টার করুন।'
          : 'Please sign in or create a customer account to book a technician.',
        'info'
      );
      onOpenAuth('customer', 'login');
      return;
    }
    onOpenBookingWizard();
  };

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    logoutUser();
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 shadow-xs w-full max-w-full overflow-x-clip">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between gap-2 sm:gap-6 h-16 sm:h-18 min-w-0">
          {/* Brand Wordmark Zone */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              onClick={() => handleTabClick('home')}
              className="flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white font-extrabold flex items-center justify-center text-base sm:text-lg shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
                LR
              </div>
              <div>
                <span className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                  LocalRepair
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                  {isBn ? 'ঢাকা ভেরিফায়েড রিপেয়ার মার্কেটপ্লেস' : 'Dhaka Verified Repair Marketplace'}
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-3 lg:gap-5 text-sm font-semibold text-slate-600 shrink-0">
            {/* If Customer or Guest */}
            {currentUser.role === 'customer' && (
              <>
                <button
                  onClick={() => handleTabClick('home')}
                  className={`hover:text-blue-600 transition-colors whitespace-nowrap py-1 cursor-pointer ${
                    activeTab === 'home' ? 'text-blue-600 font-bold border-b-2 border-blue-600' : ''
                  }`}
                >
                  {isBn ? 'হোম' : 'Home'}
                </button>

                <button
                  onClick={handleBookServiceClick}
                  className="hover:text-blue-600 transition-colors whitespace-nowrap py-1 text-blue-600 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-blue-600" />
                  <span>{isBn ? 'সার্ভিস বুক করুন' : 'Book a Service'}</span>
                </button>

                <button
                  onClick={() => handleTabClick('directory')}
                  className={`hover:text-blue-600 transition-colors whitespace-nowrap py-1 cursor-pointer ${
                    activeTab === 'directory' ? 'text-blue-600 font-bold border-b-2 border-blue-600' : ''
                  }`}
                >
                  {isBn ? 'ভেরিফায়েড টেকনিশিয়ান' : 'Verified Technicians'}
                </button>

                {isLoggedIn && (
                  <button
                    onClick={() => handleTabClick('my-bookings')}
                    className={`hover:text-blue-600 transition-colors whitespace-nowrap py-1 flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'my-bookings' ? 'text-blue-600 font-bold border-b-2 border-blue-600' : ''
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{isBn ? 'আমার বুকিং ও কোট' : 'My Bookings & Quotes'}</span>
                    {pendingBookingsCount > 0 && (
                      <span className="text-[11px] font-mono px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded-full font-bold">
                        {pendingBookingsCount}
                      </span>
                    )}
                  </button>
                )}

                {!isLoggedIn && (
                  <button
                    onClick={() => onOpenAuth('technician', 'register')}
                    className="hover:text-emerald-700 text-emerald-600 transition-colors whitespace-nowrap py-1 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>{isBn ? 'টেকনিশিয়ান হিসেবে যোগ দিন' : 'Join as Technician'}</span>
                  </button>
                )}
              </>
            )}

            {/* If Technician */}
            {currentUser.role === 'technician' && (
              <>
                <button
                  onClick={() => handleTabClick('post-job')}
                  className={`hover:text-blue-600 transition-colors whitespace-nowrap py-1 flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'post-job' ? 'text-blue-600 font-bold border-b-2 border-blue-600' : ''
                  }`}
                >
                  <Wrench className="w-4 h-4 text-emerald-600" />
                  <span>{isBn ? 'কাজের অফার ও কোটেশন' : 'Available Jobs & Quotes'}</span>
                </button>

                <button
                  onClick={() => handleTabClick('my-bookings')}
                  className={`hover:text-blue-600 transition-colors whitespace-nowrap py-1 cursor-pointer ${
                    activeTab === 'my-bookings' ? 'text-blue-600 font-bold border-b-2 border-blue-600' : ''
                  }`}
                >
                  {isBn ? 'আমার নির্ধারিত অর্ডার' : 'My Assigned Orders'}
                </button>

                <button
                  onClick={() => handleTabClick('home')}
                  className={`hover:text-blue-600 transition-colors whitespace-nowrap py-1 cursor-pointer ${
                    activeTab === 'home' ? 'text-blue-600 font-bold border-b-2 border-blue-600' : ''
                  }`}
                >
                  {isBn ? 'রেট কার্ড' : 'Rate Card'}
                </button>
              </>
            )}

            {/* If Admin */}
            {currentUser.role === 'admin' && (
              <>
                <button
                  onClick={() => handleTabClick('admin')}
                  className={`hover:text-purple-700 transition-colors whitespace-nowrap py-1 flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'admin' ? 'text-purple-700 font-bold border-b-2 border-purple-700' : ''
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-purple-700" />
                  <span>{isBn ? 'এডমিন যাচাইকরণ প্যানেল' : 'Admin Verification Console'}</span>
                  {pendingVerificationsCount > 0 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 bg-rose-100 text-rose-800 rounded-full font-bold">
                      {pendingVerificationsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => handleTabClick('my-bookings')}
                  className={`hover:text-purple-700 transition-colors whitespace-nowrap py-1 cursor-pointer ${
                    activeTab === 'my-bookings' ? 'text-purple-700 font-bold border-b-2 border-purple-700' : ''
                  }`}
                >
                  {isBn ? 'সকল প্ল্যাটফর্ম বুকিং' : 'All Platform Bookings'}
                </button>
              </>
            )}
          </nav>

          {/* Right Action: Language Switcher, User Session, Notification Hub & Mobile Drawer Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
            <LanguageSwitcher />

            {isLoggedIn && <NotificationDropdown />}

            {isLoggedIn ? (
              <div className="flex items-center gap-1.5 sm:gap-2 pl-2 sm:pl-2.5 border-l border-slate-200 min-w-0">
                <InitialsAvatar name={currentUser.name} size="sm" className="shrink-0" />
                <div className="hidden sm:block text-left text-xs leading-tight min-w-0">
                  <p className="font-bold text-slate-900 truncate max-w-[90px] md:max-w-[115px]">
                    {isBn && currentUser.nameBn ? currentUser.nameBn : currentUser.name}
                  </p>
                  <p className="text-[11px] text-slate-500 capitalize font-medium truncate">
                    {currentUser.role === 'customer'
                      ? currentUser.customerType === 'office'
                        ? isBn ? 'অফিস গ্রাহক' : 'Office Client'
                        : isBn ? 'গৃহস্থালী গ্রাহক' : 'Home Customer'
                      : currentUser.role === 'technician'
                      ? isBn ? 'টেকনিশিয়ান' : 'Technician'
                      : isBn ? 'স্টাফ এডমিন' : 'Staff Admin'}
                  </p>
                </div>

                {onOpenProfileEdit && (
                  <button
                    onClick={onOpenProfileEdit}
                    title={isBn ? 'প্রোফাইল সম্পাদনা' : 'Edit Profile'}
                    className="hidden sm:inline-flex px-2 py-1 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200 cursor-pointer shrink-0"
                  >
                    {isBn ? 'এডিট' : 'Edit'}
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  title={isBn ? 'সাইন আউট' : 'Sign Out'}
                  className="hidden sm:inline-flex p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onOpenAuth('customer', 'login')}
                className="px-2.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl transition-all shadow-sm shadow-blue-500/20 cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">{isBn ? 'সাইন ইন' : 'Sign In'}</span>
                <span className="hidden sm:inline">{isBn ? 'সাইন ইন / নিবন্ধন' : 'Sign In / Register'}</span>
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          {currentUser.role === 'customer' && (
            <>
              <button
                onClick={() => handleTabClick('home')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 cursor-pointer ${
                  activeTab === 'home' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>{isBn ? 'হোম' : 'Home'}</span>
              </button>

              <button
                onClick={handleBookServiceClick}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-blue-700 flex items-center gap-2.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{isBn ? 'সার্ভিস বুক করুন' : 'Book a Service'}</span>
              </button>

              <button
                onClick={() => handleTabClick('directory')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 cursor-pointer ${
                  activeTab === 'directory' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{isBn ? 'ভেরিফায়েড টেকনিশিয়ান' : 'Verified Technicians'}</span>
              </button>

              {isLoggedIn && (
                <button
                  onClick={() => handleTabClick('my-bookings')}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between cursor-pointer ${
                    activeTab === 'my-bookings' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4" />
                    <span>{isBn ? 'আমার বুকিং, কোট ও রিভিউ' : 'My Bookings, Quotes & Reviews'}</span>
                  </span>
                  {pendingBookingsCount > 0 && (
                    <span className="text-xs font-mono px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full font-bold">
                      {pendingBookingsCount}
                    </span>
                  )}
                </button>
              )}

              {!isLoggedIn && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuth('technician', 'register');
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 flex items-center gap-2.5 cursor-pointer"
                >
                  <Wrench className="w-4 h-4" />
                  <span>{isBn ? 'টেকনিশিয়ান হিসেবে যোগ দিন' : 'Join as Technician'}</span>
                </button>
              )}
            </>
          )}

          {currentUser.role === 'technician' && (
            <>
              <button
                onClick={() => handleTabClick('post-job')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 cursor-pointer ${
                  activeTab === 'post-job' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Wrench className="w-4 h-4 text-emerald-600" />
                <span>{isBn ? 'কাজের অফার ও কোটেশন' : 'Available Jobs & Quotes'}</span>
              </button>
              <button
                onClick={() => handleTabClick('my-bookings')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 cursor-pointer ${
                  activeTab === 'my-bookings' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>{isBn ? 'আমার অর্ডার ও রিভিউ' : 'My Assigned Orders & Reviews'}</span>
              </button>
              <button
                onClick={() => handleTabClick('home')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 cursor-pointer ${
                  activeTab === 'home' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>{isBn ? 'রেট কার্ড' : 'Rate Card'}</span>
              </button>
            </>
          )}

          {currentUser.role === 'admin' && (
            <>
              <button
                onClick={() => handleTabClick('admin')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between cursor-pointer ${
                  activeTab === 'admin' ? 'bg-purple-50 text-purple-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-purple-700" />
                  <span>{isBn ? 'এডমিন যাচাইকরণ প্যানেল' : 'Admin Verification Console'}</span>
                </span>
                {pendingVerificationsCount > 0 && (
                  <span className="text-xs font-mono px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full font-bold">
                    {pendingVerificationsCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => handleTabClick('my-bookings')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 cursor-pointer ${
                  activeTab === 'my-bookings' ? 'bg-purple-50 text-purple-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>{isBn ? 'সকল প্ল্যাটফর্ম বুকিং' : 'All Platform Bookings'}</span>
              </button>
            </>
          )}

          {isLoggedIn && (
            <div className="pt-2 mt-2 border-t border-slate-200 flex items-center justify-between gap-2">
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  {isBn && currentUser.nameBn ? currentUser.nameBn : currentUser.name}
                </p>
                <p className="text-slate-500 capitalize">
                  {isBn
                    ? currentUser.role === 'customer'
                      ? 'গ্রাহক'
                      : currentUser.role === 'technician'
                      ? 'টেকনিশিয়ান'
                      : 'এডমিন'
                    : currentUser.role}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {onOpenProfileEdit && (
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onOpenProfileEdit();
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                  >
                    {isBn ? 'প্রোফাইল এডিট' : 'Edit Profile'}
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isBn ? 'সাইন আউট' : 'Sign Out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

