import React, { useState } from 'react';
import { Booking } from '../types';
import { useApp } from '../context/AppContext';
import { X, Star, ShieldCheck, CheckCircle2, MessageSquare, AlertCircle } from 'lucide-react';

interface ReviewModalProps {
  booking: Booking;
  onClose: () => void;
  onReviewSubmitted: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  booking,
  onClose,
  onReviewSubmitted,
}) => {
  const { addReview, currentUser } = useApp();

  const isTechnicianReviewing = currentUser.role === 'technician';

  const [rating, setRating] = useState<number>(5);
  const [punctualityRating, setPunctualityRating] = useState<number>(5);
  const [skillRating, setSkillRating] = useState<number>(5);
  const [behaviorRating, setBehaviorRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const renderStars = (currentVal: number, onChange: (val: number) => void) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              className={`w-5 h-5 ${
                star <= currentVal
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!comment.trim()) {
      setErrorMsg('Please write your feedback comment before submitting');
      return;
    }

    if (isTechnicianReviewing) {
      addReview({
        bookingId: booking.id,
        reviewerRole: 'technician',
        reviewerId: currentUser.id,
        reviewerName: currentUser.name,
        targetId: booking.customerId,
        targetName: booking.customerName,
        targetRole: 'customer',
        customerArea: booking.area,
        rating,
        punctualityRating,
        skillRating,
        behaviorRating,
        comment: comment.trim(),
        serviceTitle: booking.serviceTitle,
      });
    } else {
      addReview({
        bookingId: booking.id,
        reviewerRole: 'customer',
        reviewerId: currentUser.id,
        reviewerName: currentUser.name || booking.customerName,
        targetId: booking.technicianId,
        targetName: booking.technicianName,
        targetRole: 'technician',
        customerArea: booking.area,
        rating,
        punctualityRating,
        skillRating,
        behaviorRating,
        comment: comment.trim(),
        serviceTitle: booking.serviceTitle,
      });
    }

    onReviewSubmitted();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 mb-1">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>Verified Marketplace Rating</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {isTechnicianReviewing ? 'Rate Customer & Job Experience' : 'Rate Technician Performance'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTechnicianReviewing ? (
              <>Customer: <strong>{booking.customerName}</strong> · Service: <strong>{booking.serviceTitle}</strong></>
            ) : (
              <>Technician: <strong>{booking.technicianName}</strong> · Service: <strong>{booking.serviceTitle}</strong></>
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
          {/* Main Rating */}
          <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 text-center">
            <span className="font-bold text-slate-800 text-sm block mb-1">
              Overall Satisfaction Score
            </span>
            <div className="flex justify-center my-2">
              {renderStars(rating, setRating)}
            </div>
            <span className="text-[11px] font-bold text-amber-800 font-mono">
              {rating === 5 ? 'Excellent (5.0)' : `${rating}.0`}
            </span>
          </div>

          {/* Sub-ratings */}
          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800 block">
                  {isTechnicianReviewing ? 'Punctuality & Site Access' : 'Punctuality & Timing'}
                </span>
                <span className="text-[10px] text-slate-500">
                  {isTechnicianReviewing ? 'Premises was accessible at scheduled time' : 'Arrived on scheduled appointment slot'}
                </span>
              </div>
              {renderStars(punctualityRating, setPunctualityRating)}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div>
                <span className="font-semibold text-slate-800 block">
                  {isTechnicianReviewing ? 'Communication & Problem Accuracy' : 'Technical Skill & Cleanliness'}
                </span>
                <span className="text-[10px] text-slate-500">
                  {isTechnicianReviewing ? 'Clear description of equipment symptoms' : 'Proper diagnosis, correct tools & tidy area'}
                </span>
              </div>
              {renderStars(skillRating, setSkillRating)}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div>
                <span className="font-semibold text-slate-800 block">
                  {isTechnicianReviewing ? 'Payment Promptness & Courtesy' : 'Courteous Behavior & Pricing'}
                </span>
                <span className="text-[10px] text-slate-500">
                  {isTechnicianReviewing ? 'Prompt settlement of verified invoice bill' : 'Polite conduct & honest transparent bill'}
                </span>
              </div>
              {renderStars(behaviorRating, setBehaviorRating)}
            </div>
          </div>

          {/* Comment Box */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Detailed Comments
            </label>
            <textarea
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              rows={3}
              placeholder={
                isTechnicianReviewing
                  ? 'Describe your experience working with this customer (e.g. prompt payment, clear access, polite behavior)...'
                  : 'Share details on how the technician resolved your issue, cleanliness, billing transparency...'
              }
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errorMsg}
            </p>
          )}

          {/* Submit */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/20"
            >
              Submit Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
