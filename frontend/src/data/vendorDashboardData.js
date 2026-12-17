import {
  BarChart3,
  Calendar as CalendarIcon,
  Clock3,
  Crown,
  Eye,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  Megaphone,
  MessageSquare,
  Package,
  Settings as SettingsIcon,
  Store,
} from "lucide-react";

export { CalendarIcon, Crown };

export const ACCOUNT_SUB_ITEMS = [
  { id: "details", label: "Account Details", icon: Store },
  { id: "services", label: "Services", icon: Layers },
  { id: "packages", label: "Packages", icon: Package },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "brochures", label: "Brochures", icon: FileText },
];

export const LEAD_SUB_ITEMS = [
  { id: "enquiries", label: "Leads & Inquiry", icon: MessageSquare },
  { id: "views", label: "View Count", icon: Eye },
];

export const INITIAL_DOCUMENTS = [
  {
    id: "doc-pan",
    documentType: "pan",
    label: "Owner PAN / Identity Proof",
    mandatory: true,
    requiredNote: "Mandatory for KYC verification",
    fileName: "",
    status: "Required",
    fileUrl: "",
  },
  {
    id: "doc-gst",
    documentType: "gst",
    label: "GST / Business Registration Certificate",
    mandatory: false,
    requiredNote: "Optional business tax registration",
    fileName: "",
    status: "Optional",
    fileUrl: "",
  },
  {
    id: "doc-trade",
    documentType: "businessLicense",
    label: "Trade License / MSME Udyam Certificate",
    mandatory: false,
    requiredNote: "Optional business credibility document",
    fileName: "",
    status: "Optional",
    fileUrl: "",
  },
];

export const NAV_GROUPS = [
  {
    title: "WORKSPACE",
    items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "MANAGE",
    items: [
      {
        id: "account",
        label: "Account Manage",
        icon: Store,
        hasSubmenu: true,
      },
      {
        id: "leads",
        label: "Leads and Inquiry",
        icon: MessageSquare,
        hasSubmenu: true,
      },
      { id: "bookings", label: "Bookings and Calendar", icon: CalendarIcon },
      { id: "plans", label: "Membership and Plans", icon: Crown },
    ],
  },
  {
    title: "GROWTH & INSIGHTS",
    items: [
      { id: "analytics", label: "Analytics", icon: BarChart3 },
      { id: "ads", label: "Ad Management", icon: Megaphone },
    ],
  },
  {
    title: "SYSTEM",
    items: [{ id: "settings", label: "Settings", icon: SettingsIcon }],
  },
];

export const PAGE_TITLES = {
  dashboard: "Dashboard",
  account: "Account Manage",
  leads: "Leads and Inquiry",
  plans: "Membership and Plans",
  bookings: "Bookings and Calendar",
  analytics: "Analytics",
  ads: "Ad Management",
  settings: "Settings",
};

export const STATUS_BADGE_CLASS = {
  Pending: "vd-badge-pending",
  Viewed: "vd-badge-viewed",
  Accepted: "vd-badge-accepted",
  Rejected: "vd-badge-rejected",
};

export const BOOKING_HISTORY_BADGE = {
  Completed: "vd-badge-accepted",
  Confirmed: "vd-badge-viewed",
  Cancelled: "vd-badge-rejected",
};

export const SUPPORT_INFO = {
  mobile: "+91 74481 81396",
  whatsapp: "917448181396",
  email: "harevent2020@gmail.com",
};

