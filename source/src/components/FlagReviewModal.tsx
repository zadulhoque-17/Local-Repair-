import React, { useState } from 'react';
import { Review } from '../types';
import { useApp } from '../context/AppContext';
import { X, Flag, AlertTriangle, ShieldAlert } from 'lucide-react';

interface FlagReviewModalProps {
  review?: Review;
  reviewId?: string;
  authorName?: string;
  onClose: () => void;
}

export const FlagReviewModal: React.FC<FlagReviewModalProps> = ({
  review,
  reviewId,
  authorName,
  onClose,
}) => {
  const { flagReview } = useApp();
  const [selectedReason, setSelectedReason] = useState<string>('Commercial Spam or Promotional Links');
  const [customNote, setCustomNote] = useState<string>('');

  const targetId = review?.id || reviewId || '';
  const targetAuthor = review?.reviewerName || authorName || 'User';

  const reasons = [
    'Commercial Spam or Promotional Links',
    'Offensive, Abusive or Inappropriate Language',
    'Fake Review or Impersonation',
    'Unrelated to Service / Pricing Dispute',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId) return;
    const finalReason = customNote.trim() ? `${selectedReason} - ${customNote.trim()}` : selectedReason;
    flagReview(targetId, finalReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 text-xs font-bold text-rose-600 mb-1">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <span>Community Moderation</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          Report Inappropriate Review
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Flagged reviews are placed into the Admin Moderation Queue for safety review.
        </p>

        {/* Snippet of the review being reported */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
          <p className="font-semibold text-slate-800 italic">
            "{review?.comment || 'Selected review content'}"
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Author: <strong>{targetAuthor}</strong>{review?.targetName ? ` · Target: ${review.targetName}` : ''}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-2">
              Select Reason for Reporting
            </label>
            <div className="space-y-2">
              {reasons.map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                    selectedReason === r
                      ? 'border-blue-500 bg-blue-50/60 text-blue-900 font-semibold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="flag_reason"
                    value={r}
                    checked={selectedReason === r}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              rows={2}
              placeholder="Explain why this content violates community standards..."
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-sm"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
