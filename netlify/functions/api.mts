// Netlify Function: LocalRepair REST API.
// This is the same Express API as server.ts (routes and logic are unchanged), packaged to run as a
// Netlify Function at /api/*. The only difference is storage: the JSON "database" is kept in
// Netlify Blobs instead of a local database.json file, because a function has no persistent disk.
// The first request seeds the store from the bundled database.json, exactly like server.ts does.
import express from 'express';
import serverless from 'serverless-http';
import { getStore } from '@netlify/blobs';
import fs from 'fs';
import os from 'os';
import path from 'path';
import seedJson from '../../database.json';


// In-memory + persistent seeded database for LocalRepair
interface DbState {
  users: any[];
  technicians: any[];
  services: any[];
  bookings: any[];
  jobs: any[];
  reviews: any[];
  notifications?: any[];
}

// Initial seed
const getInitialData = (): DbState => ({
  users: [
    {
      id: 'cust-1',
      name: 'Asif Rahman',
      nameBn: 'আসিফ রহমান',
      email: 'asif@gmail.com',
      phone: '01712345678',
      role: 'customer',
      customerType: 'household',
      area: 'Dhanmondi',
      address: 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',
      createdAt: '2026-03-01',
    },
    {
      id: 'cust-2',
      name: 'Nadia Khan',
      nameBn: 'নাদিয়া খান',
      email: 'nadia@fintechhub.bd',
      phone: '01819876543',
      role: 'customer',
      customerType: 'office',
      area: 'Banani',
      address: 'Road 11, Block D, Level 5, Banani, Dhaka',
      createdAt: '2026-03-02',
    },
    {
      id: 'admin-1',
      name: 'LocalRepair Operations Admin',
      nameBn: 'লোকালরিপেয়ার এডমিন',
      email: 'admin@localrepair.com.bd',
      phone: '01700000000',
      role: 'admin',
      area: 'Dhaka Central',
      address: 'House 14, Road 11, Banani, Dhaka',
      createdAt: '2026-01-01',
    },
  ],
  technicians: [
    {
      id: 'tech-1',
      name: 'Tariqul Islam',
      nameBn: 'তরিকুল ইসলাম',
      phone: '01911223344',
      email: 'tariqul@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      primaryCategory: 'ac',
      specialties: ['Inverter Split AC', 'Master Jet Chemical Wash', 'Gas Recharge R32/R410A'],
      specialtiesBn: ['ইনভার্টার স্প্লিট এসি', 'মাস্টার জেট ওয়াশ', 'গ্যাস রিচার্জ'],
      experienceYears: 9,
      nidVerified: true,
      tradeCertified: true,
      rating: 4.9,
      totalReviews: 68,
      completedJobs: 142,
      hourlyRate: 600,
      areasServed: ['Dhanmondi', 'Mirpur (1-14)', 'Mohammadpur', 'Uttara (Sectors 1-14)'],
      bio: 'BMET certified HVAC technician with 9 years of hands-on experience in residential split and office cassette AC systems.',
      bioBn: 'বিএমইটি থেকে টেকনিক্যাল প্রশিক্ষণপ্রাপ্ত এসি টেকনিশিয়ান। ঢাকায় ৯ বছরের কাজের অভিজ্ঞতা।',
      verificationStatus: 'verified',
      verificationDoc: {
        nidNumber: '1989269450001248',
        nidDocName: 'NID_Tariqul_SmartCard.pdf',
        tradeCertName: 'BMET_HVAC_Trade_Level2.pdf',
        submittedAt: '2026-01-14',
      },
      availability: 'available',
    },
    {
      id: 'tech-2',
      name: 'Rafiqul Alam',
      nameBn: 'রফিকুল আলম',
      phone: '01715566778',
      email: 'rafiqul@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      primaryCategory: 'electrical',
      specialties: ['Circuit Breaker & DB Box', 'House Rewiring', 'Short Circuit Clearance'],
      specialtiesBn: ['সার্কিট ব্রেকার মেরামত', 'সম্পূর্ণ বাড়ির ওয়্যারিং', 'শর্ট সার্কিট নিরসন'],
      experienceYears: 12,
      nidVerified: true,
      tradeCertified: true,
      rating: 4.85,
      totalReviews: 94,
      completedJobs: 198,
      hourlyRate: 500,
      areasServed: ['Dhanmondi', 'Mohammadpur', 'Old Dhaka (Lalbagh, Wari)', 'Motijheel & Dilkusha'],
      bio: 'Former senior DESCO electrical technician specializing in modern distribution panels, earthing testing, and apartment electrical safety.',
      bioBn: '১২ বছরের অভিজ্ঞ সিনিয়র ইলেকট্রিশিয়ান। নিরাপদ ডিস্ট্রিবিউশন বক্স ও ওয়্যারিং এর কাজে দক্ষ।',
      verificationStatus: 'verified',
      verificationDoc: {
        nidNumber: '1984269123849102',
        nidDocName: 'NID_Rafiqul_Alam.pdf',
        tradeCertName: 'DESCO_License_Grade_A.pdf',
        submittedAt: '2026-01-20',
      },
      availability: 'available',
    },
    {
      id: 'tech-3',
      name: 'Sumon Mia',
      nameBn: 'সুমন মিয়া',
      phone: '01822334455',
      email: 'sumon@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
      primaryCategory: 'ac',
      specialties: ['Commercial Cassette AC', 'Gas Leakage Fix', 'Outdoor Compressor'],
      specialtiesBn: ['ক্যাসেট এসি সার্ভিসিং', 'গ্যাস লিকেজ সমাধান', 'কম্প্রেসার মেরামত'],
      experienceYears: 6,
      nidVerified: true,
      tradeCertified: false,
      rating: 4.7,
      totalReviews: 45,
      completedJobs: 89,
      hourlyRate: 550,
      areasServed: ['Uttara (Sectors 1-14)', 'Bashundhara R/A', 'Baridhara DOHS'],
      bio: 'Prompt response specialist for Northern Dhaka residential and corporate air conditioning units.',
      bioBn: 'উত্তরার বিশ্বস্ত এসি টেকনিশিয়ান। প্রেশার ওয়াশ ও গ্যাস রিফিলের নিজস্ব ইকুইপমেন্ট রয়েছে।',
      verificationStatus: 'verified',
      verificationDoc: {
        nidNumber: '1995269384729103',
        nidDocName: 'NID_Sumon_Mia.pdf',
        submittedAt: '2026-02-05',
      },
      availability: 'available',
    },
    {
      id: 'tech-4',
      name: 'Kamal Hossain',
      nameBn: 'কামাল হোসেন',
      phone: '01633445566',
      email: 'kamal@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
      primaryCategory: 'electrical',
      specialties: ['IPS / Inverter Line Setup', 'Ceiling Fan Balancing', 'Luxury Fixtures'],
      specialtiesBn: ['আইপিএস লাইন সেটআপ', 'সিলিং ফ্যান মেরামত', 'আধুনিক লাইটিং'],
      experienceYears: 8,
      nidVerified: true,
      tradeCertified: true,
      rating: 4.88,
      totalReviews: 52,
      completedJobs: 115,
      hourlyRate: 550,
      areasServed: ['Gulshan 1 & 2', 'Banani', 'Baridhara DOHS', 'Mohakhali & Tejgaon'],
      bio: 'Courteous residential and corporate electrician in Gulshan and Banani. Insulated tool kits and strict safety precautions.',
      bioBn: 'গুলশান ও বনানী এলাকার অ্যাপার্টমেন্ট ও অফিসে বিদ্যুৎ ও আইপিএস সংযোগে অভিজ্ঞ।',
      verificationStatus: 'verified',
      verificationDoc: {
        nidNumber: '1991269018472911',
        nidDocName: 'NID_Kamal_Smart.pdf',
        tradeCertName: 'Dhaka_Polytechnic_ShortCourse.pdf',
        submittedAt: '2026-02-12',
      },
      availability: 'available',
    },
    {
      id: 'tech-5',
      name: 'Nasir Uddin',
      nameBn: 'নাসির উদ্দিন',
      phone: '01555667788',
      email: 'nasir@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
      primaryCategory: 'appliances',
      specialties: ['Geyser Heating Coil', 'Washing Machine Earthing', 'Kitchen Chimney'],
      specialtiesBn: ['গিজার হিটিং কয়েল', 'ওয়াশিং মেশিন আর্থিং', 'কিচেন চিমনি'],
      experienceYears: 7,
      nidVerified: true,
      tradeCertified: false,
      rating: 4.76,
      totalReviews: 38,
      completedJobs: 94,
      hourlyRate: 480,
      areasServed: ['Badda & Rampura', 'Mirpur (1-14)', 'Mohammadpur', 'Malibagh'],
      bio: 'Reliable water heater and home appliance technician. Honest diagnostic rates with zero hidden parts markup.',
      bioBn: 'গৃহস্থালী গিজার ও হোম অ্যাপ্লায়েন্স মেরামতের দক্ষ কারিগর। সৎ সেবা।',
      verificationStatus: 'verified',
      verificationDoc: {
        nidNumber: '1993269550192837',
        nidDocName: 'NID_Nasir_Uddin.pdf',
        submittedAt: '2026-02-28',
      },
      availability: 'available',
    },
    {
      id: 'tech-pending-1',
      name: 'Monirul Islam',
      nameBn: 'মনিরুল ইসলাম',
      phone: '01799887766',
      email: 'monirul@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
      primaryCategory: 'ac',
      specialties: ['Split AC Servicing', 'Ductless Coil Cleaning'],
      specialtiesBn: ['স্প্লিট এসি সার্ভিস', 'ইনডোর ফিল্টার পরিষ্কার'],
      experienceYears: 4,
      nidVerified: false,
      tradeCertified: false,
      rating: 0,
      totalReviews: 0,
      completedJobs: 0,
      hourlyRate: 450,
      areasServed: ['Mirpur (1-14)', 'Uttara (Sectors 1-14)'],
      bio: 'Newly registered technician awaiting admin NID check and trade verification.',
      bioBn: 'নতুন টেকনিশিয়ান হিসেবে নিবন্ধিত। এনআইডি যাচাইয়ের অপেক্ষায়।',
      verificationStatus: 'pending',
      verificationDoc: {
        nidNumber: '1998269771029482',
        nidDocName: 'Monirul_Smart_NID_Front_Back.jpg',
        submittedAt: '2026-03-08',
      },
      availability: 'available',
    },
  ],
  services: [
    {
      id: 'srv-ac-master',
      category: 'ac',
      title: 'AC Master Jet Chemical Wash',
      titleBn: 'এসি মাস্টার জেট কেমিক্যাল ওয়াশ',
      minPrice: 850,
      maxPrice: 1400,
      turnaroundTime: '60 - 90 mins',
      popular: true,
      description: 'High-pressure water jet deep cleaning for indoor & outdoor units, anti-fungal chemical flush, and gas pressure test.',
    },
    {
      id: 'srv-ac-gas',
      category: 'ac',
      title: 'AC Gas Top-up & Leak Fix',
      titleBn: 'এসি গ্যাস রিফিল ও লিকেজ মেরামত',
      minPrice: 1600,
      maxPrice: 2800,
      turnaroundTime: '1 - 2 hours',
      popular: true,
      description: 'Nitrogen leak detection, copper flare tightening, vacuuming, and authentic R410A / R32 recharge.',
    },
    {
      id: 'srv-elec-db',
      category: 'electrical',
      title: 'Circuit Breaker & DB Box Troubleshooting',
      titleBn: 'সার্কিট ব্রেকার ও ডিস্ট্রিবিউশন বক্স মেরামত',
      minPrice: 500,
      maxPrice: 1100,
      turnaroundTime: '45 - 60 mins',
      popular: true,
      description: 'Tripping breaker resolution, phase balancing, neutral loop check, and MCB replacement.',
    },
    {
      id: 'srv-elec-wiring',
      category: 'electrical',
      title: 'Full House / Office Wiring Health Check',
      titleBn: 'সম্পূর্ণ বাড়ি বা অফিস ওয়্যারিং চেক ও মেরামত',
      minPrice: 900,
      maxPrice: 1800,
      turnaroundTime: '2 - 3 hours',
      popular: false,
      description: 'Megger earth resistance test, insulation health, socket load balancing, and fire hazard prevention.',
    },
    {
      id: 'srv-elec-fan',
      category: 'electrical',
      title: 'Ceiling Fan & Exhaust Fan Repair / Fitting',
      titleBn: 'সিলিং ফ্যান ও এগজস্ট ফ্যান মেরামত বা ফিটিং',
      minPrice: 300,
      maxPrice: 550,
      turnaroundTime: '30 mins',
      popular: true,
      description: 'Capacitor replacement, bearing noise greasing, hanging clamp safety test.',
    },
    {
      id: 'srv-elec-ips',
      category: 'electrical',
      title: 'IPS / Inverter Battery & Wiring Setup',
      titleBn: 'আইপিএস / ইনভার্টার সংযোগ ও ব্যাটারি চেক',
      minPrice: 750,
      maxPrice: 1500,
      turnaroundTime: '1 - 2 hours',
      popular: false,
      description: 'Separate line wiring for fan/lights, battery acid level check, changeover switch servicing.',
    },
    {
      id: 'srv-app-geyser',
      category: 'appliances',
      title: 'Geyser / Water Heater Repair & Fitting',
      titleBn: 'গিজার / ওয়াটার হিটার মেরামত ও ইনস্টলেশন',
      minPrice: 600,
      maxPrice: 1200,
      turnaroundTime: '45 - 60 mins',
      popular: false,
      description: 'Heating element replacement, thermostat adjustment, safety valve sealing.',
    },
  ],
  bookings: [
    {
      id: 'LR-BK-2026-091',
      customerId: 'cust-1',
      customerName: 'Asif Rahman',
      customerPhone: '01712345678',
      technicianId: 'tech-1',
      technicianName: 'Tariqul Islam',
      technicianPhone: '01911223344',
      technicianAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      serviceTitle: 'AC Master Jet Chemical Wash',
      serviceTitleBn: 'এসি মাস্টার জেট কেমিক্যাল ওয়াশ',
      category: 'ac',
      date: '2026-03-05',
      timeSlot: '11:00 AM - 1:00 PM',
      area: 'Dhanmondi',
      address: 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',
      notes: 'Master bedroom split AC cooling is low.',
      estimatedMin: 850,
      estimatedMax: 1400,
      finalAmount: 1100,
      platformFee: 50,
      status: 'completed',
      paymentStatus: 'paid_online',
      paymentMethod: 'bkash',
      transactionId: 'TRX9X2K4891M',
      paidAt: '2026-03-05 13:10',
      createdAt: '2026-03-04 15:30',
      hasReview: true,
    },
    {
      id: 'LR-BK-2026-104',
      customerId: 'cust-1',
      customerName: 'Asif Rahman',
      customerPhone: '01712345678',
      technicianId: 'tech-2',
      technicianName: 'Rafiqul Alam',
      technicianPhone: '01715566778',
      technicianAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      serviceTitle: 'Circuit Breaker & DB Box Troubleshooting',
      serviceTitleBn: 'সার্কিট ব্রেকার ও ডিস্ট্রিবিউশন বক্স মেরামত',
      category: 'electrical',
      date: '2026-03-12',
      timeSlot: '3:00 PM - 5:00 PM',
      area: 'Dhanmondi',
      address: 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',
      notes: 'Main MCB trips whenever geyser turns on.',
      estimatedMin: 500,
      estimatedMax: 1100,
      finalAmount: 750,
      platformFee: 50,
      status: 'technician_en_route',
      paymentStatus: 'unpaid',
      createdAt: '2026-03-11 10:15',
      hasReview: false,
    },
  ],
  jobs: [
    {
      id: 'job-101',
      customerId: 'cust-2',
      customerName: 'Nadia Khan (FinTech Hub)',
      customerPhone: '01819876543',
      title: 'Server Room Dual Split AC Jet Wash & Gas Check',
      category: 'ac',
      description: 'Need immediate deep jet wash for 2 units of 2-ton General Inverter split ACs in our Banani tech office.',
      area: 'Banani',
      address: 'Road 11, Block D, Level 5, Banani, Dhaka',
      urgency: 'emergency',
      budgetMin: 2200,
      budgetMax: 3200,
      status: 'in_bidding',
      createdAt: '2026-03-12 09:30',
      preferredDate: '2026-03-12',
      preferredTimeSlot: '2:00 PM - 4:00 PM',
      bids: [
        {
          id: 'bid-1',
          jobId: 'job-101',
          technicianId: 'tech-1',
          technicianName: 'Tariqul Islam',
          technicianAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
          technicianRating: 4.9,
          proposedAmount: 2600,
          estimatedHours: 2.5,
          coverNote: 'Available today by 2:00 PM. High pressure jet washer and genuine R410A gas canister ready.',
          createdAt: '2026-03-12 10:05',
          status: 'pending',
        },
      ],
    },
    {
      id: 'job-102',
      customerId: 'cust-1',
      customerName: 'Asif Rahman',
      customerPhone: '01712345678',
      title: 'Ceiling Fan Noise & 2 Sparking Wall Plugs',
      category: 'electrical',
      description: 'Living room fan bearing clicking, kitchen dual plug socket sparking when kettle connected.',
      area: 'Dhanmondi',
      address: 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',
      urgency: 'today',
      budgetMin: 600,
      budgetMax: 1000,
      status: 'open',
      createdAt: '2026-03-12 11:00',
      preferredDate: '2026-03-12',
      preferredTimeSlot: '4:00 PM - 6:00 PM',
      bids: [],
    },
  ],
  reviews: [
    {
      id: 'rev-1',
      bookingId: 'LR-BK-2026-091',
      technicianId: 'tech-1',
      customerName: 'Asif Rahman',
      customerArea: 'Dhanmondi',
      rating: 5,
      punctualityRating: 5,
      skillRating: 5,
      behaviorRating: 5,
      comment: 'Tariqul bhai arrived on time with complete floor protection and high pressure jet equipment. Both ACs are blowing ice-cold air. Clear upfront bill with no haggling.',
      serviceTitle: 'AC Master Jet Chemical Wash',
      date: 'March 5, 2026',
      verifiedBooking: true,
    },
    {
      id: 'rev-2',
      bookingId: 'LR-BK-2026-084',
      technicianId: 'tech-2',
      customerName: 'Dr. Sabrina Hossain',
      customerArea: 'Uttara',
      rating: 5,
      punctualityRating: 5,
      skillRating: 5,
      behaviorRating: 5,
      comment: 'Rafiqul solved our tripping MCB problem in 40 minutes. Insulated tools and clean workmanship. Highly recommended.',
      serviceTitle: 'Circuit Breaker & DB Box Troubleshooting',
      date: 'Feb 26, 2026',
      verifiedBooking: true,
    },
  ],
});

