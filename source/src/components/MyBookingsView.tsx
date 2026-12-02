import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus, JobPost } from '../types';
import { PaymentModal } from './PaymentModal';
import { ReviewModal } from './ReviewModal';
import { InvoiceModal } from './InvoiceModal';
import { FlagReviewModal } from './FlagReviewModal';
import { PostJobModal } from './PostJobModal';
import { InitialsAvatar } from './InitialsAvatar';
import { api } from '../services/api';
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Star,
  CreditCard,
  Printer,
  UserCheck,
  ArrowRight,
  PlusCircle,
  Briefcase,
  Check,
  Flag,
  Sparkles,
  Award,
  MessageSquarePlus,
} from 'lucide-react';

interface MyBookingsViewProps {
  onOpenAuth?: (role?: 'customer' | 'technician' | 'admin', mode?: 'login' | 'register') => void;
  onStartBooking?: () => void;
}

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  onOpenAuth,
  onStartBooking,
}) => {
  const {
    bookings,
    jobPosts,
    currentUser,
    updateBookingStatus,
    processPayment,
    showToast,
    acceptJobBid,
    reviews,
    language,
  } = useApp();

  const isBn = language === 'bn';

  const [mainViewTab, setMainViewTab] = useState<'bookings' | 'quotes' | 'reputation'>('bookings');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');

  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState<Booking | null>(null);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<Booking | null>(null);
  const [selectedBookingForInvoice, setSelectedBookingForInvoice] = useState<Booking | null>(null);
  const [reviewToFlag, setReviewToFlag] = useState<import('../types').Review | null>(null);
  const [isPostJobModalOpen, setIsPostJobModalOpen] = useState(false);

  // Filter strictly based on current authenticated user - protected attribute
  let userBookings: Booking[] = [];
  if (currentUser.role === 'admin') {
    userBookings = bookings;
  } else if (currentUser.role === 'technician') {
    userBookings = bookings.filter(
      (b) =>
        b.technicianId === currentUser.id ||
        (currentUser.phone && b.technicianPhone === currentUser.phone)
    );
  } else if (currentUser.id !== 'guest') {
    userBookings = bookings.filter(
      (b) =>
        b.customerId === currentUser.id ||
        (currentUser.phone && b.customerPhone === currentUser.phone) ||
        (b.customerName &&
          currentUser.name &&
          b.customerName.toLowerCase() === currentUser.name.toLowerCase())
    );
  }

  // Filter for bookings sub-tabs: strictly separate active repairs from completed repairs
  const filteredBookings = userBookings.filter((b) => {
    if (filterStatus === 'active') {
      return b.status !== 'completed' && b.status !== 'cancelled';
    }
    if (filterStatus === 'completed') {
      return b.status === 'completed';
    }
    return true;
  });

  // User's custom posted jobs / quote requests
  const myExplicitPosts = jobPosts.filter(
    (p) =>
      p.customerId === currentUser.id ||
      (currentUser.phone && p.customerPhone === currentUser.phone) ||
      (p.customerName &&
        currentUser.name &&
        p.customerName.toLowerCase() === currentUser.name.toLowerCase())
  );

  const userJobPosts: JobPost[] =
    currentUser.role === 'admin'
      ? jobPosts
      : currentUser.role === 'technician'
      ? jobPosts.filter((p) => p.bids.some((bid) => bid.technicianId === currentUser.id))
      : myExplicitPosts.length > 0
      ? myExplicitPosts
      : jobPosts; // Display platform demo quotes if customer has not posted custom jobs yet

  // Count total bids across customer job posts
  const totalBidsReceived = userJobPosts.reduce((acc, p) => acc + (p.bids?.length || 0), 0);

  // Bookings eligible for review by current user (any non-cancelled booking not yet reviewed by them)
  const pendingReviewBookings = userBookings.filter((b) => {
    if (b.status === 'cancelled') return false;
    if (currentUser.role === 'technician') {
      return !b.technicianReviewed;
    }
    if (currentUser.role === 'customer') {
      return !b.customerReviewed;
    }
    return false;
  });

  // Reviews authored by current user
  const submittedByMeReviews = reviews.filter((r) => {
    if (r.hidden) return false;
    return (
      r.reviewerId === currentUser.id ||
      (r.reviewerName &&
        currentUser.name &&
        r.reviewerName.toLowerCase() === currentUser.name.toLowerCase())
    );
  });

  // Reviews received by current user
  const receivedByMeReviews = reviews.filter((r) => {
    if (r.hidden) return false;
    if (currentUser.role === 'admin') return true;
    return (
      r.targetId === currentUser.id ||
      (r.targetName &&
        currentUser.name &&
        r.targetName.toLowerCase() === currentUser.name.toLowerCase())
    );
  });

  // Public verified technician/community reviews (excluding duplicates already shown above)
  const shownReviewIds = new Set([
    ...submittedByMeReviews.map((r) => r.id),
    ...receivedByMeReviews.map((r) => r.id),
  ]);
  const communityVerifiedReviews = reviews.filter(
    (r) => !r.hidden && r.verifiedBooking && !shownReviewIds.has(r.id)
  );

  const handleAdminStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    if (currentUser.role !== 'admin') {
      showToast(
        isBn ? 'অনুমতি নেই' : 'Unauthorized',
        isBn
          ? 'শুধুমাত্র সিস্টেম অ্যাডমিনিস্ট্রেটররাই ম্যানুয়ালি সার্ভিসের অবস্থা পরিবর্তন করতে পারেন।'
          : 'Only system administrators can manually change service status.',
        'error'
      );
      return;
    }
    updateBookingStatus(bookingId, newStatus);
    await api.updateBookingStatus(bookingId, newStatus);
    showToast(
      isBn ? 'অবস্থা আপডেট হয়েছে' : 'Status Updated',
      isBn
        ? `বুকিংয়ের অবস্থা ${newStatus.replace('_', ' ')} হিসেবে পরিবর্তন করা হয়েছে।`
        : `Booking status changed to ${newStatus.replace('_', ' ')}.`,
      'success'
    );
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold">
            {isBn ? 'নিশ্চিতকরণের অপেক্ষায়' : 'Pending Confirmation'}
          </span>
        );
      case 'confirmed':
        return (
          <span className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-bold">
            {isBn ? 'বুকিং নিশ্চিত হয়েছে' : 'Booking Confirmed'}
          </span>
        );
      case 'technician_en_route':
        return (
          <span className="bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1 rounded-full text-xs font-bold">
            {isBn ? 'টেকনিশিয়ান পথে আছেন' : 'Technician En Route'}
          </span>
        );
      case 'in_progress':
        return (
          <span className="bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1 rounded-full text-xs font-bold">
            {isBn ? 'কাজ চলমান' : 'Service In Progress'}
          </span>
        );
      case 'completed':
        return (
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
            {isBn ? 'সম্পন্ন হয়েছে' : 'Completed'}
          </span>
        );
      default:
        return null;
    }
  };

  // If visitor is guest (not logged in)
  if (currentUser.id === 'guest') {
    return (
      <section className="py-16 bg-slate-50 min-h-[700px] flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-4 text-center">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xs">
              <UserCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {isBn ? 'বুকিং ও কোট দেখতে সাইন ইন করুন' : 'Sign In to View Bookings & Quotes'}
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {isBn
                ? 'বুকিং রেকর্ড, টেকনিশিয়ানের তথ্য, কোটেশন এবং প্রিন্টেবল ইনভয়েস সম্পূর্ণ ব্যক্তিগত। আপনার ইতিহাস দেখতে মোবাইল নম্বর দিয়ে সাইন ইন করুন।'
                : 'Booking records, technician assignment details, quotes, and printable invoices are strictly private. Please sign in with your mobile number to view your history.'}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={() => onOpenAuth?.('customer', 'login')}
                className="w-full py-3.5 px-4 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
              >
                {isBn ? 'আপনার অ্যাকাউন্টে সাইন ইন করুন' : 'Sign In to Your Account'}
              </button>
              <button
                onClick={() => onOpenAuth?.('customer', 'register')}
                className="w-full py-3 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                {isBn ? 'নতুন গ্রাহক? অ্যাকাউন্ট তৈরি করুন' : 'New Customer? Create Account'}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 bg-slate-50 min-h-[750px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-1">
              <Calendar className="w-4 h-4" />
              <span>
                {currentUser.role === 'admin'
                  ? isBn ? 'এডমিন প্ল্যাটফর্ম মাস্টার রেজিস্ট্রি' : 'Admin Platform Master Registry'
                  : currentUser.role === 'technician'
                  ? isBn ? 'টেকনিশিয়ান সার্ভিস অর্ডার ও কোটেশন' : 'Technician Service Orders & Quotations'
                  : isBn ? 'গ্রাহক অ্যাক্টিভিটি হাব' : 'Customer Activity Hub'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {currentUser.role === 'admin'
                ? isBn ? 'সকল প্ল্যাটফর্ম বুকিং ও কোটেশন' : 'All Platform Bookings & Quotes'
                : currentUser.role === 'technician'
                ? isBn ? 'আমার নির্ধারিত কাজ ও বিডসমূহ' : 'My Assigned Jobs & Bids'
                : isBn ? 'আমার বুকিং, কোটেশন ও ইনভয়েস' : 'My Bookings, Quotes & Invoices'}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              {currentUser.role === 'admin'
                ? isBn
                  ? 'এডমিন কন্ট্রোল সেন্টার: সকল গ্রাহকের অ্যাপয়েন্টমেন্ট, টেকনিশিয়ানের কাজ এবং কোটেশন তদারকি করুন।'
                  : 'Admin control center: manage all consumer appointments, supervise technician fulfillment, and audit quotes.'
                : currentUser.role === 'technician'
                ? isBn
                  ? 'আপনার চলমান মেরামতের কাজ, কোটেশন বিড এবং গ্রাহকের ফিডব্যাক দেখুন।'
                  : 'Track your active repair jobs, respond to customer quote requests, and review feedback.'
                : isBn
                ? 'অ্যাপয়েন্টমেন্টের অগ্রগতি দেখুন, টেকনিশিয়ানদের কোটেশন যাচাই করুন, ইনভয়েস প্রিন্ট করুন ও রিভিউ দিন।'
                : 'Track appointment progress, review incoming technician quotes, print invoices, and share feedback.'}
            </p>
          </div>

          {/* Quick Action Button for Customers */}
          {currentUser.role === 'customer' && onStartBooking && (
            <button
              onClick={onStartBooking}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm cursor-pointer self-start md:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isBn ? 'নতুন সার্ভিস বুক করুন' : 'Book New Service'}</span>
            </button>
          )}
        </div>

        {/* Top-Level Segmented Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-3">
          <button
            onClick={() => setMainViewTab('bookings')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              mainViewTab === 'bookings'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isBn ? 'সার্ভিস বুকিং' : 'Service Bookings'}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              mainViewTab === 'bookings' ? 'bg-white text-blue-700' : 'bg-slate-100 text-slate-700'
            }`}>
              {userBookings.length}
            </span>
          </button>

          <button
            onClick={() => setMainViewTab('quotes')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              mainViewTab === 'quotes'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>
              {currentUser.role === 'technician'
                ? isBn ? 'আমার পাঠানো কোটেশন' : 'My Submitted Bids'
                : isBn ? 'আমার জব কোট ও উত্তর' : 'My Job Quotes & Responses'}
            </span>
            {userJobPosts.length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                mainViewTab === 'quotes' ? 'bg-white text-blue-700' : 'bg-blue-50 text-blue-700'
              }`}>
                {userJobPosts.length} {isBn ? 'পোস্ট' : 'posts'}
                {totalBidsReceived > 0 && ` (${totalBidsReceived} ${isBn ? 'বিড' : 'bids'})`}
              </span>
            )}
          </button>

          <button
            onClick={() => setMainViewTab('reputation')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              mainViewTab === 'reputation'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{isBn ? 'রেটিং ও রিভিউ' : 'Ratings & Reviews'}</span>
            {pendingReviewBookings.length > 0 ? (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                mainViewTab === 'reputation' ? 'bg-white text-blue-700' : 'bg-amber-100 text-amber-900'
              }`}>
                {pendingReviewBookings.length} {isBn ? 'টি বাকি' : 'to rate'}
              </span>
            ) : (
              (submittedByMeReviews.length + receivedByMeReviews.length) > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  mainViewTab === 'reputation' ? 'bg-white text-blue-700' : 'bg-amber-50 text-amber-800'
                }`}>
                  {submittedByMeReviews.length + receivedByMeReviews.length}
                </span>
              )
            )}
          </button>
        </div>

        {/* -------------------- SECTION 1: DIRECT SERVICE BOOKINGS -------------------- */}
        {mainViewTab === 'bookings' && (
          <div>
            {/* Filter Sub-bar */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 shadow-xs">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-3 sm:px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    filterStatus === 'all'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isBn ? `সকল রেকর্ড (${userBookings.length})` : `All Records (${userBookings.length})`}
                </button>
                <button
                  onClick={() => setFilterStatus('active')}
                  className={`px-3 sm:px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    filterStatus === 'active'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isBn ? 'সক্রিয় কাজ' : 'Active Records'}
                </button>
                <button
                  onClick={() => setFilterStatus('completed')}
                  className={`px-3 sm:px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    filterStatus === 'completed'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isBn ? 'সম্পন্ন ও ইনভয়েসকৃত' : 'Completed & Invoiced'}
                </button>
              </div>

              <div className="text-xs text-slate-500">
                {isBn
                  ? `মোট ${userBookings.length}টির মধ্যে ${filteredBookings.length}টি বুকিং দেখাচ্ছে`
                  : <>Showing <strong>{filteredBookings.length}</strong> of {userBookings.length} bookings</>}
              </div>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs max-w-2xl mx-auto">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800">
                  {currentUser.role === 'technician'
                    ? isBn ? 'এখনও কোনো নির্ধারিত কাজ নেই' : 'No Assigned Service Jobs Yet'
                    : isBn ? 'এই তালিকায় কোনো সার্ভিস বুকিং পাওয়া যায়নি' : 'No Service Bookings Found In This View'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  {filterStatus === 'active'
                    ? isBn
                      ? 'এই মুহূর্তে কোনো চলমান মেরামত কাজ নেই।'
                      : 'No active repairs currently in progress. All scheduled appointments have either completed or have yet to be booked.'
                    : filterStatus === 'completed'
                    ? isBn
                      ? 'এই অ্যাকাউন্টে এখনও কোনো সম্পন্ন ও ইনভয়েসকৃত মেরামত নেই।'
                      : 'No completed and invoiced repairs recorded under this account.'
                    : isBn
                    ? 'এই মোবাইল নম্বরে এখনও কোনো সার্ভিস রেকর্ড নিবন্ধিত নেই।'
                    : 'You currently have no service records registered under this mobile number.'}
                </p>

                {currentUser.role === 'customer' && onStartBooking && (
                  <div className="mt-6">
                    <button
                      onClick={onStartBooking}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{isBn ? 'এখনই একটি সার্ভিস বুক করুন' : 'Book a Repair Now'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-6 sm:p-8"
                  >
                    {/* Header row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                          {b.id}
                        </span>
                        {getStatusBadge(b.status)}
                        <span className="text-xs text-slate-400">
                          {isBn ? 'বুকিং:' : 'Booked:'} {b.createdAt}
                        </span>
                      </div>

                      {/* Payment status pill */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-bold ${
                            b.paymentStatus === 'paid_online'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : b.paymentStatus === 'cash_on_delivery'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {b.paymentStatus === 'paid_online'
                            ? isBn
                              ? `${b.paymentMethod?.toUpperCase()} মাধ্যমে পরিশোধিত`
                              : `Paid via ${b.paymentMethod?.toUpperCase()}`
                            : b.paymentStatus === 'cash_on_delivery'
                            ? isBn ? 'সেবার পর নগদ পরিশোধ' : 'Cash on Service'
                            : isBn ? 'পেমেন্ট বাকি' : 'Payment Due'}
                        </span>
                      </div>
                    </div>

                    {/* Details layout */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 py-6">
                      {/* Left: Service & Location info */}
                      <div className="md:col-span-7 space-y-4">
                        <div>
                          <h3 className="text-xl font-extrabold text-slate-900">
                            {isBn && b.serviceTitleBn ? b.serviceTitleBn : b.serviceTitle}
                          </h3>
                          {b.notes && (
                            <p className="text-xs text-slate-600 mt-1.5 italic bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                              "{b.notes}"
                            </p>
                          )}
                        </div>

                        <div className="space-y-2 text-xs sm:text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>
                              <strong>{b.date}</strong> ({b.timeSlot})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>
                              {b.area} — {b.address}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>
                              {isBn ? 'গ্রাহক:' : 'Customer:'} <strong>{b.customerName}</strong> ({b.customerPhone})
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Assigned Technician & Bill Math */}
                      <div className="md:col-span-5 bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold block mb-2">
                            {isBn ? 'নির্ধারিত ভেরিফায়েড টেকনিশিয়ান:' : 'Assigned Verified Technician:'}
                          </span>
                          <div className="flex items-center gap-3">
                            <InitialsAvatar name={b.technicianName} size="md" />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h4 className="text-sm font-bold text-slate-900">
                                  {b.technicianName}
                                </h4>
                                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                              </div>
                              <a
                                href={`tel:${b.technicianPhone}`}
                                className="inline-flex items-center gap-1 text-xs text-blue-600 font-mono font-bold hover:underline mt-0.5"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{b.technicianPhone}</span>
                              </a>
                            </div>
                          </div>
                        </div>

                        {/* Cost row */}
                        <div className="mt-4 pt-3 border-t border-slate-200 flex items-baseline justify-between">
                          <span className="text-xs text-slate-500 font-medium">
                            {isBn ? 'সর্বমোট বিল:' : 'Total Billed Amount:'}
                          </span>
                          <span className="text-xl font-black text-blue-700 font-mono">
                            ৳{b.finalAmount + b.platformFee}{' '}
                            <span className="text-xs font-normal text-slate-400">
                              {isBn ? 'টাকা' : 'BDT'}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status Stepper Progression */}
                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                        <span className="font-bold text-slate-700">
                          {isBn ? 'লাইভ সার্ভিস অগ্রগতি:' : 'Live Service Progress:'}
                        </span>

                        {/* ONLY Admin can manually modify the status */}
                        {currentUser.role === 'admin' ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-purple-700 text-[11px] font-bold">
                              {isBn ? 'এডমিন নিয়ন্ত্রণ:' : 'Admin Override:'}
                            </span>
                            <select
                              value={b.status}
                              onChange={(e) => handleAdminStatusChange(b.id, e.target.value as BookingStatus)}
                              className="text-xs bg-purple-50 border border-purple-300 rounded-lg px-2.5 py-1 font-bold text-purple-900 focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
                            >
                              <option value="pending">{isBn ? 'অপেক্ষমাণ' : 'Pending'}</option>
                              <option value="confirmed">{isBn ? 'নিশ্চিত' : 'Confirmed'}</option>
                              <option value="technician_en_route">{isBn ? 'পথে আছেন' : 'En Route'}</option>
                              <option value="in_progress">{isBn ? 'কাজ চলমান' : 'In Progress'}</option>
                              <option value="completed">{isBn ? 'সম্পন্ন' : 'Completed'}</option>
                            </select>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {isBn
                              ? 'টেকনিশিয়ানের অগ্রগতির সাথে অবস্থা স্বয়ংক্রিয়ভাবে আপডেট হয়'
                              : 'Status updates automatically as technician progresses'}
                          </span>
                        )}
                      </div>

                      {/* Visual Stepper */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-semibold">
                        <div
                          className={`p-2.5 rounded-xl border ${
                            ['confirmed', 'technician_en_route', 'in_progress', 'completed'].includes(b.status)
                              ? 'bg-blue-50 border-blue-200 text-blue-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {isBn ? '১. নিশ্চিত' : '1. Confirmed'}
                        </div>

                        <div
                          className={`p-2.5 rounded-xl border ${
                            ['technician_en_route', 'in_progress', 'completed'].includes(b.status)
                              ? 'bg-purple-50 border-purple-200 text-purple-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {isBn ? '২. পথে আছেন' : '2. En Route'}
                        </div>

                        <div
                          className={`p-2.5 rounded-xl border ${
                            ['in_progress', 'completed'].includes(b.status)
                              ? 'bg-sky-50 border-sky-200 text-sky-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {isBn ? '৩. কাজ চলছে' : '3. Working'}
                        </div>

                        <div
                          className={`p-2.5 rounded-xl border ${
                            b.status === 'completed'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {isBn ? '৪. সম্পন্ন' : '4. Completed'}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions: Print Invoice, Pay, Two-way Review */}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedBookingForInvoice(b)}
                          className="px-4 py-2 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>
                            {isBn ? 'অফিসিয়াল ইনভয়েস দেখুন ও প্রিন্ট (PDF)' : 'View & Print Official Invoice (PDF)'}
                          </span>
                        </button>

                        {b.transactionId && (
                          <span className="font-mono text-xs text-slate-500">
                            TX: <strong className="text-slate-800">{b.transactionId}</strong>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Pay Button (Visible for customers when unpaid) */}
                        {b.paymentStatus === 'unpaid' && currentUser.role === 'customer' && (
                          <button
                            onClick={() => setSelectedBookingForPayment(b)}
                            className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>{isBn ? 'বিকাশ / নগদ / ক্যাশ পেমেন্ট' : 'Pay via bKash / Nagad / Cash'}</span>
                          </button>
                        )}

                        {/* Customer Reviews Technician */}
                        {b.status !== 'cancelled' && currentUser.role === 'customer' && (
                          !b.customerReviewed ? (
                            <button
                              onClick={() => setSelectedBookingForReview(b)}
                              className="px-4 py-2.5 text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-all hover:-translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
                            >
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span>{isBn ? 'টেকনিশিয়ানকে রেট ও রিভিউ দিন' : 'Rate & Review Technician'}</span>
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isBn ? 'টেকনিশিয়ান রিভিউ সম্পন্ন' : 'Technician Reviewed'}</span>
                            </span>
                          )
                        )}

                        {/* Technician Reviews Customer */}
                        {b.status !== 'cancelled' && currentUser.role === 'technician' && (
                          !b.technicianReviewed ? (
                            <button
                              onClick={() => setSelectedBookingForReview(b)}
                              className="px-4 py-2.5 text-xs font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all hover:-translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
                            >
                              <Star className="w-4 h-4 fill-blue-400 text-blue-500" />
                              <span>{isBn ? 'গ্রাহককে রেট দিন' : 'Rate Customer / Leave Feedback'}</span>
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isBn ? 'গ্রাহক রিভিউ সম্পন্ন' : 'Customer Feedback Recorded'}</span>
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -------------------- SECTION 2: JOB QUOTES & TECHNICIAN RESPONSES -------------------- */}
        {mainViewTab === 'quotes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <span>
                    {currentUser.role === 'technician'
                      ? isBn ? 'যেসব কাজে আপনি কোটেশন দিয়েছেন' : 'Job Posts Where You Submitted Bids'
                      : isBn ? 'আপনার জব কোটেশন অনুরোধ ও টেকনিশিয়ানদের উত্তর' : 'Your Custom Job Quote Requests & Technician Responses'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentUser.role === 'technician'
                    ? isBn
                      ? 'গ্রাহকের কাজের অনুরোধ ও আপনার পাঠানো কোটেশনের অবস্থা দেখুন।'
                      : 'Track customer job requests and the status of your submitted price estimates.'
                    : isBn
                    ? 'ভেরিফায়েড টেকনিশিয়ানদের প্রস্তাবিত দর তুলনা করুন, নোট পড়ুন এবং সেরা কোটেশন গ্রহণ করুন।'
                    : 'Compare price proposals from verified local technicians, read cover notes, and accept the best quote.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {currentUser.role === 'customer' && (
                  <button
                    onClick={() => setIsPostJobModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{isBn ? 'নতুন জব কোট পোস্ট করুন' : 'Post a Job Quote Request'}</span>
                  </button>
                )}
                <span className="text-xs text-slate-500">
                  {isBn ? 'মোট অনুরোধ:' : 'Total Requests:'} <strong className="text-slate-900">{userJobPosts.length}</strong>
                </span>
              </div>
            </div>

            {userJobPosts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs max-w-2xl mx-auto">
                <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800">
                  {currentUser.role === 'technician'
                    ? isBn ? 'কোনো সক্রিয় বিড পাওয়া যায়নি' : 'No Active Bids Found'
                    : isBn ? 'কোনো জব কোট পোস্ট করা হয়নি' : 'No Custom Job Quotes Posted'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  {currentUser.role === 'technician'
                    ? isBn
                      ? 'উন্মুক্ত কাজের ফিড থেকে গ্রাহকদের অনুরোধে কোটেশন পাঠান।'
                      : 'Visit the Job Board to browse open customer requests and submit quotation proposals.'
                    : isBn
                    ? 'বিশেষ কোনো মেরামতের কাজের জন্য আপনার বাজেটসহ জব পোস্ট করুন এবং টেকনিশিয়ানদের কোটেশন পান।'
                    : 'Need a customized repair or multiple tasks done? Post a job on our open board to receive competitive quotes from verified technicians.'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {userJobPosts.map((post) => {
                  const hasBids = post.bids && post.bids.length > 0;

                  return (
                    <div
                      key={post.id}
                      className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5"
                    >
                      {/* Job Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded">
                              {post.id}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                              {post.category}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                post.status === 'open' || post.status === 'in_bidding'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-purple-50 text-purple-700 border border-purple-200'
                              }`}
                            >
                              {post.status === 'open' || post.status === 'in_bidding'
                                ? isBn ? 'কোটেশন গ্রহণ চলছে' : 'Accepting Quotes'
                                : isBn ? 'অনুমোদিত ও বুকিং তৈরি' : 'Awarded & Booking Created'}
                            </span>
                          </div>
                          <h4 className="text-lg font-extrabold text-slate-900">{post.title}</h4>
                        </div>

                        <div className="text-right self-start sm:self-auto">
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">
                            {isBn ? 'আনুমানিক বাজেট' : 'Estimated Budget'}
                          </span>
                          <span className="text-lg font-black text-blue-700 font-mono">
                            ৳{post.budgetMin}{post.budgetMax > post.budgetMin ? ` - ৳${post.budgetMax}` : ''}{' '}
                            <span className="text-xs font-normal text-slate-400">
                              {isBn ? 'টাকা' : 'BDT'}
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Job Details Meta */}
                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                        {post.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{post.area} — {post.address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>
                            {isBn ? 'সময়:' : 'Slot:'} {post.preferredTimeSlot || post.preferredDate || (isBn ? 'নমনীয়' : 'Flexible')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{isBn ? 'পোস্ট:' : 'Posted:'} {post.createdAt}</span>
                        </div>
                      </div>

                      {/* Technician Responses Sub-Section */}
                      <div className="pt-4 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            <span>
                              {isBn
                                ? `টেকনিশিয়ানদের উত্তর ও কোটেশন (${post.bids.length})`
                                : `Technician Responses & Quotes (${post.bids.length})`}
                            </span>
                          </h5>
                          {(post.status === 'open' || post.status === 'in_bidding') && (
                            <span className="text-[11px] text-emerald-600 font-semibold">
                              {post.bids.length > 0
                                ? isBn ? 'নিচে সেরা প্রস্তাবটি নির্বাচন করুন' : 'Review & choose the best proposal below'
                                : isBn ? 'স্থানীয় টেকনিশিয়ানদের জানানো হয়েছে' : 'Notified local technicians'}
                            </span>
                          )}
                        </div>

                        {!hasBids ? (
                          <div className="p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                            <Clock className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                            <p className="font-semibold text-slate-700">
                              {isBn ? 'টেকনিশিয়ানদের কোটেশনের জন্য অপেক্ষা করা হচ্ছে' : 'Waiting for technician quotation bids'}
                            </p>
                            <p className="text-slate-400 mt-0.5">
                              {isBn
                                ? <><strong>{post.area}</strong> এলাকার ভেরিফায়েড টেকনিশিয়ানদের জানানো হয়েছে।</>
                                : <>Verified technicians serving <strong>{post.area}</strong> have been notified and will submit proposals shortly.</>}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {post.bids.map((bid) => {
                              const isAccepted = bid.status === 'accepted';

                              return (
                                <div
                                  key={bid.id}
                                  className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                                    isAccepted
                                      ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-200'
                                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <InitialsAvatar name={bid.technicianName} size="md" className="rounded-xl shrink-0" />
                                    <div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-sm font-bold text-slate-900">{bid.technicianName}</span>
                                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                        <div className="flex items-center text-amber-500 text-xs">
                                          <Star className="w-3 h-3 fill-amber-400" />
                                          <span className="font-bold text-slate-700 ml-0.5">
                                            {bid.technicianRating.toFixed(1)}
                                          </span>
                                        </div>
                                      </div>

                                      <p className="text-xs text-slate-600 mt-1 italic">
                                        "{bid.coverNote}"
                                      </p>

                                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                                        <span>
                                          {isBn ? 'সময়:' : 'Est. Work Time:'} <strong>{bid.estimatedHours} {isBn ? 'ঘণ্টা' : 'Hours'}</strong>
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{isBn ? 'জমা:' : 'Submitted:'} {bid.createdAt}</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Right: Bid Amount & Accept Button */}
                                  <div className="flex items-center gap-4 shrink-0 self-end md:self-center">
                                    <div className="text-right">
                                      <span className="text-[10px] text-slate-400 block font-bold uppercase">
                                        {isBn ? 'প্রস্তাবিত দর' : 'Proposed Quote'}
                                      </span>
                                      <span className="text-xl font-black text-slate-900 font-mono">
                                        ৳{bid.proposedAmount}{' '}
                                        <span className="text-xs font-normal text-slate-500">
                                          {isBn ? 'টাকা' : 'BDT'}
                                        </span>
                                      </span>
                                    </div>

                                    {/* Action: If customer and post open -> Can Accept Quote */}
                                    {currentUser.role === 'customer' && (post.status === 'open' || post.status === 'in_bidding') && bid.status === 'pending' && (
                                      <button
                                        onClick={() => {
                                          acceptJobBid(post.id, bid.id);
                                        }}
                                        className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>{isBn ? 'কোট গ্রহণ ও বুকিং নিশ্চিত করুন' : 'Accept Quote & Confirm Booking'}</span>
                                      </button>
                                    )}

                                    {isAccepted && (
                                      <div className="flex items-center gap-2">
                                        <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                                          <Check className="w-4 h-4" />
                                          <span>{isBn ? 'গৃহীত ও বুকড' : 'Awarded & Booked'}</span>
                                        </span>
                                        <button
                                          onClick={() => setMainViewTab('bookings')}
                                          className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 cursor-pointer"
                                        >
                                          <span>{isBn ? 'বুকিং দেখুন' : 'View Service Booking'}</span>
                                          <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}

                                    {!isAccepted && post.status === 'assigned' && (
                                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-[11px] font-medium">
                                        {isBn ? 'কোট বন্ধ' : 'Quote Closed'}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* -------------------- SECTION 3: REVIEWS & REPUTATION -------------------- */}
        {mainViewTab === 'reputation' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span>{isBn ? 'রেটিং, রিভিউ ও ফিডব্যাক সেন্টার' : 'Ratings, Reviews & Feedback Center'}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {currentUser.role === 'technician'
                    ? isBn
                      ? 'আপনার নির্ধারিত কাজের জন্য গ্রাহককে রেট দিন এবং ঢাকার গ্রাহকদের দেওয়া রিভিউ দেখুন।'
                      : 'Submit customer ratings for your assigned jobs and review feedback left by Dhaka homeowners.'
                    : isBn
                    ? 'আপনার নিয়োগকৃত ভেরিফায়েড টেকনিশিয়ানদের রেট দিন, আপনার রিভিউ দেখুন এবং যাচাইকৃত কমিউনিটি রিভিউ পড়ুন।'
                    : 'Rate the verified technicians you hired, manage reviews you submitted, and explore verified community feedback.'}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-600 bg-white px-4 py-2 rounded-xl border border-slate-200 self-start sm:self-auto">
                <span>
                  {isBn ? 'রেটিং বাকি:' : 'Awaiting Feedback:'}{' '}
                  <strong className="text-amber-700 font-mono">{pendingReviewBookings.length}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span>
                  {isBn ? 'জমা দেওয়া হয়েছে:' : 'Submitted:'}{' '}
                  <strong className="text-blue-700 font-mono">{submittedByMeReviews.length}</strong>
                </span>
              </div>
            </div>

            {/* 3A. ACTIONABLE PANEL: Submit a Review for Hired Technicians / Customers */}
            {currentUser.role !== 'admin' && (
              <div className="bg-gradient-to-br from-amber-50/90 via-white to-blue-50/70 rounded-3xl border border-amber-200/80 p-5 sm:p-7 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>
                        {currentUser.role === 'technician'
                          ? isBn ? 'সেবা দেওয়া গ্রাহকদের রেট দিন' : 'Rate Customers You Served'
                          : isBn ? 'নিয়োগকৃত টেকনিশিয়ানদের রেট দিন' : 'Rate Technicians You Hired'}
                      </span>
                    </span>
                    <h4 className="text-base sm:text-lg font-extrabold text-slate-900 mt-2">
                      {pendingReviewBookings.length > 0
                        ? isBn
                          ? `আপনার ${pendingReviewBookings.length}টি সার্ভিস রিভিউয়ের জন্য প্রস্তুত`
                          : `You have ${pendingReviewBookings.length} hired service${pendingReviewBookings.length > 1 ? 's' : ''} ready for a rating`
                        : isBn ? 'আপনার সেবার অভিজ্ঞতা শেয়ার করুন' : 'Share Your Service Experience'}
                    </h4>
                  </div>

                  {currentUser.role === 'customer' && onStartBooking && (
                    <button
                      onClick={onStartBooking}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-xl transition-all cursor-pointer self-start sm:self-auto"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>{isBn ? 'আরেকটি সার্ভিস বুক করুন' : 'Book Another Service'}</span>
                    </button>
                  )}
                </div>

                {pendingReviewBookings.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {pendingReviewBookings.map((b) => (
                      <div
                        key={b.id}
                        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <InitialsAvatar
                            name={currentUser.role === 'technician' ? b.customerName : b.technicianName}
                            size="md"
                            className="rounded-xl shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-extrabold text-slate-900 truncate">
                                {currentUser.role === 'technician' ? b.customerName : b.technicianName}
                              </span>
                              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                                {b.id}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-blue-700 mt-0.5 truncate">
                              {isBn && b.serviceTitleBn ? b.serviceTitleBn : b.serviceTitle}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1 flex-wrap">
                              <span>{b.date}</span>
                              <span aria-hidden="true">·</span>
                              <span>{b.area}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize font-semibold text-slate-700">
                                {b.status.replace(/_/g, ' ')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => setSelectedBookingForReview(b)}
                          className="w-full sm:w-auto px-4 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Star className="w-4 h-4 fill-white text-white" />
                          <span>{isBn ? 'রিভিউ লিখুন' : 'Write a Review'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : userBookings.length === 0 ? (
                  <div className="bg-white/90 rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                      <p className="text-sm font-bold text-slate-800">
                        {isBn
                          ? 'এই অ্যাকাউন্টে আপনি এখনও কোনো টেকনিশিয়ান বুক করেননি'
                          : "You haven't booked a technician under this account yet"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {isBn
                          ? 'ভেরিফায়েড টেকনিশিয়ান বুক করলে বা জব কোট গ্রহণ করলে এখানে রেটিং ও রিভিউ দিতে পারবেন।'
                          : 'Once you book a verified technician or accept a job quote, you can submit your star rating and review right here.'}
                      </p>
                    </div>
                    {currentUser.role === 'customer' && onStartBooking && (
                      <button
                        onClick={onStartBooking}
                        className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm shrink-0 cursor-pointer"
                      >
                        {isBn ? 'এখনই টেকনিশিয়ান বুক করুন' : 'Book a Technician Now'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 flex items-center gap-3 text-xs text-emerald-900">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      {isBn
                        ? `চমৎকার! আপনার রেকর্ডকৃত সব (${userBookings.length}টি) বুকিংয়ের জন্য ফিডব্যাক সম্পন্ন হয়েছে।`
                        : `Great job! You have submitted feedback for all ${userBookings.length} of your recorded bookings. Your reviews help keep Dhaka technicians accountable.`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* 3B. REVIEWS YOU SUBMITTED */}
            {submittedByMeReviews.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Award className="w-4 h-4 text-blue-600" />
                    <span>
                      {isBn
                        ? `আপনার জমাকৃত রিভিউ (${submittedByMeReviews.length})`
                        : `Reviews You Submitted (${submittedByMeReviews.length})`}
                    </span>
                  </h4>
                  <span className="text-xs text-slate-500">
                    {isBn ? 'যাচাইকৃত বুকিং ফিডব্যাক' : 'Verified booking feedback'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {submittedByMeReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 bg-white rounded-2xl border border-blue-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between text-xs space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                          <div className="flex items-center gap-2.5">
                            <InitialsAvatar name={rev.targetName} size="sm" className="rounded-lg" />
                            <div>
                              <span className="font-bold text-slate-900 block">
                                {isBn ? 'প্রাপক:' : 'For'} {rev.targetName}
                              </span>
                              <span className="text-[11px] text-blue-700 font-semibold">
                                {rev.serviceTitle}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                              />
                            ))}
                            <span className="font-bold text-slate-800 ml-1 tabular-nums">{rev.rating}.0</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 my-2.5 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <div>
                            <span className="text-slate-400 block">{isBn ? 'সময়ানুবর্তিতা' : 'Punctuality'}</span>
                            <strong className="text-slate-800 tabular-nums">{rev.punctualityRating}/5</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{isBn ? 'দক্ষতা' : 'Work Skill'}</span>
                            <strong className="text-slate-800 tabular-nums">{rev.skillRating}/5</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{isBn ? 'আচরণ' : 'Conduct'}</span>
                            <strong className="text-slate-800 tabular-nums">{rev.behaviorRating}/5</strong>
                          </div>
                        </div>

                        <blockquote className="p-3 bg-blue-50/40 rounded-xl border border-blue-100 text-slate-700 italic leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </blockquote>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                        <span>{isBn ? 'বুকিং:' : 'Booking:'} <strong className="font-mono text-slate-600">{rev.bookingId}</strong></span>
                        <span>{rev.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3C. FEEDBACK RECEIVED & VERIFIED COMMUNITY REVIEWS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    {receivedByMeReviews.length > 0
                      ? isBn
                        ? 'আপনার প্রাপ্ত রিভিউ ও যাচাইকৃত কমিউনিটি ফিডব্যাক'
                        : 'Feedback Received About You & Verified Community Reviews'
                      : isBn
                      ? 'যাচাইকৃত কমিউনিটি টেকনিশিয়ান রিভিউ'
                      : 'Verified Community Technician Reviews'}
                  </span>
                </h4>
                <span className="text-xs text-slate-500">
                  {isBn ? 'মোট দৃশ্যমান:' : 'Total Visible:'}{' '}
                  <strong className="text-slate-900 tabular-nums">{receivedByMeReviews.length + communityVerifiedReviews.length}</strong>
                </span>
              </div>

              {receivedByMeReviews.length === 0 && communityVerifiedReviews.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-xs max-w-2xl mx-auto">
                  <Star className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-800">
                    {isBn ? 'এখনও কোনো কমিউনিটি রিভিউ নেই' : 'No Community Reviews Recorded Yet'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                    {isBn
                      ? 'বুকিং সম্পন্ন হওয়ার পর গ্রাহক ও টেকনিশিয়ানরা ফিডব্যাক দিলে তা এখানে দেখা যাবে।'
                      : 'Verified reviews appear here once customers or technicians submit feedback after bookings.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...receivedByMeReviews, ...communityVerifiedReviews].map((rev) => {
                    const isAddressedToMe =
                      rev.targetId === currentUser.id ||
                      (rev.targetName &&
                        currentUser.name &&
                        rev.targetName.toLowerCase() === currentUser.name.toLowerCase());

                    return (
                      <div
                        key={rev.id}
                        className={`p-5 bg-white rounded-2xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between text-xs space-y-3 ${
                          isAddressedToMe ? 'border-emerald-200/90' : 'border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <InitialsAvatar name={rev.reviewerName} size="sm" className="rounded-lg" />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-slate-900">{rev.reviewerName}</span>
                                  {isAddressedToMe && (
                                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                                      {isBn ? 'আপনার জন্য' : 'For You'}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-slate-500 block">
                                  {rev.reviewerRole === 'technician'
                                    ? isBn ? 'টেকনিশিয়ান ফিডব্যাক' : 'Technician Feedback'
                                    : isBn ? 'ভেরিফায়েড গ্রাহক' : 'Verified Customer'}{' '}
                                  · {isBn ? 'প্রাপক:' : 'For'} <strong>{rev.targetName}</strong>
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 text-amber-500">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                                />
                              ))}
                              <span className="font-bold text-slate-700 ml-1 tabular-nums">{rev.rating}.0</span>
                            </div>
                          </div>

                          <p className="text-[11px] font-semibold text-blue-700 mb-1.5">
                            {rev.serviceTitle} {rev.customerArea ? `· ${rev.customerArea}` : ''}
                          </p>

                          <blockquote className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700 italic leading-relaxed">
                            &ldquo;{rev.comment}&rdquo;
                          </blockquote>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                          <span>{rev.date}</span>
                          <button
                            onClick={() => setReviewToFlag(rev)}
                            className="text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
                            title={isBn ? 'অনুপযুক্ত রিভিউ রিপোর্ট করুন' : 'Report inappropriate review to moderation team'}
                          >
                            <Flag className="w-3 h-3" />
                            <span>{isBn ? 'রিপোর্ট' : 'Report'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {selectedBookingForPayment && (
        <PaymentModal
          booking={selectedBookingForPayment}
          onClose={() => setSelectedBookingForPayment(null)}
          onPaymentSuccess={(bId, method, txId) => {
            processPayment(bId, method, txId);
            setSelectedBookingForPayment(null);
          }}
        />
      )}

      {/* Two-Way Review Modal */}
      {selectedBookingForReview && (
        <ReviewModal
          booking={selectedBookingForReview}
          onClose={() => setSelectedBookingForReview(null)}
          onReviewSubmitted={() => setSelectedBookingForReview(null)}
        />
      )}

      {/* Official Printable Invoice & PDF Modal */}
      {selectedBookingForInvoice && (
        <InvoiceModal
          booking={selectedBookingForInvoice}
          onClose={() => setSelectedBookingForInvoice(null)}
        />
      )}

      {/* Flag / Moderation Report Modal */}
      {reviewToFlag && (
        <FlagReviewModal
          review={reviewToFlag}
          onClose={() => setReviewToFlag(null)}
        />
      )}

      {/* Post a Job Quote Request Modal */}
      {isPostJobModalOpen && (
        <PostJobModal
          onClose={() => setIsPostJobModalOpen(false)}
          onJobCreated={() => {
            setIsPostJobModalOpen(false);
            setMainViewTab('quotes');
          }}
        />
      )}
    </section>
  );
};
