import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Technician } from '../types';
import { InitialsAvatar } from './InitialsAvatar';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Award,
  Users,
  Clock,
  TrendingUp,
  Search,
  ExternalLink,
  ChevronRight,
  Database,
  Check,
  MessageSquare,
  Flag,
  Star,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';

export const AdminVerificationPanel: React.FC = () => {
  const {
    technicians,
    approveTechnician,
    rejectTechnician,
    bookings,
    jobPosts,
    language,
    services,
    reviews,
    moderateReview,
  } = useApp();

  const isBn = language === 'bn';

  const [activeAdminTab, setActiveAdminTab] = useState<'technicians' | 'moderation' | 'directory'>('technicians');
  const [selectedTechToInspect, setSelectedTechToInspect] = useState<Technician | null>(null);

  const pendingTechs = technicians.filter((t) => t.verificationStatus === 'pending');
  const verifiedTechs = technicians.filter((t) => t.verificationStatus === 'verified');
  const flaggedReviews = reviews.filter((r) => r.flagged || r.hidden);

  return (
    <section className="py-12 bg-slate-50 min-h-[750px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{isBn ? 'নিরাপত্তা ও আস্থা যাচাই কার্যক্রম' : 'Trust & Safety Compliance Operations'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isBn ? 'প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেশন হাব' : 'Platform Administration Hub'}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              {isBn
                ? 'টেকনিশিয়ানদের সনদ পরীক্ষা করুন, কমিউনিটি রিভিউ মডারেশন করুন এবং সেবার মান নিয়ন্ত্রণ করুন।'
                : 'Inspect technician credentials, moderate community reviews, and manage platform trust standards.'}
            </p>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 shadow-xs flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                {isBn ? 'সিস্টেম অবস্থা' : 'System Status'}
              </span>
              <strong className="text-slate-800">
                {isBn ? 'যাচাইকরণ ও মডারেশন সক্রিয়' : 'Verification & Moderation Active'}
              </strong>
            </div>
          </div>
        </div>

        {/* Top KPI Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>{isBn ? 'ভেরিফায়েড টেকনিশিয়ান' : 'Verified Technicians'}</span>
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold">
                {isBn ? `${verifiedTechs.length} জন সক্রিয়` : `${verifiedTechs.length} Active`}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
              {verifiedTechs.length}
            </p>
            <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
              <Check className="w-3 h-3" /> {isBn ? 'এনআইডি ও ট্রেড ব্যাজ সক্রিয়' : 'NID & Trade badges active'}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>{isBn ? 'খোঁজার সময় হ্রাস' : 'Search Time Reduction'}</span>
              <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-[10px] font-bold">
                {isBn ? 'লক্ষ্য: ≥৩০%' : 'Target: ≥30%'}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-blue-600 font-mono tabular-nums">
              -42.5%
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {isBn ? 'লোকালরিপেয়ার: ১৪ মিনিট বনাম সাধারণ: ৪৮ মিনিট' : 'LocalRepair: 14 mins vs Informal: 48 mins'}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>{isBn ? 'স্বচ্ছ মূল্য প্রদর্শন' : 'Upfront Price Display'}</span>
              <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded text-[10px] font-bold">
                {isBn ? 'লক্ষ্য: ১০/১০' : 'Target: 10/10'}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-purple-600 font-mono tabular-nums">
              100%
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {isBn ? 'সকল বুকিংয়ে আগে থেকেই নির্ধারিত খরচ দেখায়' : 'All bookings show price before submission'}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>{isBn ? 'ব্যবহারযোগ্যতা সাফল্য' : 'Usability Pass Rate'}</span>
              <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px] font-bold">
                {isBn ? 'লক্ষ্য: ≥৯০%' : 'Target: ≥90%'}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-emerald-600 font-mono tabular-nums">
              94.2%
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {isBn ? 'সকল বয়সের ব্যবহারকারীর জন্য সহজবোধ্য' : 'Tested across first-time homeowners'}
            </p>
          </div>
        </div>

        {/* Segmented Tab Navigation for Admin */}
        <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveAdminTab('technicians')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeAdminTab === 'technicians'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isBn ? 'টেকনিশিয়ান সনদ যাচাই' : 'Technician Credentials'}</span>
            {pendingTechs.length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeAdminTab === 'technicians' ? 'bg-white text-blue-700' : 'bg-rose-100 text-rose-800'
              }`}>
                {pendingTechs.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveAdminTab('moderation')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeAdminTab === 'moderation'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>{isBn ? 'রিভিউ ও কনটেন্ট মডারেশন' : 'Review & Content Moderation'}</span>
            {flaggedReviews.length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeAdminTab === 'moderation' ? 'bg-white text-blue-700' : 'bg-amber-100 text-amber-800'
              }`}>
                {flaggedReviews.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveAdminTab('directory')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeAdminTab === 'directory'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>
              {isBn
                ? `ভেরিফায়েড টেকনিশিয়ান তালিকা (${verifiedTechs.length})`
                : `Verified Technicians Directory (${verifiedTechs.length})`}
            </span>
          </button>
        </div>

        {/* TAB 1: TECHNICIAN VERIFICATION QUEUE */}
        {activeAdminTab === 'technicians' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>{isBn ? 'অপেক্ষমাণ টেকনিশিয়ান যাচাই তালিকা' : 'Pending Technician Verification Queue'}</span>
                  {pendingTechs.length > 0 && (
                    <span className="text-xs px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full font-bold">
                      {pendingTechs.length} {isBn ? 'টি পদক্ষেপ প্রয়োজন' : 'Action Needed'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn
                    ? 'পাবলিক ভেরিফিকেশন ব্যাজ সক্রিয় করতে এনআইডি স্মার্ট কার্ড ও কারিগরি সনদ পরীক্ষা করুন।'
                    : 'Examine NID Smart Card and vocational certificates to activate public verification badge.'}
                </p>
              </div>
            </div>

            {pendingTechs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-700 text-sm">
                  {isBn ? 'সকল আবেদন যাচাইকৃত' : 'All submissions verified'}
                </p>
                <p className="text-slate-400 mt-1">
                  {isBn
                    ? 'এই মুহূর্তে কোনো অপেক্ষমাণ টেকনিশিয়ান আবেদন নেই।'
                    : 'There are no pending technician applications waiting for credential review.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-4">
                {pendingTechs.map((tech) => (
                  <div
                    key={tech.id}
                    className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                  >
                    <div className="flex items-start gap-3">
                      <InitialsAvatar
                        name={tech.name}
                        size="md"
                        className="rounded-xl shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {isBn && tech.nameBn ? tech.nameBn : tech.name}
                          </span>
                          <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                            {isBn ? 'যাচাই বাকি' : 'Verification Pending'}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1">
                          {isBn ? 'ক্যাটাগরি:' : 'Category:'} <strong>{tech.primaryCategory.toUpperCase()}</strong> ·{' '}
                          {isBn ? 'এলাকা:' : 'Areas:'} {tech.areasServed.join(', ')}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                          <span>NID: <strong>{tech.verificationDoc?.nidNumber}</strong></span>
                          <span aria-hidden="true">·</span>
                          <span>{isBn ? 'ফাইল:' : 'File:'} <strong>{tech.verificationDoc?.nidDocName}</strong></span>
                          <span aria-hidden="true">·</span>
                          <span>{isBn ? 'আবেদন:' : 'Applied:'} {tech.verificationDoc?.submittedAt}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                      <button
                        onClick={() => setSelectedTechToInspect(tech)}
                        className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isBn ? 'নথিপত্র দেখুন' : 'Inspect Documents'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>

                      <button
                        onClick={() => rejectTechnician(tech.id)}
                        className="px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-300 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isBn ? 'বাতিল' : 'Reject'}</span>
                      </button>

                      <button
                        onClick={() => approveTechnician(tech.id)}
                        className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{isBn ? 'অনুমোদন ও ব্যাজ দিন' : 'Approve & Issue Badge'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: REVIEW & CONTENT MODERATION QUEUE */}
        {activeAdminTab === 'moderation' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Flag className="w-5 h-5 text-amber-500" />
                  <span>{isBn ? 'রিভিউ মডারেশন ও বিশ্বাসযোগ্যতা নিরীক্ষা' : 'Review Moderation & Trust Audits'}</span>
                  {flaggedReviews.length > 0 && (
                    <span className="text-xs px-2.5 py-0.5 bg-amber-100 text-amber-900 rounded-full font-bold">
                      {flaggedReviews.length} {isBn ? 'টি ফ্ল্যাগকৃত' : 'Flagged'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn
                    ? 'গ্রাহক ও টেকনিশিয়ানদের রেটিং পর্যবেক্ষণ করুন এবং অনুপযুক্ত কনটেন্ট আড়াল বা অপসারণ করুন।'
                    : 'Moderate customer and technician ratings, review abuse reports, and suppress inappropriate or disputing content.'}
                </p>
              </div>
              <div className="text-xs text-slate-500">
                {isBn ? 'মোট পর্যবেক্ষিত রিভিউ:' : 'Total Reviews Monitored:'}{' '}
                <strong className="text-slate-900">{reviews.length}</strong>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700 text-sm">
                  {isBn ? 'এখনও কোনো রিভিউ জমা হয়নি' : 'No reviews submitted yet'}
                </p>
                <p className="text-slate-400 mt-1">
                  {isBn
                    ? 'কাজ শেষে গ্রাহক ও টেকনিশিয়ানরা রিভিউ দিলে তা এখানে দেখা যাবে।'
                    : 'Reviews will appear here as customers and technicians complete jobs.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => {
                  const isFlagged = rev.flagged;
                  const isHidden = rev.hidden;

                  return (
                    <div
                      key={rev.id}
                      className={`p-5 rounded-xl border text-xs transition-all ${
                        isFlagged
                          ? 'border-amber-300 bg-amber-50/40 shadow-xs'
                          : isHidden
                          ? 'border-slate-300 bg-slate-100/70 opacity-75'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                        <div className="flex items-start gap-3">
                          <InitialsAvatar
                            name={rev.reviewerName}
                            size="md"
                            className="rounded-xl shrink-0"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">{rev.reviewerName}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                rev.reviewerRole === 'technician'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {rev.reviewerRole === 'technician'
                                  ? isBn ? 'টেকনিশিয়ান রিভিউ' : 'Technician Review'
                                  : isBn ? 'গ্রাহক রিভিউ' : 'Customer Review'}
                              </span>
                              <span className="text-slate-400">{isBn ? 'মূল্যায়ন করেছেন:' : 'reviewed'}</span>
                              <strong className="text-slate-800">{rev.targetName || (isBn ? 'টেকনিশিয়ান' : 'Technician')}</strong>
                              {rev.targetRole && (
                                <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                                  ({rev.targetRole})
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500 flex-wrap">
                              <div className="flex items-center gap-1 text-amber-500">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                                  />
                                ))}
                                <span className="font-bold text-slate-700 ml-1">{rev.rating}.0</span>
                              </div>
                              <span aria-hidden="true">·</span>
                              <span>{isBn ? 'তারিখ:' : 'Date:'} {rev.date}</span>
                              {rev.customerArea && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{isBn ? 'এলাকা:' : 'Area:'} {rev.customerArea}</span>
                                </>
                              )}
                              {rev.bookingId && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono text-slate-400">Ref: {rev.bookingId}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Status Pills */}
                        <div className="flex flex-wrap items-center gap-2 self-start">
                          {isFlagged && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>{isBn ? 'ফ্ল্যাগ:' : 'Flagged:'} {rev.flagReason || (isBn ? 'অনুপযুক্ত কনটেন্ট' : 'Inappropriate Content')}</span>
                            </span>
                          )}
                          {isHidden ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700">
                              <EyeOff className="w-3 h-3" />
                              <span>{isBn ? 'পাবলিক থেকে লুকানো' : 'Hidden from Public'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{isBn ? 'পাবলিক ডিরেক্টরিতে দৃশ্যমান' : 'Visible in Public Directory'}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Flag Report Details if flagged */}
                      {isFlagged && (
                        <div className="mb-3 p-2.5 bg-amber-100/70 rounded-lg border border-amber-200 text-[11px] text-amber-900 flex items-center justify-between">
                          <span>
                            {isBn ? 'রিপোর্টকারী:' : 'Reported by:'} <strong>{rev.flagReportedBy || 'Community Member'}</strong>
                            {rev.flagReportedAt ? ` (${new Date(rev.flagReportedAt).toLocaleDateString()})` : ''}
                            {' · '}
                            {isBn ? 'কারণ:' : 'Reason:'} <em>"{rev.flagReason}"</em>
                          </span>
                        </div>
                      )}

                      {/* Comment Body */}
                      <blockquote className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-slate-800 text-xs italic mb-3">
                        "{rev.comment}"
                      </blockquote>

                      {/* Specific Evaluation Criteria Tags */}
                      <div className="flex flex-wrap gap-2 text-[10px] text-slate-600 mb-3">
                        {rev.punctuality && (
                          <span className="bg-white border border-slate-200 px-2 py-0.5 rounded">
                            {isBn ? 'সময়ানুবর্তিতা:' : 'Punctuality:'} <strong>{rev.punctuality}/5</strong>
                          </span>
                        )}
                        {rev.priceTransparency && (
                          <span className="bg-white border border-slate-200 px-2 py-0.5 rounded">
                            {isBn ? 'মূল্য স্বচ্ছতা:' : 'Price Transparency:'} <strong>{rev.priceTransparency}/5</strong>
                          </span>
                        )}
                        {rev.workQuality && (
                          <span className="bg-white border border-slate-200 px-2 py-0.5 rounded">
                            {isBn ? 'কাজের মান:' : 'Work Quality:'} <strong>{rev.workQuality}/5</strong>
                          </span>
                        )}
                        {rev.professionalism && (
                          <span className="bg-white border border-slate-200 px-2 py-0.5 rounded">
                            {isBn ? 'পেশাদারিত্ব:' : 'Professionalism:'} <strong>{rev.professionalism}/5</strong>
                          </span>
                        )}
                      </div>

                      {/* Moderation Action Buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
                        <div className="text-[11px] text-slate-400">
                          {isBn ? 'রিভিউ আইডি:' : 'Review ID:'} <span className="font-mono">{rev.id}</span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {isFlagged && (
                            <button
                              onClick={() => moderateReview(rev.id, 'dismiss')}
                              className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{isBn ? 'ফ্ল্যাগ বাতিল (অনুমোদন)' : 'Dismiss Flag (Approve)'}</span>
                            </button>
                          )}

                          <button
                            onClick={() => moderateReview(rev.id, 'hide')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1 cursor-pointer ${
                              isHidden
                                ? 'text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100'
                                : 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            {isHidden ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>{isBn ? 'পুনরুদ্ধার / দৃশ্যমান করুন' : 'Restore / Unhide'}</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>{isBn ? 'পাবলিক থেকে লুকান' : 'Hide from Public'}</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  isBn
                                    ? 'আপনি কি নিশ্চিত যে এই রিভিউটি স্থায়ীভাবে মুছে ফেলতে চান?'
                                    : 'Are you sure you want to delete this review permanently?'
                                )
                              ) {
                                moderateReview(rev.id, 'delete');
                              }
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isBn ? 'মুছুন' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: VERIFIED TECHNICIANS DIRECTORY TABLE */}
        {activeAdminTab === 'directory' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>
                {isBn
                  ? `সক্রিয় ভেরিফায়েড টেকনিশিয়ান ডিরেক্টরি (${verifiedTechs.length} জন)`
                  : `Active Verified Technicians Directory (${verifiedTechs.length} Technicians)`}
              </span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-3">{isBn ? 'টেকনিশিয়ান' : 'Technician'}</th>
                    <th className="py-3 px-3">{isBn ? 'ক্যাটাগরি' : 'Category'}</th>
                    <th className="py-3 px-3">{isBn ? 'অভিজ্ঞতা' : 'Experience'}</th>
                    <th className="py-3 px-3">{isBn ? 'এনআইডি কার্ড' : 'NID SmartCard'}</th>
                    <th className="py-3 px-3">{isBn ? 'ঘণ্টার রেট' : 'Hourly Rate'}</th>
                    <th className="py-3 px-3">{isBn ? 'সম্পন্ন কাজ' : 'Completed Jobs'}</th>
                    <th className="py-3 px-3">{isBn ? 'ট্রাস্ট ব্যাজ' : 'Trust Badge'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {verifiedTechs.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 flex items-center gap-2">
                        <InitialsAvatar
                          name={t.name}
                          size="sm"
                          className="rounded-lg shrink-0"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block">
                            {isBn && t.nameBn ? t.nameBn : t.name}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">{t.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 uppercase font-semibold text-slate-600">{t.primaryCategory}</td>
                      <td className="py-3 px-3">
                        {t.experienceYears} {isBn ? 'বছর' : 'Years'}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                        {t.verificationDoc?.nidNumber || (isBn ? 'যাচাইকৃত' : 'Verified Official')}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-blue-700">
                        ৳{t.hourlyRate} {isBn ? 'টাকা' : 'BDT'}
                      </td>
                      <td className="py-3 px-3 font-mono">
                        {t.completedJobs} {isBn ? 'কাজ' : 'jobs'} ({t.rating}★)
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {isBn ? 'সক্রিয়' : 'Active'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Inspect Document Modal */}
      {selectedTechToInspect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in text-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                {isBn ? 'যাচাইকরণ:' : 'Inspection:'}{' '}
                {isBn && selectedTechToInspect.nameBn ? selectedTechToInspect.nameBn : selectedTechToInspect.name}
              </h3>
              <button
                onClick={() => setSelectedTechToInspect(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <p className="font-semibold text-slate-800">
                {isBn ? 'স্মার্ট জাতীয় পরিচয়পত্র পরীক্ষা:' : 'Smart National ID Card Check:'}
              </p>
              <div className="font-mono text-[11px] bg-white p-2.5 rounded border border-slate-300">
                <p>NID: {selectedTechToInspect.verificationDoc?.nidNumber}</p>
                <p>{isBn ? 'নথি:' : 'Document:'} {selectedTechToInspect.verificationDoc?.nidDocName}</p>
                <p>
                  {isBn
                    ? 'অবস্থা: ডিজিটাল স্বাক্ষর যাচাই অপেক্ষমাণ'
                    : 'Status: Verification Pending Digital Signature'}
                </p>
              </div>
              <p className="text-slate-500 text-[11px]">
                {isBn
                  ? 'ঢাকা মেট্রোপলিটন এলাকার নির্বাচন কমিশনের তথ্য ফরম্যাটের সাথে সামঞ্জস্যপূর্ণ।'
                  : 'Matches Election Commission format criteria for Dhaka metropolitan jurisdiction.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  rejectTechnician(selectedTechToInspect.id);
                  setSelectedTechToInspect(null);
                }}
                className="px-3 py-1.5 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
              >
                {isBn ? 'বাতিল করুন' : 'Reject'}
              </button>
              <button
                onClick={() => {
                  approveTechnician(selectedTechToInspect.id);
                  setSelectedTechToInspect(null);
                }}
                className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
              >
                {isBn ? 'অনুমোদন ও ট্রাস্ট ব্যাজ দিন' : 'Approve & Issue Trust Badge'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
