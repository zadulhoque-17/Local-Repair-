import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  User,
  Language,
  Technician,
  ServiceItem,
  Booking,
  Review,
  JobPost,
  JobBid,
  BookingStatus,
  PaymentMethod,
  ToastMessage,
  TechnicianVerificationDoc,
  AppNotification,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_TECHNICIANS,
  INITIAL_SERVICES,
  INITIAL_BOOKINGS,
  INITIAL_REVIEWS,
  INITIAL_JOB_POSTS,
  INITIAL_NOTIFICATIONS,
} from '../data/initialData';
import { api } from '../services/api';

interface AppContextType {
  currentUser: User;
  language: Language;
  fontSize: 'normal' | 'large';
  technicians: Technician[];
  services: ServiceItem[];
  bookings: Booking[];
  reviews: Review[];
  jobPosts: JobPost[];
  notifications: AppNotification[];
  toasts: ToastMessage[];
  activeTab: 'home' | 'directory' | 'post-job' | 'my-bookings' | 'research' | 'admin';
  setActiveTab: (tab: 'home' | 'directory' | 'post-job' | 'my-bookings' | 'research' | 'admin') => void;
  setLanguage: (lang: Language) => void;
  toggleFontSize: () => void;
  loginUser: (user: User) => void;
  logoutUser: () => void;
  switchRole: (roleKey: 'customer' | 'officeCustomer' | 'technician' | 'admin') => void;
  showToast: (title: string, message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status' | 'hasReview'>) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  processPayment: (bookingId: string, method: PaymentMethod, txId: string) => void;
  createJobPost: (post: Omit<JobPost, 'id' | 'createdAt' | 'status' | 'bids'>) => JobPost;
  submitJobBid: (jobId: string, bid: Omit<JobBid, 'id' | 'createdAt' | 'status'>) => void;
  acceptJobBid: (jobId: string, bidId: string) => void;
  approveTechnician: (techId: string) => void;
  rejectTechnician: (techId: string) => void;
  submitTechnicianVerification: (techId: string, doc: TechnicianVerificationDoc) => void;
  addReview: (review: Omit<Review, 'id' | 'date' | 'verifiedBooking'>) => void;
  flagReview: (reviewId: string, reason: string) => void;
  moderateReview: (reviewId: string, action: 'hide' | 'dismiss' | 'delete', adminNote?: string) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Session persistence via localStorage
  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem('localrepair_user_session');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      id: 'guest',
      name: 'Guest Visitor',
      nameBn: 'অতিথি ব্যবহারকারী',
      email: 'guest@dhaka.bd',
      phone: '',
      role: 'customer',
      avatar: '',
      area: 'Dhanmondi',
    };
  });

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('localrepair_lang');
      if (saved === 'bn' || saved === 'en') return saved;
    } catch (e) {
      console.error(e);
    }
    return 'en';
  });

  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [activeTab, setActiveTab] = useState<'home' | 'directory' | 'post-job' | 'my-bookings' | 'research' | 'admin'>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Stored marketplace state
  const [technicians, setTechnicians] = useState<Technician[]>(() => {
    try {
      const saved = localStorage.getItem('localrepair_technicians');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TECHNICIANS;
  });

  const [services] = useState<ServiceItem[]>(INITIAL_SERVICES);

  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem('localrepair_bookings');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BOOKINGS;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('localrepair_reviews');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_REVIEWS;
  });

  const [jobPosts, setJobPosts] = useState<JobPost[]>(() => {
    try {
      const saved = localStorage.getItem('localrepair_jobposts');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_JOB_POSTS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('localrepair_notifications');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_NOTIFICATIONS;
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('localrepair_notifications', JSON.stringify(notifications));
    } catch (e) {
      console.error(e);
    }
  }, [notifications]);
  useEffect(() => {
    try {
      localStorage.setItem('localrepair_user_session', JSON.stringify(currentUser));
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('localrepair_lang', language);
    } catch (e) {
      console.error(e);
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('localrepair_technicians', JSON.stringify(technicians));
    } catch (e) {
      console.error(e);
    }
  }, [technicians]);

  useEffect(() => {
    try {
      localStorage.setItem('localrepair_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error(e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem('localrepair_reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error(e);
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem('localrepair_jobposts', JSON.stringify(jobPosts));
    } catch (e) {
      console.error(e);
    }
  }, [jobPosts]);


  // ---- MySQL (phpMyAdmin) persistence -------------------------------------
  // On start the site loads the saved data from MySQL; after that every change
  // (bookings, jobs, bids, reviews, technicians, notifications) is saved back
  // to the database automatically.
  const dbReady = useRef(false);
  const syncTimers = useRef<Record<string, number>>({});

  const queueSync = (name: string, items: any[]) => {
    if (!dbReady.current) return;
    window.clearTimeout(syncTimers.current[name]);
    syncTimers.current[name] = window.setTimeout(() => {
      api.syncCollection(name, items).catch((e) => console.warn('Could not save ' + name + ' to MySQL', e));
    }, 400);
  };

  const hydrateFromDb = async (initial?: Record<string, any[]>) => {
    const state = await api.loadState();
    if (!state) {
      console.warn('LocalRepair: MySQL is not reachable - using browser storage only. Start Apache and MySQL in XAMPP.');
      return;
    }
    if (state.technicians?.length) setTechnicians(state.technicians);
    if (state.bookings?.length) setBookings(state.bookings);
    if (state.reviews?.length) setReviews(state.reviews);
    if (state.jobs?.length) setJobPosts(state.jobs);
    if (state.notifications?.length) setNotifications(state.notifications);
    dbReady.current = true;
    // A database that was imported without sample rows is filled from what the site is showing
    if (initial) {
      [['technicians', state.technicians], ['bookings', state.bookings], ['reviews', state.reviews], ['jobs', state.jobs], ['notifications', state.notifications]].forEach(
        ([name, rows]: any) => {
          if (!rows?.length && initial[name]?.length) queueSync(name, initial[name]);
        }
      );
    }
  };

  useEffect(() => {
    hydrateFromDb({ technicians, bookings, reviews, jobs: jobPosts, notifications });
    // Restore the PHP session (stay logged in until the user logs out)
    if (currentUser.id === 'guest') {
      api.getSession().then((res) => {
        if (res.success && res.user) setCurrentUser(res.user);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { queueSync('technicians', technicians); }, [technicians]);
  useEffect(() => { queueSync('bookings', bookings); }, [bookings]);
  useEffect(() => { queueSync('reviews', reviews); }, [reviews]);
  useEffect(() => { queueSync('jobs', jobPosts); }, [jobPosts]);
  useEffect(() => { queueSync('notifications', notifications); }, [notifications]);

  const showToast = (title: string, message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    showToast(
      lang === 'bn' ? 'ভাষা পরিবর্তন হয়েছে' : 'Language Changed',
      lang === 'bn' ? 'বাংলা ভাষা সক্রিয় করা হয়েছে' : 'English interface activated',
      'info'
    );
  };

  const toggleFontSize = () => {
    setFontSize((prev) => (prev === 'normal' ? 'large' : 'normal'));
  };

  const loginUser = (user: User) => {
    setCurrentUser(user);
    hydrateFromDb();
    showToast(
      language === 'bn' ? 'লগইন সফল হয়েছে' : 'Welcome back',
      `${user.name} (${user.role.toUpperCase()})`,
      'success'
    );
  };

  const logoutUser = () => {
    const guestUser: User = {
      id: 'guest',
      name: 'Guest Visitor',
      nameBn: 'অতিথি ব্যবহারকারী',
      email: 'guest@dhaka.bd',
      phone: '01700000000',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      area: 'Dhanmondi',
    };
    setCurrentUser(guestUser);
    api.logout();
    showToast(
      language === 'bn' ? 'লগআউট সম্পন্ন হয়েছে' : 'Logged Out',
      language === 'bn' ? 'আপনি সফলভাবে সেশন শেষ করেছেন' : 'Session ended successfully',
      'info'
    );
  };

  const switchRole = (roleKey: 'customer' | 'officeCustomer' | 'technician' | 'admin') => {
    const targetUser = DEMO_USERS[roleKey];
    if (targetUser) {
      setCurrentUser(targetUser);
      showToast(
        language === 'bn' ? 'মোড পরিবর্তন হয়েছে' : 'Role Switched',
        `${targetUser.name} (${targetUser.role.toUpperCase()})`,
        'success'
      );
      if (targetUser.role === 'admin') {
        setActiveTab('admin');
      } else if (targetUser.role === 'technician') {
        setActiveTab('post-job');
      }
    }
  };

  const createBooking = (bookingData: Omit<Booking, 'id' | 'createdAt' | 'status' | 'hasReview'>): Booking => {
    const newBooking: Booking = {
      ...bookingData,
      customerId: currentUser.id !== 'guest' ? currentUser.id : (bookingData.customerId || 'cust-active'),
      customerPhone: bookingData.customerPhone || currentUser.phone || '01711000111',
      id: `LR-BK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      hasReview: false,
      customerReviewed: false,
      technicianReviewed: false,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Backend coordination
    api.createBooking(newBooking).catch(console.error);

    // Update technician completed count or availability if needed
    showToast(
      language === 'bn' ? 'বুকিং সফল হয়েছে!' : 'Booking Confirmed!',
      language === 'bn'
        ? `${bookingData.technicianName} এর কাছে অনুরোধ পাঠানো হয়েছে। ট্র্যাকিং শুরু করুন।`
        : `Request sent to ${bookingData.technicianName}. View status in My Bookings.`,
      'success'
    );

    return newBooking;
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );

    // Backend coordination
    api.updateBookingStatus(bookingId, status).catch(console.error);

    showToast(
      language === 'bn' ? 'বুকিং স্ট্যাটাস আপডেট' : 'Booking Updated',
      `Booking ${bookingId} is now ${status.replace('_', ' ')}`,
      'info'
    );
  };

  const processPayment = (bookingId: string, method: PaymentMethod, txId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              paymentStatus: method === 'cash' ? 'cash_on_delivery' : 'paid_online',
              paymentMethod: method,
              transactionId: txId,
              paidAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
              status:
                b.status === 'in_progress' || b.status === 'technician_en_route' || b.status === 'confirmed'
                  ? 'completed'
                  : b.status,
            }
          : b
      )
    );

    // Backend coordination
    api.payBooking(bookingId, method, txId).catch(console.error);

    showToast(
      language === 'bn' ? 'পেমেন্ট সম্পন্ন হয়েছে!' : 'Payment Received!',
      `Transaction ID: ${txId} via ${method.toUpperCase()}`,
      'success'
    );
  };

  const createJobPost = (post: Omit<JobPost, 'id' | 'createdAt' | 'status' | 'bids'>): JobPost => {
    const newJob: JobPost = {
      ...post,
      id: `job-post-${Date.now().toString().slice(-4)}`,
      status: 'open',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      bids: [],
    };

    setJobPosts((prev) => [newJob, ...prev]);
    showToast(
      language === 'bn' ? 'কাজ সফলভাবে পোস্ট হয়েছে!' : 'Job Posted Successfully!',
      language === 'bn'
        ? 'নিকটস্থ ভেরিফায়েড টেকনিশিয়ানরা শীঘ্রই প্রস্তাব পাঠাবেন।'
        : 'Local verified technicians in your area can now send proposals.',
      'success'
    );
    return newJob;
  };

  const submitJobBid = (jobId: string, bidData: Omit<JobBid, 'id' | 'createdAt' | 'status'>) => {
    const newBid: JobBid = {
      ...bidData,
      id: `bid-${Date.now().toString().slice(-4)}`,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    let targetCustomerId = '';
    let targetJobTitle = '';

    setJobPosts((prev) =>
      prev.map((job) => {
        if (job.id === jobId) {
          targetCustomerId = job.customerId;
          targetJobTitle = job.title;
          return {
            ...job,
            status: 'in_bidding',
            bids: [...job.bids, newBid],
          };
        }
        return job;
      })
    );

    // Notify customer in real-time
    const custNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      targetUserId: targetCustomerId || 'user-cust-1',
      title: 'New Quotation Received!',
      message: `${bidData.technicianName} offered ৳${bidData.proposedAmount} BDT for "${targetJobTitle || 'your job request'}". Review & accept quote now!`,
      type: 'quote_received',
      linkTab: 'my-bookings',
      relatedId: jobId,
      createdAt: 'Just now',
      read: false,
    };
    setNotifications((prev) => [custNotif, ...prev]);

    showToast(
      'Quote Submitted!',
      `Proposed amount: ৳${bidData.proposedAmount} BDT sent to customer.`,
      'success'
    );
  };

  const acceptJobBid = (jobId: string, bidId: string) => {
    const targetJob = jobPosts.find((j) => j.id === jobId);
    if (!targetJob) {
      showToast('Error', 'Job post not found', 'error');
      return;
    }

    const acceptedBid = targetJob.bids.find((b) => b.id === bidId);
    if (!acceptedBid) {
      showToast('Error', 'Quotation bid not found', 'error');
      return;
    }

    // 1. Update ONLY this specific job post and its bids
    setJobPosts((prev) =>
      prev.map((job) => {
        if (job.id === jobId) {
          const updatedBids = job.bids.map((b) => ({
            ...b,
            status: b.id === bidId ? ('accepted' as const) : ('declined' as const),
          }));
          return {
            ...job,
            status: 'assigned',
            assignedTechnicianId: acceptedBid.technicianId,
            bids: updatedBids,
          };
        }
        return job;
      })
    );

    // 2. Automatically generate an independent confirmed booking for the current user
    const customerId = currentUser.id !== 'guest' ? currentUser.id : targetJob.customerId;
    const customerName = currentUser.id !== 'guest' ? currentUser.name : targetJob.customerName;
    const customerPhone = currentUser.id !== 'guest' && currentUser.phone ? currentUser.phone : targetJob.customerPhone;

    const newBooking: Booking = {
      id: `LR-BK-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
      customerId,
      customerName,
      customerPhone,
      technicianId: acceptedBid.technicianId,
      technicianName: acceptedBid.technicianName,
      technicianPhone: '01911223344',
      technicianAvatar: acceptedBid.technicianAvatar,
      serviceTitle: targetJob.title,
      serviceTitleBn: targetJob.title,
      category: targetJob.category,
      date: targetJob.preferredDate || new Date().toISOString().slice(0, 10),
      timeSlot: targetJob.preferredTimeSlot || '2:00 PM - 4:00 PM',
      area: targetJob.area,
      address: targetJob.address,
      notes: `Accepted Bid from Job Quote #${jobId}: ${acceptedBid.coverNote}`,
      estimatedMin: acceptedBid.proposedAmount,
      estimatedMax: acceptedBid.proposedAmount,
      finalAmount: acceptedBid.proposedAmount,
      platformFee: 50,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      hasReview: false,
      customerReviewed: false,
      technicianReviewed: false,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // 3. Notify the technician
    const techNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      targetUserId: acceptedBid.technicianId,
      title: 'Job Assigned to You!',
      message: `${customerName} accepted your quote of ৳${acceptedBid.proposedAmount} BDT for "${targetJob.title}". Booking #${newBooking.id} created!`,
      type: 'quote_accepted',
      linkTab: 'my-bookings',
      relatedId: newBooking.id,
      createdAt: 'Just now',
      read: false,
    };
    setNotifications((prev) => [techNotif, ...prev]);

    showToast(
      'Quote Accepted!',
      `Booking #${newBooking.id} created with ${acceptedBid.technicianName}. Check "Service Bookings" to view or pay.`,
      'success'
    );
  };

  const approveTechnician = (techId: string) => {
    setTechnicians((prev) =>
      prev.map((tech) =>
        tech.id === techId
          ? {
              ...tech,
              verificationStatus: 'verified',
              nidVerified: true,
              tradeCertified: true,
            }
          : tech
      )
    );

    // Backend coordination
    api.verifyTechnician(techId, 'approve').catch(console.error);

    showToast(
      'Technician Verified',
      'NID and credentials approved. Verified Trust Badge is now active.',
      'success'
    );
  };

  const rejectTechnician = (techId: string) => {
    setTechnicians((prev) =>
      prev.map((tech) =>
        tech.id === techId
          ? {
              ...tech,
              verificationStatus: 'rejected',
            }
          : tech
      )
    );

    // Backend coordination
    api.verifyTechnician(techId, 'reject').catch(console.error);

    showToast(
      'Verification Rejected',
      'Technician documents failed verification criteria.',
      'warning'
    );
  };

  const submitTechnicianVerification = (techId: string, doc: TechnicianVerificationDoc) => {
    setTechnicians((prev) =>
      prev.map((tech) =>
        tech.id === techId
          ? {
              ...tech,
              verificationStatus: 'pending',
              verificationDoc: doc,
            }
          : tech
      )
    );
    showToast(
      'Documents Submitted',
      'Admin team will review NID & trade certificate within 24 hours.',
      'info'
    );
  };

  const addReview = (reviewData: Omit<Review, 'id' | 'date' | 'verifiedBooking'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: 'Just now',
      verifiedBooking: true,
    };

    setReviews((prev) => [newReview, ...prev]);

    // Backend coordination
    api.submitReview(newReview).catch(console.error);

    // Mark booking as reviewed
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === reviewData.bookingId) {
          if (reviewData.reviewerRole === 'customer') {
            return { ...b, hasReview: true, customerReviewed: true };
          } else {
            return { ...b, hasReview: true, technicianReviewed: true };
          }
        }
        return b;
      })
    );

    // If reviewing a technician, update technician rating & count
    if (reviewData.targetRole === 'technician') {
      setTechnicians((prev) =>
        prev.map((tech) => {
          if (tech.id === reviewData.targetId) {
            const newTotal = tech.totalReviews + 1;
            const newRating = Number(
              ((tech.rating * tech.totalReviews + reviewData.rating) / newTotal).toFixed(2)
            );
            return {
              ...tech,
              totalReviews: newTotal,
              rating: newRating,
            };
          }
          return tech;
        })
      );
    }

    // Send in-app notification to the review recipient
    const revNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      targetUserId: reviewData.targetId,
      title: 'New Feedback Received!',
      message: `${reviewData.reviewerName} left a ${reviewData.rating}-star review for "${reviewData.serviceTitle}".`,
      type: 'review_received',
      linkTab: 'my-bookings',
      relatedId: reviewData.bookingId,
      createdAt: 'Just now',
      read: false,
    };
    setNotifications((prev) => [revNotif, ...prev]);

    showToast(
      'Review Submitted!',
      'Thank you for contributing verified feedback to the community.',
      'success'
    );
  };

  const flagReview = (reviewId: string, reason: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              flagged: true,
              flagReason: reason,
              flagReportedBy: `${currentUser.name} (${currentUser.role})`,
              flagReportedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
              flagStatus: 'pending' as const,
            }
          : r
      )
    );
    showToast(
      'Report Submitted',
      'The review has been sent to the Admin Moderation Hub for safety inspection.',
      'info'
    );
  };

  const moderateReview = (
    reviewId: string,
    action: 'hide' | 'dismiss' | 'delete',
    adminNote?: string
  ) => {
    if (action === 'delete') {
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      api.deleteReview(reviewId).catch(console.error);
      showToast('Review Deleted', 'Inappropriate review has been permanently removed.', 'success');
      return;
    }

    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          if (action === 'hide') {
            return {
              ...r,
              hidden: true,
              flagStatus: 'resolved' as const,
              adminNote: adminNote || 'Hidden by admin moderation.',
            };
          }
          if (action === 'dismiss') {
            return {
              ...r,
              flagged: false,
              flagStatus: 'dismissed' as const,
              hidden: false,
              adminNote: adminNote || 'Flag dismissed: verified genuine review.',
            };
          }
        }
        return r;
      })
    );

    showToast(
      action === 'hide' ? 'Review Hidden' : 'Flag Dismissed',
      action === 'hide' ? 'Content is now hidden from public view.' : 'Review marked as compliant.',
      'success'
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        language,
        fontSize,
        technicians,
        services,
        bookings,
        reviews,
        jobPosts,
        notifications,
        toasts,
        activeTab,
        setActiveTab,
        setLanguage,
        toggleFontSize,
        loginUser,
        logoutUser,
        switchRole,
        showToast,
        removeToast,
        createBooking,
        updateBookingStatus,
        processPayment,
        createJobPost,
        submitJobBid,
        acceptJobBid,
        approveTechnician,
        rejectTechnician,
        submitTechnicianVerification,
        addReview,
        flagReview,
        moderateReview,
        markNotificationRead,
        clearAllNotifications,
      }}
    >
      <div className={fontSize === 'large' ? 'text-lg' : ''}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
