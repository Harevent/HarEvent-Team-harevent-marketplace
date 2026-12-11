import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  Eye,
  FileCheck2,
  FileText,
  Globe,
  Headphones,
  History,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Layers,
  Lightbulb,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import {
  digitsOnly,
  hasErrors,
  validateBusinessName,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
  validateRequired,
} from "../utils/validation";
import "./VendorDashboard.css";
import {
  getVendorDashboard,
  submitVendorProfileChange,
  getVendorProfileChangeStatus,
  uploadVendorDocument,
  getVendorCategories,
  getOnboardingServices,
  updateOnboardingServices,
  getMyVendorServices,
  updateMyVendorServices,
} from "../services/api";
import {
  getAllIndianStates,
  getDistrictsByState,
  searchIndianSubdistricts,
  resolveIndianSubdistrict,
} from "../data/cities";

/**
 * VendorDashboard
 * ---------------------------------------------------------------------------
 * Minimal executive studio using the 5-color palette:
 * #0D1B2A, #1B263B, #415A77, #778DA9, #E0E1DD.
 * Font scale matches all HarEvent pages (14px–16px body, 18px–28px headings).
 */

const ACCOUNT_SUB_ITEMS = [
  { id: "details", label: "Account Details", icon: Store },
  { id: "services", label: "Services", icon: Layers },
  { id: "packages", label: "Packages", icon: Package },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "brochures", label: "Brochures", icon: FileText },
];

const INITIAL_DOCUMENTS = [
  {
    id: "doc-pan",
    documentType: "pan",
    label: "Owner PAN / Identity Proof",
    mandatory: true,
    requiredNote: "Mandatory for KYC verification",
    fileName: "",
    status: "Required",
  },
  {
    id: "doc-gst",
    documentType: "gst",
    label: "GST / Business Registration Certificate",
    mandatory: false,
    requiredNote: "Optional business tax registration",
    fileName: "",
    status: "Optional",
  },
  {
    id: "doc-trade",
    documentType: "businessLicense",
    label: "Trade License / MSME Udyam Certificate",
    mandatory: false,
    requiredNote: "Optional business credibility document",
    fileName: "",
    status: "Optional",
  },
];

