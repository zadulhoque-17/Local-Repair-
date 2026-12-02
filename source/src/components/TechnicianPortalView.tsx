import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobPost, Booking, Technician } from '../types';
import { api } from '../services/api';
import { InitialsAvatar } from './InitialsAvatar';
import { ProfileEditModal } from './ProfileEditModal';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Send,
  Star,
  DollarSign,
  TrendingUp,
  AlertCircle,
  FileText,
  UserCheck,
  Edit3,
} from 'lucide-react';

export const TechnicianPortalView: React.FC = () => {
  const {
    currentUser,
    technicians,
    jobPosts,
    bookings,
    submitJobBid,
    updateBookingStatus,
    showToast,
    language,
  } = useApp();

  const isBn = language === 'bn';

  // Find technician record in state
  const techRecord =
    technicians.find((t) => t.id === currentUser.id || t.phone === currentUser.phone) ||
    technicians[0];

  const [activeSubTab, setActiveSubTab] = useState<'feed' | 'my-jobs' | 'profile'>('feed');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Quotation dialog
  const [biddingJob, setBiddingJob] = useState<JobPost | null>(null);
  const [proposedAmount, setProposedAmount] = useState<number>(1000);
  const [estimatedHours, setEstimatedHours] = useState<number>(2);
  const [coverNote, setCoverNote] = useState<string>('');

  // Assigned bookings for this technician
  const assignedBookings = bookings.filter(
    (b) => b.technicianId === techRecord.id || b.technicianName === currentUser.name
  );

  const openJobs = jobPosts.filter((j) => j.status === 'open' || j.status === 'in_bidding');

  const handleOpenBid = (job: JobPost) => {
    setBiddingJob(job);
    setProposedAmount(Math.round((job.budgetMin + job.budgetMax) / 2));
    setEstimatedHours(2);
    setCoverNote(
      isBn
        ? `${job.area} এলাকায় প্রয়োজনীয় টেস্টার গেজ ও যন্ত্রপাতিসহ সময়মতো পৌঁছাতে প্রস্তুত।`
        : `Ready to arrive with proper testing gauges and tools in ${job.area}.`
    );
  };

  const handleSendQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!biddingJob) return;

    if (proposedAmount <= 0) {
      showToast(
        isBn ? 'ত্রুটি' : 'Error',
        isBn ? 'অনুগ্রহ করে একটি সঠিক পরিমাণ লিখুন' : 'Please enter a valid amount',
        'error'
      );
      return;
    }

    submitJobBid(biddingJob.id, {
      jobId: biddingJob.id,
      technicianId: techRecord.id,
      technicianName: techRecord.name,
      technicianAvatar: techRecord.avatar,
      technicianRating: techRecord.rating || 5.0,
      proposedAmount,
      estimatedHours,
      coverNote: coverNote.trim(),
    });

    // Also coordinate with backend
    await api.submitBid(biddingJob.id, {
      technicianId: techRecord.id,
      technicianName: techRecord.name,
      technicianAvatar: techRecord.avatar,
      technicianRating: techRecord.rating || 5.0,
      proposedAmount,
      estimatedHours,
      coverNote: coverNote.trim(),
    });

    setBiddingJob(null);
  };

  return (
    <section className="py-10 bg-slate-50 min-h-[750px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Technician Status & Credentials Banner */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <InitialsAvatar name={techRecord.name} size="lg" className="rounded-2xl shrink-0" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    {isBn && techRecord.nameBn ? techRecord.nameBn : techRecord.name}
                  </h1>
                  {techRecord.verificationStatus === 'verified' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      {isBn ? 'এডমিন ভেরিফায়েড' : 'Admin Verified'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                      <Clock className="w-4 h-4 text-amber-600" />
                      {isBn ? 'যাচাইকরণ প্রক্রিয়াধীন' : 'Verification Under Review'}
                    </span>
                  )}
                  <button
                    onClick={() => setIsProfileModalOpen(true)}
                    className="ml-2 px-3 py-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isBn ? 'প্রোফাইল ও রেট এডিট' : 'Edit Profile & Rate'}</span>
                  </button>
                </div>

                <p className="text-sm text-slate-600 mt-1">
                  {techRecord.primaryCategory.toUpperCase()} {isBn ? 'বিশেষজ্ঞ' : 'Specialist'} ·{' '}
                  {isBn ? 'তালিকাভুক্ত রেট:' : 'Listed Rate:'}{' '}
                  <strong className="font-mono text-blue-700">
                    ৳{techRecord.hourlyRate} {isBn ? 'টাকা/ঘণ্টা' : 'BDT/hr'}
                  </strong>
                </p>

                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                  <span>
                    {isBn ? 'এলাকা:' : 'Coverage:'}{' '}
                    {(isBn && techRecord.areasServedBn?.length
                      ? techRecord.areasServedBn
                      : techRecord.areasServed
                    ).join(', ')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1 font-bold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {techRecord.rating > 0 ? techRecord.rating : '5.0'} ({techRecord.totalReviews}{' '}
                    {isBn ? 'রিভিউ' : 'reviews'})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {assignedBookings.length} {isBn ? 'টি সক্রিয় ও পূর্ববর্তী বুকিং' : 'Active & Past Bookings'}
                  </span>
                </div>
              </div>
            </div>

            {/* Stepper guidance for technician */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-1.5 md:max-w-xs">
              <span className="font-bold text-slate-900 block text-xs">
                {isBn ? 'টেকনিশিয়ান কাজের ধাপ:' : 'Technician Workflow Steps:'}
              </span>
              <p className="flex items-center gap-1.5 text-slate-600">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">1</span>
                <span>{isBn ? 'উন্মুক্ত কাজ দেখুন ও কোটেশন পাঠান' : 'Browse Open Jobs & Send Quote'}</span>
              </p>
              <p className="flex items-center gap-1.5 text-slate-600">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">2</span>
                <span>{isBn ? 'গ্রাহকের অনুমোদনের অপেক্ষা করুন' : 'Wait for Customer Acceptance'}</span>
              </p>
              <p className="flex items-center gap-1.5 text-slate-600">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">3</span>
                <span>{isBn ? 'কাজ সম্পন্ন করুন ও পেমেন্ট নিন' : 'Complete Job & Receive Payment'}</span>
              </p>
            </div>
          </div>

          {/* Sub Navigation */}
          <div className="flex flex-wrap items-center gap-2 mt-6 pt-6 border-t border-slate-100">
            <button
              onClick={() => setActiveSubTab('feed')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'feed'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? `উন্মুক্ত কাজের ফিড (${openJobs.length})` : `Available Jobs Feed (${openJobs.length})`}
            </button>

            <button
              onClick={() => setActiveSubTab('my-jobs')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'my-jobs'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? `আমার নির্ধারিত অর্ডার (${assignedBookings.length})` : `My Assigned Orders (${assignedBookings.length})`}
            </button>

            <button
              onClick={() => setActiveSubTab('profile')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'profile'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'ভেরিফিকেশন প্রোফাইল' : 'Verification Profile'}
            </button>
          </div>
        </div>

        {/* SUBTAB 1: Open Jobs Feed for Technician to submit quotes */}
        {activeSubTab === 'feed' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isBn ? 'ঢাকায় চলমান মেরামতের অনুরোধ' : 'Open Repair Requests in Dhaka'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn
                    ? 'গ্রাহকের সমস্যার বিবরণ ও সময়সূচী দেখে আপনার প্রতিযোগিতামূলক মূল্য কোটেশন পাঠান।'
                    : 'Review customer issue descriptions, schedule, and send your competitive price quotation.'}
                </p>
              </div>
            </div>

            {openJobs.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-base font-bold text-slate-800">
                  {isBn ? 'এই মুহূর্তে কোনো খোলা কাজ নেই' : 'No open jobs at this moment'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isBn ? 'নতুন অনুরোধ নিয়মিত যোগ হয়, কিছুক্ষণ পর আবার দেখুন।' : 'Check back soon as new requests are posted frequently.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {openJobs.map((job) => {
                  const alreadyBid = job.bids.some(
                    (b) => b.technicianId === techRecord.id || b.technicianName === currentUser.name
                  );

                  return (
                    <div
                      key={job.id}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-bold text-slate-400">#{job.id}</span>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                              job.urgency === 'emergency'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {isBn
                              ? job.urgency === 'emergency' ? 'জরুরি' : 'সাধারণ'
                              : job.urgency.toUpperCase()}
                          </span>
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            {job.category.toUpperCase()}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                          {job.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <span>{job.area} ({job.address})</span>
                          </div>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isBn ? 'গ্রাহক:' : 'Customer:'} <strong>{job.customerName}</strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isBn ? 'সময়:' : 'Time:'} {job.preferredDate} ({job.preferredTimeSlot})
                          </span>
                        </div>
                      </div>

                      {/* Right Budget & Bid Action */}
                      <div className="flex flex-col items-start sm:items-end justify-between shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 gap-3">
                        <div className="sm:text-right">
                          <span className="text-xs text-slate-500">
                            {isBn ? 'গ্রাহকের বাজেট সীমা:' : 'Customer Budget Limit:'}
                          </span>
                          <p className="text-xl font-extrabold text-blue-700 font-mono">
                            ৳{job.budgetMin} - ৳{job.budgetMax}{' '}
                            <span className="text-xs font-normal text-slate-400">
                              {isBn ? 'টাকা' : 'BDT'}
                            </span>
                          </p>
                        </div>

                        {alreadyBid ? (
                          <span className="px-4 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
                            {isBn ? '✓ কোটেশন পাঠানো হয়েছে' : '✓ Quote Submitted'}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleOpenBid(job)}
                            className="px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isBn ? 'কোটেশন পাঠান' : 'Submit Quotation'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 2: My Assigned Orders / Bookings */}
        {activeSubTab === 'my-jobs' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">
              {isBn ? 'আমার সক্রিয় কাজের তালিকা ও ইনভয়েস' : 'My Active Service Tasks & Invoices'}
            </h2>

            {assignedBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-base font-bold text-slate-800">
                  {isBn ? 'এখনও কোনো নির্ধারিত কাজ নেই' : 'No assigned tasks yet'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isBn
                    ? 'উন্মুক্ত কাজে কোটেশন পাঠান অথবা গ্রাহকের সরাসরি বুকিংয়ের অপেক্ষা করুন।'
                    : 'Submit bids on open jobs or wait for direct bookings from customers.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {assignedBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {b.id}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 capitalize">
                          {b.status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                          {b.paymentStatus === 'paid_online'
                            ? isBn ? 'অনলাইনে পরিশোধিত' : 'Paid via bKash'
                            : isBn ? 'পেমেন্ট বাকি' : 'Payment Pending'}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">
                        {isBn && b.serviceTitleBn ? b.serviceTitleBn : b.serviceTitle}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {isBn ? 'ঠিকানা:' : 'Address:'} <strong>{b.address} ({b.area})</strong>
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>
                          {isBn ? 'গ্রাহক:' : 'Customer:'} <strong>{b.customerName}</strong>
                        </span>
                        <a href={`tel:${b.customerPhone}`} className="text-blue-600 font-mono font-bold flex items-center gap-1 hover:underline">
                          <Phone className="w-3.5 h-3.5" /> {b.customerPhone}
                        </a>
                      </div>
                    </div>

                    {/* Progress Action Controls */}
                    <div className="flex flex-col items-start md:items-end gap-2.5 shrink-0">
                      <div className="text-right">
                        <span className="text-xs text-slate-500">
                          {isBn ? 'নির্ধারিত সার্ভিস ফি:' : 'Billed Service Fee:'}
                        </span>
                        <p className="text-lg font-extrabold text-blue-700 font-mono">
                          ৳{b.finalAmount} {isBn ? 'টাকা' : 'BDT'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => updateBookingStatus(b.id, 'technician_en_route')}
                            className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl cursor-pointer"
                          >
                            {isBn ? 'যাত্রা শুরু চিহ্নিত করুন' : 'Mark En Route to Client'}
                          </button>
                        )}
                        {b.status === 'technician_en_route' && (
                          <button
                            onClick={() => updateBookingStatus(b.id, 'in_progress')}
                            className="px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
                          >
                            {isBn ? 'কাজ শুরু চিহ্নিত করুন' : 'Mark Work Started'}
                          </button>
                        )}
                        {b.status === 'in_progress' && (
                          <button
                            onClick={() => updateBookingStatus(b.id, 'completed')}
                            className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
                          >
                            {isBn ? 'কাজ সম্পন্ন চিহ্নিত করুন' : 'Mark Service Completed'}
                          </button>
                        )}
                        {b.status === 'completed' && (
                          <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> {isBn ? 'কাজ সম্পন্ন হয়েছে' : 'Work Finished'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 3: Verification Documents & Credentials */}
        {activeSubTab === 'profile' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {isBn ? 'জাতীয় পরিচয়পত্র ও সনদপত্রের রেকর্ড' : 'Government Identity & Accreditation Record'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {isBn
                  ? 'আপনার জমাকৃত নথিপত্র নিরাপদে সংরক্ষিত এবং লোকালরিপেয়ার এডমিনিস্ট্রেশন দ্বারা পর্যালোচিত।'
                  : 'Your submitted documents are securely stored and reviewed by the LocalRepair administration.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>{isBn ? 'স্মার্ট জাতীয় পরিচয়পত্র (NID)' : 'Smart National ID Card (NID)'}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-300 font-mono text-xs space-y-1">
                  <p>{isBn ? 'নম্বর:' : 'Number:'} <strong>{techRecord.verificationDoc?.nidNumber || '1989269450001248'}</strong></p>
                  <p>{isBn ? 'ফাইল:' : 'File:'} <strong>{techRecord.verificationDoc?.nidDocName || 'NID_SmartCard.pdf'}</strong></p>
                  <p>{isBn ? 'জমাদানের তারিখ:' : 'Submission Date:'} {techRecord.verificationDoc?.submittedAt || '2026-01-14'}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    {isBn ? 'এডমিন যাচাই অবস্থা:' : 'Admin Verification Status:'} {techRecord.verificationStatus.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>{isBn ? 'কারিগরি সনদ ও লাইসেন্স' : 'Technical Accreditation & Licensing'}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-300 font-mono text-xs space-y-1">
                  <p>{isBn ? 'সনদপত্র:' : 'Certification:'} <strong>{techRecord.verificationDoc?.tradeCertName || 'BMET HVAC Vocational License'}</strong></p>
                  <p>{isBn ? 'অভিজ্ঞতা:' : 'Field Experience:'} <strong>{techRecord.experienceYears} {isBn ? 'বছর (ঢাকায়)' : 'Years in Dhaka'}</strong></p>
                  <p>{isBn ? 'পরীক্ষিত যন্ত্রপাতি: ইনসুলেটেড মাল্টিমিটার, লিক গেজ, প্রেসার জেট' : 'Tools Inspected: Insulated Multi-meter, Leak Gauge, Pressure Jet'}</p>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isBn
                    ? 'ভেরিফায়েড টেকনিশিয়ানরা অগ্রাধিকারভিত্তিক কাজের অ্যালার্ট পান এবং গ্রাহকদের সার্চে শীর্ষে থাকেন।'
                    : 'Verified technicians receive priority job alerts and are featured directly in customer search results.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Technician Bid Quotation Modal */}
      {biddingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 animate-in fade-in">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">
              {isBn ? 'গ্রাহকের জন্য মেরামত কোটেশন পাঠান' : 'Submit Repair Proposal to Customer'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {isBn ? 'কাজ:' : 'Job:'} <strong>{biddingJob.title}</strong> ({biddingJob.area})
            </p>

            <form onSubmit={handleSendQuote} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'প্রস্তাবিত ফি (৳ টাকা)' : 'Proposed Fee (৳ BDT)'}
                </label>
                <input
                  type="number"
                  step={50}
                  value={proposedAmount}
                  onChange={(e) => setProposedAmount(Number(e.target.value))}
                  className="w-full text-lg font-bold font-mono bg-white border border-slate-300 rounded-xl p-3 text-blue-700"
                />
                <span className="text-[11px] text-slate-500">
                  {isBn ? 'গ্রাহকের বাজেট সীমা:' : 'Customer budget range:'} ৳{biddingJob.budgetMin} - ৳{biddingJob.budgetMax} {isBn ? 'টাকা' : 'BDT'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'আনুমানিক সময় (ঘণ্টা)' : 'Estimated Duration (Hours)'}
                </label>
                <input
                  type="number"
                  step={0.5}
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(Number(e.target.value))}
                  className="w-full text-sm bg-white border border-slate-300 rounded-xl p-3 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'গ্রাহকের জন্য নোট' : 'Cover Note to Homeowner'}
                </label>
                <textarea
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  rows={3}
                  className="w-full text-sm bg-white border border-slate-300 rounded-xl p-3 text-slate-900"
                  placeholder={isBn ? 'যন্ত্রপাতি, সময়নিষ্ঠা ও নিরাপত্তা উল্লেখ করুন...' : 'Mention equipment, arrival punctuality, safety...'}
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setBiddingJob(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 cursor-pointer"
                >
                  {isBn ? 'কোটেশন পাঠান' : 'Send Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Technician Profile Edit Modal */}
      {isProfileModalOpen && (
        <ProfileEditModal
          onClose={() => setIsProfileModalOpen(false)}
          onUpdated={() => {}}
        />
      )}
    </section>
  );
};