export const INITIAL_ENQUIRIES = [
  {
    id: "INQ-204",
    clientName: "Ananya Deshmukh",
    phone: "9820451230",
    email: "ananya.d@example.com",
    eventType: "Wedding & Mandap",
    eventDate: "2026-12-18",
    city: "Pune",
    guests: "220 guests",
    budget: "₹1.4L – ₹1.8L",
    status: "Pending",
    receivedAt: "2h ago",
    notes:
      "Looking for an ivory & marigold outdoor mandap setup at Koregaon Park lawn along with entrance floral arch and evening varmala lighting.",
    replies: [],
  },
  {
    id: "INQ-203",
    clientName: "Rohan & Eisha Kulkarni",
    phone: "9765088412",
    email: "rohan.k@example.com",
    eventType: "Engagement Ceremony",
    eventDate: "2026-12-27",
    city: "Pune",
    guests: "120 guests",
    budget: "₹85,000 – ₹1.1L",
    status: "Viewed",
    receivedAt: "Yesterday",
    notes:
      "Intimate afternoon ring ceremony. Interested in minimal pastel floral backdrop, welcome signage, and dining table centrepieces.",
    replies: [],
  },
  {
    id: "INQ-199",
    clientName: "Vikramaditya Nair",
    phone: "9910233490",
    email: "vikram.nair@example.com",
    eventType: "Anniversary Dinner",
    eventDate: "2027-01-09",
    city: "Mumbai",
    guests: "65 guests",
    budget: "₹75,000",
    status: "Accepted",
    receivedAt: "4d ago",
    notes:
      "Parents' 25th anniversary terrace dinner. Candlelight canopy, fresh jasmine runners, and acoustic stage backdrop confirmed.",
    replies: [
      {
        id: "r1",
        text: "Shared revised floral canopy layout. Date confirmed on calendar.",
        timestamp: "3d ago",
      },
    ],
  },
];

export const INITIAL_PROFILE_VIEW_GROUPS = [
  {
    day: "Today",
    dateLabel: "Thu, 17 Dec, 2026",
    range: "today",
    viewers: [
      {
        id: "pv-1",
        name: "Ananya Deshmukh",
        phone: "9820451230",
        city: "Pune",
        source: "Search results",
        time: "10:42 AM",
      },
      {
        id: "pv-2",
        name: "Rohan Kulkarni",
        phone: "9765088412",
        city: "Pune",
        source: "Category listing",
        time: "11:18 AM",
      },
      {
        id: "pv-3",
        name: "Sneha Patil",
        phone: "9890214455",
        city: "Mumbai",
        source: "Direct profile link",
        time: "1:05 PM",
      },
      {
        id: "pv-4",
        name: "Arjun Mehta",
        phone: "9920147788",
        city: "Pune",
        source: "Search results",
        time: "4:36 PM",
      },
    ],
  },
  {
    day: "Yesterday",
    dateLabel: "Wed, 16 Dec, 2026",
    range: "yesterday",
    viewers: [
      {
        id: "pv-5",
        name: "Meera Joshi",
        phone: "9812345670",
        city: "Pune",
        source: "Search results",
        time: "9:14 AM",
      },
      {
        id: "pv-6",
        name: "Kabir Shah",
        phone: "9845012398",
        city: "Mumbai",
        source: "Category listing",
        time: "2:48 PM",
      },
    ],
  },
  {
    day: "Tue, 15 Dec, 2026",
    dateLabel: "Tue, 15 Dec, 2026",
    range: "last7days",
    viewers: [
      {
        id: "pv-7",
        name: "Pooja Iyer",
        phone: "9887766554",
        city: "Mumbai",
        source: "Search results",
        time: "11:20 AM",
      },
      {
        id: "pv-8",
        name: "Sameer Kadam",
        phone: "9765432109",
        city: "Pune",
        source: "Category listing",
        time: "5:40 PM",
      },
    ],
  },
  {
    day: "Mon, 14 Dec, 2026",
    dateLabel: "Mon, 14 Dec, 2026",
    range: "last7days",
    viewers: [
      {
        id: "pv-9",
        name: "Ishaan Verma",
        phone: "9988771122",
        city: "Pune",
        source: "Direct profile link",
        time: "3:12 PM",
      },
    ],
  },
];

export const INITIAL_REMINDERS = [
  {
    id: "rem-1",
    title: "Follow up on Ananya Deshmukh's mandap enquiry",
    dueDate: "Today, 6:00 PM",
  },
  {
    id: "rem-2",
    title: "Confirm floral mockups for Mumbai Anniversary",
    dueDate: "Dec 06, 2026",
  },
];

export const INITIAL_BOOKING_HISTORY = [
  {
    id: "BK-108",
    clientName: "Vikramaditya Nair",
    eventType: "25th Anniversary Terrace Dinner",
    city: "Mumbai",
    eventDate: "2027-01-09",
    status: "Confirmed",
    notes: "Candlelight canopy & fresh jasmine runners",
  },
  {
    id: "BK-105",
    clientName: "Siddharth & Meera",
    eventType: "Wedding Mandap Setup",
    city: "Pune",
    eventDate: "2026-11-22",
    status: "Completed",
    notes: "Marigold & ivory outdoor mandap at Koregaon Park",
  },
  {
    id: "BK-102",
    clientName: "Kavita Sharma",
    eventType: "Silver Jubilee Celebration",
    city: "Mumbai",
    eventDate: "2026-10-14",
    status: "Completed",
    notes: "Floral dining centrepieces & entrance arch",
  },
  {
    id: "BK-098",
    clientName: "Aarav Tech Solutions",
    eventType: "Annual Gala Stage Decor",
    city: "Pune",
    eventDate: "2026-09-19",
    status: "Cancelled",
    notes: "Event postponed by client due to venue change",
  },
];