const NAV_GROUPS = [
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
      { id: "leads", label: "Leads and Inquiry", icon: MessageSquare },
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

const PAGE_TITLES = {
  dashboard: "Dashboard",
  account: "Account Manage",
  leads: "Leads and Inquiry",
  plans: "Membership and Plans",
  bookings: "Bookings and Calendar",
  analytics: "Analytics",
  ads: "Ad Management",
  settings: "Settings",
};

const STATUS_BADGE_CLASS = {
  Pending: "vd-badge-pending",
  Viewed: "vd-badge-viewed",
  Accepted: "vd-badge-accepted",
  Rejected: "vd-badge-rejected",
};

const BOOKING_HISTORY_BADGE = {
  Completed: "vd-badge-accepted",
  Confirmed: "vd-badge-viewed",
  Cancelled: "vd-badge-rejected",
};

const SUPPORT_INFO = {
  mobile: "+91 74481 81396",
  whatsapp: "917448181396",
  email: "harevent2020@gmail.com",
};

const INITIAL_ENQUIRIES = [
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

const INITIAL_SERVICES = [
  {
    id: "srv-1",
    name: "Mandap Styling & Floral Canopy",
    showOnCustomerPage: true,
    isCustom: false,
  },
  {
    id: "srv-2",
    name: "Reception Stage & Lighting Design",
    showOnCustomerPage: true,
    isCustom: false,
  },
  {
    id: "srv-3",
    name: "Haldi & Mehndi Courtyard Setup",
    showOnCustomerPage: true,
    isCustom: false,
  },
  {
    id: "srv-4",
    name: "Entrance Arch & Walkway Installations",
    showOnCustomerPage: false,
    isCustom: false,
  },
  {
    id: "srv-5",
    name: "Table Centrepieces & Dining Styling",
    showOnCustomerPage: false,
    isCustom: false,
  },
];

const INITIAL_PACKAGES = [
  {
    id: "pkg-1",
    name: "Royal Floral Mandap Package",
    price: 125000,
    inclusions: [
      "Fresh marigold & rose floral mandap canopy",
      "Aisle floral pillars & entrance welcome arch",
      "Bride & groom varmala stage floral backdrop",
      "On-site setup, teardown & lighting coordination",
    ],
    published: true,
  },
  {
    id: "pkg-2",
    name: "Sangeet & Courtyard Evening Setup",
    price: 85000,
    inclusions: [
      "Custom themed reception/sangeet stage backdrop",
      "Warm fairy light canopy & lounge seating accents",
      "10 dressed cocktail tables with floral centrepieces",
    ],
    published: true,
  },
];

const INITIAL_MEDIA = [
  {
    id: "m1",
    title: "Waterfront Floral Canopy",
    type: "Photo",
    url: "/Waterfront Romance Under a Floral Canopy.png",
  },
  {
    id: "m2",
    title: "Garden Courtyard Mandap",
    type: "Photo",
    url: "/Opulent Indian Garden Wedding Mandap.png",
  },
  {
    id: "m3",
    title: "Golden Marigold Ceremony",
    type: "Photo",
    url: "/Golden Mandap Wedding Ceremony.png",
  },
  {
    id: "m4",
    title: "Ivory Reception Stage",
    type: "Photo",
    url: "/Luxurious Ivory Floral Wedding Stage.png",
  },
];

const INITIAL_BROCHURES = [
  {
    id: "b1",
    title: "Wedding Mandap & Floral Rate Card 2026–27",
    fileName: "Mayur-Wedding-Brochure-2026.pdf",
    size: "2.4 MB",
    fileUrl: "",
  },
];

const INITIAL_REMINDERS = [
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

const INITIAL_BOOKING_HISTORY = [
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

const MEMBERSHIP_PLANS = [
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

const INITIAL_CAMPAIGNS = [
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

const PRO_TIPS = [
  {
    title: "Keep your typical response time under 6 hours",
    detail:
      "Couples and planners shortlist faster when they know they will receive a quote within a few hours.",
  },
  {
    title: "Publish at least 4 event photos & 1 PDF brochure",
    detail:
      "Profiles with authentic work photos and transparent rate cards convert more browsing visitors into direct enquiries.",
  },
  {
    title: "Highlight clear services for customer pages",
    detail:
      "Select your core offerings under Account Manage → Services so hosts find exact matches quickly.",
  },
  {
    title: "Update booked & blocked dates across the next 3 months",
    detail:
      "An accurate availability calendar prevents date clashes and improves enquiry quality.",
  },
];

function validateUrl(value, label, { required = false } = {}) {
  const url = String(value ?? "").trim();
  if (!url) return required ? `${label} is required` : "";
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    if (!parsed.hostname.includes(".")) {
      return `Enter a valid ${label.toLowerCase()} link`;
    }
    return "";
  } catch {
    return `Enter a valid ${label.toLowerCase()} link`;
  }
}

function validatePinCode(value) {
  const digits = digitsOnly(value);
  if (!digits) return "PIN code is required";
  if (!/^[1-9]\d{5}$/.test(digits)) {
    return "Enter a valid 6-digit Indian PIN code";
  }
  return "";
}

function readVendorSession(locationState) {
  if (locationState && typeof locationState === "object") {
    return locationState;
  }
  try {
    const raw = sessionStorage.getItem("harevent_vendor_demo");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getNextThreeMonths() {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();
  return [0, 1, 2].map((offset) => {
    const date = new Date(baseYear, baseMonth + offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      label: date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      shortLabel: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      }),
    };
  });
}

function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let day = 1; day <= totalDays; day += 1) cells.push(day);
  return cells;
}

export default function VendorDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const brochurePdfInputRef = useRef(null);

  const session = useMemo(
    () => readVendorSession(location.state),
    [location.state],
  );
  const nextThreeMonths = useMemo(() => getNextThreeMonths(), []);

  // Navigation & UI state
  const [activeNav, setActiveNav] = useState("dashboard");
  const [accountTab, setAccountTab] = useState("details");
  const [accountMenuOpen, setAccountMenuOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const notifMenuRef = useRef(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Dashboard Reminders
  const [reminders, setReminders] = useState(INITIAL_REMINDERS);
  const [reminderDraft, setReminderDraft] = useState({
    title: "",
    dueDate: "",
  });
  const [reminderError, setReminderError] = useState("");

  // Account Manage — Details, Photo, Structured Address, Contact Channels & Documents
  const initialTenDigitPhone = (() => {
    const d = digitsOnly(session?.identifier || "");
    return d.length === 10 && /^[6-9]/.test(d) ? d : "9823044110";
  })();

  // Account Manage — Details, Photo, Structured Address, Contact Channels & Documents

  const [account, setAccount] = useState({
    businessName: "",
    ownerName: "",
    category: "",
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
  });

  // Profile loading states
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [profileChangeStatus, setProfileChangeStatus] = useState(null);
  //upload state
  const [uploadingDocument, setUploadingDocument] = useState(null);

  // Primary vendor categories fetched from MongoDB
  const [vendorCategories, setVendorCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [isOnboarding, setIsOnboarding] = useState(false);

  // Load vendor profile from backend
  useEffect(() => {
    let isMounted = true;

    const loadVendorDashboard = async () => {
      try {
        setProfileLoading(true);
        setProfileError("");

        const response = await getVendorDashboard();

        if (!response?.success || !response?.data?.profile) {
          throw new Error(
            response?.message || "Unable to load vendor profile.",
          );
        }

        const profile = response.data.profile;
        console.log("DASHBOARD PROFILE:", profile);
        console.log("ONBOARDING DETAILS:", response.data.onboarding);
        const backendDocuments = profile.documents || {};
        // Determine if the vendor is in onboarding mode (no vendor profile yet)
        const onboarding = response.data.onboarding;

        const onboardingMode = !response.data.vendor && Boolean(onboarding);

        setIsOnboarding(onboardingMode);

        // Populate Account & Business Details from backend data.
        const contactDigits = String(profile.contactNumber || "")
          .replace(/\D/g, "")
          .slice(-10);

        setAccount((prev) => ({
          ...prev,

          // Basic business details
          businessName: profile.businessName || "",
          ownerName: profile.ownerName || "",
          category: profile.category || "",

          // Contact details
          mobile: contactDigits,
          whatsapp: String(profile.whatsapp || contactDigits)
            .replace(/\D/g, "")
            .slice(-10),
          email: profile.contactEmail || "",

          // Location details
          addressCity: profile.city || "",
          district: profile.district || "",
          state: profile.state || "",
          cities: Array.isArray(profile.serviceCities)
            ? profile.serviceCities
            : [],

          // Onboarding information
          profilePhoto: onboarding?.profilePhoto?.secureUrl || "",
          typicalResponseTime:
            onboarding?.typicalResponseTime || "Within 6 hours",

          // Fields not yet supplied by the backend
          addressLine: profile.addressLine || "",
          pincode: profile.pincode || "",
          startingPrice: profile.startingPrice ?? "",
          experienceYears: profile.experienceYears ?? "",
          description: profile.description || "",

          // Optional contact channels
          website: profile.website || "",
          instagram: profile.instagram || "",
          facebook: profile.facebook || "",
        }));

        // Load services according to the vendor's approval stage.
        try {
          let loadedServices = [];

          if (onboardingMode) {
            // Before approval: load the VendorService catalog.
            const servicesResponse = await getOnboardingServices(
              onboarding.primaryCategoryId,
            );

            if (!servicesResponse?.success) {
              throw new Error("Unable to load onboarding services.");
            }

            if (!isMounted) return;

            const availableServices = servicesResponse.data || [];
            const savedServices = onboarding.services || [];

            const savedServicesMap = new Map(
              savedServices.map((service) => [
                String(service.id),
                service.showOnCustomerPage,
              ]),
            );

            loadedServices = availableServices.map((service, index) => ({
              id: String(service._id),
              name: service.name,
              showOnCustomerPage: savedServicesMap.has(String(service._id))
                ? savedServicesMap.get(String(service._id))
                : index < 2,
              isCustom: false,
            }));
          } else {
            // After approval: use the existing Vendor services API.
            const servicesResponse = await getMyVendorServices();

            if (!servicesResponse?.success) {
              throw new Error("Unable to load vendor services.");
            }

            if (!isMounted) return;

            const availableServices = servicesResponse.data?.services || [];

            const selectedIds = new Set(
              (servicesResponse.data?.selectedVendorServiceIds || []).map(
                (id) => String(id),
              ),
            );

            const customServices = servicesResponse.data?.customServices || [];

            loadedServices = [
              ...availableServices.map((service) => ({
                id: service._id,
                name: service.name,
                showOnCustomerPage: selectedIds.has(String(service._id)),
                isCustom: false,
              })),

              ...customServices.map((service, index) => {
                const name =
                  typeof service === "string" ? service : service.name;

                return {
                  id: `custom-${index}-${name}`,
                  name,
                  showOnCustomerPage:
                    typeof service === "string"
                      ? true
                      : service.showOnCustomerPage,
                  isCustom: true,
                };
              }),
            ];
          }

          servicesRef.current = loadedServices;
          setServices(loadedServices);
        } catch (serviceError) {
          console.error("Failed to load vendor services:", serviceError);
        }
      } finally {
        if (isMounted) {
          setProfileLoading(false);
        }
      }
    };

    loadVendorDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load the same primary categories used in Vendor Onboarding
  useEffect(() => {
    let isMounted = true;

    const loadVendorCategories = async () => {
      try {
        setCategoriesLoading(true);

        const response = await getVendorCategories();

        if (isMounted) {
          setVendorCategories(response?.data || []);
        }
      } catch (error) {
        console.error("Failed to load vendor categories:", error);

        if (isMounted) {
          setVendorCategories([]);
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    loadVendorCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load pending profile change request
  useEffect(() => {
    let isMounted = true;

    const loadProfileChangeStatus = async () => {
      try {
        const response = await getVendorProfileChangeStatus();

        if (isMounted && response?.success) {
          setProfileChangeStatus(response.data || null);
        }
      } catch (error) {
        console.error("Unable to load profile change status:", error);
      }
    };

    loadProfileChangeStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  const [accountErrors, setAccountErrors] = useState({});
  const [locationLoading, setLocationLoading] = useState(false);
  const [availableStates, setAvailableStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [availableSubdistricts, setAvailableSubdistricts] = useState([]);

  useEffect(() => {
    const loadStates = async () => {
      try {
        setLocationLoading(true);

        const states = await getAllIndianStates();
        setAvailableStates(states || []);
      } catch (error) {
        console.error("Failed to load states:", error);
        toast.error("Unable to load states.");
      } finally {
        setLocationLoading(false);
      }
    };

    loadStates();
  }, []);

  useEffect(() => {
    const loadDistricts = async () => {
      if (!account.state) {
        setAvailableDistricts([]);
        return;
      }

      try {
        setLocationLoading(true);

        const selectedState = availableStates.find(
          (item) => item.name === account.state,
        );

        if (!selectedState) {
          setAvailableDistricts([]);
          return;
        }

        const districts = await getDistrictsByState(selectedState.code);
        setAvailableDistricts(districts || []);
      } catch (error) {
        console.error("Failed to load districts:", error);
        toast.error("Unable to load districts.");
      } finally {
        setLocationLoading(false);
      }
    };

    if (availableStates.length > 0) {
      loadDistricts();
    }
  }, [account.state, availableStates]);
  useEffect(() => {
    const searchSubdistricts = async () => {
      if (!account.addressCity?.trim() || !account.state || !account.district) {
        setAvailableSubdistricts([]);
        return;
      }

      try {
        const selectedState = availableStates.find(
          (item) => item.name === account.state,
        );

        const selectedDistrict = availableDistricts.find(
          (item) => item.name === account.district,
        );

        if (!selectedState || !selectedDistrict) {
          setAvailableSubdistricts([]);
          return;
        }

        const results = await searchIndianSubdistricts(account.addressCity, {
          limit: 100,
        });

        const filteredResults = results.filter(
          (item) =>
            item.type === "subdistrict" &&
            item.stateCode === selectedState.code &&
            item.districtCode === selectedDistrict.code,
        );

        setAvailableSubdistricts(filteredResults);
      } catch (error) {
        console.error("Failed to search sub-districts:", error);
        setAvailableSubdistricts([]);
      }
    };

    searchSubdistricts();
  }, [
    account.addressCity,
    account.state,
    account.district,
    availableStates,
    availableDistricts,
  ]);

  const [showStateSuggestions, setShowStateSuggestions] = useState(false);
  const [showDistrictSuggestions, setShowDistrictSuggestions] = useState(false);

  const [cityDraft, setCityDraft] = useState("");
  const [cityError, setCityError] = useState("");
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);

  // Account Manage — Services (Service Name only, NO price / main-service label)
  const [services, setServices] = useState([]);
  const [customServiceName, setCustomServiceName] = useState("");
  const [serviceError, setServiceError] = useState("");
  const [servicesSaving, setServicesSaving] = useState(false);
  // Keep the latest service state and serialize automatic saves.
  const servicesRef = useRef([]);
  const servicesSaveQueueRef = useRef(Promise.resolve());
  const servicesSaveVersionRef = useRef(0);

  // Account Manage — Packages (Package Name, Price, Inclusions, Edit, Delete, Publish)
  const [packages, setPackages] = useState(INITIAL_PACKAGES);
  const [packageForm, setPackageForm] = useState({
    name: "",
    price: "",
    inclusions: "",
  });
  const [editingPackageId, setEditingPackageId] = useState(null);
  const [packageErrors, setPackageErrors] = useState({});

  // Account Manage — Media (Real Photo + Video Upload) & Brochures (Real PDF Upload)
  const [mediaItems, setMediaItems] = useState(INITIAL_MEDIA);
  const [businessVideo, setBusinessVideo] = useState(null);
  const [brochures, setBrochures] = useState(INITIAL_BROCHURES);
  const [brochureTitle, setBrochureTitle] = useState("");
  const [brochureFile, setBrochureFile] = useState(null);
  const [brochureError, setBrochureError] = useState("");

  // Leads & Inquiry
  const [enquiries, setEnquiries] = useState(INITIAL_ENQUIRIES);
  const [leadFilter, setLeadFilter] = useState("All");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState(INITIAL_ENQUIRIES[0].id);
  const [replyDraft, setReplyDraft] = useState("");
  const [replyError, setReplyError] = useState("");

  // Membership Plans (Basic, Gold, Platinum)
  const [selectedPlanId, setSelectedPlanId] = useState("Basic");

  // Bookings & 3-Month Calendar + Booking History
  const [activeMonthKey, setActiveMonthKey] = useState(nextThreeMonths[0].key);
  const [calendarMap, setCalendarMap] = useState(() => ({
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
  }));
  const [blockDateInput, setBlockDateInput] = useState("");
  const [blockReasonInput, setBlockReasonInput] = useState("");
  const [blockError, setBlockError] = useState("");
  const [bookingHistoryFilter, setBookingHistoryFilter] = useState("All");

  // Ad Management
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [newAdForm, setNewAdForm] = useState({
    name: "",
    placement: "Category Top Slot",
    budget: "2500",
    days: "30",
  });
  const [adErrors, setAdErrors] = useState({});

  // Settings — Notification preferences, Privacy visibility & Password change
  const [notifications, setNotifications] = useState({
    newEnquiries: true,
    bookingUpdates: true,
    scheduleChanges: true,
    membershipAlerts: false,
    adAlerts: true,
  });
  const [privacy, setPrivacy] = useState({
    showWhatsapp: true,
    showPhone: true,
    showEmail: true,
    showWebsite: true,
  });
  const [passwordForm, setPasswordForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});

  useEffect(() => {
    document.title = `${account.businessName || "Vendor Studio"} · HarEvent Vendor Panel`;
  }, [account.businessName]);

  useEffect(() => {
    if (!notifPopoverOpen) return;

    function handleOutsideDismiss(event) {
      if (
        notifMenuRef.current &&
        !notifMenuRef.current.contains(event.target)
      ) {
        setNotifPopoverOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setNotifPopoverOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideDismiss);
    document.addEventListener("touchstart", handleOutsideDismiss, {
      passive: true,
    });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideDismiss);
      document.removeEventListener("touchstart", handleOutsideDismiss);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notifPopoverOpen]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Dynamic Profile Completion Breakdown
  const mandatoryPanUploaded = documents.some(
    (d) => d.id === "doc-pan" && d.status === "Uploaded",
  );

  const completionChecklist = useMemo(() => {
    const detailsComplete = Boolean(
      !validateBusinessName(account.businessName) &&
      !validateName(account.ownerName, "Owner name") &&
      account.profilePhoto &&
      account.addressLine.trim() &&
      account.addressCity.trim() &&
      account.district.trim() &&
      account.state.trim() &&
      !validatePinCode(account.pincode) &&
      account.description.trim().length >= 20,
    );
    const contactComplete = Boolean(
      !validateEmail(account.email) &&
      !validatePhone(account.mobile) &&
      !validatePhone(account.whatsapp),
    );
    const servicesComplete =
      services.filter((s) => s.showOnCustomerPage).length >= 2;
    const mediaComplete = mediaItems.length >= 4;
    const brochureComplete = brochures.length >= 1;

    return [
      {
        id: "details",
        label: "Profile Photo, Address & About Business",
        done: detailsComplete,
        how: "Add business photo, street/district/state/PIN address, and About Our Business.",
        targetNav: "account",
        targetSubTab: "details",
      },
      {
        id: "contacts",
        label: "Customer Contact Channels",
        done: contactComplete,
        how: "Verify 10-digit contact & WhatsApp numbers, email, website & social links.",
        targetNav: "account",
        targetSubTab: "details",
      },
      {
        id: "services",
        label: "Customer-Facing Services",
        done: servicesComplete,
        how: "Select at least 2 services to display on customer pages.",
        targetNav: "account",
        targetSubTab: "services",
      },
      {
        id: "media",
        label: "Portfolio Media Photos",
        done: mediaComplete,
        how: "Upload at least 4 high-resolution event photos.",
        targetNav: "account",
        targetSubTab: "media",
      },
      {
        id: "brochures",
        label: "Digital Brochures / PDF Rate Card",
        done: brochureComplete,
        how: "Upload a PDF brochure so clients can view your service offerings.",
        targetNav: "account",
        targetSubTab: "brochures",
      },
      {
        id: "docs",
        label: "Mandatory Business Document (Owner PAN / ID)",
        done: mandatoryPanUploaded,
        how: "Upload Owner PAN / Identity Proof under Business Documents.",
        targetNav: "account",
        targetSubTab: "details",
      },
    ];
  }, [
    account,
    mandatoryPanUploaded,
    services,
    mediaItems.length,
    brochures.length,
  ]);

  const completionPercent = useMemo(() => {
    const doneCount = completionChecklist.filter((c) => c.done).length;
    return Math.round((doneCount / completionChecklist.length) * 100);
  }, [completionChecklist]);

  const kycVerified = mandatoryPanUploaded;

  const pendingEnquiryCount = useMemo(
    () => enquiries.filter((item) => item.status === "Pending").length,
    [enquiries],
  );

  const visibleCustomerServices = useMemo(
    () => services.filter((s) => s.showOnCustomerPage),
    [services],
  );

  const publishedPackages = useMemo(
    () => packages.filter((pkg) => pkg.published),
    [packages],
  );

  const activePlan = useMemo(
    () =>
      MEMBERSHIP_PLANS.find((p) => p.id === selectedPlanId) ||
      MEMBERSHIP_PLANS[0],
    [selectedPlanId],
  );

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const statusOk = leadFilter === "All" || item.status === leadFilter;
      const q = leadSearch.trim().toLowerCase();
      const queryOk =
        !q ||
        item.clientName.toLowerCase().includes(q) ||
        item.eventType.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [enquiries, leadFilter, leadSearch]);

  const activeLead = useMemo(
    () =>
      enquiries.find((item) => item.id === selectedLeadId) ||
      filteredEnquiries[0] ||
      null,
    [enquiries, selectedLeadId, filteredEnquiries],
  );

  const filteredBookingHistory = useMemo(() => {
    if (bookingHistoryFilter === "All") return INITIAL_BOOKING_HISTORY;
    return INITIAL_BOOKING_HISTORY.filter(
      (b) => b.status === bookingHistoryFilter,
    );
  }, [bookingHistoryFilter]);

  function goToSection(navId, subTab) {
    setActiveNav(navId);
    if (navId === "account") {
      setAccountMenuOpen(true);
      if (subTab) setAccountTab(subTab);
    }
    setMobileMenuOpen(false);
  }

  // Validate ALL Account Details fields and submit changes for admin approval
  async function handleSaveAccountDetails() {
    const nextErrors = {
      businessName: validateBusinessName(account.businessName),
      ownerName: validateName(account.ownerName, "Owner name"),
      startingPrice:
        !String(account.startingPrice).trim() ||
        Number(account.startingPrice) <= 0
          ? "Enter a valid starting price"
          : "",
      experienceYears: validateRequired(
        account.experienceYears,
        "Years of Experience",
      ),
      addressLine: validateRequired(account.addressLine, "Street / Locality"),
      addressCity: validateRequired(account.addressCity, "City / Town"),
      district: validateRequired(account.district, "District"),
      state: validateRequired(account.state, "State"),
      pincode: validatePinCode(account.pincode),
      description:
        account.description.trim().length < 20
          ? "About Our Business must be at least 20 characters"
          : "",
      email: validateEmail(account.email),
      mobile: validatePhone(account.mobile),
      whatsapp: validatePhone(account.whatsapp),
      website: validateUrl(account.website, "Website"),
      instagram: validateUrl(account.instagram, "Instagram"),
      facebook: validateUrl(account.facebook, "Facebook"),
    };

    setAccountErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setToast("Please fix the highlighted fields in Account Details.");
      return;
    }

    if (!mandatoryPanUploaded) {
      setToast(
        "Owner PAN / Identity Proof is mandatory under Business Documents.",
      );
      return;
    }

    try {
      const response = await submitVendorProfileChange({
        businessName: account.businessName,
        ownerName: account.ownerName,
        category: account.category,
        mobile: account.mobile,
        whatsapp: account.whatsapp,
        email: account.email,
        addressLine: account.addressLine,
        addressCity: account.addressCity,
        district: account.district,
        state: account.state,
        pincode: account.pincode,
        cities: account.cities,
        startingPrice: Number(account.startingPrice),
        experienceYears: account.experienceYears,
        description: account.description,
        website: account.website,
        instagram: account.instagram,
        facebook: account.facebook,
        typicalResponseTime: account.typicalResponseTime,
      });

      setProfileChangeStatus(response?.data || null);

      setToast(
        response?.message ||
          "Your profile changes have been submitted for admin approval.",
      );
    } catch (error) {
      setToast(
        error.message ||
          "Unable to submit your profile changes. Please try again.",
      );
    }
  }

  function handleAddCity(event) {
    event.preventDefault();

    const trimmed = cityDraft.trim();

    if (!trimmed) {
      setCityError("Enter a city name");
      return;
    }

    if (!/^[a-zA-Z\s.-]{2,40}$/.test(trimmed)) {
      setCityError("City name can only contain letters");
      return;
    }

    if (account.cities.includes(trimmed)) {
      setCityError("City already added");
      return;
    }

    setAccount((prev) => ({
      ...prev,
      cities: [...prev.cities, trimmed],
    }));

    setCityDraft("");
    setCityError("");
  }

  function handleSelectLead(item) {
    setSelectedLeadId(item.id);
    if (item.status === "Pending") {
      setEnquiries((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, status: "Viewed" } : entry,
        ),
      );
    }
  }

  function handleUpdateLeadStatus(id, nextStatus) {
    setEnquiries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, status: nextStatus } : entry,
      ),
    );
    setToast(`Inquiry ${id} updated to ${nextStatus}.`);
  }

  function handleSendInquiryReply(event) {
    event.preventDefault();
    if (!activeLead) return;
    const note = replyDraft.trim();
    if (note.length < 5) {
      setReplyError("Enter a response message of at least 5 characters.");
      return;
    }

    setEnquiries((prev) =>
      prev.map((entry) =>
        entry.id === activeLead.id
          ? {
              ...entry,
              status:
                entry.status === "Pending" || entry.status === "Viewed"
                  ? "Accepted"
                  : entry.status,
              replies: [
                ...entry.replies,
                { id: `r-${Date.now()}`, text: note, timestamp: "Just now" },
              ],
            }
          : entry,
      ),
    );
    setReplyDraft("");
    setReplyError("");
    setToast("Response sent and logged to inquiry.");
  }
  async function saveVendorServices(nextServices) {
    // Update UI immediately.
    servicesRef.current = nextServices;
    setServices(nextServices);

    const saveVersion = ++servicesSaveVersionRef.current;

    setServicesSaving(true);
    setServiceError("");

    const serviceIds = nextServices
      .filter((service) => !service.isCustom && service.showOnCustomerPage)
      .map((service) => service.id);

    const customServices = nextServices
      .filter((service) => service.isCustom)
      .map((service) => ({
        name: service.name,
        showOnCustomerPage: service.showOnCustomerPage,
      }));

    const saveRequest = servicesSaveQueueRef.current
      .catch(() => {})
      .then(async () => {
        // Skip outdated requests that haven't started yet.
        if (saveVersion !== servicesSaveVersionRef.current) return;

        const response = isOnboarding
          ? await updateOnboardingServices(serviceIds)
          : await updateMyVendorServices(serviceIds, customServices);

        if (response?.success === false) {
          throw new Error(response.message || "Failed to save services.");
        }
      });

    servicesSaveQueueRef.current = saveRequest;

    try {
      await saveRequest;
    } catch (error) {
      if (saveVersion === servicesSaveVersionRef.current) {
        setServiceError(error.message || "Failed to update services.");
        setToast("Unable to save service changes.");
      }
    } finally {
      if (saveVersion === servicesSaveVersionRef.current) {
        setServicesSaving(false);
      }
    }
  }

  async function handleToggleService(id) {
    const currentServices = servicesRef.current;

    const updatedServices = currentServices.map((service) =>
      service.id === id
        ? {
            ...service,
            showOnCustomerPage: !service.showOnCustomerPage,
          }
        : service,
    );

    await saveVendorServices(updatedServices);
  }

  async function handleAddCustomService(event) {
    event.preventDefault();

    const cleaned = customServiceName.trim();

    if (cleaned.length < 3) {
      setServiceError("Service name must be at least 3 characters.");
      return;
    }

    const currentServices = servicesRef.current;

    if (
      currentServices.some(
        (service) => service.name.toLowerCase() === cleaned.toLowerCase(),
      )
    ) {
      setServiceError("This service is already in your list.");
      return;
    }

    const updatedServices = [
      ...currentServices,
      {
        id: `srv-${Date.now()}`,
        name: cleaned,
        showOnCustomerPage: true,
        isCustom: true,
      },
    ];

    setCustomServiceName("");
    setServiceError("");

    await saveVendorServices(updatedServices);
  }

  async function handleRemoveCustomService(id) {
    const currentServices = servicesRef.current;

    const updatedServices = currentServices.filter(
      (service) => service.id !== id,
    );

    await saveVendorServices(updatedServices);
  }

  function handleSavePackage(event) {
    event.preventDefault();
    const cleanedName = packageForm.name.trim();
    const numericPrice = Number(digitsOnly(packageForm.price));
    const parsedInclusions = packageForm.inclusions
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    const nextErrors = {};
    const nameErr = validateRequired(cleanedName, "Package name");
    if (nameErr) {
      nextErrors.name = nameErr;
    } else if (cleanedName.length < 3) {
      nextErrors.name = "Package name must be at least 3 characters.";
    }
    if (!packageForm.price || Number.isNaN(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Enter a valid package price in INR.";
    }
    if (!parsedInclusions.length) {
      nextErrors.inclusions = "Add at least one package inclusion item.";
    }

    setPackageErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      setToast("Please fix the highlighted package fields.");
      return;
    }

    if (editingPackageId) {
      setPackages((prev) =>
        prev.map((pkg) =>
          pkg.id === editingPackageId
            ? {
                ...pkg,
                name: cleanedName,
                price: numericPrice,
                inclusions: parsedInclusions,
              }
            : pkg,
        ),
      );
      setEditingPackageId(null);
      setToast("Package updated successfully.");
    } else {
      setPackages((prev) => [
        {
          id: `pkg-${Date.now()}`,
          name: cleanedName,
          price: numericPrice,
          inclusions: parsedInclusions,
          published: true,
        },
        ...prev,
      ]);
      setToast("New package added and published.");
    }

    setPackageForm({ name: "", price: "", inclusions: "" });
    setPackageErrors({});
  }

  function handleEditPackage(pkg) {
    setEditingPackageId(pkg.id);
    setPackageForm({
      name: pkg.name,
      price: String(pkg.price),
      inclusions: pkg.inclusions.join("\n"),
    });
    setPackageErrors({});
  }

  function handleCancelEditPackage() {
    setEditingPackageId(null);
    setPackageForm({ name: "", price: "", inclusions: "" });
    setPackageErrors({});
  }

  function handleDeletePackage(id) {
    setPackages((prev) => prev.filter((pkg) => pkg.id !== id));
    if (editingPackageId === id) {
      handleCancelEditPackage();
    }
    setToast("Package deleted.");
  }

  function handleTogglePublishPackage(id) {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== id) return pkg;
        const nextPublished = !pkg.published;
        setToast(
          nextPublished
            ? `"${pkg.name}" published on your customer profile.`
            : `"${pkg.name}" unpublished and moved to drafts.`,
        );
        return { ...pkg, published: nextPublished };
      }),
    );
  }

  // Real File Picker Upload for Media Photos
  function handleUploadMediaPhotos(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const newItems = files.map((file, idx) => ({
      id: `m-${Date.now()}-${idx}`,
      title: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
      type: "Photo",
      url: URL.createObjectURL(file),
    }));
    setMediaItems((prev) => [...newItems, ...prev]);
    setToast(
      `${newItems.length} ${newItems.length === 1 ? "photo" : "photos"} uploaded to Media.`,
    );
    event.target.value = "";
  }

  // Real File Picker Upload for Media Video
  function handleUploadMediaVideo(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusinessVideo({
      name: file.name,
      size: `${Math.max(file.size / (1024 * 1024), 0.1).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
    });
    setToast(`Video uploaded: ${file.name}`);
    event.target.value = "";
  }

  // Real File Picker Upload for PDF Brochures
  function handleSelectBrochurePdf(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBrochureFile({
      name: file.name,
      size: `${Math.max(file.size / (1024 * 1024), 0.1).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
    });
    if (!brochureTitle.trim()) {
      setBrochureTitle(
        file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
      );
    }
    setBrochureError("");
  }

  function handleAddBrochure(event) {
    event.preventDefault();
    if (!brochureFile) {
      brochurePdfInputRef.current?.click();
      setBrochureError("Please select a PDF brochure file to upload.");
      return;
    }
    const title = brochureTitle.trim() || brochureFile.name;
    if (title.length < 3) {
      setBrochureError("Brochure title must be at least 3 characters.");
      return;
    }
    setBrochures((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        title,
        fileName: brochureFile.name,
        size: brochureFile.size,
        fileUrl: brochureFile.url,
      },
    ]);
    setBrochureTitle("");
    setBrochureFile(null);
    setBrochureError("");
    if (brochurePdfInputRef.current) brochurePdfInputRef.current.value = "";
    setToast("PDF brochure uploaded and published.");
  }

  function handleAddReminder(event) {
    event.preventDefault();
    if (reminderDraft.title.trim().length < 3) {
      setReminderError("Enter a reminder note (at least 3 characters).");
      return;
    }
    setReminders((prev) => [
      {
        id: `rem-${Date.now()}`,
        title: reminderDraft.title.trim(),
        dueDate: reminderDraft.dueDate.trim() || "Upcoming",
      },
      ...prev,
    ]);
    setReminderDraft({ title: "", dueDate: "" });
    setReminderError("");
    setToast("Reminder added to Dashboard.");
  }

  function handleCycleCalendarDay(monthKey, day) {
    if (!day) return;
    setCalendarMap((prev) => {
      const monthEntries = prev[monthKey] || {};
      const current = monthEntries[day]?.state || "available";
      const nextState =
        current === "available"
          ? "blocked"
          : current === "blocked"
            ? "booked"
            : "available";

      const nextMonth = { ...monthEntries };
      if (nextState === "available") {
        delete nextMonth[day];
      } else {
        nextMonth[day] = {
          state: nextState,
          note:
            nextState === "blocked"
              ? "Blocked by vendor"
              : "Booked event reservation",
        };
      }
      return { ...prev, [monthKey]: nextMonth };
    });
  }

  function handleBlockSpecificDate(event) {
    event.preventDefault();
    if (!blockDateInput) {
      setBlockError("Please select a date to block.");
      return;
    }
    const [yr, mo, dy] = blockDateInput.split("-");
    const monthKey = `${yr}-${mo}`;
    const dayNum = Number(dy);

    if (!nextThreeMonths.some((m) => m.key === monthKey)) {
      setBlockError("Choose a date within the next 3 upcoming months.");
      return;
    }

    setCalendarMap((prev) => ({
      ...prev,
      [monthKey]: {
        ...(prev[monthKey] || {}),
        [dayNum]: {
          state: "blocked",
          note: blockReasonInput.trim() || "Blocked by vendor",
        },
      },
    }));
    setActiveMonthKey(monthKey);
    setBlockDateInput("");
    setBlockReasonInput("");
    setBlockError("");
    setToast(`Blocked ${blockDateInput} on your availability calendar.`);
  }

  function handleCreateAd(event) {
    event.preventDefault();
    const numericBudget = Number(newAdForm.budget);
    const nextErrors = {
      name:
        newAdForm.name.trim().length < 3
          ? "Campaign title must be at least 3 characters"
          : "",
      budget:
        !newAdForm.budget || Number.isNaN(numericBudget) || numericBudget < 500
          ? "Minimum campaign budget is ₹500"
          : "",
    };
    setAdErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    const days = Math.max(Number(newAdForm.days) || 30, 7);
    setCampaigns((prev) => [
      {
        id: `ad-${Date.now()}`,
        name: newAdForm.name.trim(),
        placement: newAdForm.placement,
        budget: numericBudget,
        spent: 0,
        duration: `${days} Days · Active Now`,
        daysRemaining: days,
        impressions: 0,
        clicks: 0,
        status: "Active",
      },
      ...prev,
    ]);
    setNewAdForm({
      name: "",
      placement: "Category Top Slot",
      budget: "2500",
      days: "30",
    });
    setAdErrors({});
    setToast("Ad campaign launched.");
  }

  function handlePasswordUpdate(event) {
    event.preventDefault();
    const nextErrors = {
      current: validateRequired(passwordForm.current, "Current password"),
      next: validatePassword(passwordForm.next, { label: "New password" }),
      confirm: validateConfirmPassword(passwordForm.next, passwordForm.confirm),
    };
    setPasswordErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setPasswordForm({ current: "", next: "", confirm: "" });
    setPasswordErrors({});
    setToast("Password updated successfully.");
  }

  function handleLogout() {
    try {
      sessionStorage.removeItem("harevent_vendor_demo");
    } catch {
      // Ignore storage failures
    }
    navigate("/");
  }

  const activeMonthMeta =
    nextThreeMonths.find((m) => m.key === activeMonthKey) || nextThreeMonths[0];
  const monthGridCells = getMonthGrid(
    activeMonthMeta.year,
    activeMonthMeta.monthIndex,
  );
  const currentMonthSchedule = calendarMap[activeMonthMeta.key] || {};

  const upcomingThreeMonthEvents = useMemo(() => {
    const list = [];
    nextThreeMonths.forEach((m) => {
      const entries = calendarMap[m.key] || {};
      Object.entries(entries).forEach(([day, info]) => {
        list.push({
          monthKey: m.key,
          monthShort: m.shortLabel,
          day: Number(day),
          ...info,
        });
      });
    });
    return list;
  }, [nextThreeMonths, calendarMap]);

  if (profileLoading) {
    return <div className="vd-loading">Loading your vendor dashboard...</div>;
  }

  if (profileError) {
    return (
      <div className="vd-error">
        <p>{profileError}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }
  return (
    <div className="vd-shell">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="vd-mobile-only fixed inset-0 z-40 bg-black/50"
        />
      )}

      {/* ================================================================= */}
      {/* CUSTOMER PREVIEW MODAL (Live View From Vendor State)              */}
      {/* ================================================================= */}
      {previewModalOpen && (
        <div
          className="vd-modal-backdrop"
          onClick={() => setPreviewModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Customer Profile Preview"
            onClick={(e) => e.stopPropagation()}
            className="vd-modal-card"
          >
            <div className="flex items-center justify-between border-b border-[#E0E1DD] bg-[#0D1B2A] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Eye size={17} className="text-[#E0E1DD]" />
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                    Customer View Preview
                  </p>
                  <p className="text-[15px] font-bold text-white">
                    How customers see {account.businessName} on HarEvent
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Hero Summary in Preview */}
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#E0E1DD] bg-[#1B263B]">
                  {account.profilePhoto ? (
                    <img
                      src={account.profilePhoto}
                      alt={account.businessName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[24px] font-bold text-white">
                      {account.businessName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#1B263B] px-2.5 py-0.5 text-[12px] font-semibold text-[#E0E1DD]">
                      {account.category}
                    </span>
                    <span className="rounded border border-[#E0E1DD] bg-[#F4F5F3] px-2.5 py-0.5 text-[12px] font-semibold text-[#0D1B2A]">
                      {kycVerified ? "Verified Vendor" : "KYC Pending"}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-[24px] font-bold text-[#0D1B2A]">
                    {account.businessName}
                  </h2>
                  <p className="mt-1 text-[14px] text-[#415A77]">
                    {account.addressLine}, {account.addressCity},{" "}
                    {account.district}, {account.state} – {account.pincode}
                  </p>
                  <p className="mt-1 text-[14px] font-medium text-[#1B263B]">
                    Starting from ₹
                    {Number(account.startingPrice || 0).toLocaleString("en-IN")}{" "}
                    · Replies {account.typicalResponseTime.toLowerCase()}
                  </p>
                </div>
              </div>

              {/* About Our Business */}
              <div className="vd-card-soft p-4">
                <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                  About {account.businessName}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#415A77]">
                  {account.description}
                </p>
              </div>

              {/* Services Shown to Customers */}
              <div>
                <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                  Services Offered ({visibleCustomerServices.length})
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {visibleCustomerServices.map((srv) => (
                    <span
                      key={srv.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1.5 text-[14px] font-medium text-[#0D1B2A]"
                    >
                      <Check size={14} className="text-[#415A77]" />
                      {srv.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Published Vendor Packages */}
              {publishedPackages.length > 0 && (
                <div>
                  <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                    Packages ({publishedPackages.length})
                  </h3>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {publishedPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="rounded-xl border border-[#E0E1DD] bg-[#F8F9F8] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[15px] font-bold text-[#0D1B2A]">
                            {pkg.name}
                          </h4>
                          <span className="shrink-0 text-[15px] font-bold text-[#1B263B]">
                            ₹{Number(pkg.price).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <ul className="mt-2 space-y-1 text-[13px] text-[#415A77]">
                          {pkg.inclusions.map((inc, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <Check
                                size={13}
                                className="mt-0.5 shrink-0 text-[#415A77]"
                              />
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Portfolio Photos Preview */}
              <div>
                <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                  Portfolio Photos ({mediaItems.length})
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {mediaItems.slice(0, 4).map((m) => (
                    <div
                      key={m.id}
                      className="aspect-[4/3] overflow-hidden rounded-xl border border-[#E0E1DD]"
                    >
                      <img
                        src={m.url}
                        alt={m.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Contact Channels & Brochures */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="vd-card-soft p-4">
                  <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                    Direct Contact Channels
                  </h3>
                  <div className="mt-2 space-y-1.5 text-[14px] text-[#415A77]">
                    {privacy.showPhone && (
                      <p>Contact Number: {account.mobile}</p>
                    )}
                    {privacy.showWhatsapp && (
                      <p>WhatsApp: {account.whatsapp}</p>
                    )}
                    {privacy.showEmail && <p>Email: {account.email}</p>}
                    {privacy.showWebsite && account.website && (
                      <p>Website: {account.website}</p>
                    )}
                    {!privacy.showPhone &&
                      !privacy.showWhatsapp &&
                      !privacy.showEmail &&
                      !privacy.showWebsite && (
                        <p className="italic text-[#778DA9]">
                          Direct contact channels hidden via Privacy Settings.
                          Customers can enquire using the form.
                        </p>
                      )}
                  </div>
                </div>
                <div className="vd-card-soft p-4">
                  <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                    Brochures ({brochures.length})
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-[14px] text-[#415A77]">
                    {brochures.map((b) => (
                      <li key={b.id} className="truncate">
                        • {b.title} ({b.size})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-[#E0E1DD] bg-[#F8F9F8] px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  setPreviewModalOpen(false);
                  goToSection("account", "details");
                }}
                className="vd-btn-secondary h-9.5 px-4"
              >
                Edit Profile Details
              </button>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="vd-btn-primary h-9.5 px-4"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LEFT DARK SIDEBAR (#0D1B2A)                                       */}
      {/* ================================================================= */}
      <aside className={`vd-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#415A77]/35 bg-[#1B263B]/80 p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#415A77]/50 bg-[#0D1B2A]">
                {account.profilePhoto ? (
                  <img
                    src={account.profilePhoto}
                    alt={account.businessName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[14px] font-bold text-[#E0E1DD]">
                    {account.businessName.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-white">
                  {account.businessName}
                </p>
                <p className="truncate text-[12px] text-[#778DA9]">
                  {account.category}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="vd-mobile-only rounded p-1 text-[#778DA9] hover:text-white"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <nav className="vd-rail-scroll px-2.5 pb-3" aria-label="Vendor Menu">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="mb-1">
              <p className="vd-rail-section-label">{group.title}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;

                  if (item.hasSubmenu) {
                    return (
                      <div key={item.id} className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen((o) => !o);
                            setActiveNav("account");
                          }}
                          className={`vd-nav-item ${isActive ? "is-active" : ""}`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon size={16} className="shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ChevronDown
                            size={15}
                            className={`shrink-0 transition-transform ${
                              accountMenuOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {accountMenuOpen && (
                          <div className="ml-3 space-y-0.5 border-l border-[#1B263B] pl-2.5 pt-0.5">
                            {ACCOUNT_SUB_ITEMS.map((sub) => {
                              const SubIcon = sub.icon;
                              const subActive =
                                activeNav === "account" &&
                                accountTab === sub.id;
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => goToSection("account", sub.id)}
                                  className={`vd-subnav-item ${
                                    subActive ? "is-active" : ""
                                  }`}
                                >
                                  <SubIcon size={14} className="shrink-0" />
                                  <span className="truncate">{sub.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToSection(item.id)}
                      className={`vd-nav-item ${isActive ? "is-active" : ""}`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon size={16} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === "leads" && pendingEnquiryCount > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[12px] font-semibold tabular-nums ${
                            isActive
                              ? "bg-[#0D1B2A] text-[#E0E1DD]"
                              : "bg-[#415A77] text-white"
                          }`}
                        >
                          {pendingEnquiryCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Vendor Support Directly Inside the Side Panel */}
        <div className="vd-support-box">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#E0E1DD]">
              <Headphones size={13} className="text-[#778DA9]" />
              Vendor Support
            </span>
          </div>
          <div className="mt-2 space-y-1 text-[13px] text-[#B8C4D4]">
            <a
              href={`tel:${SUPPORT_INFO.mobile.replace(/\s+/g, "")}`}
              className="flex items-center gap-2 rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
            >
              <Phone size={13} className="shrink-0 text-[#778DA9]" />
              <span>{SUPPORT_INFO.mobile}</span>
            </a>
            <a
              href={`https://wa.me/${SUPPORT_INFO.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
            >
              <MessageSquare size={13} className="shrink-0 text-[#E0E1DD]" />
              <span>WhatsApp Support</span>
            </a>
            <a
              href={`mailto:${SUPPORT_INFO.email}`}
              className="flex items-center gap-2 truncate rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
            >
              <Mail size={13} className="shrink-0 text-[#778DA9]" />
              <span className="truncate">{SUPPORT_INFO.email}</span>
            </a>
          </div>
        </div>

        {/* Logout */}
        <div className="border-t border-[#1B263B] p-2.5">
          <button
            type="button"
            onClick={handleLogout}
            className="vd-nav-item text-[#B8C4D4] hover:bg-[#1B263B] hover:text-white"
          >
            <span className="flex items-center gap-2.5">
              <LogOut size={16} />
              <span>Logout</span>
            </span>
          </button>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MAIN WORKSPACE COLUMN                                             */}
      {/* ================================================================= */}
      <div className="vd-main">
        {/* Top Bar (India INR pill removed) */}
        <header className="vd-topbar">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="vd-mobile-only vd-btn-secondary h-9.5 w-9.5 shrink-0 p-0"
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
            <div className="min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                VENDOR PANEL
              </p>
              <h1 className="truncate text-[20px] font-bold leading-tight tracking-tight text-[#0D1B2A] sm:text-[22px]">
                {PAGE_TITLES[activeNav] || "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div ref={notifMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifPopoverOpen((o) => !o)}
                className="vd-bell-btn"
                aria-label="Inbox notifications"
                aria-expanded={notifPopoverOpen}
              >
                <Bell size={19} />
                {pendingEnquiryCount > 0 && (
                  <span className="vd-bell-badge">{pendingEnquiryCount}</span>
                )}
              </button>

              {notifPopoverOpen && (
                <div className="vd-card absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] p-3.5 shadow-xl">
                  <div className="mb-2 flex items-center justify-between border-b border-[#E0E1DD] pb-2">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Inbox Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        goToSection("settings");
                        setNotifPopoverOpen(false);
                      }}
                      className="text-[13px] font-semibold text-[#415A77] hover:text-[#0D1B2A]"
                    >
                      Preferences
                    </button>
                  </div>
                  <div className="space-y-2 text-[14px]">
                    {notifications.newEnquiries && (
                      <button
                        type="button"
                        onClick={() => {
                          goToSection("leads");
                          setNotifPopoverOpen(false);
                        }}
                        className="block w-full rounded-lg bg-[#F4F5F3] p-2.5 text-left transition hover:bg-[#E0E1DD]/60"
                      >
                        <p className="font-semibold text-[#0D1B2A]">
                          {pendingEnquiryCount} Pending Enquiry Alert
                        </p>
                        <p className="text-[13px] text-[#415A77]">
                          Tap to view client event requirements.
                        </p>
                      </button>
                    )}
                    {notifications.bookingUpdates && (
                      <div className="rounded-lg p-2 text-[#415A77]">
                        <p className="font-medium text-[#0D1B2A]">
                          3-Month Calendar Active
                        </p>
                        <p className="text-[13px] text-[#778DA9]">
                          Bookings and blocked dates synced.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => goToSection("account", "details")}
              className="vd-btn-primary h-9.5 px-4"
            >
              <Store size={15} />
              <span>Profile</span>
            </button>
          </div>
        </header>

        {/* Inline Toast Banner */}
        {toast && (
          <div
            role="status"
            className="mx-4 mt-4 flex items-center justify-between rounded-xl border border-[#778DA9]/40 bg-[#1B263B] px-4 py-2.5 text-[14px] font-medium text-[#E0E1DD] sm:mx-6"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#E0E1DD]" /> {toast}
            </span>
            <button
              type="button"
              onClick={() => setToast("")}
              className="text-[#778DA9] hover:text-white"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Workspace Content */}
        <main className="vd-content">
          {/* =============================================================== */}
          {/* 1. DASHBOARD                                                    */}
          {/* =============================================================== */}
          {activeNav === "dashboard" && (
            <div className="space-y-6">
              {/* Asymmetric Split Executive Header */}
              <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="vd-hero-identity-card xl:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#1B263B]">
                          {account.profilePhoto ? (
                            <img
                              src={account.profilePhoto}
                              alt={account.businessName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[20px] font-bold text-[#E0E1DD]">
                              {account.businessName.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#778DA9]">
                            {account.category}
                          </p>
                          <h2 className="mt-0.5 text-[24px] font-bold leading-snug tracking-tight text-[#0D1B2A] sm:text-[26px]">
                            {account.businessName}
                          </h2>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold ${
                          kycVerified
                            ? "vd-badge-accepted"
                            : "border border-[#778DA9]/45 bg-[#F4F5F3] text-[#1B263B]"
                        }`}
                      >
                        <ShieldCheck size={13} />
                        {kycVerified ? "Verified Listing" : "KYC Pending"}
                      </span>
                    </div>

                    <p className="mt-3.5 text-[14px] leading-relaxed text-[#415A77]">
                      {account.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] font-medium text-[#778DA9]">
                      <span className="inline-flex items-center gap-1.5 text-[#1B263B]">
                        <MapPin size={14} className="text-[#415A77]" />
                        {account.cities.join(", ")}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1.5 text-[#1B263B]">
                        <Clock size={14} className="text-[#415A77]" />
                        Replies {account.typicalResponseTime.toLowerCase()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#E0E1DD] pt-4">
                    <button
                      type="button"
                      onClick={() => goToSection("account", "details")}
                      className="vd-btn-primary h-9.5 px-4"
                    >
                      <Store size={15} />
                      <span>Account Manage</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewModalOpen(true)}
                      className="vd-btn-secondary h-9.5 px-4"
                    >
                      <Eye size={15} className="text-[#415A77]" />
                      <span>Preview Customer View</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToSection("leads")}
                      className="vd-btn-secondary h-9.5 px-4"
                    >
                      <MessageSquare size={15} className="text-[#415A77]" />
                      <span>Inquiries ({enquiries.length})</span>
                    </button>
                  </div>
                </div>

                <div className="vd-hero-plan-card xl:col-span-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#415A77] text-white">
                          <Crown size={15} />
                        </span>
                        <div>
                          <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                            Current Plan
                          </p>
                          <p className="text-[16px] font-bold text-white">
                            {activePlan.name}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => goToSection("plans")}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#778DA9]/40 bg-[#0D1B2A]/70 px-3 py-1.5 text-[13px] font-semibold text-[#E0E1DD] transition hover:border-[#E0E1DD] hover:text-white"
                      >
                        <span>View Plans</span>
                        <ArrowUpRight size={14} />
                      </button>
                    </div>

                    <div className="mt-5 rounded-xl border border-[#415A77]/35 bg-[#0D1B2A]/55 p-4">
                      <div className="flex items-center justify-between text-[14px]">
                        <span className="font-medium text-[#E0E1DD]">
                          Profile Readiness
                        </span>
                        <a
                          href="#profile-completion-guide"
                          className="font-bold tabular-nums text-white hover:underline"
                        >
                          {completionPercent}% →
                        </a>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#415A77]/35">
                        <div
                          className="h-full rounded-full bg-[#E0E1DD] transition-all duration-300"
                          style={{ width: `${completionPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#415A77]/35 pt-4 sm:grid-cols-3">
                    <div className="vd-hero-stat-cell">
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Pending
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                        {pendingEnquiryCount}
                      </p>
                    </div>
                    <div className="vd-hero-stat-cell">
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Booked
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                        {
                          upcomingThreeMonthEvents.filter(
                            (ev) => ev.state === "booked",
                          ).length
                        }
                      </p>
                    </div>
                    <div className="vd-hero-stat-cell">
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Services
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                        {visibleCustomerServices.length}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Minimal QUICK ACTIONS (Top-level main actions ONLY, NO sub-sub items) */}
              <section className="vd-card p-5 sm:p-6">
                <div className="mb-4">
                  <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                    QUICK ACTIONS
                  </p>
                  <h3 className="mt-1 text-[19px] font-bold tracking-tight text-[#0D1B2A]">
                    Move faster across your workspace
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      title: "Account Manage",
                      desc: "Profile details, services, media & documents.",
                      icon: Store,
                      nav: "account",
                      sub: "details",
                      tinted: false,
                    },
                    {
                      title: "Leads & Inquiry",
                      desc: "Review enquiries and reply to customers.",
                      icon: MessageSquare,
                      nav: "leads",
                      tinted: true,
                    },
                    {
                      title: "Bookings & Calendar",
                      desc: "View next 3 months, history & block dates.",
                      icon: CalendarIcon,
                      nav: "bookings",
                      tinted: false,
                    },
                    {
                      title: "Membership Plans",
                      desc: "Compare Basic, Gold & Platinum tiers.",
                      icon: Crown,
                      nav: "plans",
                      tinted: true,
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => goToSection(card.nav, card.sub)}
                        className={`vd-quick-card ${card.tinted ? "is-tinted" : ""}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="vd-quick-icon">
                            <Icon size={18} />
                          </div>
                          <div>
                            <p className="text-[15px] font-semibold text-[#0D1B2A]">
                              {card.title}
                            </p>
                            <p className="mt-0.5 text-[13px] leading-relaxed text-[#778DA9]">
                              {card.desc}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          size={15}
                          className="mt-0.5 shrink-0 text-[#778DA9]"
                        />
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Profile Completion Checklist + All Inquiries Table */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <section
                  id="profile-completion-guide"
                  className="vd-card p-5 xl:col-span-5"
                >
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Profile Readiness
                    </p>
                    <h3 className="mt-0.5 text-[18px] font-bold text-[#0D1B2A]">
                      Completion Guide ({completionPercent}%)
                    </h3>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
                    <div
                      className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {completionChecklist.map((step) => (
                      <div
                        key={step.id}
                        className="vd-card-soft flex items-start justify-between gap-2.5 p-3.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                              step.done
                                ? "bg-[#1B263B] text-[#E0E1DD]"
                                : "border border-[#778DA9] bg-white text-[#415A77]"
                            }`}
                          >
                            {step.done ? <Check size={12} /> : "!"}
                          </span>
                          <div>
                            <p className="text-[14px] font-semibold text-[#0D1B2A]">
                              {step.label}
                            </p>
                            <p className="text-[13px] text-[#415A77]">
                              {step.how}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            goToSection(step.targetNav, step.targetSubTab)
                          }
                          className="shrink-0 text-[13px] font-semibold text-[#1B263B] hover:underline"
                        >
                          {step.done ? "Edit" : "Fill"} →
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="vd-card flex flex-col xl:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#E0E1DD] px-5 py-4">
                    <div>
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Customer Enquiries ({enquiries.length})
                      </p>
                      <h3 className="mt-0.5 text-[18px] font-bold text-[#0D1B2A]">
                        All Inquiries
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToSection("leads")}
                      className="vd-btn-primary h-9 px-3.5"
                    >
                      Open Inbox →
                    </button>
                  </div>

                  <div className="divide-y divide-[#E0E1DD]">
                    {enquiries.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-[#F8F9F8] sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-[15px] font-semibold text-[#0D1B2A]">
                              {item.clientName}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] text-[#415A77]">
                            {item.eventType} · {item.city} ·{" "}
                            <span className="tabular-nums">
                              {item.eventDate}
                            </span>{" "}
                            · {item.budget}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            handleSelectLead(item);
                            goToSection("leads");
                          }}
                          className="vd-btn-secondary h-9 shrink-0 px-3.5"
                        >
                          Review Brief
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Reminders + Pro Tips */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* Reminders Widget */}
                <section className="vd-card p-5 sm:p-6 xl:col-span-5">
                  <div className="mb-4">
                    <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                      REMINDERS
                    </p>
                    <h3 className="mt-1 text-[18px] font-bold text-[#0D1B2A]">
                      Follow-ups &amp; Event Notes
                    </h3>
                  </div>

                  <form onSubmit={handleAddReminder} className="space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        placeholder="Add reminder (e.g. Call bride family)"
                        value={reminderDraft.title}
                        onChange={(e) => {
                          setReminderDraft({
                            ...reminderDraft,
                            title: e.target.value,
                          });
                          setReminderError("");
                        }}
                        className={`vd-input h-10 min-w-0 flex-1 px-3 ${
                          reminderError ? "is-error" : ""
                        }`}
                      />
                      <input
                        type="text"
                        placeholder="When (e.g. Tomorrow)"
                        value={reminderDraft.dueDate}
                        onChange={(e) =>
                          setReminderDraft({
                            ...reminderDraft,
                            dueDate: e.target.value,
                          })
                        }
                        className="vd-input h-10 px-3 sm:w-36"
                      />
                      <button
                        type="submit"
                        className="vd-btn-primary h-10 shrink-0 px-4"
                      >
                        Add
                      </button>
                    </div>
                    {reminderError && (
                      <p className="vd-error-text">{reminderError}</p>
                    )}
                  </form>

                  <div className="mt-4 space-y-2.5">
                    {reminders.map((rem) => (
                      <div
                        key={rem.id}
                        className="vd-card-soft flex items-center justify-between gap-2 p-3"
                      >
                        <div>
                          <p className="text-[14px] font-medium text-[#0D1B2A]">
                            {rem.title}
                          </p>
                          <p className="text-[12px] text-[#778DA9]">
                            {rem.dueDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setReminders((prev) =>
                              prev.filter((r) => r.id !== rem.id),
                            )
                          }
                          className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                          aria-label="Complete reminder"
                        >
                          <Check size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Pro Tips for Best Customer Inquiries */}
                <section className="vd-card p-5 sm:p-6 xl:col-span-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                        <Lightbulb size={14} className="text-[#415A77]" />
                        <span>PRO TIPS</span>
                      </div>
                      <h3 className="mt-1 text-[18px] font-bold tracking-tight text-[#0D1B2A]">
                        How to get better customer inquiries
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToSection("account", "details")}
                      className="text-[13px] font-semibold text-[#1B263B] hover:underline"
                    >
                      Optimize Profile →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {PRO_TIPS.map((tip, idx) => (
                      <div key={tip.title} className="vd-card-soft p-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1B263B] text-[12px] font-bold tabular-nums text-[#E0E1DD]">
                          0{idx + 1}
                        </span>
                        <h4 className="mt-2 text-[14px] font-semibold leading-snug text-[#0D1B2A]">
                          {tip.title}
                        </h4>
                        <p className="mt-1 text-[13px] leading-relaxed text-[#415A77]">
                          {tip.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 2. ACCOUNT MANAGE (Details | Services | Media | Brochures)      */}
          {/* =============================================================== */}
          {activeNav === "account" && (
            <div className="space-y-5">
              {/* Sub-tab Strip */}
              <div className="flex flex-wrap gap-2 border-b border-[#E0E1DD] pb-3">
                {ACCOUNT_SUB_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const active = accountTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAccountTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-medium transition ${
                        active
                          ? "bg-[#1B263B] text-white"
                          : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9] hover:text-[#0D1B2A]"
                      }`}
                    >
                      <Icon size={15} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* SUB-TAB A: ACCOUNT DETAILS */}
              {accountTab === "details" && (
                <div className="space-y-6">
                  {/* Profile Completion Bar */}
                  <div className="vd-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Profile Completion
                        </p>
                        <h2 className="mt-0.5 text-[19px] font-bold text-[#0D1B2A]">
                          {completionPercent}% Complete
                        </h2>
                      </div>
                      {profileChangeStatus?.status === "pending" && (
                        <div className="profile-change-pending">
                          <strong>Profile changes pending approval</strong>
                          <p>
                            Your submitted changes are awaiting admin review.
                            Your current approved profile remains unchanged
                            until approval.
                          </p>
                        </div>
                      )}
                      {/* Next Account Details section continues here */}
                      <span className="rounded-full border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[13px] font-semibold text-[#1B263B]">
                        {kycVerified
                          ? "KYC PAN Verified"
                          : "PAN Document Mandatory"}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
                      <div
                        className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Core Details + Profile Photo + Structured Address + Typical Response Time + About Our Business */}
                  <div className="vd-card p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                          Account &amp; Business Details
                        </h2>
                        <p className="text-[14px] text-[#778DA9]">
                          All fields validate automatically before saving.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveAccountDetails}
                        className="vd-btn-primary h-10 px-5"
                      >
                        <Check size={15} /> Save All Details
                      </button>
                    </div>

                    {/* Profile Photo Row */}
                    <div className="vd-card-soft mb-6 flex flex-col items-start justify-between gap-4 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#778DA9]/40 bg-[#1B263B]">
                          {account.profilePhoto ? (
                            <img
                              src={account.profilePhoto}
                              alt={account.businessName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-white">
                              <ImageIcon size={22} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[15px] font-semibold text-[#0D1B2A]">
                            Business Profile Photo
                          </p>
                          <p className="text-[13px] text-[#778DA9]">
                            Shown as your primary cover across customer
                            listings.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="vd-btn-secondary h-9.5 cursor-pointer px-3.5">
                          <Upload size={14} />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setAccount((prev) => ({
                                ...prev,
                                profilePhoto: URL.createObjectURL(file),
                              }));
                              setToast(`Profile photo updated: ${file.name}`);
                            }}
                          />
                        </label>
                        {account.profilePhoto && (
                          <button
                            type="button"
                            onClick={() =>
                              setAccount((prev) => ({
                                ...prev,
                                profilePhoto: "",
                              }))
                            }
                            className="vd-btn-secondary h-9.5 px-3.5"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Basic Business Row */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Business Name *
                        </span>
                        <input
                          type="text"
                          value={account.businessName}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              businessName: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              businessName: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.businessName ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.businessName && (
                          <p className="vd-error-text">
                            {accountErrors.businessName}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Owner / Contact Name *
                        </span>
                        <input
                          type="text"
                          value={account.ownerName}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              ownerName: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              ownerName: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.ownerName ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.ownerName && (
                          <p className="vd-error-text">
                            {accountErrors.ownerName}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Primary Vendor Category
                        </span>
                        <select
                          value={account.category}
                          onChange={(e) =>
                            setAccount((prev) => ({
                              ...prev,
                              category: e.target.value,
                            }))
                          }
                          disabled={categoriesLoading}
                          className="vd-input mt-1.5 h-10 px-3"
                        >
                          <option value="">
                            {categoriesLoading
                              ? "Loading categories..."
                              : "Select Primary Vendor Category"}
                          </option>

                          {vendorCategories.map((category) => (
                            <option key={category._id} value={category.name}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      {/* Typical Response Time — clean flex wrapper prevents clock icon overlap */}
                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Typical Response Time
                        </span>
                        <div className="vd-input-group mt-1.5">
                          <Clock
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />
                          <select
                            value={account.typicalResponseTime}
                            onChange={(e) =>
                              setAccount({
                                ...account,
                                typicalResponseTime: e.target.value,
                              })
                            }
                          >
                            <option>Within 1 hour</option>
                            <option>Within 3 hours</option>
                            <option>Within 6 hours</option>
                            <option>Within 12 hours</option>
                            <option>Within 24 hours</option>
                            <option>Within 48 hours</option>
                          </select>
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Starting Price (₹) *
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={account.startingPrice}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              startingPrice: digitsOnly(e.target.value),
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              startingPrice: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 tabular-nums ${
                            accountErrors.startingPrice ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.startingPrice && (
                          <p className="vd-error-text">
                            {accountErrors.startingPrice}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Years of Experience *
                        </span>

                        <input
                          type="text"
                          value={account.experienceYears}
                          placeholder="e.g. 1 month, 2 years, 2 years 4 months"
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              experienceYears: e.target.value,
                            });

                            setAccountErrors((err) => ({
                              ...err,
                              experienceYears: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.experienceYears ? "is-error" : ""
                          }`}
                        />

                        {accountErrors.experienceYears && (
                          <p className="vd-error-text">
                            {accountErrors.experienceYears}
                          </p>
                        )}
                      </label>
                    </div>

                    {/* Structured Business Address: Street, City, District, State, PIN Code */}
                    <div className="mt-6 border-t border-[#E0E1DD] pt-5">
                      <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                        Business Address
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <label className="block sm:col-span-2">
                          <span className="text-[13px] font-semibold text-[#415A77]">
                            Street / Area / Landmark *
                          </span>
                          <input
                            type="text"
                            value={account.addressLine}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                addressLine: e.target.value,
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                addressLine: "",
                              }));
                            }}
                            className={`vd-input mt-1.5 h-10 px-3 ${
                              accountErrors.addressLine ? "is-error" : ""
                            }`}
                          />
                          {accountErrors.addressLine && (
                            <p className="vd-error-text">
                              {accountErrors.addressLine}
                            </p>
                          )}
                        </label>

                        <label className="block">
                          <span className="text-[13px] font-semibold text-[#415A77]">
                            City / Town *
                          </span>

                          <div className="relative">
                            <input
                              type="text"
                              value={account.addressCity}
                              disabled={!account.district}
                              placeholder="Enter City / Town"
                              onChange={(e) => {
                                setAccount((prev) => ({
                                  ...prev,
                                  addressCity: e.target.value,
                                }));

                                setAccountErrors((err) => ({
                                  ...err,
                                  addressCity: "",
                                }));
                              }}
                              className={`vd-input mt-1.5 h-10 px-3 ${
                                accountErrors.addressCity ? "is-error" : ""
                              }`}
                            />

                            {availableSubdistricts.length > 0 && (
                              <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                                {availableSubdistricts.map((item) => (
                                  <button
                                    key={item.code}
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        const location =
                                          await resolveIndianSubdistrict(item);

                                        setAccount((prev) => ({
                                          ...prev,
                                          addressCity: location.city,
                                          district: location.district,
                                          state: location.state,
                                        }));

                                        setAvailableSubdistricts([]);
                                        setAccountErrors((err) => ({
                                          ...err,
                                          addressCity: "",
                                        }));
                                      } catch (error) {
                                        console.error(
                                          "Unable to resolve location:",
                                          error,
                                        );
                                        toast.error(
                                          "Unable to select this location.",
                                        );
                                      }
                                    }}
                                    className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                                  >
                                    <span className="block text-sm font-medium text-[#415A77]">
                                      {item.name}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      Sub-district · {item.district}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {accountErrors.addressCity && (
                            <p className="vd-error-text">
                              {accountErrors.addressCity}
                            </p>
                          )}
                        </label>

                        {/* District */}
                        <label className="block">
                          <span>District *</span>
                          <div className="relative">
                            <input
                              type="text"
                              value={account.district}
                              placeholder="Select District"
                              disabled={
                                !account.state ||
                                Boolean(account.addressCity?.trim())
                              }
                              onFocus={() => setShowDistrictSuggestions(true)}
                              onChange={(e) => {
                                setAccount((prev) => ({
                                  ...prev,
                                  district: e.target.value,
                                  addressCity: "",
                                }));
                                setAvailableSubdistricts([]);
                                setAccountErrors((err) => ({
                                  ...err,
                                  district: "",
                                }));
                                setShowDistrictSuggestions(true);
                              }}
                              className={`vd-input mt-1.5 h-10 px-3 ${
                                accountErrors.district ? "is-error" : ""
                              }`}
                            />

                            {showDistrictSuggestions &&
                              account.state &&
                              !account.addressCity?.trim() && (
                                <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
                                  {availableDistricts
                                    .filter((item) =>
                                      item.name
                                        .toLowerCase()
                                        .includes(
                                          account.district.toLowerCase(),
                                        ),
                                    )
                                    .map((item) => (
                                      <button
                                        key={item.code}
                                        type="button"
                                        className="block w-full px-3 py-2 text-left hover:bg-gray-100"
                                        onClick={() => {
                                          setAccount((prev) => ({
                                            ...prev,
                                            district: item.name,
                                            addressCity: "",
                                          }));
                                          setAvailableSubdistricts([]);
                                          setShowDistrictSuggestions(false);
                                        }}
                                      >
                                        {item.name}
                                      </button>
                                    ))}
                                </div>
                              )}
                          </div>
                          {accountErrors.district && (
                            <p className="vd-error-text">
                              {accountErrors.district}
                            </p>
                          )}
                        </label>

                        {/* State */}
                        <label className="block">
                          <span>State *</span>
                          <div className="relative">
                            <input
                              type="text"
                              value={account.state}
                              placeholder="Select State"
                              disabled={Boolean(account.addressCity?.trim())}
                              onFocus={() => setShowStateSuggestions(true)}
                              onChange={(e) => {
                                setAccount((prev) => ({
                                  ...prev,
                                  state: e.target.value,
                                  district: "",
                                  addressCity: "",
                                }));
                                setAvailableDistricts([]);
                                setAvailableSubdistricts([]);
                                setAccountErrors((err) => ({
                                  ...err,
                                  state: "",
                                }));
                                setShowStateSuggestions(true);
                              }}
                              className={`vd-input mt-1.5 h-10 px-3 ${
                                accountErrors.state ? "is-error" : ""
                              }`}
                            />

                            {showStateSuggestions &&
                              !account.addressCity?.trim() && (
                                <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
                                  {availableStates
                                    .filter((item) =>
                                      item.name
                                        .toLowerCase()
                                        .includes(account.state.toLowerCase()),
                                    )
                                    .map((item) => (
                                      <button
                                        key={item.code}
                                        type="button"
                                        className="block w-full px-3 py-2 text-left hover:bg-gray-100"
                                        onClick={() => {
                                          setAccount((prev) => ({
                                            ...prev,
                                            state: item.name,
                                            district: "",
                                            addressCity: "",
                                          }));
                                          setAvailableDistricts([]);
                                          setAvailableSubdistricts([]);
                                          setShowStateSuggestions(false);
                                        }}
                                      >
                                        {item.name}
                                      </button>
                                    ))}
                                </div>
                              )}
                          </div>
                          {accountErrors.state && (
                            <p className="vd-error-text">
                              {accountErrors.state}
                            </p>
                          )}
                        </label>

                        <label className="block">
                          <span className="text-[13px] font-semibold text-[#415A77]">
                            PIN Code *
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="6-digit PIN"
                            value={account.pincode}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                pincode: digitsOnly(e.target.value).slice(0, 6),
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                pincode: "",
                              }));
                            }}
                            className={`vd-input mt-1.5 h-10 px-3 tabular-nums ${
                              accountErrors.pincode ? "is-error" : ""
                            }`}
                          />
                          {accountErrors.pincode && (
                            <p className="vd-error-text">
                              {accountErrors.pincode}
                            </p>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Service Cities */}
                    <div className="mt-5">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Service Cities
                      </span>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {account.cities.map((c) => (
                          <span
                            key={c}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[13px] font-medium text-[#0D1B2A]"
                          >
                            <MapPin size={13} className="text-[#415A77]" />
                            {c}
                            {account.cities.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setAccount((prev) => ({
                                    ...prev,
                                    cities: prev.cities.filter((x) => x !== c),
                                  }))
                                }
                                className="text-[#778DA9] hover:text-[#0D1B2A]"
                              >
                                <X size={13} />
                              </button>
                            )}
                          </span>
                        ))}
                        <form onSubmit={handleAddCity} className="flex gap-1.5">
                          <input
                            type="text"
                            value={cityDraft}
                            onChange={(e) => {
                              setCityDraft(e.target.value);
                              setCityError("");
                            }}
                            placeholder="+ Add city"
                            className="vd-input h-8.5 w-32 px-2.5 text-[13px]"
                          />
                          <button
                            type="submit"
                            className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                          >
                            Add
                          </button>
                        </form>
                      </div>
                      {cityError && (
                        <p className="vd-error-text">{cityError}</p>
                      )}
                    </div>

                    {/* About Our Business */}
                    <label className="mt-5 block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        About Our Business *
                      </span>
                      <textarea
                        rows={3}
                        placeholder="Describe your specialty, team experience, and event style..."
                        value={account.description}
                        onChange={(e) => {
                          setAccount({
                            ...account,
                            description: e.target.value,
                          });
                          setAccountErrors((err) => ({
                            ...err,
                            description: "",
                          }));
                        }}
                        className={`vd-input mt-1.5 p-3 leading-relaxed ${
                          accountErrors.description ? "is-error" : ""
                        }`}
                      />
                      {accountErrors.description && (
                        <p className="vd-error-text">
                          {accountErrors.description}
                        </p>
                      )}
                    </label>
                  </div>

                  {/* CUSTOMER CONTACT CHANNELS (All strictly validated) */}
                  <div className="vd-card p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h3 className="text-[19px] font-bold text-[#0D1B2A]">
                          Customer Contact Channels
                        </h3>
                        <p className="mt-0.5 text-[14px] text-[#778DA9]">
                          10-digit Indian phone numbers, valid email ID, and
                          verified social/web links.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveAccountDetails}
                        className="vd-btn-secondary h-9.5 px-4"
                      >
                        Validate &amp; Save
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Contact Email *
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.email ? "is-error" : ""
                          }`}
                        >
                          <Mail size={15} className="shrink-0 text-[#778DA9]" />
                          <input
                            type="email"
                            value={account.email}
                            onChange={(e) => {
                              setAccount({ ...account, email: e.target.value });
                              setAccountErrors((err) => ({
                                ...err,
                                email: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.email && (
                          <p className="vd-error-text">{accountErrors.email}</p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Contact Number *
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.mobile ? "is-error" : ""
                          }`}
                        >
                          <Phone
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />

                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="10-digit mobile"
                            value={account.mobile}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                mobile: digitsOnly(e.target.value).slice(0, 10),
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                mobile: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.mobile && (
                          <p className="vd-error-text">
                            {accountErrors.mobile}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          WhatsApp Number *
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.whatsapp ? "is-error" : ""
                          }`}
                        >
                          <MessageSquare
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />

                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="10-digit WhatsApp"
                            value={account.whatsapp}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                whatsapp: digitsOnly(e.target.value).slice(
                                  0,
                                  10,
                                ),
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                whatsapp: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.whatsapp && (
                          <p className="vd-error-text">
                            {accountErrors.whatsapp}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Business Website
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.website ? "is-error" : ""
                          }`}
                        >
                          <Globe
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />
                          <input
                            type="url"
                            placeholder="https://yourbusiness.in"
                            value={account.website}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                website: e.target.value,
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                website: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.website && (
                          <p className="vd-error-text">
                            {accountErrors.website}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Instagram Profile Link
                        </span>
                        <input
                          type="url"
                          placeholder="https://instagram.com/yourhandle"
                          value={account.instagram}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              instagram: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              instagram: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.instagram ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.instagram && (
                          <p className="vd-error-text">
                            {accountErrors.instagram}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Facebook Profile Link
                        </span>
                        <input
                          type="url"
                          placeholder="https://facebook.com/yourpage"
                          value={account.facebook}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              facebook: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              facebook: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.facebook ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.facebook && (
                          <p className="vd-error-text">
                            {accountErrors.facebook}
                          </p>
                        )}
                      </label>
                    </div>
                  </div>

                  {/* BUSINESS DOCUMENTS (GST input removed; Owner PAN is Mandatory, other 2 Optional) */}
                  <div className="vd-card p-6">
                    <div className="mb-5 border-b border-[#E0E1DD] pb-4">
                      <h3 className="text-[19px] font-bold text-[#0D1B2A]">
                        Business Documents
                      </h3>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Owner PAN / Identity Proof is mandatory for KYC
                        approval. Other business certificates are optional.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                              <FileCheck2 size={17} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[15px] font-semibold text-[#0D1B2A]">
                                  {doc.label}
                                </p>
                                <span
                                  className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                                    doc.mandatory
                                      ? "bg-[#1B263B] text-[#E0E1DD]"
                                      : "bg-[#F4F5F3] text-[#415A77]"
                                  }`}
                                >
                                  {doc.mandatory ? "Mandatory" : "Optional"}
                                </span>
                              </div>
                              <p className="mt-0.5 break-words text-[13px] text-[#778DA9]">
                                {doc.fileName
                                  ? `Uploaded file: ${doc.fileName}`
                                  : doc.requiredNote}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${
                                doc.status === "Uploaded"
                                  ? "vd-badge-accepted"
                                  : "vd-badge-pending"
                              }`}
                            >
                              {doc.status}
                            </span>

                            <label className="vd-btn-secondary h-9 cursor-pointer px-3.5">
                              <Upload size={14} />
                              <span>
                                {uploadingDocument === doc.documentType
                                  ? "Uploading..."
                                  : doc.status === "Uploaded"
                                    ? "Replace"
                                    : "Upload"}
                              </span>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                className="hidden"
                                disabled={
                                  uploadingDocument === doc.documentType
                                }
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;

                                  const allowedTypes = [
                                    "application/pdf",
                                    "image/jpeg",
                                    "image/png",
                                  ];

                                  if (!allowedTypes.includes(file.type)) {
                                    setToast(
                                      "Please select a PDF, JPG, or PNG file.",
                                    );
                                    e.target.value = "";
                                    return;
                                  }

                                  if (file.size > 10 * 1024 * 1024) {
                                    setToast(
                                      "File size must not exceed 10 MB.",
                                    );
                                    e.target.value = "";
                                    return;
                                  }

                                  try {
                                    setUploadingDocument(doc.documentType);

                                    const response = await uploadVendorDocument(
                                      doc.documentType,
                                      file,
                                    );

                                    if (!response?.success) {
                                      throw new Error(
                                        response?.message ||
                                          "Document upload failed.",
                                      );
                                    }

                                    setDocuments((prev) =>
                                      prev.map((item) =>
                                        item.id === doc.id
                                          ? {
                                              ...item,
                                              fileName:
                                                response.data?.originalName ||
                                                file.name,
                                              status: "Uploaded",
                                            }
                                          : item,
                                      ),
                                    );

                                    setToast(`Uploaded ${file.name}`);
                                  } catch (error) {
                                    setToast(
                                      error.message ||
                                        "Document upload failed.",
                                    );
                                  } finally {
                                    setUploadingDocument(null);
                                    e.target.value = "";
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB B: SERVICES (SERVICE NAMES ONLY — NO PRICE, NO MAIN SERVICE TAG) */}
              {accountTab === "services" && (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="vd-card p-6 xl:col-span-8">
                    <div className="mb-4 border-b border-[#E0E1DD] pb-4">
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Services Shown to Customers
                      </h2>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Select the services that appear on customer pages, or
                        add any other service by name.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {services.map((srv) => (
                        <div
                          key={srv.id}
                          className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                        >
                          <label className="flex cursor-pointer items-center gap-3">
                            <input
                              type="checkbox"
                              checked={srv.showOnCustomerPage}
                              onChange={() => handleToggleService(srv.id)}
                              className="h-4 w-4 rounded accent-[#1B263B]"
                            />
                            <span className="text-[15px] font-semibold text-[#0D1B2A]">
                              {srv.name}
                            </span>
                          </label>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${
                                srv.showOnCustomerPage
                                  ? "vd-badge-accepted"
                                  : "vd-badge-rejected"
                              }`}
                            >
                              {srv.showOnCustomerPage
                                ? "Shown to Customers"
                                : "Hidden"}
                            </span>
                            {srv.isCustom && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveCustomService(srv.id)
                                }
                                className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                                aria-label={`Remove ${srv.name}`}
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={handleAddCustomService}
                      className="vd-card-soft mt-5 p-4"
                    >
                      <p className="text-[14px] font-semibold text-[#0D1B2A]">
                        Add Another Service
                      </p>
                      <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
                        <input
                          type="text"
                          placeholder="Service name (e.g. Floral Chadar & Varmala)"
                          value={customServiceName}
                          onChange={(e) => {
                            setCustomServiceName(e.target.value);
                            setServiceError("");
                          }}
                          className={`vd-input h-10 flex-1 px-3 ${
                            serviceError ? "is-error" : ""
                          }`}
                        />
                        <button
                          type="submit"
                          className="vd-btn-primary h-10 shrink-0 px-4"
                        >
                          <Plus size={15} /> Add Service
                        </button>
                      </div>
                      {serviceError && (
                        <p className="vd-error-text">{serviceError}</p>
                      )}
                    </form>
                  </div>

                  <div className="vd-card h-fit p-5 xl:col-span-4">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#415A77]">
                      Customer Page Preview
                    </p>
                    <h3 className="mt-1 text-[17px] font-bold text-[#0D1B2A]">
                      Selected Services ({visibleCustomerServices.length})
                    </h3>
                    <p className="mt-1 text-[13px] text-[#778DA9]">
                      These services appear on your public vendor profile.
                    </p>

                    <ul className="mt-4 space-y-2">
                      {visibleCustomerServices.map((srv) => (
                        <li
                          key={srv.id}
                          className="rounded-lg border border-[#E0E1DD] bg-[#F8F9F8] px-3.5 py-2.5 text-[14px] font-medium text-[#0D1B2A]"
                        >
                          {srv.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* SUB-TAB B2: PACKAGES (CREATE, EDIT, DELETE & PUBLISH PACKAGES) */}
              {accountTab === "packages" && (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <form
                    onSubmit={handleSavePackage}
                    className="vd-card h-fit space-y-4 p-6 xl:col-span-5"
                    noValidate
                  >
                    <div className="border-b border-[#E0E1DD] pb-3.5">
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        {editingPackageId ? "Edit Package" : "Add New Package"}
                      </h2>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Create event packages with pricing and clear customer
                        inclusions.
                      </p>
                    </div>

                    <label className="block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Package Name *
                      </span>
                      <input
                        type="text"
                        placeholder="e.g. Royal Floral Mandap Package"
                        value={packageForm.name}
                        onChange={(e) => {
                          setPackageForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }));
                          setPackageErrors((prev) => ({ ...prev, name: "" }));
                        }}
                        className={`vd-input mt-1.5 h-10 px-3 ${
                          packageErrors.name ? "is-error" : ""
                        }`}
                      />
                      {packageErrors.name && (
                        <p className="vd-error-text">{packageErrors.name}</p>
                      )}
                    </label>

                    <label className="block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Price (₹ INR) *
                      </span>
                      <div
                        className={`vd-input-group mt-1.5 ${
                          packageErrors.price ? "is-error" : ""
                        }`}
                      >
                        <span className="shrink-0 border-r border-[#E0E1DD] pr-2.5 text-[13px] font-semibold text-[#415A77]">
                          ₹
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="e.g. 125000"
                          value={packageForm.price}
                          onChange={(e) => {
                            setPackageForm((prev) => ({
                              ...prev,
                              price: digitsOnly(e.target.value),
                            }));
                            setPackageErrors((prev) => ({
                              ...prev,
                              price: "",
                            }));
                          }}
                          className="w-full bg-transparent text-[14px] text-[#0D1B2A] outline-none"
                        />
                      </div>
                      {packageErrors.price && (
                        <p className="vd-error-text">{packageErrors.price}</p>
                      )}
                    </label>

                    <label className="block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Package Inclusions (one item per line or comma
                        separated) *
                      </span>
                      <textarea
                        rows={5}
                        placeholder={
                          "Fresh marigold & rose floral mandap canopy\nAisle floral pillars & entrance arch\nOn-site setup & lighting coordination"
                        }
                        value={packageForm.inclusions}
                        onChange={(e) => {
                          setPackageForm((prev) => ({
                            ...prev,
                            inclusions: e.target.value,
                          }));
                          setPackageErrors((prev) => ({
                            ...prev,
                            inclusions: "",
                          }));
                        }}
                        className={`vd-input mt-1.5 p-3 leading-relaxed ${
                          packageErrors.inclusions ? "is-error" : ""
                        }`}
                      />
                      {packageErrors.inclusions && (
                        <p className="vd-error-text">
                          {packageErrors.inclusions}
                        </p>
                      )}
                    </label>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="submit"
                        className="vd-btn-primary h-10 px-4"
                      >
                        {editingPackageId ? (
                          <>
                            <Check size={15} /> Update Package
                          </>
                        ) : (
                          <>
                            <Plus size={15} /> Add Package
                          </>
                        )}
                      </button>
                      {editingPackageId && (
                        <button
                          type="button"
                          onClick={handleCancelEditPackage}
                          className="vd-btn-secondary h-10 px-4"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="vd-card p-6 xl:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                          Saved Packages ({packages.length})
                        </h2>
                        <p className="mt-0.5 text-[14px] text-[#778DA9]">
                          Publish packages to display them on your customer
                          profile, or edit and manage inclusions anytime.
                        </p>
                      </div>
                      <span className="rounded-full border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[13px] font-semibold text-[#1B263B]">
                        {publishedPackages.length} Published
                      </span>
                    </div>

                    {packages.length === 0 ? (
                      <div className="vd-card-soft mt-5 p-8 text-center">
                        <Package size={24} className="mx-auto text-[#778DA9]" />
                        <p className="mt-2 text-[15px] font-semibold text-[#0D1B2A]">
                          No packages added yet
                        </p>
                        <p className="mt-1 text-[13px] text-[#778DA9]">
                          Create your first package on the left with pricing and
                          inclusions.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-4">
                        {packages.map((pkg) => (
                          <div
                            key={pkg.id}
                            className={`rounded-xl border p-4 transition ${
                              editingPackageId === pkg.id
                                ? "border-[#1B263B] bg-[#F4F5F3]"
                                : "border-[#E0E1DD] bg-[#F8F9F8]"
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                                    {pkg.name}
                                  </h3>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                                      pkg.published
                                        ? "vd-badge-accepted"
                                        : "border border-[#E0E1DD] bg-white text-[#778DA9]"
                                    }`}
                                  >
                                    {pkg.published ? "Published" : "Draft"}
                                  </span>
                                </div>
                                <p className="mt-1 text-[18px] font-bold text-[#1B263B]">
                                  ₹{Number(pkg.price).toLocaleString("en-IN")}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleTogglePublishPackage(pkg.id)
                                  }
                                  className={
                                    pkg.published
                                      ? "vd-btn-secondary h-8.5 px-3 text-[13px]"
                                      : "vd-btn-primary h-8.5 px-3 text-[13px]"
                                  }
                                >
                                  {pkg.published ? "Unpublish" : "Publish"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEditPackage(pkg)}
                                  className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                                >
                                  <Pencil size={13} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePackage(pkg.id)}
                                  className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-[13px] font-medium text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 size={13} /> Delete
                                </button>
                              </div>
                            </div>

                            <div className="mt-3 border-t border-[#E0E1DD] pt-3">
                              <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                                Package Inclusions
                              </p>
                              <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {pkg.inclusions.map((inc, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2 text-[14px] text-[#415A77]"
                                  >
                                    <Check
                                      size={14}
                                      className="mt-0.5 shrink-0 text-[#415A77]"
                                    />
                                    <span>{inc}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUB-TAB C: MEDIA (REAL FILE PICKER UPLOAD FOR PHOTOS & VIDEO) */}
              {accountTab === "media" && (
                <div className="vd-card p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                    <div>
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Portfolio Media &amp; Video
                      </h2>
                      <p className="text-[14px] text-[#778DA9]">
                        Upload event photos and your highlight video directly
                        from your device.
                      </p>
                    </div>
                    <label className="vd-btn-primary h-10 cursor-pointer px-4">
                      <Upload size={15} />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleUploadMediaPhotos}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {mediaItems.map((item) => (
                      <div
                        key={item.id}
                        className="group overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#F8F9F8]"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#E0E1DD]">
                          <img
                            src={item.url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setMediaItems((prev) =>
                                prev.filter((m) => m.id !== item.id),
                              )
                            }
                            className="absolute right-2 top-2 rounded-md bg-white/95 p-1.5 text-[#0D1B2A] shadow-xs transition hover:text-red-600"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="p-3">
                          <p className="truncate text-[14px] font-semibold text-[#0D1B2A]">
                            {item.title}
                          </p>
                          <p className="text-[12px] text-[#778DA9]">
                            {item.type}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Business Video Upload Section */}
                  <div className="vd-card-soft mt-6 p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3">
                        <Video size={20} className="text-[#415A77]" />
                        <div>
                          <p className="text-[15px] font-semibold text-[#0D1B2A]">
                            Business Showcase Video
                          </p>
                          <p className="text-[13px] text-[#778DA9]">
                            {businessVideo
                              ? `Uploaded: ${businessVideo.name} (${businessVideo.size})`
                              : "Upload 1 MP4/MOV business highlight video"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="vd-btn-secondary h-9.5 cursor-pointer px-4">
                          <Upload size={14} />
                          <span>
                            {businessVideo ? "Replace Video" : "Upload Video"}
                          </span>
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={handleUploadMediaVideo}
                          />
                        </label>
                        {businessVideo && (
                          <button
                            type="button"
                            onClick={() => setBusinessVideo(null)}
                            className="vd-btn-secondary h-9.5 px-3"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {businessVideo?.url && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#0D1B2A]">
                        <video
                          src={businessVideo.url}
                          controls
                          className="max-h-64 w-full"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUB-TAB D: BROCHURES (REAL PDF UPLOAD) */}
              {accountTab === "brochures" && (
                <div className="vd-card p-6">
                  <div className="mb-5 border-b border-[#E0E1DD] pb-4">
                    <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                      Digital Brochures &amp; Price Lists
                    </h2>
                    <p className="text-[14px] text-[#778DA9]">
                      Upload PDF brochures and rate cards for prospective
                      clients ({brochures.length} /{" "}
                      {selectedPlanId === "Basic" ? "0 (Gold/Platinum)" : "5"}{" "}
                      uploaded).
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddBrochure}
                    className="vd-card-soft mb-5 space-y-3 p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Brochure title (e.g. Destination Wedding Packages 2027)"
                        value={brochureTitle}
                        onChange={(e) => {
                          setBrochureTitle(e.target.value);
                          setBrochureError("");
                        }}
                        className={`vd-input h-10 px-3 md:col-span-6 ${
                          brochureError ? "is-error" : ""
                        }`}
                      />

                      <label className="vd-btn-secondary h-10 cursor-pointer px-3 md:col-span-3">
                        <Upload size={14} className="shrink-0" />
                        <span className="truncate">
                          {brochureFile ? brochureFile.name : "Choose PDF"}
                        </span>
                        <input
                          ref={brochurePdfInputRef}
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={handleSelectBrochurePdf}
                        />
                      </label>

                      <button
                        type="submit"
                        className="vd-btn-primary h-10 px-4 md:col-span-3"
                      >
                        <Upload size={14} className="shrink-0" /> Upload PDF
                      </button>
                    </div>
                    {brochureFile && (
                      <p className="text-[13px] font-medium text-[#1B263B]">
                        Selected file: {brochureFile.name} ({brochureFile.size})
                      </p>
                    )}
                    {brochureError && (
                      <p className="vd-error-text">{brochureError}</p>
                    )}
                  </form>

                  <div className="divide-y divide-[#E0E1DD]">
                    {brochures.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                            <FileText size={17} />
                          </span>
                          <div>
                            <p className="text-[15px] font-semibold text-[#0D1B2A]">
                              {doc.title}
                            </p>
                            <p className="text-[13px] text-[#778DA9]">
                              {doc.fileName} · {doc.size}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {doc.fileUrl && (
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                            >
                              View PDF
                            </a>
                          )}
                          <span className="vd-badge-accepted rounded px-2.5 py-0.5 text-[12px] font-medium">
                            Published
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setBrochures((prev) =>
                                prev.filter((b) => b.id !== doc.id),
                              )
                            }
                            className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                            aria-label={`Remove ${doc.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* 3. LEADS AND INQUIRY (CLEAN SINGLE REPLY FIELD — NO QUOTE BOX)  */}
          {/* =============================================================== */}
          {activeNav === "leads" && (
            <div className="space-y-4">
              <div className="vd-card grid min-h-[580px] grid-cols-1 overflow-hidden xl:grid-cols-12">
                <div className="flex flex-col border-b border-[#E0E1DD] xl:col-span-5 xl:border-b-0 xl:border-r">
                  <div className="space-y-3 border-b border-[#E0E1DD] p-4">
                    <div className="vd-input-group">
                      <Search size={15} className="shrink-0 text-[#778DA9]" />
                      <input
                        type="text"
                        value={leadSearch}
                        onChange={(e) => setLeadSearch(e.target.value)}
                        placeholder="Search client, event, or city..."
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["All", "Pending", "Viewed", "Accepted", "Rejected"].map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setLeadFilter(st)}
                            className={`rounded-md px-3 py-1 text-[13px] font-medium transition ${
                              leadFilter === st
                                ? "bg-[#0D1B2A] text-white"
                                : "bg-[#E0E1DD]/55 text-[#415A77] hover:bg-[#E0E1DD]"
                            }`}
                          >
                            {st}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="flex-1 divide-y divide-[#E0E1DD] overflow-y-auto">
                    {filteredEnquiries.map((item) => {
                      const active = activeLead?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectLead(item)}
                          className={`block w-full border-l-3 p-4 text-left transition ${
                            active
                              ? "border-l-[#1B263B] bg-[#F4F5F3]"
                              : "border-l-transparent hover:bg-[#F8F9F8]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[15px] font-semibold text-[#0D1B2A]">
                              {item.clientName}
                            </span>
                            <span className="text-[12px] text-[#778DA9]">
                              {item.receivedAt}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] text-[#415A77]">
                            {item.eventType} · {item.city}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[13px] font-medium tabular-nums text-[#778DA9]">
                              {item.eventDate} · {item.budget}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 sm:p-6 xl:col-span-7">
                  {activeLead ? (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                              {activeLead.id}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[activeLead.status]}`}
                            >
                              {activeLead.status}
                            </span>
                          </div>
                          <h2 className="mt-1 break-words text-[21px] font-bold text-[#0D1B2A]">
                            {activeLead.clientName}
                          </h2>
                          <p className="break-words text-[14px] text-[#415A77]">
                            +91 {activeLead.phone} · {activeLead.email}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`tel:+91${digitsOnly(activeLead.phone)}`}
                            className="vd-btn-secondary h-9 px-3.5"
                          >
                            <Phone size={14} /> Call
                          </a>
                          <a
                            href={`https://wa.me/91${digitsOnly(activeLead.phone)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="vd-btn-primary h-9 px-3.5"
                          >
                            <MessageSquare size={14} /> WhatsApp
                          </a>
                        </div>
                      </div>

                      <div className="vd-card-soft grid grid-cols-2 gap-4 p-4 md:grid-cols-4">
                        <div>
                          <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                            Event Date
                          </p>
                          <p className="mt-1 text-[14px] font-semibold tabular-nums">
                            {activeLead.eventDate}
                          </p>
                        </div>
                        <div>
                          <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                            City
                          </p>
                          <p className="mt-1 text-[14px] font-semibold">
                            {activeLead.city}
                          </p>
                        </div>
                        <div>
                          <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                            Guests
                          </p>
                          <p className="mt-1 text-[14px] font-semibold">
                            {activeLead.guests}
                          </p>
                        </div>
                        <div>
                          <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                            Budget
                          </p>
                          <p className="mt-1 text-[14px] font-semibold tabular-nums">
                            {activeLead.budget}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Customer Requirements
                        </p>
                        <p className="mt-1.5 rounded-lg border border-[#E0E1DD] p-4 text-[14px] leading-relaxed text-[#1B263B]">
                          {activeLead.notes}
                        </p>
                      </div>

                      <div>
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Lead Status
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {["Pending", "Viewed", "Accepted", "Rejected"].map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  handleUpdateLeadStatus(activeLead.id, st)
                                }
                                className={`rounded-lg border px-3.5 py-1.5 text-[13.5px] font-medium transition ${
                                  activeLead.status === st
                                    ? "border-[#0D1B2A] bg-[#0D1B2A] text-white"
                                    : "border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                                }`}
                              >
                                {st}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      {activeLead.replies.length > 0 && (
                        <div className="space-y-2">
                          {activeLead.replies.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-lg border border-[#778DA9]/40 bg-[#F4F5F3] p-3.5 text-[14px]"
                            >
                              <p className="text-[#0D1B2A]">{r.text}</p>
                              <span className="mt-1 block text-[12px] text-[#415A77]">
                                Sent {r.timestamp}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Clean Single Response Composer (Small empty Quote box removed) */}
                      <form
                        onSubmit={handleSendInquiryReply}
                        className="vd-card-soft space-y-3 p-4"
                      >
                        <textarea
                          rows={2}
                          value={replyDraft}
                          onChange={(e) => {
                            setReplyDraft(e.target.value);
                            setReplyError("");
                          }}
                          placeholder="Write your response or next steps for this enquiry..."
                          className={`vd-input p-3 ${
                            replyError ? "is-error" : ""
                          }`}
                        />
                        {replyError && (
                          <p className="vd-error-text">{replyError}</p>
                        )}
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="vd-btn-primary h-9.5 px-4"
                          >
                            <Send size={14} /> Send Response
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 4. MEMBERSHIP AND PLANS (BASIC, GOLD & PLATINUM PACKAGES)       */}
          {/* =============================================================== */}
          {activeNav === "plans" && (
            <div className="space-y-5">
              <div className="vd-card p-5">
                <h2 className="text-[20px] font-bold text-[#0D1B2A]">
                  Membership &amp; Plans
                </h2>
                <p className="mt-0.5 text-[14px] text-[#778DA9]">
                  Compare Basic, Gold, and Platinum vendor packages on HarEvent.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {MEMBERSHIP_PLANS.map((plan) => {
                  const isCurrent = selectedPlanId === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`vd-card flex flex-col justify-between p-6 ${
                        isCurrent ? "ring-2 ring-[#1B263B]" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-bold uppercase tracking-wider text-[#415A77]">
                            {plan.id} Tier
                          </span>
                          <span
                            className={`rounded px-2.5 py-0.5 text-[11.5px] font-bold uppercase ${
                              isCurrent
                                ? "bg-[#0D1B2A] text-[#E0E1DD]"
                                : "bg-[#E0E1DD]/70 text-[#415A77]"
                            }`}
                          >
                            {isCurrent ? "Active" : plan.badge}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[20px] font-bold text-[#0D1B2A]">
                          {plan.name}
                        </h3>
                        <p className="mt-1 text-[17px] font-bold text-[#415A77]">
                          {plan.price}
                        </p>
                        <p className="mt-0.5 text-[13px] text-[#778DA9]">
                          {plan.cadence}
                        </p>
                        <p className="mt-3 text-[14px] text-[#415A77]">
                          {plan.summary}
                        </p>

                        <ul className="mt-4 space-y-2.5 border-t border-[#E0E1DD] pt-4 text-[13.5px] leading-relaxed text-[#1B263B]">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <Check
                                size={15}
                                className="mt-0.5 shrink-0 text-[#415A77]"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setToast(`Switched preview to ${plan.name}.`);
                        }}
                        disabled={isCurrent}
                        className={`mt-6 h-10 w-full ${
                          isCurrent
                            ? "rounded-lg border border-[#E0E1DD] bg-[#F4F5F3] text-[14px] font-medium text-[#778DA9]"
                            : "vd-btn-primary"
                        }`}
                      >
                        {isCurrent ? "Current Plan" : `Choose ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 5. BOOKINGS AND CALENDAR (NEXT 3 MONTHS + BOOKING HISTORY)      */}
          {/* =============================================================== */}
          {activeNav === "bookings" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="vd-card p-5 sm:p-6 xl:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Next 3 Months Availability
                      </h2>
                      <p className="text-[13px] text-[#778DA9]">
                        View booked dates and click any date to block or
                        unblock.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {nextThreeMonths.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setActiveMonthKey(m.key)}
                          className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                            activeMonthKey === m.key
                              ? "bg-[#1B263B] text-white"
                              : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                          }`}
                        >
                          {m.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-3 flex flex-wrap gap-4 text-[13px] text-[#415A77]">
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#0D1B2A] bg-[#1B263B]" />
                      Booked Date
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#778DA9] bg-[#E0E1DD]" />
                      Blocked Date
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#E0E1DD] bg-white" />
                      Available
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-[#778DA9] sm:gap-2 sm:text-[12px]">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (d) => (
                        <div key={d} className="py-1">
                          {d}
                        </div>
                      ),
                    )}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
                    {monthGridCells.map((day, idx) => {
                      if (!day)
                        return <div key={`e-${idx}`} className="h-14" />;
                      const info = currentMonthSchedule[day];
                      const state = info?.state || "available";
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            handleCycleCalendarDay(activeMonthMeta.key, day)
                          }
                          className={`vd-cal-day ${
                            state === "booked"
                              ? "is-booked"
                              : state === "blocked"
                                ? "is-blocked"
                                : ""
                          }`}
                        >
                          <span className="text-[13px] font-semibold tabular-nums sm:text-[14px]">
                            {day}
                          </span>
                          {state !== "available" && (
                            <span className="w-full truncate text-[10px] font-medium capitalize sm:text-[11px]">
                              {state}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-5 xl:col-span-4">
                  <form
                    onSubmit={handleBlockSpecificDate}
                    className="vd-card space-y-3 p-5"
                  >
                    <p className="text-[13px] font-bold uppercase tracking-wider text-[#0D1B2A]">
                      Block a Date
                    </p>
                    <input
                      type="date"
                      value={blockDateInput}
                      onChange={(e) => {
                        setBlockDateInput(e.target.value);
                        setBlockError("");
                      }}
                      className={`vd-input h-10 px-3 ${
                        blockError ? "is-error" : ""
                      }`}
                    />
                    <input
                      type="text"
                      placeholder="Reason (optional, e.g. Private event)"
                      value={blockReasonInput}
                      onChange={(e) => setBlockReasonInput(e.target.value)}
                      className="vd-input h-10 px-3"
                    />
                    {blockError && (
                      <p className="vd-error-text">{blockError}</p>
                    )}
                    <button
                      type="submit"
                      className="vd-btn-primary h-10 w-full"
                    >
                      Block Selected Date
                    </button>
                  </form>

                  <div className="vd-card p-5">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Next 3 Months Schedule
                    </p>
                    <div className="mt-3 max-h-[280px] space-y-2.5 overflow-y-auto">
                      {upcomingThreeMonthEvents.map((ev, i) => (
                        <div
                          key={`${ev.monthKey}-${ev.day}-${i}`}
                          className="flex items-start justify-between gap-2 rounded-lg border border-[#E0E1DD] p-3 text-[13px]"
                        >
                          <div>
                            <p className="font-semibold tabular-nums text-[#0D1B2A]">
                              {ev.day} {ev.monthShort}
                            </p>
                            <p className="text-[12.5px] text-[#415A77]">
                              {ev.note}
                            </p>
                          </div>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                              ev.state === "booked"
                                ? "vd-badge-accepted"
                                : "vd-badge-rejected"
                            }`}
                          >
                            {ev.state}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* BOOKING HISTORY SECTION */}
              <section className="vd-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                      <History size={17} />
                    </span>
                    <div>
                      <h2 className="text-[18px] font-bold text-[#0D1B2A]">
                        Booking History
                      </h2>
                      <p className="text-[13px] text-[#778DA9]">
                        Complete record of confirmed, past completed, and
                        cancelled bookings.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {["All", "Confirmed", "Completed", "Cancelled"].map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setBookingHistoryFilter(st)}
                          className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                            bookingHistoryFilter === st
                              ? "bg-[#1B263B] text-white"
                              : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                          }`}
                        >
                          {st}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="divide-y divide-[#E0E1DD]">
                  {filteredBookingHistory.map((bk) => (
                    <div
                      key={bk.id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-[#F8F9F8] sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                            {bk.id}
                          </span>
                          <span className="text-[15px] font-bold text-[#0D1B2A]">
                            {bk.clientName}
                          </span>
                          <span
                            className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${BOOKING_HISTORY_BADGE[bk.status]}`}
                          >
                            {bk.status}
                          </span>
                        </div>
                        <p className="text-[14px] text-[#415A77]">
                          {bk.eventType} · {bk.city} ·{" "}
                          <span className="font-medium tabular-nums text-[#0D1B2A]">
                            {bk.eventDate}
                          </span>
                        </p>
                        <p className="text-[13px] text-[#778DA9]">{bk.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* =============================================================== */}
          {/* 6. ANALYTICS                                                    */}
          {/* =============================================================== */}
          {activeNav === "analytics" && (
            <div className="space-y-6">
              <div className="vd-kpi-grid">
                {[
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
                  {
                    label: "Avg. Reply Time",
                    val: account.typicalResponseTime,
                    sub: "Profile response target",
                  },
                ].map((m) => (
                  <div key={m.label} className="vd-kpi-cell">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                      {m.label}
                    </p>
                    <p className="mt-1.5 text-[22px] font-bold tabular-nums text-[#0D1B2A]">
                      {m.val}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#415A77]">{m.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="vd-card p-6 xl:col-span-7">
                  <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                    Monthly Profile Visibility
                  </h3>
                  <p className="mt-0.5 text-[14px] text-[#778DA9]">
                    Baseline activity overview ready to connect to live
                    analytics.
                  </p>

                  <div className="mt-8 flex h-44 items-end justify-between gap-3 border-b border-[#E0E1DD] pb-3">
                    {[
                      { m: "Jul", h: 32 },
                      { m: "Aug", h: 45 },
                      { m: "Sep", h: 52 },
                      { m: "Oct", h: 68 },
                      { m: "Nov", h: 82 },
                      { m: "Dec", h: 95 },
                    ].map((bar) => (
                      <div
                        key={bar.m}
                        className="flex flex-1 flex-col items-center gap-2"
                      >
                        <div className="flex h-36 w-full max-w-[44px] items-end rounded-t-md bg-[#E0E1DD]/50">
                          <div
                            className="w-full rounded-t-md bg-[#415A77]"
                            style={{ height: `${bar.h}%` }}
                          />
                        </div>
                        <span className="text-[13px] font-medium text-[#415A77]">
                          {bar.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="vd-card p-6 xl:col-span-5">
                  <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                    Top Viewed Services
                  </h3>
                  <div className="mt-4 space-y-3.5">
                    {visibleCustomerServices.map((srv, idx) => (
                      <div key={srv.id} className="space-y-1.5">
                        <div className="flex justify-between text-[14px]">
                          <span className="font-medium text-[#0D1B2A]">
                            {srv.name}
                          </span>
                          <span className="tabular-nums text-[#415A77]">
                            {Math.max(85 - idx * 18, 22)}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#E0E1DD]">
                          <div
                            className="h-full rounded-full bg-[#1B263B]"
                            style={{
                              width: `${Math.max(85 - idx * 18, 22)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 7. AD MANAGEMENT                                                */}
          {/* =============================================================== */}
          {activeNav === "ads" &&
            (() => {
              const activeCount = campaigns.filter(
                (c) => c.status === "Active",
              ).length;
              const totalSpent = campaigns.reduce((sum, c) => sum + c.spent, 0);
              const totalImpressions = campaigns.reduce(
                (sum, c) => sum + c.impressions,
                0,
              );
              const totalClicks = campaigns.reduce(
                (sum, c) => sum + c.clicks,
                0,
              );
              const overallCtr = totalImpressions
                ? ((totalClicks / totalImpressions) * 100).toFixed(2)
                : "0.00";

              return (
                <div className="space-y-6">
                  <div className="vd-kpi-grid">
                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Active Campaigns
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        {activeCount}
                        <span className="ml-1 text-[14px] font-normal text-[#778DA9]">
                          / {campaigns.length}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        Currently running promotions
                      </p>
                    </div>

                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Total Spent
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        ₹{totalSpent.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        Across all campaigns
                      </p>
                    </div>

                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Click-Through Rate (CTR)
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        {overallCtr}%
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        {totalClicks.toLocaleString("en-IN")} total ad clicks
                      </p>
                    </div>

                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Total Impressions
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        {totalImpressions.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        City &amp; category views
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleCreateAd}
                    className="vd-card space-y-2 p-5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Campaign title (e.g. Festive Decor Boost)"
                        value={newAdForm.name}
                        onChange={(e) => {
                          setNewAdForm({ ...newAdForm, name: e.target.value });
                          setAdErrors((err) => ({ ...err, name: "" }));
                        }}
                        className={`vd-input h-10 px-3 sm:col-span-2 xl:col-span-4 ${
                          adErrors.name ? "is-error" : ""
                        }`}
                      />
                      <select
                        value={newAdForm.placement}
                        onChange={(e) =>
                          setNewAdForm({
                            ...newAdForm,
                            placement: e.target.value,
                          })
                        }
                        className="vd-input h-10 px-3 xl:col-span-3"
                      >
                        <option>Category Top Slot</option>
                        <option>City Search Banner</option>
                        <option>Home Featured Vendor</option>
                      </select>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Budget ₹ (min 500)"
                        value={newAdForm.budget}
                        onChange={(e) => {
                          setNewAdForm({
                            ...newAdForm,
                            budget: digitsOnly(e.target.value),
                          });
                          setAdErrors((err) => ({ ...err, budget: "" }));
                        }}
                        className={`vd-input h-10 px-3 tabular-nums xl:col-span-2 ${
                          adErrors.budget ? "is-error" : ""
                        }`}
                      />
                      <select
                        value={newAdForm.days}
                        onChange={(e) =>
                          setNewAdForm({ ...newAdForm, days: e.target.value })
                        }
                        className="vd-input h-10 px-3 xl:col-span-1"
                      >
                        <option value="7">7d</option>
                        <option value="15">15d</option>
                        <option value="30">30d</option>
                      </select>
                      <button
                        type="submit"
                        className="vd-btn-primary h-10 px-4 xl:col-span-2"
                      >
                        <Plus size={15} /> Launch Ad
                      </button>
                    </div>
                    {(adErrors.name || adErrors.budget) && (
                      <p className="vd-error-text">
                        {adErrors.name || adErrors.budget}
                      </p>
                    )}
                  </form>

                  <div className="vd-card overflow-hidden">
                    <div className="border-b border-[#E0E1DD] px-5 py-4">
                      <h2 className="text-[18px] font-bold text-[#0D1B2A]">
                        Campaign Runnings
                      </h2>
                      <p className="text-[13px] text-[#778DA9]">
                        Live spend, impressions, clicks, and CTR for every ad
                        campaign.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {campaigns.map((ad) => {
                        const ctr = ad.impressions
                          ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                          : "0.00";
                        const spendPercent = Math.min(
                          Math.round((ad.spent / Math.max(ad.budget, 1)) * 100),
                          100,
                        );

                        return (
                          <div key={ad.id} className="space-y-4 p-5">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                              <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                                    {ad.name}
                                  </h3>
                                  <span
                                    className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${
                                      ad.status === "Active"
                                        ? "vd-badge-accepted"
                                        : "vd-badge-rejected"
                                    }`}
                                  >
                                    {ad.status}
                                  </span>
                                </div>
                                <p className="mt-1 text-[13px] text-[#415A77]">
                                  {ad.placement} · {ad.duration} ·{" "}
                                  <span className="font-medium text-[#0D1B2A]">
                                    {ad.daysRemaining} days left
                                  </span>
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  setCampaigns((prev) =>
                                    prev.map((c) =>
                                      c.id === ad.id
                                        ? {
                                            ...c,
                                            status:
                                              c.status === "Active"
                                                ? "Paused"
                                                : "Active",
                                          }
                                        : c,
                                    ),
                                  )
                                }
                                className="vd-btn-secondary h-9 shrink-0 px-3.5"
                              >
                                {ad.status === "Active"
                                  ? "Pause Campaign"
                                  : "Resume Campaign"}
                              </button>
                            </div>

                            <div className="vd-card-soft grid grid-cols-2 gap-4 p-4 md:grid-cols-3 xl:grid-cols-5">
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Budget
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  ₹{ad.budget.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Total Spent
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  ₹{ad.spent.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Impressions
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  {ad.impressions.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Clicks
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  {ad.clicks.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  CTR
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#415A77]">
                                  {ctr}%
                                </p>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-[13px] text-[#778DA9]">
                                <span>Budget utilization</span>
                                <span className="font-medium tabular-nums text-[#1B263B]">
                                  {spendPercent}% spent
                                </span>
                              </div>
                              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E0E1DD]">
                                <div
                                  className="h-full rounded-full bg-[#415A77]"
                                  style={{ width: `${spendPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

          {/* =============================================================== */}
          {/* 8. SETTINGS (NOTIFICATIONS + PRIVACY + CHANGE PASSWORD + LOGOUT)*/}
          {/* =============================================================== */}
          {activeNav === "settings" && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-7">
                {/* Privacy Settings */}
                <div className="vd-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Privacy Settings
                      </h2>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Control which contact details customers can view on your
                        public HarEvent profile.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 divide-y divide-[#E0E1DD]">
                    {[
                      {
                        key: "showWhatsapp",
                        title: "WhatsApp Number",
                        value: account.whatsapp,
                        desc: "Allow customers to see your WhatsApp number and start direct chats.",
                      },
                      {
                        key: "showPhone",
                        title: "Phone / Contact Number",
                        value: account.mobile,
                        desc: "Show your 10-digit contact number on your public vendor page.",
                      },
                      {
                        key: "showEmail",
                        title: "Email Address",
                        value: account.email,
                        desc: "Display your business email ID for direct client enquiries.",
                      },
                      {
                        key: "showWebsite",
                        title: "Business Website",
                        value: account.website || "Not added",
                        desc: "Show your external business website link to customers.",
                      },
                    ].map((item) => {
                      const enabled = privacy[item.key];
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 py-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold text-[#0D1B2A]">
                                {item.title}
                              </p>
                              <span
                                className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                                  enabled
                                    ? "vd-badge-accepted"
                                    : "vd-badge-rejected"
                                }`}
                              >
                                {enabled ? "Visible" : "Hidden"}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[13px] font-medium text-[#415A77]">
                              {item.value}
                            </p>
                            <p className="text-[13px] text-[#778DA9]">
                              {item.desc}
                            </p>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={`Toggle ${item.title} visibility`}
                            onClick={() => {
                              setPrivacy((prev) => ({
                                ...prev,
                                [item.key]: !prev[item.key],
                              }));
                              setToast(
                                `${item.title} ${enabled ? "hidden from" : "enabled on"} your public profile.`,
                              );
                            }}
                            className={`vd-toggle ${enabled ? "is-on" : ""}`}
                          >
                            <span className="vd-toggle-thumb" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inbox Notification Preferences */}
                <div className="vd-card p-6">
                  <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                    Inbox &amp; Notification Preferences
                  </h2>
                  <p className="mt-0.5 text-[14px] text-[#778DA9]">
                    Choose which notifications appear in your vendor inbox and
                    alerts.
                  </p>

                  <div className="mt-5 divide-y divide-[#E0E1DD]">
                    {[
                      {
                        key: "newEnquiries",
                        title: "New Customer Enquiries",
                        desc: "Instant alert when a customer sends an enquiry or quote request.",
                      },
                      {
                        key: "bookingUpdates",
                        title: "Booking Confirmations & Reminders",
                        desc: "Alerts for confirmed booking dates and upcoming 3-month holds.",
                      },
                      {
                        key: "scheduleChanges",
                        title: "Date Blocks & Profile Change Updates",
                        desc: "Notifications when calendar dates or profile details are changed.",
                      },
                      {
                        key: "membershipAlerts",
                        title: "Membership & Plan Updates",
                        desc: "Plan renewals, quota alerts, and package status notices.",
                      },
                      {
                        key: "adAlerts",
                        title: "Ad Management Activity",
                        desc: "Campaign status updates and weekly impression summaries.",
                      },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center justify-between gap-4 py-4"
                      >
                        <div>
                          <p className="text-[15px] font-semibold text-[#0D1B2A]">
                            {item.title}
                          </p>
                          <p className="text-[13px] text-[#778DA9]">
                            {item.desc}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifications[item.key]}
                          onChange={() => {
                            setNotifications((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }));
                            setToast("Notification preference updated.");
                          }}
                          className="h-4 w-4 shrink-0 rounded accent-[#1B263B]"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6 xl:col-span-5">
                <form
                  onSubmit={handlePasswordUpdate}
                  className="vd-card space-y-3.5 p-6"
                  noValidate
                >
                  <div className="flex items-center gap-2">
                    <KeyRound size={17} className="text-[#415A77]" />
                    <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                      Change Password
                    </h3>
                  </div>

                  <div>
                    <input
                      type="password"
                      placeholder="Current password"
                      value={passwordForm.current}
                      onChange={(e) => {
                        setPasswordForm({
                          ...passwordForm,
                          current: e.target.value,
                        });
                        setPasswordErrors((err) => ({ ...err, current: "" }));
                      }}
                      className={`vd-input h-10 px-3 ${
                        passwordErrors.current ? "is-error" : ""
                      }`}
                    />
                    {passwordErrors.current && (
                      <p className="vd-error-text">{passwordErrors.current}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="password"
                      placeholder="New password (min 8 characters)"
                      value={passwordForm.next}
                      onChange={(e) => {
                        setPasswordForm({
                          ...passwordForm,
                          next: e.target.value,
                        });
                        setPasswordErrors((err) => ({ ...err, next: "" }));
                      }}
                      className={`vd-input h-10 px-3 ${
                        passwordErrors.next ? "is-error" : ""
                      }`}
                    />
                    {passwordErrors.next && (
                      <p className="vd-error-text">{passwordErrors.next}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={passwordForm.confirm}
                      onChange={(e) => {
                        setPasswordForm({
                          ...passwordForm,
                          confirm: e.target.value,
                        });
                        setPasswordErrors((err) => ({ ...err, confirm: "" }));
                      }}
                      className={`vd-input h-10 px-3 ${
                        passwordErrors.confirm ? "is-error" : ""
                      }`}
                    />
                    {passwordErrors.confirm && (
                      <p className="vd-error-text">{passwordErrors.confirm}</p>
                    )}
                  </div>

                  <button type="submit" className="vd-btn-primary h-10 w-full">
                    Update Password
                  </button>
                </form>

                <div className="vd-card p-6">
                  <div className="flex items-center gap-2">
                    <UserCheck size={17} className="text-[#415A77]" />
                    <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                      Account Session
                    </h3>
                  </div>
                  <p className="mt-1 text-[14px] text-[#778DA9]">
                    Sign out of the HarEvent Vendor Panel on this browser.
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="vd-btn-slate mt-4 h-10 w-full"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
