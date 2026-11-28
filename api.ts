// Frontend API client with Full-Stack Express and Standalone / XAMPP fallback support

export interface ApiResponse<T = any> {
  success: boolean;
  user?: any;
  technician?: any;
  booking?: any;
  job?: any;
  bid?: any;
  review?: any;
  message?: string;
  data?: T;
}


// API location: works from the site root (npm run dev) and from a XAMPP sub-folder (http://localhost/localrepair/)
const API_BASE = (() => {
  try {
    return new URL('api', document.baseURI).pathname.replace(/\/$/, '');
  } catch (e) {
    return '/api';
  }
})();
const apiFetch = (path: string, init?: RequestInit) => fetch(API_BASE + path.replace(/^\/api/, ''), init);

// Local cache / fallback helpers
const getStored = (key: string, defaultVal: any) => {
  try {
    const val = localStorage.getItem(key);
    if (val) return JSON.parse(val);
  } catch (e) {
    console.warn('LocalStorage access error:', e);
  }
  return defaultVal;
};

const setStored = (key: string, val: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn('LocalStorage write error:', e);
  }
};

export const api = {
  // 1. Authentication: Login
  login: async (emailOrPhone: string, role: string, adminPin?: string): Promise<ApiResponse> => {
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone, role, adminPin }),
      });

      const data = await res.json();
      return data;
    } catch (e) {
      console.warn('Backend server unreachable or running in static mode, using offline session fallback:', e);

      // Offline / XAMPP Standalone Fallback
      if (role === 'admin') {
        if (adminPin === '2026' || adminPin === 'admin' || adminPin === '1234') {
          return {
            success: true,
            user: {
              id: 'admin-1',
              name: 'LocalRepair Operations Admin',
              phone: '01700000000',
              role: 'admin',
              area: 'Dhaka Central',
            },
          };
        }
        return { success: false, message: 'Invalid Admin Security PIN (Demo PIN: 2026)' };
      }

      // Check registered users in localStorage
      const localUsers = getStored('localrepair_registered_users', []);
      const match = localUsers.find(
        (u: any) =>
          u.role === role &&
          (u.phone === emailOrPhone || u.email?.toLowerCase() === emailOrPhone?.toLowerCase())
      );

      if (match) {
        return { success: true, user: match };
      }

      // Check demo default accounts
      if (emailOrPhone === '01712345678' && role === 'customer') {
        return {
          success: true,
          user: {
            id: 'cust-1',
            name: 'Asif Rahman',
            phone: '01712345678',
            email: 'asif@gmail.com',
            role: 'customer',
            customerType: 'household',
            area: 'Dhanmondi',
            address: 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',
          },
        };
      }

      if (emailOrPhone === '01911223344' && role === 'technician') {
        return {
          success: true,
          user: {
            id: 'tech-1',
            name: 'Tariqul Islam',
            phone: '01911223344',
            email: 'tariqul@gmail.com',
            role: 'technician',
            area: 'Dhanmondi',
            verificationStatus: 'verified',
          },
        };
      }

      return {
        success: false,
        message: `No ${role} account registered with phone number ${emailOrPhone}. Please switch to "Register Now" to create one.`,
      };
    }
  },

  // 2. Generic Register
  register: async (userData: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      return await res.json();
    } catch (e) {
      console.warn('Backend server unreachable, creating local user session:', e);
      const newUser = {
        id: `${userData.role === 'technician' ? 'tech' : 'cust'}-${Date.now().toString().slice(-4)}`,
        ...userData,
        createdAt: new Date().toISOString().split('T')[0],
      };

      const existingUsers = getStored('localrepair_registered_users', []);
      setStored('localrepair_registered_users', [newUser, ...existingUsers]);

      return {
        success: true,
        user: newUser,
        technician: userData.role === 'technician' ? newUser : undefined,
      };
    }
  },

  // 3. Register Customer
  registerCustomer: async (customerData: {
    name: string;
    phone: string;
    email?: string;
    area: string;
    address: string;
    customerType: 'household' | 'office';
  }): Promise<ApiResponse> => {
    return await api.register({
      role: 'customer',
      ...customerData,
    });
  },

  // 4. Register Technician
  registerTechnician: async (techData: {
    name: string;
    phone: string;
    email?: string;
    primaryCategory: string;
    experienceYears: number;
    hourlyRate: number;
    areasServed: string[];
    nidNumber: string;
    tradeCertName?: string;
  }): Promise<ApiResponse> => {
    return await api.register({
      role: 'technician',
      ...techData,
    });
  },

  // 5. User Profile Updates
  updateUserProfile: async (userId: string, data: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/users/${userId}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await res.json();
    } catch (e) {
      const users = getStored('localrepair_registered_users', []);
      const updated = users.map((u: any) => (u.id === userId ? { ...u, ...data } : u));
      setStored('localrepair_registered_users', updated);
      return { success: true, user: data };
    }
  },

  // 6. Technician Profile Updates
  updateTechnicianProfile: async (techId: string, data: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/technicians/${techId}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await res.json();
    } catch (e) {
      const techs = getStored('localrepair_technicians', []);
      const updated = techs.map((t: any) => (t.id === techId ? { ...t, ...data } : t));
      setStored('localrepair_technicians', updated);
      return { success: true, technician: data };
    }
  },

  // 7. Technicians Directory
  getTechnicians: async () => {
    try {
      const res = await apiFetch('/api/technicians');
      return await res.json();
    } catch (e) {
      return getStored('localrepair_technicians', []);
    }
  },

  verifyTechnician: async (techId: string, action: 'approve' | 'reject'): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/technicians/${techId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      return await res.json();
    } catch (e) {
      const techs = getStored('localrepair_technicians', []);
      const updated = techs.map((t: any) =>
        t.id === techId
          ? {
              ...t,
              verificationStatus: action === 'approve' ? 'verified' : 'rejected',
              nidVerified: action === 'approve',
              tradeCertified: action === 'approve',
            }
          : t
      );
      setStored('localrepair_technicians', updated);
      return { success: true };
    }
  },

  // 8. Services
  getServices: async () => {
    try {
      const res = await apiFetch('/api/services');
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  // 9. Bookings
  getBookings: async (params?: { customerId?: string; technicianId?: string }) => {
    try {
      const query = new URLSearchParams(params as any).toString();
      const res = await apiFetch(`/api/bookings?${query}`);
      return await res.json();
    } catch (e) {
      return getStored('localrepair_bookings', []);
    }
  },

  createBooking: async (bookingData: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData),
      });
      return await res.json();
    } catch (e) {
      console.warn('Backend unavailable, saving booking locally:', e);
      const newBooking = {
        id: `LR-BK-2026-${Math.floor(100 + Math.random() * 900)}`,
        status: 'pending',
        paymentStatus: 'unpaid',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        hasReview: false,
        ...bookingData,
      };
      const existing = getStored('localrepair_bookings', []);
      setStored('localrepair_bookings', [newBooking, ...existing]);
      return { success: true, booking: newBooking };
    }
  },

  updateBookingStatus: async (bookingId: string, status: string): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      return await res.json();
    } catch (e) {
      const bookings = getStored('localrepair_bookings', []);
      const updated = bookings.map((b: any) => (b.id === bookingId ? { ...b, status } : b));
      setStored('localrepair_bookings', updated);
      return { success: true };
    }
  },

  payBooking: async (bookingId: string, paymentMethod: string, transactionId: string): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/bookings/${bookingId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod, transactionId }),
      });
      return await res.json();
    } catch (e) {
      const bookings = getStored('localrepair_bookings', []);
      const updated = bookings.map((b: any) =>
        b.id === bookingId
          ? {
              ...b,
              paymentStatus: paymentMethod === 'cash' ? 'cash_on_delivery' : 'paid_online',
              paymentMethod,
              transactionId,
              paidAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : b
      );
      setStored('localrepair_bookings', updated);
      return { success: true };
    }
  },

  // 10. Jobs
  getJobs: async () => {
    try {
      const res = await apiFetch('/api/jobs');
      return await res.json();
    } catch (e) {
      return getStored('localrepair_jobposts', []);
    }
  },

  createJob: async (jobData: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobData),
      });
      return await res.json();
    } catch (e) {
      console.warn('Backend unavailable, saving job locally:', e);
      const newJob = {
        id: `job-${Date.now().toString().slice(-4)}`,
        status: 'open',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        bids: [],
        ...jobData,
      };
      const existing = getStored('localrepair_jobposts', []);
      setStored('localrepair_jobposts', [newJob, ...existing]);
      return { success: true, job: newJob };
    }
  },

  submitBid: async (jobId: string, bidData: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/jobs/${jobId}/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bidData),
      });
      return await res.json();
    } catch (e) {
      const jobs = getStored('localrepair_jobposts', []);
      const newBid = {
        id: `bid-${Date.now().toString().slice(-4)}`,
        status: 'pending',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        ...bidData,
      };
      const updated = jobs.map((j: any) =>
        j.id === jobId
          ? { ...j, status: 'in_bidding', bids: [...(j.bids || []), newBid] }
          : j
      );
      setStored('localrepair_jobposts', updated);
      return { success: true, bid: newBid };
    }
  },

  acceptBid: async (jobId: string, bidId: string): Promise<ApiResponse> => {
    try {
      const res = await apiFetch(`/api/jobs/${jobId}/accept-bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bidId }),
      });
      return await res.json();
    } catch (e) {
      return { success: true };
    }
  },

  // 11. Reviews
  getReviews: async () => {
    try {
      const res = await apiFetch('/api/reviews');
      return await res.json();
    } catch (e) {
      return getStored('localrepair_reviews', []);
    }
  },

  submitReview: async (reviewData: any): Promise<ApiResponse> => {
    try {
      const res = await apiFetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData),
      });
      return await res.json();
    } catch (e) {
      const newRev = {
        id: `rev-${Date.now()}`,
        date: 'Just now',
        verifiedBooking: true,
        ...reviewData,
      };
      const existing = getStored('localrepair_reviews', []);
      setStored('localrepair_reviews', [newRev, ...existing]);
      return { success: true, review: newRev };
    }
  },

  // 7. MySQL persistence (XAMPP): load everything when the site opens and save after every change
  loadState: async (): Promise<any | null> => {
    try {
      const res = await apiFetch('/api/state');
      if (!res.ok) return null;
      const data = await res.json();
      return data && data.success ? data : null;
    } catch (e) {
      return null;
    }
  },

  syncCollection: async (name: string, items: any[]): Promise<ApiResponse> => {
    const res = await apiFetch(`/api/sync/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    return await res.json();
  },

  deleteReview: async (reviewId: string): Promise<ApiResponse> => {
    const res = await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}`, { method: 'DELETE' });
    return await res.json();
  },

  // PHP session: keeps the user signed in until they log out
  getSession: async (): Promise<ApiResponse> => {
    try {
      const res = await apiFetch('/api/auth/session');
      return await res.json();
    } catch (e) {
      return { success: false };
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      /* offline */
    }
  },
};