const BLOB_STORE = 'localrepair-db';
const BLOB_KEY = 'database';
const TMP_FILE = path.join(os.tmpdir(), 'localrepair-database.json');
const clone = (v: any): DbState => JSON.parse(JSON.stringify(v));

// Load or initialize DB (Netlify Blobs, with a temp-file fallback when Blobs are unavailable, e.g. local tests)
let db: DbState = clone(seedJson);
let pendingSave: Promise<unknown> = Promise.resolve();

const openStore = () => {
  try {
    return getStore({ name: BLOB_STORE, consistency: 'strong' });
  } catch (e) {
    return null;
  }
};

const loadDb = async () => {
  const store = openStore();
  if (store) {
    try {
      const saved = await store.get(BLOB_KEY, { type: 'json' });
      if (saved) {
        db = saved as DbState;
        return;
      }
      db = clone(seedJson);
      await store.setJSON(BLOB_KEY, db);
      return;
    } catch (e) {
      console.error('Netlify Blobs unavailable, falling back to temp file', e);
    }
  }
  try {
    if (fs.existsSync(TMP_FILE)) {
      db = JSON.parse(fs.readFileSync(TMP_FILE, 'utf-8'));
      return;
    }
  } catch (e) {}
  db = clone(seedJson);
};

const persist = async () => {
  const store = openStore();
  if (store) {
    try {
      await store.setJSON(BLOB_KEY, db);
      return;
    } catch (e) {
      console.error('Failed to save DB to Netlify Blobs, using temp file', e);
    }
  }
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('Failed to save DB file', e);
  }
};