export const MEMBERSHIP_PLANS = [
  {
    id: "Basic",
    name: "Basic Package",
    badge: "FREE",
    price: "Essential Listing",
    cadence: "Get discovered on HarEvent",
    summary:
      "Essential listing features to get your business live across your city and category.",
    features: [
      "Basic Business Listing – Get your business listed on HarEvent.",
      "Portfolio Photos – Upload up to 5 portfolio photos.",
      "Business Video – Upload 1 business video.",
      "Customer Inquiries – Receive up to 3 customer inquiries per month.",
      "Standard Search Placement – Get standard placement in search results.",
      "City & Category Visibility – Appear in search results based on your city and business category.",
      "Email & Call Support – Get assistance through email and phone support.",
    ],
  },
  {
    id: "Gold",
    name: "Gold Package",
    badge: "ENHANCED",
    price: "Enhanced Visibility",
    cadence: "Priority showcase & direct leads",
    summary:
      "Built for growing businesses seeking priority placement, brochures, and direct WhatsApp inquiries.",
    features: [
      "Personalized Company Webpage – Get a dedicated webpage for your business.",
      "Show Inquiry Form in Profile & WhatsApp – Let customers enquire directly.",
      "Photo Albums – Upload up to 10 photo albums.",
      "Digital / Price Brochures – Upload up to 5 digital or price brochures.",
      "Blog Feature – Get 1 blog published per year.",
      "WhatsApp Details – Display your WhatsApp contact details on your profile.",
      "Priority Visibility – Get priority visibility across HarEvent.",
      "Showcase Business Packages – Display your service packages to customers.",
      "Profile Optimization Guidance – Receive proper guidance to optimize your business profile.",
      "Customer Inquiries – Receive up to 50 inquiries per year.",
      "Direct Customer Contact Details – Access direct customer contact details.",
    ],
  },
  {
    id: "Platinum",
    name: "Platinum Package",
    badge: "PREMIUM",
    price: "Premium Visibility",
    cadence: "Maximum exposure across city & state",
    summary:
      "All-access flagship tier with unlimited inquiries, analytics, multi-channel visibility & Trust Brand Stamp.",
    features: [
      "Personalized Company Webpage – Get a dedicated webpage for your business.",
      "Show Inquiry Form, WhatsApp & Mobile Number in Profile.",
      "Photo Albums – Upload up to 50 photo albums.",
      "Digital / Price Brochures – Upload up to 5 digital or price brochures.",
      "Blog Feature – Get up to 5 blogs published per year.",
      "Multiple Contact Channels – Display WhatsApp, phone number, and social media channels on your profile.",
      "Premium Visibility – Enhanced exposure across your city and state, including top search positions.",
      "Showcase Business Packages – Display your service packages to customers.",
      "Profile Optimization – Get professional profile optimization directly from the HarEvent team.",
      "Unlimited Customer Inquiries – Receive unlimited inquiries per year.",
      "Direct HarEvent Support – Get dedicated support from the HarEvent team.",
      "Analytics Dashboard – Track your business performance through an analytics dashboard.",
      "HarEvent Kit – Receive the exclusive HarEvent Kit.",
      "Website Visibility – Display your business website on your profile.",
      "Trust Brand Stamp – Get a HarEvent Trust Brand Stamp displayed on your profile.",
    ],
  },
];

