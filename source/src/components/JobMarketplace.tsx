import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobPost, JobBid } from '../types';
import { DHAKA_AREAS } from '../data/initialData';
import { PostJobModal } from './PostJobModal';
import { InitialsAvatar } from './InitialsAvatar';
import { Wrench, Plus, CheckCircle2, Star, Clock, MapPin, DollarSign, Send, ShieldCheck, AlertCircle, MessageSquare } from 'lucide-react';

export const JobMarketplace: React.FC = () => {
  const {
    jobPosts,
    currentUser,
    submitJobBid,
    acceptJobBid,
    technicians,
    showToast,
  } = useApp();

  const isTechnician = currentUser.role === 'technician';

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');

  // Technician Bidding Modal state
  const [biddingJob, setBiddingJob] = useState<JobPost | null>(null);
  const [proposedAmount, setProposedAmount] = useState<number>(1000);
  const [estimatedHours, setEstimatedHours] = useState<number>(2);
  const [coverNote, setCoverNote] = useState<string>('');

  const filteredJobs = jobPosts.filter((job) => {
    if (selectedCategory !== 'all' && job.category !== selectedCategory) return false;
    if (selectedArea !== 'all' && job.area !== selectedArea) return false;
    return true;
  });

  const handleOpenBidding = (job: JobPost) => {
    setBiddingJob(job);
    setProposedAmount(Math.round((job.budgetMin + job.budgetMax) / 2));
    setEstimatedHours(2);
    setCoverNote(`Ready to inspect and fix today with proper tools in ${job.area}.`);
  };

  const handleBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!biddingJob) return;

    if (proposedAmount <= 0) {
      showToast('Invalid Amount', 'Proposed amount must be greater than 0', 'error');
      return;
    }

    // Get current technician info
    const techProfile = technicians.find((t) => t.id === currentUser.id) || technicians[0];

    submitJobBid(biddingJob.id, {
      jobId: biddingJob.id,
      technicianId: techProfile.id,
      technicianName: techProfile.name,
      technicianAvatar: techProfile.avatar,
      technicianRating: techProfile.rating,
      proposedAmount: proposedAmount,
      estimatedHours: estimatedHours,
      coverNote: coverNote.trim(),
    });

    setBiddingJob(null);
  };

  return (
    <section className="py-12 bg-slate-50 min-h-[700px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 mb-1">
              <Wrench className="w-4 h-4" />
              <span>Competitive Job Board</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Job Board & Custom Bids
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Browse posted jobs across Dhaka. Customers review bids from verified technicians and choose the best offer.
            </p>
          </div>

          <button
            onClick={() => setIsPostModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Post a Repair Job</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-2 px-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
            >
              <option value="all">All Categories</option>
              <option value="ac">Air Conditioning</option>
              <option value="electrical">Electrical & Wiring</option>
              <option value="appliances">Appliances</option>
            </select>

            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="py-2 px-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
            >
              <option value="all">All Dhaka Areas</option>
              {DHAKA_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-slate-500">
            <span>Total Active Jobs: <strong>{filteredJobs.length}</strong></span>
          </div>
        </div>

        {/* Jobs List */}
        <div className="space-y-6">
          {filteredJobs.map((job) => {
            const isMyJob = job.customerId === currentUser.id;
            const hasMyBid = isTechnician && job.bids.some((b) => b.technicianId === currentUser.id);

            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all p-6"
              >
                {/* Header of job card */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-xs font-mono font-bold text-slate-400">
                        #{job.id}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          job.urgency === 'emergency'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : job.urgency === 'today'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {job.urgency === 'emergency'
                          ? 'Emergency (2h)'
                          : job.urgency === 'today'
                          ? 'Today'
                          : 'Flexible'}
                      </span>

                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${
                          job.status === 'open'
                            ? 'bg-emerald-50 text-emerald-700'
                            : job.status === 'in_bidding'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {job.status === 'open'
                          ? 'Open for Bids'
                          : job.status === 'in_bidding'
                          ? `${job.bids.length} Bids Received`
                          : 'Technician Assigned'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mt-1">
                      {job.title}
                    </h3>
                  </div>

                  {/* Budget pill */}
                  <div className="text-left sm:text-right shrink-0 bg-slate-50 sm:bg-transparent p-3 sm:p-0 rounded-xl">
                    <span className="text-xs text-slate-500">Customer Budget:</span>
                    <p className="text-lg font-extrabold text-blue-700 font-mono tabular-nums">
                      ৳{job.budgetMin} - ৳{job.budgetMax} <span className="text-xs font-normal text-slate-400">BDT</span>
                    </p>
                  </div>
                </div>

                {/* Description & Image */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 my-4">
                  <div className={job.imageUrl ? 'md:col-span-8' : 'md:col-span-12'}>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span>{job.area} ({job.address})</span>
                      </div>
                      <span aria-hidden="true">·</span>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>Posted: {job.createdAt}</span>
                      </div>
                      <span aria-hidden="true">·</span>
                      <span>Customer: <strong>{job.customerName}</strong></span>
                    </div>
                  </div>

                  {job.imageUrl && (
                    <div className="md:col-span-4">
                      <img
                        src={job.imageUrl}
                        alt="Job sample"
                        referrerPolicy="no-referrer"
                        className="rounded-xl object-cover h-28 w-full border border-slate-200"
                      />
                    </div>
                  )}
                </div>

                {/* Bids Section: Show incoming bids to customer or other techs */}
                {job.bids.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center justify-between">
                      <span>Submitted Bids / Quotes ({job.bids.length})</span>
                      {isMyJob && (
                        <span className="text-blue-600 font-normal lowercase">
                          Click "Accept Quote" to confirm booking
                        </span>
                      )}
                    </h4>

                    <div className="space-y-2.5">
                      {job.bids.map((bid) => (
                        <div
                          key={bid.id}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-colors ${
                            bid.status === 'accepted'
                              ? 'bg-emerald-50/70 border-emerald-300'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <InitialsAvatar
                              name={bid.technicianName}
                              size="sm"
                              className="rounded-lg shrink-0"
                            />
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-900">{bid.technicianName}</span>
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  {bid.technicianRating}
                                </span>
                                {bid.status === 'accepted' && (
                                  <span className="text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-bold text-[10px]">
                                    Accepted / Hired
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-600 mt-1 italic">
                                "{bid.coverNote}"
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Est: {bid.estimatedHours} hours · {bid.createdAt}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                            <div className="text-right">
                              <span className="text-[10px] text-slate-500">Quote Amount:</span>
                              <p className="text-base font-extrabold text-blue-700 font-mono">
                                ৳{bid.proposedAmount} <span className="text-[10px] text-slate-400 font-normal">BDT</span>
                              </p>
                            </div>

                            {/* Customer Hire Action */}
                            {isMyJob && job.status !== 'assigned' && bid.status === 'pending' && (
                              <button
                                onClick={() => acceptJobBid(job.id, bid.id)}
                                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-xs"
                              >
                                Accept & Hire
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technician Action: Submit bid */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {job.bids.length === 0
                      ? 'No bids yet. Be the first to propose!'
                      : 'Transparent bidding process.'}
                  </span>

                  {isTechnician && job.status !== 'assigned' && (
                    <div>
                      {hasMyBid ? (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                          ✓ Your Bid is Submitted
                        </span>
                      ) : (
                        <button
                          onClick={() => handleOpenBidding(job)}
                          className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit Quotation / Bid</span>
                        </button>
                      )}
                    </div>
                  )}

                  {!isTechnician && !isMyJob && (
                    <button
                      onClick={() => handleOpenBidding(job)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      title="Test submitting a bid as a technician"
                    >
                      Submit Bid as Tech (Demo)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Post Modal */}
      {isPostModalOpen && (
        <PostJobModal
          onClose={() => setIsPostModalOpen(false)}
          onJobCreated={() => setIsPostModalOpen(false)}
        />
      )}

      {/* Technician Bidding Dialog */}
      {biddingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Submit Repair Proposal
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Job: <strong>{biddingJob.title}</strong> ({biddingJob.area})
            </p>

            <form onSubmit={handleBidSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Proposed Fee (BDT ৳)
                </label>
                <input
                  type="number"
                  step={50}
                  value={proposedAmount}
                  onChange={(e) => setProposedAmount(Number(e.target.value))}
                  className="w-full text-base font-bold font-mono bg-white border border-slate-300 rounded-lg p-2.5 text-blue-700"
                />
                <span className="text-[11px] text-slate-500">
                  Customer budget: ৳{biddingJob.budgetMin} - ৳{biddingJob.budgetMax} BDT
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Estimated Duration (Hours)
                </label>
                <input
                  type="number"
                  step={0.5}
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(Number(e.target.value))}
                  className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cover Note to Customer
                </label>
                <textarea
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  rows={3}
                  className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                  placeholder="Mention equipment, safety gear, availability..."
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBiddingJob(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Send Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