const saveDb = () => {
  pendingSave = persist();
};

const app = express();

// Netlify may pass the function-prefixed path; normalise it so the original /api/... routes match.
app.use((req, _res, next) => {
  req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '');
  if (!req.url.startsWith('/api')) req.url = '/api' + (req.url.startsWith('/') ? '' : '/') + req.url;
  next();
});

// Load the latest data for every request and make sure any save finishes before the response is sent.
app.use(async (_req, res, next) => {
  pendingSave = Promise.resolve();
  try {
    await loadDb();
  } catch (e) {
    console.error('Failed to load DB', e);
  }
  const send = res.json.bind(res);
  (res as any).json = (body: any) => {
    pendingSave.then(() => send(body));
    return res;
  };
  next();
});

app.use(express.json());

  // REST API Endpoints

  // 1. Authentication & Session
  app.post('/api/auth/login', (req, res) => {
    const { emailOrPhone, role, adminPin } = req.body;

    if (role === 'admin') {
      if (adminPin === '2026' || adminPin === 'admin' || adminPin === '1234') {
        const adminUser = db.users.find((u) => u.role === 'admin') || db.users[2];
        return res.json({ success: true, user: adminUser });
      }
      return res.status(401).json({ success: false, message: 'Invalid Admin Security PIN (Use: 2026)' });
    }

    if (role === 'technician') {
      const tech = db.technicians.find(
        (t) =>
          t.phone === emailOrPhone ||
          t.email.toLowerCase() === (emailOrPhone || '').toLowerCase()
      );
      if (tech) {
        return res.json({
          success: true,
          user: {
            id: tech.id,
            name: tech.name,
            nameBn: tech.nameBn,
            phone: tech.phone,
            email: tech.email,
            role: 'technician',
            avatar: tech.avatar,
            area: tech.areasServed[0] || 'Dhaka',
            verificationStatus: tech.verificationStatus,
          },
        });
      }

      return res.status(401).json({
        success: false,
        message: 'No technician account registered with this phone number. Please register as a technician first.',
      });
    }

    // Customer login
    const customer = db.users.find(
      (u) =>
        u.role === 'customer' &&
        (u.phone === emailOrPhone || u.email.toLowerCase() === (emailOrPhone || '').toLowerCase())
    );

    if (customer) {
      return res.json({ success: true, user: customer });
    }

    return res.status(401).json({
      success: false,
      message: 'No customer account found with this phone number. Please register first.',
    });
  });

  // Register Customer or Technician
  app.post('/api/auth/register', (req, res) => {
    const { role, name, phone, email, area, address, customerType, primaryCategory, experienceYears, hourlyRate, nidNumber } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and Phone are mandatory' });
    }

    if (role === 'technician') {
      const existingTech = db.technicians.find((t) => t.phone === phone);
      if (existingTech) {
        return res.status(409).json({
          success: false,
          message: 'A technician account already exists with this phone number. Please sign in instead.',
        });
      }
      const newTech = {
        id: `tech-${Date.now().toString().slice(-4)}`,
        name,
        nameBn: name,
        phone,
        email: email || `${phone}@localrepair.bd`,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        primaryCategory: primaryCategory || 'ac',
        specialties: [primaryCategory === 'ac' ? 'AC Servicing & Gas' : 'Electrical Repair'],
        specialtiesBn: [primaryCategory === 'ac' ? 'এসি মেরামত ও গ্যাস' : 'ইলেকট্রিক্যাল মেরামত'],
        experienceYears: Number(experienceYears) || 3,
        nidVerified: false,
        tradeCertified: false,
        rating: 0,
        totalReviews: 0,
        completedJobs: 0,
        hourlyRate: Number(hourlyRate) || 500,
        areasServed: [area || 'Dhanmondi'],
        bio: `Professional ${primaryCategory} technician in ${area || 'Dhaka'}. Registered on LocalRepair.`,
        bioBn: `দক্ষ টেকনিশিয়ান হিসেবে নিবন্ধিত।`,
        verificationStatus: 'pending',
        verificationDoc: {
          nidNumber: nidNumber || '1990269001827491',
          nidDocName: `NID_${name.replace(/\s+/g, '_')}_Document.pdf`,
          submittedAt: new Date().toISOString().split('T')[0],
        },
        availability: 'available',
      };

      db.technicians.unshift(newTech);
      saveDb();

      return res.json({
        success: true,
        user: {
          id: newTech.id,
          name: newTech.name,
          phone: newTech.phone,
          role: 'technician',
          avatar: newTech.avatar,
          area: newTech.areasServed[0],
          verificationStatus: 'pending',
        },
      });
    }

    // Customer register
    const existingCust = db.users.find((u) => u.phone === phone);
    if (existingCust) {
      return res.status(409).json({
        success: false,
        message: 'An account already exists with this phone number. Please sign in instead.',
      });
    }

    const newCust = {
      id: `cust-${Date.now().toString().slice(-4)}`,
      name,
      nameBn: name,
      phone,
      email: email || `${phone}@customer.bd`,
      role: 'customer',
      customerType: customerType || 'household',
      area: area || 'Dhanmondi',
      address: address || '',
      createdAt: new Date().toISOString().split('T')[0],
    };

    db.users.push(newCust);
    saveDb();

    return res.json({ success: true, user: newCust });
  });

  // Profile update endpoints
  app.patch('/api/users/:id/profile', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    let user = db.users.find((u) => u.id === id);
    if (!user) {
      user = { id, ...updates };
      db.users.push(user);
    } else {
      Object.assign(user, updates);
    }
    saveDb();
    res.json({ success: true, user });
  });

  app.patch('/api/technicians/:id/profile', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const tech = db.technicians.find((t) => t.id === id);
    if (!tech) return res.status(404).json({ message: 'Technician not found' });
    Object.assign(tech, updates);
    saveDb();
    res.json({ success: true, technician: tech });
  });

  // 2. Technicians API
  app.get('/api/technicians', (req, res) => {
    res.json(db.technicians);
  });

  app.post('/api/technicians/:id/verify', (req, res) => {
    const { id } = req.params;
    const { action } = req.body; // 'approve' | 'reject'

    const tech = db.technicians.find((t) => t.id === id);
    if (!tech) return res.status(404).json({ message: 'Technician not found' });

    if (action === 'approve') {
      tech.verificationStatus = 'verified';
      tech.nidVerified = true;
      tech.tradeCertified = true;
    } else {
      tech.verificationStatus = 'rejected';
    }

    saveDb();
    res.json({ success: true, technician: tech });
  });

  // 3. Services Catalog API
  app.get('/api/services', (req, res) => {
    res.json(db.services);
  });

  // 4. Bookings API
  app.get('/api/bookings', (req, res) => {
    const { customerId, technicianId } = req.query;
    let list = db.bookings;
    if (customerId) list = list.filter((b) => b.customerId === customerId);
    if (technicianId) list = list.filter((b) => b.technicianId === technicianId);
    res.json(list);
  });

  app.post('/api/bookings', (req, res) => {
    const bData = req.body;
    const newBooking = {
      ...bData,
      id: bData.id || `LR-BK-2026-${Math.floor(100 + Math.random() * 900)}`,
      status: bData.status || 'confirmed',
      paymentStatus: bData.paymentStatus || 'unpaid',
      createdAt: bData.createdAt || new Date().toISOString().replace('T', ' ').substring(0, 16),
      hasReview: false,
      customerReviewed: false,
      technicianReviewed: false,
    };
    db.bookings.unshift(newBooking);
    saveDb();
    res.json({ success: true, booking: newBooking });
  });

  app.patch('/api/bookings/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = status;
    saveDb();
    res.json({ success: true, booking });
  });

  app.post('/api/bookings/:id/pay', (req, res) => {
    const { id } = req.params;
    const { paymentMethod, transactionId } = req.body;
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.paymentStatus = paymentMethod === 'cash' ? 'cash_on_delivery' : 'paid_online';
    booking.paymentMethod = paymentMethod;
    booking.transactionId = transactionId || `TX-${Date.now().toString().slice(-6)}`;
    booking.paidAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    if (
      booking.status === 'in_progress' ||
      booking.status === 'technician_en_route' ||
      booking.status === 'confirmed'
    ) {
      booking.status = 'completed';
    }

    saveDb();
    res.json({ success: true, booking });
  });

  // 5. Jobs & Bids API
  app.get('/api/jobs', (req, res) => {
    res.json(db.jobs);
  });

  app.post('/api/jobs', (req, res) => {
    const jobData = req.body;
    const newJob = {
      ...jobData,
      id: `job-${Date.now().toString().slice(-4)}`,
      status: 'open',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      bids: [],
    };
    db.jobs.unshift(newJob);
    saveDb();
    res.json({ success: true, job: newJob });
  });

  app.post('/api/jobs/:id/bid', (req, res) => {
    const { id } = req.params;
    const bidData = req.body;
    const job = db.jobs.find((j) => j.id === id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const newBid = {
      ...bidData,
      id: `bid-${Date.now().toString().slice(-4)}`,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    job.bids.push(newBid);
    job.status = 'in_bidding';
    saveDb();
    res.json({ success: true, bid: newBid, job });
  });

  app.post('/api/jobs/:id/accept-bid', (req, res) => {
    const { id } = req.params;
    const { bidId } = req.body;
    const job = db.jobs.find((j) => j.id === id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    let acceptedBid: any;
    job.bids.forEach((b: any) => {
      if (b.id === bidId) {
        b.status = 'accepted';
        acceptedBid = b;
      } else {
        b.status = 'declined';
      }
    });

    job.status = 'assigned';
    job.assignedTechnicianId = acceptedBid?.technicianId;

    // Automatically create a booking record
    if (acceptedBid) {
      const assignedTech = db.technicians.find((t) => t.id === acceptedBid.technicianId);
      const newBooking = {
        id: `LR-BK-2026-${Math.floor(100 + Math.random() * 900)}`,
        customerId: job.customerId,
        customerName: job.customerName,
        customerPhone: job.customerPhone,
        technicianId: acceptedBid.technicianId,
        technicianName: acceptedBid.technicianName,
        technicianPhone: assignedTech?.phone || '01911223344',
        technicianAvatar: acceptedBid.technicianAvatar,
        serviceTitle: job.title,
        serviceTitleBn: job.title,
        category: job.category,
        date: job.preferredDate || new Date().toISOString().split('T')[0],
        timeSlot: job.preferredTimeSlot || '2:00 PM - 4:00 PM',
        area: job.area,
        address: job.address,
        notes: `Accepted Bid: ${acceptedBid.coverNote}`,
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
      db.bookings.unshift(newBooking);
    }

    saveDb();
    res.json({ success: true, job });
  });

  // 6. Reviews API
  app.get('/api/reviews', (req, res) => {
    res.json(db.reviews);
  });

  app.post('/api/reviews', (req, res) => {
    const revData = req.body;
    const newRev = {
      ...revData,
      id: revData.id || `rev-${Date.now()}`,
      date: revData.date || 'Just now',
      verifiedBooking: true,
    };
    db.reviews.unshift(newRev);

    // Mark booking as reviewed
    const booking = db.bookings.find((b) => b.id === revData.bookingId);
    if (booking) {
      booking.hasReview = true;
      if (revData.reviewerRole === 'technician') {
        booking.technicianReviewed = true;
      } else {
        booking.customerReviewed = true;
      }
    }

    // Update technician rating when target is a technician
    const targetTechId =
      revData.targetRole === 'technician'
        ? revData.targetId
        : revData.technicianId;
    const tech = targetTechId
      ? db.technicians.find((t) => t.id === targetTechId)
      : undefined;
    if (tech) {
      tech.totalReviews += 1;
      tech.rating = Number(
        ((tech.rating * (tech.totalReviews - 1) + Number(revData.rating || 5)) / tech.totalReviews).toFixed(2)
      );
    }

    saveDb();
    res.json({ success: true, review: newRev });
  });

const expressHandler = serverless(app);

export default async (req: Request) => {
  const url = new URL(req.url);
  const bodyText = ['GET', 'HEAD'].includes(req.method) ? null : await req.text();
  const headers: Record<string, string> = {};
  req.headers.forEach((v, k) => {
    headers[k] = v;
  });
  const query: Record<string, string> = {};
  url.searchParams.forEach((v, k) => {
    query[k] = v;
  });
  const event: any = {
    httpMethod: req.method,
    path: url.pathname,
    rawUrl: req.url,
    rawQuery: url.search.slice(1),
    headers,
    queryStringParameters: query,
    body: bodyText,
    isBase64Encoded: false,
    requestContext: {},
  };
  const result: any = await expressHandler(event, {});
  const resHeaders = new Headers();
  for (const [k, v] of Object.entries(result.headers ?? {})) resHeaders.set(k, String(v));
  return new Response(result.body, { status: result.statusCode, headers: resHeaders });
};

export const config = { path: '/api/*' };
