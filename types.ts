export type UserRole = 'customer' | 'technician' | 'admin';

export type Language = 'en' | 'bn';

export interface User {
  id: string;
  name: string;
  nameBn: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string;
  area: string;
  address?: string;
  customerType?: 'household' | 'office';
}

export type ServiceCategory = 'ac' | 'electrical' | 'appliances';

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  title: string;
  titleBn: string;
  iconName: string;
  description: string;
  descriptionBn: string;
  minPrice: number;
  maxPrice: number;
  unit: string;
  unitBn: string;
  turnaroundTime: string;
  turnaroundTimeBn: string;
  popular: boolean;
}

export interface TechnicianVerificationDoc {
  nidNumber: string;
  nidDocName: string;
  tradeCertName?: string;
  submittedAt: string;
}

export interface Technician {
  id: string;
  name: string;
  nameBn: string;
  avatar: string;
  phone: string;
  primaryCategory: ServiceCategory;
  specialties: string[];
  specialtiesBn: string[];
  experienceYears: number;
  nidVerified: boolean;
  tradeCertified: boolean;
  rating: number;
  totalReviews: number;
  completedJobs: number;
  hourlyRate: number; // BDT
  areasServed: string[];
  areasServedBn: string[];
  bio: string;
  bioBn: string;
  verificationStatus: 'verified' | 'pending' | 'rejected';
  verificationDoc?: TechnicianVerificationDoc;
  availability: 'available' | 'busy' | 'offline';
  joinedDate: string;
}

export interface JobBid {
  id: string;
  jobId: string;
  technicianId: string;
  technicianName: string;
  technicianAvatar: string;
  technicianRating: number;
  proposedAmount: number;
  estimatedHours: number;
  coverNote: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface JobPost {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  title: string;
  category: ServiceCategory;
  description: string;
  area: string;
  address: string;
  urgency: 'emergency' | 'today' | 'flexible';
  budgetMin: number;
  budgetMax: number;
  status: 'open' | 'in_bidding' | 'assigned' | 'completed' | 'cancelled';
  createdAt: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  bids: JobBid[];
  assignedTechnicianId?: string;
  imageUrl?: string;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'technician_en_route'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'bkash' | 'nagad' | 'card' | 'cash';
export type PaymentStatus = 'unpaid' | 'paid_online' | 'cash_on_delivery';

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  technicianId: string;
  technicianName: string;
  technicianPhone: string;
  technicianAvatar: string;
  serviceId?: string;
  serviceTitle: string;
  serviceTitleBn?: string;
  category: ServiceCategory;
  date: string;
  timeSlot: string;
  area: string;
  address: string;
  notes?: string;
  estimatedMin: number;
  estimatedMax: number;
  finalAmount: number;
  platformFee: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  hasReview: boolean;
  customerReviewed?: boolean;
  technicianReviewed?: boolean;
}

export interface Review {
  id: string;
  bookingId: string;
  reviewerRole: 'customer' | 'technician';
  reviewerId: string;
  reviewerName: string;
  targetId: string; // technicianId or customerId
  targetName: string;
  targetRole: 'customer' | 'technician';
  customerArea?: string;
  rating: number; // 1 - 5
  punctualityRating: number;
  skillRating: number;
  behaviorRating: number;
  punctuality?: number;
  priceTransparency?: number;
  workQuality?: number;
  professionalism?: number;
  comment: string;
  serviceTitle: string;
  date: string;
  verifiedBooking: boolean;
  flagged?: boolean;
  flagReason?: string;
  flagReportedBy?: string;
  flagReportedAt?: string;
  flagStatus?: 'pending' | 'resolved' | 'dismissed';
  hidden?: boolean;
  adminNote?: string;
}

export interface AppNotification {
  id: string;
  targetUserId: string; // customerId, technicianId, or 'all'
  title: string;
  message: string;
  type: 'quote_received' | 'quote_accepted' | 'booking_update' | 'payment_confirmed' | 'review_received';
  linkTab: string;
  relatedId?: string;
  createdAt: string;
  read: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface SurveyQuestionData {
  id: number;
  question: string;
  questionBn: string;
  options: {
    label: string;
    labelBn: string;
    count: number;
    percentage: number;
    color: string;
  }[];
}