export const INITIAL_CAMPAIGNS = [
  {
    id: "ad-1",
    name: "Pune Wedding Decor Spotlight",
    placement: "Category Top Slot",
    budget: 3000,
    spent: 1850,
    duration: "30 Days · Dec 01 – Dec 31",
    daysRemaining: 14,
    impressions: 2840,
    clicks: 142,
    status: "Active",
  },
  {
    id: "ad-2",
    name: "Koregaon Park Floral Mandap Boost",
    placement: "Home Featured Vendor",
    budget: 2500,
    spent: 1120,
    duration: "15 Days · Nov 24 – Dec 09",
    daysRemaining: 8,
    impressions: 1620,
    clicks: 74,
    status: "Active",
  },
  {
    id: "ad-3",
    name: "Mumbai Reception Showcase",
    placement: "City Search Banner",
    budget: 2000,
    spent: 640,
    duration: "14 Days · Paused",
    daysRemaining: 9,
    impressions: 890,
    clicks: 29,
    status: "Paused",
  },
];

export const PRO_TIPS = [
  {
    title: "Keep your typical response time under 6 hours",
    detail:
      "Couples and planners shortlist faster when they know they will receive a quote within a few hours.",
    icon: Clock3,
    action: "Update response time",
    nav: "account",
    subTab: "details",
  },
  {
    title: "Publish at least 4 event photos & 1 PDF brochure",
    detail:
      "Profiles with authentic work photos and transparent rate cards convert more browsing visitors into direct enquiries.",
    icon: ImageIcon,
    action: "Manage media",
    nav: "account",
    subTab: "media",
  },
  {
    title: "Highlight clear services for customer pages",
    detail:
      "Select your core offerings under Account Manage → Services so hosts find exact matches quickly.",
    icon: Layers,
    action: "Manage services",
    nav: "account",
    subTab: "services",
  },
  {
    title: "Update booked & blocked dates across the next 3 months",
    detail:
      "An accurate availability calendar prevents date clashes and improves enquiry quality.",
    icon: CalendarIcon,
    action: "Open calendar",
    nav: "bookings",
  },
];

export const ANALYTICS_KPI_DATA = [
  { label: "Profile Views", val: "148", sub: "Last 30 days" },
  {
    label: "Search Impressions",
    val: "620",
    sub: "City & category results",
  },
  {
    label: "Enquiry Conversion",
    val: "4.1%",
    sub: "Views to enquiry ratio",
  },
];

export const PROFILE_VISIBILITY_DATA = [
  { m: "Jul", h: 32 },
  { m: "Aug", h: 45 },
  { m: "Sep", h: 52 },
  { m: "Oct", h: 68 },
  { m: "Nov", h: 82 },
  { m: "Dec", h: 95 },
];

export const INITIAL_REMINDER_DRAFT = {
  title: "",
  dueDate: "",
};

export const INITIAL_ACCOUNT = {
  businessName: "",
  ownerName: "",
  category: "",
  subcategories: [
    "Mandap Decoration",
    "Floral Installations",
    "Stage & Entrance Decor",
  ],
  vendorId: "HEV-01",
  profilePhoto: "",
  typicalResponseTime: "Within 6 hours",
  mobile: "",
  whatsapp: "",
  email: "",
  website: "",
  instagram: "",
  facebook: "",
  addressLine: "",
  addressCity: "",
  district: "",
  state: "",
  pincode: "",
  cities: [],
  startingPrice: "",
  experienceYears: "",
  description: "",
};

export const INITIAL_PACKAGE_FORM = {
  name: "",
  price: "",
  inclusions: "",
};

export const INITIAL_AD_FORM = {
  name: "",
  placement: "Category Top Slot",
  budget: "2500",
  days: "30",
};

export const INITIAL_NOTIFICATIONS = {
  newEnquiries: true,
  bookingUpdates: true,
  scheduleChanges: true,
  membershipAlerts: false,
  adAlerts: true,
};

export const INITIAL_PRIVACY = {
  showWhatsapp: true,
  showPhone: true,
  showEmail: true,
  showWebsite: true,
};

export const INITIAL_PASSWORD_FORM = {
  current: "",
  next: "",
  confirm: "",
};

export function createInitialCalendarMap(nextThreeMonths) {
  return {
    [nextThreeMonths[0].key]: {
      9: { state: "booked", note: "Anniversary Dinner — Mumbai" },
      18: { state: "booked", note: "Deshmukh Wedding Mandap — Pune" },
      22: { state: "blocked", note: "Warehouse inventory check" },
    },
    [nextThreeMonths[1].key]: {
      9: { state: "booked", note: "Nair 25th Anniversary (Confirmed)" },
      14: { state: "blocked", note: "Team holiday" },
    },
    [nextThreeMonths[2].key]: {
      6: { state: "booked", note: "Kulkarni Reception Decor" },
    },
  };
}
