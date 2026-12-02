import React, { useState } from 'react';
import { Technician, Review } from '../types';
import { useApp } from '../context/AppContext';
import { InitialsAvatar } from './InitialsAvatar';
import { FlagReviewModal } from './FlagReviewModal';
import { ShieldCheck, Star, Award, CheckCircle, MapPin, X, FileText, Flag } from 'lucide-react';

interface TechnicianProfileModalProps {
  technician: Technician | null;
  onClose: () => void;
  onBookNow: (technician: Technician) => void;
}

export const TechnicianProfileModal: React.FC<TechnicianProfileModalProps> = ({
  technician,
  onClose,
  onBookNow,
}) => {
  const { reviews } = useApp();
  const [flaggingReview, setFlaggingReview] = useState<Review | null>(null);

  if (!technician) return null;

  const techReviews = reviews.filter(
    (r) =>
      (r.targetId === technician.id || (r as any).technicianId === technician.id) &&
      !r.hidden
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Profile Info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-slate-200">
          <InitialsAvatar
            name={technician.name}
            size="xl"
            className="rounded-2xl shrink-0"
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-extrabold text-slate-900">
                {technician.name}
              </h3>
              {technician.verificationStatus === 'verified' && (
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>NID & Trade Verified</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
              <span>{technician.experienceYears} Years Experience</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-amber-600 font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {technician.rating > 0 ? technician.rating : 'New'} ({technician.totalReviews} reviews)
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600 font-mono font-bold text-blue-700">
                ৳{technician.hourlyRate} <span className="text-[10px] font-normal text-slate-500">BDT/hr</span>
              </span>
            </p>

            <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{technician.areasServed.join(', ')}</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="py-4 border-b border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            About Technician
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {technician.bio}
          </p>
        </div>

        {/* Verification Credentials Proof Section */}
        <div className="py-4 border-b border-slate-100 bg-slate-50/70 -mx-6 md:-mx-8 px-6 md:px-8">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>Government ID & Admin Verification Record</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-800">
                  National ID Smart Card
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  {technician.verificationDoc?.nidNumber || 'Verified Official'}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium mt-1">
                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                  Admin Physically Inspected
                </span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-start gap-2.5">
              <Award className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-800">
                  Trade License / BMET Cert
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  {technician.verificationDoc?.tradeCertName || 'Electrical / HVAC Vocational Certified'}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium mt-1">
                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                  Skill Assessment Passed
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Specialties */}
        <div className="py-4 border-b border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            Key Specialties
          </h4>
          <div className="flex flex-wrap gap-2">
            {technician.specialties.map((spec, i) => (
              <span
                key={i}
                className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        {/* Customer Reviews & Feedback */}
        <div className="py-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Verified Customer Reviews ({techReviews.length})
            </h4>
            <span className="text-xs text-slate-500">
              From verified completed jobs only
            </span>
          </div>

          {techReviews.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-2">
              No reviews recorded yet for this technician.
            </p>
          ) : (
            <div className="space-y-3">
              {techReviews.map((rev) => (
                <div key={rev.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{rev.reviewerName}</span>
                      {rev.customerArea && <span className="text-slate-400">({rev.customerArea})</span>}
                      <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded text-[10px] font-semibold border border-emerald-200">
                        Verified Job
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{rev.rating}.0</span>
                      </div>
                      <button
                        onClick={() => setFlaggingReview(rev)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        title="Report inappropriate review"
                        aria-label="Report review"
                      >
                        <Flag className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    {rev.comment}
                  </p>
                  <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{rev.serviceTitle}</span>
                    <span>{rev.date}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Bottom */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Listed Service Rate:</p>
            <p className="text-lg font-bold text-slate-900 font-mono">
              ৳{technician.hourlyRate} <span className="text-xs font-normal text-slate-500">BDT</span>
            </p>
          </div>

          <button
            onClick={() => {
              onClose();
              onBookNow(technician);
            }}
            className="px-6 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20"
          >
            Book This Technician Directly
          </button>
        </div>
      </div>

      {flaggingReview && (
        <FlagReviewModal
          review={flaggingReview}
          onClose={() => setFlaggingReview(null)}
        />
      )}
    </div>
  );
};
