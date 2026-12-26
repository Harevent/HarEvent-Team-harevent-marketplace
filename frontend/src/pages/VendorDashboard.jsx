import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  Headphones,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  Store,
  X,
  ShieldCheck,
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
import { VendorDashboardContext } from "../components/vendor-dashboard/VendorDashboardContext";
import DashboardHome from "../components/vendor-dashboard/DashboardHome.jsx";
import AccountSection from "../components/vendor-dashboard/AccountSection.jsx";
import LeadsSection from "../components/vendor-dashboard/LeadsSection.jsx";
import PlansSection from "../components/vendor-dashboard/PlansSection.jsx";
import BookingsSection from "../components/vendor-dashboard/BookingsSection.jsx";
import AnalyticsSection from "../components/vendor-dashboard/AnalyticsSection.jsx";
import AdsSection from "../components/vendor-dashboard/AdsSection.jsx";
import SettingsSection from "../components/vendor-dashboard/SettingsSection.jsx";
import {
  getVendorDashboard,
  submitVendorProfileChange,
<<<<<<< HEAD
=======
  updateVendorPublicDetails,
>>>>>>> origin/deployment
  getVendorProfileChangeStatus,
  uploadVendorProfilePhoto,
  deleteVendorProfilePhoto,
  uploadVendorDocument,
  getVendorDocumentView,
  deleteVendorDocument,
  uploadVendorPortfolioMedia,
  getMyPortfolioMedia,
  deleteMyPortfolioMedia,
  uploadVendorBrochure,
  getMyBrochures,
  getMyBrochurePdf,
  deleteMyBrochure,
  getVendorCategories,
  getOnboardingServices,
  updateOnboardingServices,
  getMyVendorServices,
  updateMyVendorServices,
  getMyVendorPackages,
  createMyVendorPackage,
  updateMyVendorPackage,
  deleteMyVendorPackage,
  updateMyVendorPackagePublish,
  saveVendorOnboardingDraft,
  submitVendorOnboarding,
  getMyVendorEnquiries,
  updateMyVendorEnquiry,
  getVendorEnquiries,
  updateVendorEnquiryStatus,
  getMyVendorProfileViews,
  acknowledgeMyVendorProfileViews,
  getMyVendorCalendarAvailability,
  createMyVendorBlockedDate,
  deleteMyVendorBlockedDate,
<<<<<<< HEAD
=======
  updateVendorResponseTime,
>>>>>>> origin/deployment
} from "../services/api";
import {
  getAllIndianStates,
  getDistrictsByState,
  searchIndianSubdistricts,
  resolveIndianSubdistrict,
} from "../data/cities";
import {
  ACCOUNT_SUB_ITEMS,
  BOOKING_HISTORY_BADGE,
  CalendarIcon,
  Crown,
  INITIAL_ACCOUNT,
  INITIAL_AD_FORM,
  INITIAL_DOCUMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PASSWORD_FORM,
  INITIAL_PACKAGE_FORM,
  INITIAL_PRIVACY,
  INITIAL_REMINDER_DRAFT,
  LEAD_SUB_ITEMS,
  MEMBERSHIP_PLANS,
  NAV_GROUPS,
  PAGE_TITLES,
  PRO_TIPS,
  STATUS_BADGE_CLASS,
  SUPPORT_INFO,
} from "../data/vendorDashboardData";
import {
  getMonthGrid,
  getNextThreeMonths,
  readAvailabilityMap,
  writeAvailabilityMap,
} from "../data/vendorAvailability";
import hotToast from "react-hot-toast";

/**
 * VendorDashboard
 * ---------------------------------------------------------------------------
 * Minimal executive studio using the 5-color palette:
 * #0D1B2A, #1B263B, #415A77, #778DA9, #E0E1DD.
 * Font scale matches all HarEvent pages (14px–16px body, 18px–28px headings).
 */
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
const DASHBOARD_SECTION_SLUGS = {
  dashboard: "dashboard",
  account: "account",
  leads: "enquiry",
  bookings: "bookings",
  plans: "plans",
  analytics: "analytics",
  ads: "ads",
  settings: "settings",
};

const DASHBOARD_SUBTAB_SLUGS = {
  account: {
    details: "details",
    services: "services",
    packages: "packages",
    media: "media",
    brochures: "brochures",
  },
  leads: {
    enquiries: "enquiry",
    views: "views",
  },
};

const DASHBOARD_DEFAULT_SUBTABS = {
  account: "details",
  leads: "enquiries",
};

const DASHBOARD_SLUG_TARGETS = {
  dashboard: { nav: "dashboard", sub: null },
  account: { nav: "account", sub: "details" },
  details: { nav: "account", sub: "details" },
  services: { nav: "account", sub: "services" },
  packages: { nav: "account", sub: "packages" },
  media: { nav: "account", sub: "media" },
  brochures: { nav: "account", sub: "brochures" },
  leads: { nav: "leads", sub: "enquiries" },
  enquiry: { nav: "leads", sub: "enquiries" },
  enquiries: { nav: "leads", sub: "enquiries" },
  views: { nav: "leads", sub: "views" },
  "profile-view": { nav: "leads", sub: "views" },
  bookings: { nav: "bookings", sub: null },
  plans: { nav: "plans", sub: null },
  analytics: { nav: "analytics", sub: null },
  ads: { nav: "ads", sub: null },
  settings: { nav: "settings", sub: null },
};

function getDashboardPath(navId, subTab) {
  if (navId === "dashboard") return "/vendor-dashboard";

  const sub = subTab || DASHBOARD_DEFAULT_SUBTABS[navId];
  const slug =
    DASHBOARD_SUBTAB_SLUGS[navId]?.[sub] || DASHBOARD_SECTION_SLUGS[navId];

  return `/vendor-dashboard/${slug}`;
}
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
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
function getRelativeEnquiryTime(date) {
  if (!date) return "";

  const now = new Date();
  const received = new Date(date);

  if (Number.isNaN(received.getTime())) return "";

  const diffMs = Math.max(0, now - received);
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return received.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function VendorDashboard() {
  const navigate = useNavigate();
  const { tab: dashboardTab } = useParams();
  const brochurePdfInputRef = useRef(null);

  const nextThreeMonths = useMemo(() => getNextThreeMonths(), []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("vd-scrollbar-hidden");
    return () => root.classList.remove("vd-scrollbar-hidden");
  }, []);

  // Navigation & UI state
  const [activeNav, setActiveNav] = useState("dashboard");
  const [accountTab, setAccountTab] = useState("details");
  const [accountMenuOpen, setAccountMenuOpen] = useState(true);
  const [leadTab, setLeadTab] = useState("enquiries");
  const [leadMenuOpen, setLeadMenuOpen] = useState(true);
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
  // Keep the active panel in sync with the URL (/vendor-dashboard/:tab).
  useEffect(() => {
    const target = DASHBOARD_SLUG_TARGETS[dashboardTab];

    if (!target) {
      if (dashboardTab) {
        navigate("/vendor-dashboard", { replace: true });
      } else {
        setActiveNav("dashboard");
      }
      return;
    }

    setActiveNav(target.nav);

    if (target.nav === "account") {
      setAccountMenuOpen(true);
      if (target.sub) setAccountTab(target.sub);
    } else if (target.nav === "leads") {
      setLeadMenuOpen(true);
      if (target.sub) setLeadTab(target.sub);
    }
  }, [dashboardTab, navigate]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const notifMenuRef = useRef(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Dashboard Reminders
  const [reminders, setReminders] = useState([]);
  const [reminderDraft, setReminderDraft] = useState(INITIAL_REMINDER_DRAFT);
  const [reminderError, setReminderError] = useState("");

  // Account Manage — Details, Photo, Structured Address, Contact Channels & Documents

  const [account, setAccount] = useState(INITIAL_ACCOUNT);
<<<<<<< HEAD
=======
  const [originalVendorProfile, setOriginalVendorProfile] = useState(null);
>>>>>>> origin/deployment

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
<<<<<<< HEAD

  // Load vendor profile from backend
  useEffect(() => {
    let isMounted = true;

=======
  const [isVendorApproved, setIsVendorApproved] = useState(false);

  // Load vendor profile from backend
  // Load vendor profile from backend
  useEffect(() => {
    let isMounted = true;
>>>>>>> origin/deployment
    const loadVendorDashboard = async () => {
      try {
        setProfileLoading(true);
        setProfileError("");

        const response = await getVendorDashboard();
<<<<<<< HEAD
=======
        console.log("DASHBOARD RESPONSE TIME CHECK:", {
          vendorId: response.data.vendor?._id,
          vendorValue: response.data.vendor?.typicalResponseTime,
          profileValue: response.data.profile?.typicalResponseTime,
          onboardingValue: response.data.onboarding?.typicalResponseTime,
        });
>>>>>>> origin/deployment

        if (!response?.success || !response?.data?.profile) {
          throw new Error(
            response?.message || "Unable to load vendor profile.",
          );
        }

        const profile = response.data.profile;
<<<<<<< HEAD
=======
        const onboarding = response.data.onboarding;
        if (response.data.vendor?.approvalStatus === "approved") {
          setOriginalVendorProfile({
            businessName: profile.businessName || "",
            ownerName: profile.ownerName || "",
            whatsapp: profile.whatsapp || "",
            addressLine: profile.addressLine || "",
            addressCity: profile.addressCity || profile.city || "",
            cityCode: profile.cityCode || "",
            district: profile.district || "",
            districtCode: profile.districtCode || "",
            state: profile.state || "",
            pincode: profile.pincode || "",
            cities: Array.isArray(profile.serviceCities)
              ? profile.serviceCities
              : [],
            startingPrice: Number(profile.startingPrice || 0),
            experienceYears: profile.experienceYears || "",
            typicalResponseTime:
              response.data.vendor?.typicalResponseTime ||
              onboarding?.typicalResponseTime ||
              "Within 6 hours",
          });
        }
>>>>>>> origin/deployment

        const backendDocuments =
          profile.documents ||
          response.data.vendor?.documents ||
          response.data.onboarding?.documents ||
          {};

        if (isMounted) {
          setDocuments(
            INITIAL_DOCUMENTS.map((document) => {
              const backendDoc = backendDocuments[document.documentType] || {};

              return {
                ...document,
                fileName: backendDoc.originalName || "",
                status: backendDoc.publicId
                  ? "Uploaded"
                  : document.mandatory
                    ? "Required"
                    : "Optional",
                fileUrl: backendDoc.secureUrl || "",
                verificationStatus: backendDoc.status || "not_submitted",
              };
            }),
          );
        }
        // Determine if the vendor is in onboarding mode (no vendor profile yet)
<<<<<<< HEAD
        const onboarding = response.data.onboarding;
=======
>>>>>>> origin/deployment

        const onboardingMode = !response.data.vendor && Boolean(onboarding);

        setIsOnboarding(onboardingMode);
<<<<<<< HEAD
=======
        setIsVendorApproved(
          response.data.vendor?.approvalStatus === "approved" &&
            response.data.vendor?.isActive === true,
        );
        let loadedProfileChangeStatus = null;
        // Load pending profile-change review status for approved vendors.
        if (
          response.data.vendor?.approvalStatus === "approved" &&
          response.data.vendor?.isActive === true
        ) {
          try {
            const statusResponse = await getVendorProfileChangeStatus();

            if (isMounted) {
              loadedProfileChangeStatus = statusResponse?.success
                ? statusResponse.data
                : null;

              setProfileChangeStatus(loadedProfileChangeStatus);
            }
          } catch (error) {
            console.error("Failed to load profile change status:", error);

            if (isMounted) {
              setProfileChangeStatus(null);
            }
          }
        } else {
          setProfileChangeStatus(null);
        }
>>>>>>> origin/deployment
        if (onboardingMode) {
          const isPending = onboarding.status === "pending";

          setIsVerificationSubmitted(isPending);
          setIsAccountDetailsSaved(isPending);
        }

        // Populate Account & Business Details from backend data.
        const contactDigits = String(profile.contactNumber || "")
          .replace(/\D/g, "")
          .slice(-10);

        setAccount((prev) => ({
          ...prev,

          // Basic business details
          vendorId: profile.vendorId || "",
          businessName: profile.businessName || "",
          ownerName: profile.ownerName || "",
          category: profile.category || "",
          subcategories: Array.isArray(profile.subcategories)
            ? profile.subcategories
            : [],

          // Contact details
          mobile: contactDigits,
          whatsapp: String(profile.whatsapp || contactDigits)
            .replace(/\D/g, "")
            .slice(-10),
          email: profile.email || profile.contactEmail || "",

          // Location details
          addressLine: profile.addressLine || "",
          addressCity: profile.addressCity || profile.city || "",
          district: profile.district || "",
          state: profile.state || "",
          pincode: profile.pincode || "",
          cities: Array.isArray(profile.serviceCities)
            ? profile.serviceCities
            : [],

          // Onboarding information
<<<<<<< HEAD
          profilePhoto: profile.profilePhoto || "",
          typicalResponseTime:
            onboarding?.typicalResponseTime || "Within 6 hours",

=======
          approvalStatus:
            response.data.vendor?.approvalStatus ||
            onboarding?.status ||
            "pending",

          hasPendingProfileChanges:
            loadedProfileChangeStatus?.status === "pending",

          profilePhoto:
            typeof profile.profilePhoto === "string"
              ? profile.profilePhoto
              : profile.profilePhoto?.secureUrl || "",

          typicalResponseTime:
            response.data.vendor?.typicalResponseTime ||
            profile.typicalResponseTime ||
            onboarding?.typicalResponseTime ||
            "Within 6 hours",
>>>>>>> origin/deployment
          // Fields not yet supplied by the backend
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

        // Load saved packages for the authenticated vendor account.
        try {
          setPackagesLoading(true);

          const packageResponse = await getMyVendorPackages();

          if (!isMounted) return;

          if (packageResponse?.success && Array.isArray(packageResponse.data)) {
            setPackages(
              packageResponse.data.map((pkg) => ({
                ...pkg,
                id: pkg._id || pkg.id,
              })),
            );
          } else {
            setPackages([]);
          }
        } catch (packageError) {
          console.error("Failed to load vendor packages:", packageError);

          if (isMounted) {
            setPackages([]);
          }
        } finally {
          if (isMounted) {
            setPackagesLoading(false);
          }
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

  // Load real enquiries for the authenticated vendor
  useEffect(() => {
<<<<<<< HEAD
=======
    if (!isVendorApproved) {
      setEnquiries([]);
      setSelectedLeadId(null);
      setEnquiriesLoading(false);
      setEnquiriesError("");
      return;
    }

>>>>>>> origin/deployment
    let isMounted = true;

    const loadVendorEnquiries = async () => {
      try {
        setEnquiriesLoading(true);
        setEnquiriesError("");

        const response = await getVendorEnquiries();

        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load enquiries.");
        }

        const formattedEnquiries = response.data.map((item) => ({
          id: item._id,
          enquiryNumber: item.enquiryNumber || "Enquiry",
          clientName: item.customerNameSnapshot || "Customer",
          phone: item.customerPhoneSnapshot || "",
          email: item.email || "Not provided",

          eventDate: item.eventDate
            ? new Date(item.eventDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "Not specified",

          city: item.eventLocation || "Not specified",

          guests:
            item.guestCount != null
              ? `${Number(item.guestCount).toLocaleString("en-IN")} guests`
              : "Not specified",

          budget:
            item.budget != null
              ? new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                }).format(item.budget)
              : "Not specified",

          status: item.status?.charAt(0).toUpperCase() + item.status?.slice(1),
          receivedAt: getRelativeEnquiryTime(item.createdAt),
          notes: item.message || "No additional requirements provided.",
          replies: [],
        }));

        if (isMounted) {
          setEnquiries(formattedEnquiries);
          setSelectedLeadId(formattedEnquiries[0]?.id || null);
        }
      } catch (error) {
        console.error("Failed to load vendor enquiries:", error);

        if (isMounted) {
          setEnquiriesError(error.message || "Unable to load enquiries.");
        }
      } finally {
        if (isMounted) {
          setEnquiriesLoading(false);
        }
      }
    };

    loadVendorEnquiries();

    return () => {
      isMounted = false;
    };
<<<<<<< HEAD
  }, []);

  // Load real vendor profile views from MongoDB
  useEffect(() => {
=======
  }, [isVendorApproved]);

  // Load real vendor profile views from MongoDB
  useEffect(() => {
    if (!isVendorApproved) {
      setProfileViews([]);
      setProfileViewsLoading(false);
      setProfileViewsError("");
      return;
    }

>>>>>>> origin/deployment
    let isMounted = true;

    const loadProfileViews = async () => {
      try {
        setProfileViewsLoading(true);
        setProfileViewsError("");

        const response = await getMyVendorProfileViews();

        if (!response?.success || !Array.isArray(response.data?.views)) {
          throw new Error(response?.message || "Unable to load profile views.");
        }

        if (!isMounted) return;

        const views = response.data.views;
        setProfileViews(views);

        const pendingViewIds = views
          .filter((view) => !view.countedInTotal)
          .map((view) => view.id)
          .filter(Boolean);

        if (pendingViewIds.length > 0) {
          try {
            await acknowledgeMyVendorProfileViews(pendingViewIds);
          } catch (acknowledgeError) {
            console.error(
              "Failed to acknowledge profile views:",
              acknowledgeError,
            );
          }
        }
      } catch (error) {
        console.error("Failed to load vendor profile views:", error);

        if (isMounted) {
          setProfileViewsError(
            error.message || "Unable to load profile views.",
          );
        }
      } finally {
        if (isMounted) {
          setProfileViewsLoading(false);
        }
      }
    };

    loadProfileViews();

    return () => {
      isMounted = false;
    };
<<<<<<< HEAD
  }, []);

  // Load real vendor profile views from MongoDB
  useEffect(() => {
=======
  }, [isVendorApproved]);

  // Load real vendor profile views only after admin approval.
  useEffect(() => {
    if (!isVendorApproved) {
      setProfileViews([]);
      setProfileViewsLoading(false);
      setProfileViewsError("");
      return;
    }

>>>>>>> origin/deployment
    let isMounted = true;

    const loadProfileViews = async () => {
      try {
        setProfileViewsLoading(true);
        setProfileViewsError("");

        const response = await getMyVendorProfileViews();

        if (!response?.success || !Array.isArray(response.data?.views)) {
          throw new Error(response?.message || "Unable to load profile views.");
        }

        if (!isMounted) return;

        const views = response.data.views;

        // Display the records returned by MongoDB.
        setProfileViews(views);

        // Acknowledge pending customers after retrieving them.
        const pendingViewIds = views
          .filter((view) => !view.countedInTotal)
          .map((view) => view.id)
          .filter(Boolean);

        if (pendingViewIds.length > 0) {
          try {
            await acknowledgeMyVendorProfileViews(pendingViewIds);
          } catch (acknowledgeError) {
            console.error(
              "Failed to acknowledge profile views:",
              acknowledgeError,
            );
          }
        }
      } catch (error) {
        console.error("Failed to load vendor profile views:", error);

        if (isMounted) {
          setProfileViewsError(
            error.message || "Unable to load profile views.",
          );
        }
      } finally {
        if (isMounted) {
          setProfileViewsLoading(false);
        }
      }
    };

    loadProfileViews();

    return () => {
      isMounted = false;
    };
<<<<<<< HEAD
  }, []);
=======
  }, [isVendorApproved]);
>>>>>>> origin/deployment
  async function handleDeleteDocument(doc) {
    if (!doc?.documentType) return;

    try {
      await deleteVendorDocument(doc.documentType);

      setDocuments((previousDocuments) =>
        previousDocuments.map((document) =>
          document.documentType === doc.documentType
            ? {
                ...document,
                fileName: "",
                fileUrl: "",
                status: document.mandatory ? "Required" : "Optional",
              }
            : document,
        ),
      );

      hotToast.success("Business document deleted successfully!", {
        duration: 5000,
      });
    } catch (error) {
      console.error("Delete vendor document failed:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to delete document. Please try again.",
        {
          duration: 5000,
        },
      );
    }
  }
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

<<<<<<< HEAD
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

=======
>>>>>>> origin/deployment
  const [accountErrors, setAccountErrors] = useState({});
  const [locationLoading, setLocationLoading] = useState(false);
  const [availableStates, setAvailableStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [availableSubdistricts, setAvailableSubdistricts] = useState([]);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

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
  const [documents, setDocuments] = useState([]);

  const [isAccountDetailsSaved, setIsAccountDetailsSaved] = useState(false);
  const [isVerificationSubmitted, setIsVerificationSubmitted] = useState(false);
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
  const [packages, setPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [packagesSaving, setPackagesSaving] = useState(false);
  const [packageForm, setPackageForm] = useState(INITIAL_PACKAGE_FORM);
  const [editingPackageId, setEditingPackageId] = useState(null);
  const [packageErrors, setPackageErrors] = useState({});

  // Account Manage — Media (Real Photo + Video Upload) & Brochures (Real PDF Upload)
  const [mediaItems, setMediaItems] = useState([]);
  const [businessVideo, setBusinessVideo] = useState(null);
  const [brochures, setBrochures] = useState([]);
  const [brochureTitle, setBrochureTitle] = useState("");
  const [brochureFile, setBrochureFile] = useState(null);
  const [brochureError, setBrochureError] = useState("");

  // Leads & Inquiry
  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(true);
  const [enquiriesError, setEnquiriesError] = useState("");

  // Analytics — Vendor Profile Views
  const [profileViews, setProfileViews] = useState([]);
  const [profileViewsLoading, setProfileViewsLoading] = useState(true);
  const [profileViewsError, setProfileViewsError] = useState("");

  const [leadFilter, setLeadFilter] = useState("All");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [replyError, setReplyError] = useState("");

  // Membership Plans (Basic, Gold, Platinum)
  const [selectedPlanId, setSelectedPlanId] = useState("Basic");

  // Bookings & 3-Month Calendar + Booking History
  const [activeMonthKey, setActiveMonthKey] = useState(nextThreeMonths[0].key);
  const [calendarMap, setCalendarMap] = useState(() =>
    readAvailabilityMap(nextThreeMonths),
  );
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [blockDateInput, setBlockDateInput] = useState("");
  const [blockStatus, setBlockStatus] = useState("blocked");
  const [blockReasonInput, setBlockReasonInput] = useState("");
  const [blockError, setBlockError] = useState("");
  const [bookingHistoryFilter, setBookingHistoryFilter] = useState("All");

  const [bookingHistoryRange, setBookingHistoryRange] = useState({
    from: "",
    to: "",
  });

  useEffect(() => {
<<<<<<< HEAD
=======
    if (!isVendorApproved) {
      setCalendarMap({});
      setCalendarLoading(false);
      return;
    }

>>>>>>> origin/deployment
    let isMounted = true;

    async function loadCalendarAvailability() {
      try {
        setCalendarLoading(true);

        const response = await getMyVendorCalendarAvailability();

        if (!isMounted) return;

        const blockedDates = response.data?.blockedDates || [];
        const manualBookedDates = response.data?.manualBookedDates || [];
        const bookedDates = response.data?.bookedDates || [];

        const nextCalendarMap = {};

        const addCalendarEntry = (dateValue, entry) => {
          const date = new Date(dateValue);

          if (Number.isNaN(date.getTime())) return;

          const year = date.getUTCFullYear();
          const month = String(date.getUTCMonth() + 1).padStart(2, "0");
          const day = date.getUTCDate();

          const monthKey = `${year}-${month}`;

          nextCalendarMap[monthKey] ||= {};

          const existingEntry = nextCalendarMap[monthKey][day];

          // Accepted Harevent bookings always take priority.
          if (entry.bookingType === "accepted" || !existingEntry) {
            nextCalendarMap[monthKey][day] = entry;
          }
        };

        blockedDates.forEach((booking) => {
          addCalendarEntry(booking.bookedDate, {
            state: "blocked",
            bookingType: "manual",
            note: booking.reason || "Blocked by vendor",
            bookingId: booking._id,
          });
        });

        manualBookedDates.forEach((booking) => {
          addCalendarEntry(booking.bookedDate, {
            state: "booked",
            bookingType: "manual",
            note: booking.reason || "External booking",
            bookingId: booking._id,
          });
        });

        bookedDates.forEach((booking) => {
          addCalendarEntry(booking.eventDate, {
            state: "booked",
            bookingType: "accepted",
            note: "Accepted event reservation",
            enquiryId: booking._id,
          });
        });

        setCalendarMap(nextCalendarMap);
      } catch (error) {
        if (isMounted) {
          console.error("Calendar availability loading failed:", error);
          hotToast.error(
            error.message || "Unable to load calendar availability.",
          );
        }
      } finally {
        if (isMounted) {
          setCalendarLoading(false);
        }
      }
    }

    loadCalendarAvailability();

    return () => {
      isMounted = false;
    };
<<<<<<< HEAD
  }, []);
=======
  }, [isVendorApproved]);
>>>>>>> origin/deployment

  // Ad Management
  const [campaigns, setCampaigns] = useState([]);
  const [newAdForm, setNewAdForm] = useState(INITIAL_AD_FORM);
  const [adErrors, setAdErrors] = useState({});

  // Settings — Notification preferences, Privacy visibility & Password change
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [privacy, setPrivacy] = useState(INITIAL_PRIVACY);
  const [passwordForm, setPasswordForm] = useState(INITIAL_PASSWORD_FORM);
  const [passwordErrors, setPasswordErrors] = useState({});

  useEffect(() => {
    document.title = `${account.businessName || "Vendor Studio"} · HarEvent Vendor Panel`;
  }, [account.businessName]);

  useEffect(() => {
    writeAvailabilityMap(calendarMap);
  }, [calendarMap]);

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

    const timer = setTimeout(() => {
      setToast("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Dynamic Profile Completion Breakdown
  const mandatoryPanUploaded = documents.some(
    (d) => d.documentType === "pan" && d.status === "Uploaded",
  );

  const completionChecklist = useMemo(() => {
    const businessDetailsComplete = Boolean(
      account.businessName.trim() &&
      account.ownerName.trim() &&
      account.category.trim() &&
      account.description.trim().length >= 20 &&
      account.experienceYears !== "" &&
      account.startingPrice !== "",
    );

    const locationComplete = Boolean(
      account.addressLine.trim() &&
      account.addressCity.trim() &&
      account.district.trim() &&
      account.state.trim() &&
      !validatePinCode(account.pincode) &&
      account.cities.length > 0,
    );

    const contactComplete = Boolean(
      !validateEmail(account.email) &&
      !validatePhone(account.mobile) &&
      !validatePhone(account.whatsapp),
    );

    const servicesComplete =
      services.filter((s) => s.showOnCustomerPage).length >= 2;

    const packagesComplete = packages.length >= 1;

    const mediaComplete = mediaItems.length >= 4;

    const brochureComplete = brochures.length >= 1;

    return [
      {
        id: "business",
        label: "Business Information",
        done: businessDetailsComplete,
        how: "Add business name, owner, category, description, experience and starting price.",
        targetNav: "account",
        targetSubTab: "details",
      },
      {
        id: "location",
        label: "Business Location & Service Areas",
        done: locationComplete,
        how: "Complete address, city, district, state, PIN code and service cities.",
        targetNav: "account",
        targetSubTab: "details",
      },
      {
        id: "contacts",
        label: "Customer Contact Channels",
        done: contactComplete,
        how: "Add valid mobile, WhatsApp and business email.",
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
        id: "packages",
        label: "Service Packages & Pricing",
        done: packagesComplete,
        how: "Create at least 1 service package with pricing and inclusions.",
        targetNav: "account",
        targetSubTab: "packages",
      },
      {
        id: "media",
        label: "Portfolio Media Photos",
        done: mediaComplete,
        how: "Upload at least 4 portfolio photos showcasing your work.",
        targetNav: "account",
        targetSubTab: "media",
      },
      {
        id: "brochures",
        label: "Digital Brochure / Rate Card",
        done: brochureComplete,
        how: "Upload at least 1 PDF brochure or price catalog.",
        targetNav: "account",
        targetSubTab: "brochures",
      },
      {
        id: "docs",
        label: "Owner Identity Verification",
        done: mandatoryPanUploaded,
        how: "Upload owner PAN or identity proof for verification.",
        targetNav: "account",
        targetSubTab: "details",
      },
    ];
  }, [
    account,
    mandatoryPanUploaded,
    services,
    packages,
    mediaItems.length,
    brochures.length,
  ]);

  const completionPercent = useMemo(() => {
    const doneCount = completionChecklist.filter((c) => c.done).length;
    return Math.round((doneCount / completionChecklist.length) * 100);
  }, [completionChecklist]);

  const kycVerified = documents.some(
    (d) => d.id === "doc-pan" && d.verificationStatus === "approved",
  );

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
<<<<<<< HEAD
      const q = leadSearch.trim().toLowerCase();
      const queryOk =
        !q ||
        item.clientName.toLowerCase().includes(q) ||
        item.eventType.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
=======

      const q = leadSearch.trim().toLowerCase();

      const searchableFields = [
        item.clientName,
        item.phone,
        item.email,
        item.city,
        item.enquiryNumber,
      ];

      const queryOk =
        !q ||
        searchableFields.some((field) =>
          String(field ?? "")
            .toLowerCase()
            .includes(q),
        );

>>>>>>> origin/deployment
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

  function navigateToSection(navId, subTab) {
    const nextPath = getDashboardPath(navId, subTab);
    const currentPath = window.location.pathname.replace(/\/+$/, "");

    if (nextPath !== currentPath) {
      navigate(nextPath);
    }
  }

  function goToSection(navId, subTab) {
    setActiveNav(navId);

    let nextSubTab = subTab;

    if (navId === "account") {
      setAccountMenuOpen(true);
      nextSubTab = subTab || accountTab;
      if (subTab) setAccountTab(subTab);
    }

    if (navId === "leads") {
      setLeadMenuOpen(true);
      nextSubTab = subTab || leadTab;
      if (subTab) setLeadTab(subTab);
    }

    setMobileMenuOpen(false);
    navigateToSection(navId, nextSubTab);
  }

  // Validate ALL Account Details fields and submit changes for admin approval
  async function handleSaveAccountDetails() {
<<<<<<< HEAD
=======
    // Approved vendors can directly update public business details.
    // These changes do not require admin approval.

    if (isVendorApproved) {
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
        whatsapp: validatePhone(account.whatsapp),
        website: validateUrl(account.website, "Website"),
        instagram: validateUrl(account.instagram, "Instagram"),
        facebook: validateUrl(account.facebook, "Facebook"),
      };

      setAccountErrors(nextErrors);

      if (hasErrors(nextErrors)) {
        hotToast.error("Please fix the highlighted fields.");
        return;
      }
      console.log("ACCOUNT PROFILE PHOTO:", account.profilePhoto);
      console.log("PROFILE PHOTO TYPE:", typeof account.profilePhoto);
      try {
        // 1. Submit approval-required fields for admin review.
        const currentProfileValues = {
          businessName: account.businessName,
          ownerName: account.ownerName,
          whatsapp: account.whatsapp,
          addressLine: account.addressLine,
          addressCity: account.addressCity,
          district: account.district,
          state: account.state,
          pincode: account.pincode,
          cities: account.cities,
          startingPrice: Number(account.startingPrice),
          experienceYears: account.experienceYears,
        };

        const changedProfileFields = {};

        for (const [field, value] of Object.entries(currentProfileValues)) {
          const originalValue = originalVendorProfile?.[field];

          const hasChanged =
            field === "cities"
              ? JSON.stringify([...value].sort()) !==
                JSON.stringify([...(originalValue || [])].sort())
              : String(value ?? "").trim() !==
                String(originalValue ?? "").trim();

          if (hasChanged) {
            changedProfileFields[field] = value;
          }
        }

        let profileChangeResponse = null;

        if (Object.keys(changedProfileFields).length > 0) {
          profileChangeResponse =
            await submitVendorProfileChange(changedProfileFields);

          if (!profileChangeResponse?.success) {
            throw new Error(
              profileChangeResponse?.message ||
                "Unable to submit profile changes for approval.",
            );
          }

          setProfileChangeStatus(
            profileChangeResponse.data || {
              status: "pending",
              changes: changedProfileFields,
            },
          );
        }
        // Update Typical Response Time directly without admin approval.
        const responseTimeChanged =
          String(account.typicalResponseTime || "").trim() !==
          String(originalVendorProfile?.typicalResponseTime || "").trim();
        console.log("RESPONSE TIME DEBUG:", {
          selected: account.typicalResponseTime,
          original: originalVendorProfile?.typicalResponseTime,
          changed: responseTimeChanged,
        });
        if (responseTimeChanged) {
          console.log(
            "CALLING RESPONSE TIME API:",
            account.typicalResponseTime,
          );

          const responseTimeResult = await updateVendorResponseTime(
            account.typicalResponseTime,
          );

          console.log("RESPONSE TIME API RESULT:", responseTimeResult);

          if (!responseTimeResult?.success) {
            throw new Error(
              responseTimeResult?.message ||
                "Unable to update Typical Response Time.",
            );
          }

          setOriginalVendorProfile((prev) => ({
            ...prev,
            typicalResponseTime: account.typicalResponseTime,
          }));
        }

        // 2. Update directly editable public details.
        const publicDetailsResponse = await updateVendorPublicDetails({
          description: account.description.trim(),
          website: account.website.trim(),
          instagram: account.instagram.trim(),
          facebook: account.facebook.trim(),
        });

        if (!publicDetailsResponse?.success) {
          throw new Error(
            publicDetailsResponse?.message ||
              "Profile changes submitted, but public details could not be updated.",
          );
        }

        setAccount((prev) => ({
          ...prev,
          ...publicDetailsResponse.data,
        }));

        hotToast.success(
          "Profile changes submitted for admin approval. Public details updated successfully.",
        );
      } catch (error) {
        hotToast.error(
          error?.response?.data?.message ||
            error?.data?.message ||
            error.message ||
            "Unable to save business details.",
        );
      }

      return;
    }

>>>>>>> origin/deployment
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
      hotToast.error("Please fix the highlighted fields in Account Details.");
      return;
    }

    if (!mandatoryPanUploaded) {
      hotToast.error(
        "Owner PAN / Identity Proof is mandatory under Business Documents.",
      );
      return;
    }

    try {
      const draftData = {
        businessName: account.businessName,
        ownerName: account.ownerName,
<<<<<<< HEAD
        category: account.category,
=======

>>>>>>> origin/deployment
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
<<<<<<< HEAD
=======
        profilePhoto: account.profilePhoto || "",
>>>>>>> origin/deployment
        website: account.website,
        instagram: account.instagram,
        facebook: account.facebook,
        typicalResponseTime: account.typicalResponseTime,
      };

      if (isOnboarding) {
        const response = await saveVendorOnboardingDraft(draftData);

        setIsAccountDetailsSaved(true);

        hotToast.success(
          response?.message ||
            "Your business details have been saved successfully.",
        );
      } else {
<<<<<<< HEAD
        const response = await submitVendorProfileChange(draftData);

        setProfileChangeStatus(response?.data || null);

        hotToast.success(
          response?.message ||
            "Your profile changes have been submitted for admin approval.",
=======
        const { typicalResponseTime, ...profileChangeData } = draftData;
        console.log("PROFILE CHANGE DATA:", profileChangeData);
        // Save Typical Response Time directly without admin approval.
        const responseTimeResult =
          await updateVendorResponseTime(typicalResponseTime);

        if (!responseTimeResult?.success) {
          throw new Error(
            responseTimeResult?.message ||
              "Unable to update Typical Response Time.",
          );
        }

        // Submit all remaining profile changes for admin approval.
        const response = await submitVendorProfileChange(profileChangeData);

        if (!response?.success) {
          throw new Error(
            response?.message || "Unable to submit profile changes.",
          );
        }

        setProfileChangeStatus(
          response.data || {
            status: "pending",
            changes: profileChangeData,
          },
        );

        setAccount((prev) => ({
          ...prev,
          approvalStatus: "approved",
        }));

        hotToast.success(
          "Typical Response Time updated. Other profile changes submitted for admin approval.",
>>>>>>> origin/deployment
        );
      }
    } catch (error) {
      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to save your business details. Please try again.",
      );
    }
  }

  async function handleSubmitForVerification() {
    if (!isAccountDetailsSaved) {
      hotToast.error("Please save your business details first.");
      return;
    }

    try {
      const response = await submitVendorOnboarding();

      setIsVerificationSubmitted(true);

      hotToast.success(
        response?.message ||
          "Your application has been submitted for verification.",
      );
    } catch (error) {
      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to submit your application. Please try again.",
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
  async function handleSelectLead(item) {
    setSelectedLeadId(item.id);

    if (item.status !== "Pending") return;

    try {
      const response = await updateVendorEnquiryStatus(item.id, {
        status: "viewed",
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to update enquiry.");
      }

      setEnquiries((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, status: "Viewed" } : entry,
        ),
      );
    } catch (error) {
      console.error("Failed to mark enquiry as viewed:", error);
      hotToast.error(error.message || "Unable to update enquiry.");
    }
  }

  function handleUpdateLeadStatus(id, nextStatus) {
    setEnquiries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, status: nextStatus } : entry,
      ),
    );
    hotToast.success(`Inquiry ${id} updated to ${nextStatus}.`);
  }

  async function handleSendInquiryReply(event) {
    event.preventDefault();

    if (!activeLead) return;

    const note = replyDraft.trim();

    if (note.length < 5) {
      setReplyError("Enter a response message of at least 5 characters.");
      return;
    }

    if (!["Pending", "Viewed"].includes(activeLead.status)) {
      setReplyError("This enquiry can no longer be responded to.");
      return;
    }

    try {
      const response = await updateVendorEnquiryStatus(activeLead.id, {
        status: "accepted",
        vendorResponse: note,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to send response.");
      }

      setEnquiries((prev) =>
        prev.map((entry) =>
          entry.id === activeLead.id
            ? {
                ...entry,
                status: "Accepted",
                vendorResponse: note,
                replies: [
                  ...entry.replies,
                  {
                    id: `r-${Date.now()}`,
                    text: note,
                    timestamp: "Just now",
                  },
                ],
              }
            : entry,
        ),
      );

      setReplyDraft("");
      setReplyError("");

      hotToast.success("Response saved successfully.");
    } catch (error) {
      console.error("Failed to send enquiry response:", error);
      hotToast.error(error.message || "Unable to send response.");
    }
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
        const message =
          error?.response?.data?.message ||
          error?.data?.message ||
          "Failed to update services. Please try again.";

        setServiceError(message);
        hotToast.error(message);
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

      hotToast.error("Service name must be at least 3 characters.", {
        duration: 5000,
      });
      return;
    }

    const currentServices = servicesRef.current;

    if (
      currentServices.some(
        (service) => service.name.toLowerCase() === cleaned.toLowerCase(),
      )
    ) {
      setServiceError("This service is already in your list.");

      hotToast.error("This service is already in your list.", {
        duration: 5000,
      });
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

    try {
      await saveVendorServices(updatedServices);

      setCustomServiceName("");
      setServiceError("");

      hotToast.success("Service added successfully!", {
        duration: 5000,
      });
    } catch (error) {
      console.error("Failed to add custom service:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to add service. Please try again.",
        {
          duration: 5000,
        },
      );
    }
  }

  async function handleRemoveCustomService(id) {
    const currentServices = servicesRef.current;

    const updatedServices = currentServices.filter(
      (service) => service.id !== id,
    );

    try {
      await saveVendorServices(updatedServices);

      hotToast.success("Custom service removed successfully!", {
        duration: 5000,
      });
    } catch (error) {
      console.error("Failed to remove custom service:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to remove service. Please try again.",
        {
          duration: 5000,
        },
      );
    }
  }

  async function handleSavePackage(event) {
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
    } else if (cleanedName.length > 100) {
      nextErrors.name = "Package name cannot exceed 100 characters.";
    }

    if (
      !packageForm.price ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      nextErrors.price = "Enter a valid package price in INR.";
    }

    if (!parsedInclusions.length) {
      nextErrors.inclusions = "Add at least one package inclusion item.";
    }

    setPackageErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      hotToast.error("Please fix the highlighted package fields.", {
        duration: 5000,
      });
      return;
    }

    if (packagesSaving) return;

    const packageData = {
      name: cleanedName,
      price: numericPrice,
      inclusions: parsedInclusions,
    };

    try {
      setPackagesSaving(true);

      if (editingPackageId) {
        const response = await updateMyVendorPackage(
          editingPackageId,
          packageData,
        );

        if (!response?.success) {
          throw new Error(response?.message || "Unable to update package.");
        }

        const updatedPackage = response.data;

        setPackages((prev) =>
          prev.map((pkg) =>
            pkg.id === editingPackageId
              ? {
                  ...pkg,
                  id: String(updatedPackage.id || updatedPackage._id),
                  name: updatedPackage.name,
                  price: updatedPackage.price,
                  inclusions: updatedPackage.inclusions || [],
                  published: Boolean(updatedPackage.published),
                }
              : pkg,
          ),
        );

        hotToast.success("Package updated successfully!", {
          duration: 5000,
        });
      } else {
        const response = await createMyVendorPackage(packageData);

        if (!response?.success) {
          throw new Error(response?.message || "Unable to create package.");
        }

        const createdPackage = response.data;

        setPackages((prev) => [
          {
            id: String(createdPackage.id || createdPackage._id),
            name: createdPackage.name,
            price: createdPackage.price,
            inclusions: createdPackage.inclusions || [],
            published: Boolean(createdPackage.published),
          },
          ...prev,
        ]);

        hotToast.success("Package added successfully!", {
          duration: 5000,
        });
      }

      setPackageForm({
        name: "",
        price: "",
        inclusions: "",
      });

      setEditingPackageId(null);
      setPackageErrors({});
    } catch (error) {
      console.error("Failed to save package:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to save package. Please try again.",
        {
          duration: 5000,
        },
      );
    } finally {
      setPackagesSaving(false);
    }
  }

  function handleEditPackage(pkg) {
    setEditingPackageId(pkg.id);
    setPackageForm({
      name: pkg.name,
      price: String(pkg.price),
      inclusions: pkg.inclusions.join("\n"),
    });
    setPackageErrors({});

    hotToast.success("Editing package: " + pkg.name, {
      duration: 3000,
      icon: "✏️",
    });
  }

  function handleCancelEditPackage() {
    setEditingPackageId(null);
    setPackageForm({ name: "", price: "", inclusions: "" });
    setPackageErrors({});

    hotToast.error("Package editing cancelled.", {
      duration: 3000,
    });
  }

  async function handleDeletePackage(id) {
    try {
      const response = await deleteMyVendorPackage(id);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete package.");
      }

      setPackages((prev) => prev.filter((pkg) => pkg.id !== id));

      if (editingPackageId === id) {
        setEditingPackageId(null);
        setPackageForm({ name: "", price: "", inclusions: "" });
        setPackageErrors({});
      }

      hotToast.success("Package deleted successfully!", {
        duration: 5000,
      });
    } catch (error) {
      console.error("Failed to delete package:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to delete package. Please try again.",
        {
          duration: 5000,
        },
      );
    }
  }

  async function handleTogglePublishPackage(id) {
    const selectedPackage = packages.find((pkg) => pkg.id === id);

    if (!selectedPackage) return;

    const nextPublished = !selectedPackage.published;

    try {
      const response = await updateMyVendorPackagePublish(id, nextPublished);

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to update package status.",
        );
      }

      const updatedPackage = response.data;

      setPackages((prev) =>
        prev.map((pkg) =>
          pkg.id === id
            ? {
                ...pkg,
                published: Boolean(updatedPackage.published),
              }
            : pkg,
        ),
      );

      if (nextPublished) {
        hotToast.success("Package published successfully!", {
          duration: 5000,
        });
      } else {
        hotToast.success("Package unpublished successfully!", {
          duration: 5000,
        });
      }
    } catch (error) {
      console.error("Failed to update package publication:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to update package status. Please try again.",
        {
          duration: 5000,
        },
      );
    }
  }

  // Real File Picker Upload for Media Photos

  // Load portfolio media from the backend.
  const loadPortfolioMedia = useCallback(async () => {
    try {
      const response = await getMyPortfolioMedia();

      if (!response?.success) {
        throw new Error(response?.message || "Unable to load portfolio media.");
      }

      const items = (response.data?.portfolioMedia || []).map((item) => ({
        id: item._id,
        title: item.originalName || "Portfolio media",
        type: item.resourceType === "video" ? "Video" : "Photo",
        url: item.secureUrl,
        publicId: item.publicId,
      }));

      setMediaItems(items);

      const video = items.find((item) => item.type === "Video");
      setBusinessVideo(video || null);
    } catch (error) {
      console.error("Portfolio media loading failed:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to load portfolio media. Please try again.",
      );
    }
  }, []);

  // Load saved brochures from the backend.
  const loadMyBrochures = useCallback(async () => {
    try {
      const response = await getMyBrochures();

      if (!response?.success) {
        throw new Error(response?.message || "Unable to load brochures.");
      }

      const items = (response.data?.brochures || []).map((item) => ({
        id: item._id || item.id || item.brochureId,
        title: item.title,
        fileName: item.originalName || "Brochure.pdf",
        size: `${(item.size / (1024 * 1024)).toFixed(1)} MB`,
        fileUrl: item.secureUrl,
      }));

      setBrochures(items);
    } catch (error) {
      console.error("Brochure loading failed:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to load brochures. Please try again.",
      );
    }
  }, []);

  // Upload portfolio photos to the backend.
  async function handleUploadMediaPhotos(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error("Please select image files only.");
        }

        await uploadVendorPortfolioMedia(file);
      }

      await loadPortfolioMedia();

      hotToast.success(
        `${files.length} ${files.length === 1 ? "photo" : "photos"} uploaded successfully.`,
      );
    } catch (error) {
      console.error("Photo upload failed:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to upload photos. Please try again.",
      );
    } finally {
      event.target.value = "";
    }
  }

  // Upload portfolio video to the backend.
  async function handleUploadMediaVideo(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      if (!file.type.startsWith("video/")) {
        throw new Error("Please select a video file.");
      }

      await uploadVendorPortfolioMedia(file, businessVideo?.id || null);

      await loadPortfolioMedia();

      hotToast.success(`Video uploaded successfully: ${file.name}`);
    } catch (error) {
      console.error("Video upload failed:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Unable to upload video. Please try again.",
      );
    } finally {
      event.target.value = "";
    }
  }
  // Delete portfolio media from the backend.
  async function handleDeletePortfolioMedia(mediaId) {
    try {
      if (!mediaId) {
        throw new Error("Invalid portfolio media ID.");
      }

      const response = await deleteMyPortfolioMedia(mediaId);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete media.");
      }

<<<<<<< HEAD
      await loadPortfolioMedia();

      hotToast.success("Portfolio media deleted successfully.");
=======
      const requiresApproval = response.message
        ?.toLowerCase()
        .includes("submitted for admin approval");

      if (requiresApproval) {
        await loadPortfolioMedia();
        hotToast.success(
          response.message || "Portfolio removal submitted for admin approval.",
        );
      } else {
        await loadPortfolioMedia();
        hotToast.success(
          response.message || "Portfolio media deleted successfully.",
        );
      }
>>>>>>> origin/deployment
    } catch (error) {
      console.error("Failed to delete portfolio media:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
<<<<<<< HEAD
=======
          error?.message ||
>>>>>>> origin/deployment
          "Unable to delete portfolio media. Please try again.",
      );
    }
  }
  // Load saved portfolio media when the dashboard opens.
  useEffect(() => {
    loadPortfolioMedia();
  }, [loadPortfolioMedia]);

  // Load saved brochures when the dashboard opens.
  useEffect(() => {
    loadMyBrochures();
  }, [loadMyBrochures]);

  // Real File Picker Upload for PDF Brochures
  async function handleSelectBrochurePdf(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setBrochureError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    const title =
      brochureTitle.trim() ||
      file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");

    try {
      setBrochureError("");

      const response = await uploadVendorBrochure(file, title);

      if (!response?.success || !response.data?.brochure) {
        throw new Error(response?.message || "Brochure upload failed.");
      }

      const uploadedBrochure = response.data.brochure;

<<<<<<< HEAD
      setBrochures((prev) => [
        ...prev,
        {
          id: uploadedBrochure._id,
          title: uploadedBrochure.title,
          fileName: uploadedBrochure.originalName,
          size: `${(uploadedBrochure.size / (1024 * 1024)).toFixed(1)} MB`,
          fileUrl: uploadedBrochure.secureUrl,
        },
      ]);
=======
      const requiresApproval = response.message
        ?.toLowerCase()
        .includes("submitted for admin approval");

      // Only add immediately when the backend confirms an immediate upload.
      if (!requiresApproval) {
        setBrochures((prev) => [
          ...prev,
          {
            id: uploadedBrochure._id,
            title: uploadedBrochure.title,
            fileName: uploadedBrochure.originalName,
            size: `${(uploadedBrochure.size / (1024 * 1024)).toFixed(1)} MB`,
            fileUrl: uploadedBrochure.secureUrl,
          },
        ]);
      } else {
        await loadMyBrochures();
      }
>>>>>>> origin/deployment

      setBrochureFile(null);
      setBrochureTitle("");
      event.target.value = "";

<<<<<<< HEAD
      hotToast.success("PDF brochure uploaded successfully.");
=======
      hotToast.success(response.message || "Brochure uploaded successfully.");
>>>>>>> origin/deployment
    } catch (error) {
      console.error("Brochure upload failed:", error);

      setBrochureError(
        error?.response?.data?.message ||
          error?.data?.message ||
          "Brochure upload failed. Please try again.",
      );
    }
  }

  async function handleDeleteBrochure(brochureId) {
    try {
      const response = await deleteMyBrochure(brochureId);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete brochure.");
      }

<<<<<<< HEAD
      setBrochures((prev) =>
        prev.filter((brochure) => brochure.id !== brochureId),
      );

      hotToast.success("Brochure deleted successfully.");
=======
      const requiresApproval = response.message
        ?.toLowerCase()
        .includes("submitted for admin approval");

      // Keep the brochure visible until admin approves its removal.
      if (requiresApproval) {
        await loadMyBrochures();
      } else {
        setBrochures((prev) =>
          prev.filter((brochure) => brochure.id !== brochureId),
        );
      }

      hotToast.success(response.message || "Brochure deleted successfully.");
>>>>>>> origin/deployment
    } catch (error) {
      console.error("Failed to delete brochure:", error);

      hotToast.error(
        error?.response?.data?.message ||
          error?.data?.message ||
<<<<<<< HEAD
=======
          error?.message ||
>>>>>>> origin/deployment
          "Unable to delete brochure. Please try again.",
      );
    }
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
    hotToast.success("Reminder added to Dashboard.");
  }

  async function handleCycleCalendarDay(monthKey, day) {
    if (!day || calendarLoading) return;

    const entry = calendarMap[monthKey]?.[day];

    // Only manually created entries can be removed.
    if (!entry || entry.bookingType !== "manual") return;

    if (!entry.bookingId) {
      hotToast.error("Unable to identify this manual calendar entry.");
      return;
    }

    try {
      await deleteMyVendorBlockedDate(entry.bookingId);

      setCalendarMap((prev) => {
        const next = { ...prev };
        const monthEntries = { ...(next[monthKey] || {}) };

        delete monthEntries[day];
        next[monthKey] = monthEntries;

        return next;
      });

      hotToast.success(
        entry.state === "booked"
          ? "Booking removed successfully."
          : "Unblocked successfully.",
      );
    } catch (error) {
      hotToast.error(error.message || "Unable to remove this calendar entry.");
    }
  }
  async function handleBlockSpecificDate(event, status) {
    event.preventDefault();
    if (!["blocked", "booked"].includes(status)) {
      setBlockError("Invalid calendar status.");
      return;
    }
    if (calendarLoading) return;

    if (!blockDateInput) {
      setBlockError("Please select a date.");
      return;
    }

    const [year, month, day] = blockDateInput.split("-");
    const monthKey = `${year}-${month}`;
    const dayNum = Number(day);

    if (!nextThreeMonths.some((m) => m.key === monthKey)) {
      setBlockError("Choose a date within the next 3 upcoming months.");
      return;
    }

    const existingEntry = calendarMap[monthKey]?.[dayNum];

    if (existingEntry) {
      setBlockError(
        existingEntry.state === "booked"
          ? "This date already has a booking."
          : "This date is already blocked.",
      );
      return;
    }

    try {
      setBlockError("");

      const response = await createMyVendorBlockedDate(
        blockDateInput,
        status,
        blockReasonInput.trim(),
      );

      const savedBooking = response.data;

      setCalendarMap((prev) => ({
        ...prev,
        [monthKey]: {
          ...(prev[monthKey] || {}),
          [dayNum]: {
            state: status,
            bookingType: "manual",
            note:
              blockReasonInput.trim() ||
              (status === "booked" ? "External booking" : "Blocked by vendor"),
            bookingId: savedBooking._id,
          },
        },
      }));

      setActiveMonthKey(monthKey);
      setBlockDateInput("");
      setBlockReasonInput("");

      hotToast.success(
        status === "booked" ? `Successfully booked.` : `Successfully blocked.`,
      );
    } catch (error) {
      setBlockError(
        error.message || "Unable to update this date. Please try again.",
      );
    }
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
    hotToast.success("Ad campaign launched.");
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
    hotToast.success("Password updated successfully.");
  }

  function handleLogout() {
    try {
      localStorage.removeItem("harevent_user");
      sessionStorage.removeItem("harevent_vendor_demo");
      window.dispatchEvent(new Event("harevent_auth_change"));
    } catch {
      // Ignore storage failures
    }
    navigate("/?form=vendor");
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

  // In-page sub-tab strips share the same URL routing as the side rail.
  function selectAccountTab(tabId) {
    setAccountTab(tabId);
    navigateToSection("account", tabId);
  }

  function selectLeadTab(tabId) {
    setLeadTab(tabId);
    navigateToSection("leads", tabId);
  }

  const dashboardContextValue = {
    ACCOUNT_SUB_ITEMS,
    BOOKING_HISTORY_BADGE,
    CalendarIcon,
    Crown,
    LEAD_SUB_ITEMS,
    MEMBERSHIP_PLANS,
    MessageSquare,
    PRO_TIPS,
    STATUS_BADGE_CLASS,
    Store,
    account,
    accountErrors,
    accountTab,
    activeLead,

    activeMonthMeta,
    activeMonthKey,

    calendarLoading,
    activePlan,
    adErrors,
    availableDistricts,
    availableStates,
    availableSubdistricts,
    blockDateInput,
    blockStatus,
    setBlockStatus,
    blockError,
    blockReasonInput,
    bookingHistoryFilter,
    bookingHistoryRange,
    setBookingHistoryRange,
    brochureError,
    brochureFile,
    brochurePdfInputRef,
    brochureTitle,
    brochures,
    businessVideo,
    calendarMap,
    calendarLoading,
    campaigns,
    categoriesLoading,
    cityDraft,
    cityError,
    completionChecklist,
    completionPercent,
    currentMonthSchedule,
    customServiceName,
    digitsOnly,
    documents,
    editingPackageId,
    enquiries,
    filteredEnquiries,
    goToSection,
    getVendorDocumentView,
    handleAddCity,
    handleAddCustomService,
    handleAddReminder,
    handleBlockSpecificDate,
    handleCancelEditPackage,
    handleCreateAd,
    handleCycleCalendarDay,
    handleDeletePackage,
    handleDeleteDocument,
    handleEditPackage,
    handleLogout,
    handlePasswordUpdate,
    handleRemoveCustomService,
    handleSaveAccountDetails,
    handleSavePackage,
    handleSelectBrochurePdf,
    handleDeleteBrochure,
    handleSelectLead,
    handleSendInquiryReply,
    handleTogglePublishPackage,
    handleToggleService,
    handleUploadMediaPhotos,
    handleUploadMediaVideo,
    handleDeletePortfolioMedia,
    handleSubmitForVerification,
    isAccountDetailsSaved,
    isOnboarding,
<<<<<<< HEAD
=======
    isVendorApproved, // ADD THIS
>>>>>>> origin/deployment
    isVerificationSubmitted,
    setIsAccountDetailsSaved,
    kycVerified,
    leadFilter,
    leadSearch,
    leadTab,
    mediaItems,
    monthGridCells,
    newAdForm,
    nextThreeMonths,
    notifications,
    packageErrors,
    packageForm,
    packages,
    packagesLoading,
    packagesSaving,
    passwordErrors,
    passwordForm,
    pendingEnquiryCount,
    privacy,
<<<<<<< HEAD
    profileChangeStatus,
=======

    profileChangeStatus,
    getVendorProfileChangeStatus,
>>>>>>> origin/deployment
    publishedPackages,
    reminderDraft,
    reminderError,
    reminders,
    replyDraft,
    replyError,
    resolveIndianSubdistrict,
    selectedPlanId,
    serviceError,
    services,
    setAccount,
    setAccountErrors,
    setAccountTab: selectAccountTab,
    setActiveMonthKey,
    setAdErrors,
    setAvailableDistricts,
    setAvailableSubdistricts,
    setBlockDateInput,
    setBlockError,
    setBlockReasonInput,
    setBookingHistoryFilter,
    setBrochureError,
    setBrochureTitle,
    setBrochures,
    setBusinessVideo,
    setCampaigns,
    setCityDraft,
    setCityError,
    setCustomServiceName,
    setDocuments,
    setLeadFilter,
    setLeadSearch,
    setLeadTab: selectLeadTab,
    setMediaItems,
    setNewAdForm,
    setNotifications,
    setPackageErrors,
    setPackageForm,
    setPasswordErrors,
    setPasswordForm,
    setPreviewModalOpen,
<<<<<<< HEAD
    setPrivacy,
=======

    setPrivacy,
    setProfileChangeStatus,
>>>>>>> origin/deployment
    setReminderDraft,
    setReminderError,
    setReminders,
    setReplyDraft,
    setReplyError,
    setSelectedPlanId,
    setServiceError,
    setShowDistrictSuggestions,
    setShowStateSuggestions,
    setToast,
    setUploadingDocument,
    showDistrictSuggestions,
    showStateSuggestions,
    toast,
    upcomingThreeMonthEvents,
    uploadVendorDocument,
    uploadVendorProfilePhoto,
    deleteVendorProfilePhoto,
    uploadVendorBrochure,
    getMyBrochures,
    getMyBrochurePdf,
    deleteMyBrochure,
    uploadingDocument,
    vendorCategories,
    visibleCustomerServices,
    showCitySuggestions,
    setShowCitySuggestions,
    enquiriesLoading,
    enquiriesError,
    profileViews,
    profileViewsLoading,
    profileViewsError,
  };
  if (profileLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#FFFDFE] px-6"
      >
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#F7E7ED] border-r-[#FF7628] border-t-[#D4145A]" />

          <img
            src="/logoForm.jpeg"
            alt="HarEvent"
            className="h-16 w-16 rounded-full object-cover shadow-[0_8px_22px_rgba(212,20,90,0.22)]"
          />
        </div>

        <div className="text-center">
          <p className="bg-gradient-to-r from-[#D4145A] to-[#FF7628] bg-clip-text text-[22px] font-bold text-transparent">
            HarEvent
          </p>

          <p className="mt-1.5 text-[13px] font-medium text-[#78646E]">
            Loading your vendor dashboard…
          </p>
        </div>

        <span className="sr-only">Loading</span>
      </div>
    );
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
    <VendorDashboardContext.Provider value={dashboardContextValue}>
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
                      {Number(account.startingPrice || 0).toLocaleString(
                        "en-IN",
                      )}{" "}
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
                              <li
                                key={idx}
                                className="flex items-start gap-1.5"
                              >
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
                        {m.type === "Video" ? (
                          <video
                            src={m.url}
                            controls
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src={m.url}
                            alt={m.title}
                            className="h-full w-full object-cover"
                          />
                        )}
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
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
        {/* ================================================================= */}
        {/* LEFT DARK SIDEBAR (#0D1B2A)                                       */}
        {/* ================================================================= */}
        <aside className={`vd-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
          <div className="p-3">
            <div className="rounded-xl border border-[#415A77]/35 bg-[#1B263B]/80 p-3">
              <div className="flex items-center justify-between gap-2">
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
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-white">
                      {account.businessName}
                    </p>
<<<<<<< HEAD
                    <p className="truncate text-[12px] text-[#778DA9]">
                      {account.category}
                    </p>
=======

                    <p className="truncate text-[12px] text-[#778DA9]">
                      {account.category}
                    </p>

>>>>>>> origin/deployment
                    {account.vendorId && (
                      <p className="truncate text-[12px] text-[#778DA9]">
                        {account.vendorId}
                      </p>
                    )}
                  </div>
                </div>
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="vd-mobile-only rounded p-1 text-[#778DA9] hover:text-white"
                  aria-label="Close menu"
                >
                  <X size={16} />
                </button>
              </div>
<<<<<<< HEAD
              {account.vendorId && (
                <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide vd-badge-pending">
                  <ShieldCheck size={11} />
                  Under Review
=======

              {account.vendorId && (
                <span
                  className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${
                    account.hasPendingProfileChanges
                      ? "vd-badge-pending"
                      : account.approvalStatus === "approved"
                        ? "bg-green-500/15 text-green-400"
                        : account.approvalStatus === "rejected"
                          ? "bg-red-500/15 text-red-400"
                          : "vd-badge-pending"
                  }`}
                >
                  <ShieldCheck size={11} />

                  {account.hasPendingProfileChanges
                    ? "Under Review"
                    : account.approvalStatus === "approved"
                      ? "Approved"
                      : account.approvalStatus === "rejected"
                        ? "Rejected"
                        : "Under Review"}
>>>>>>> origin/deployment
                </span>
              )}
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
                      const isLeads = item.id === "leads";
                      const menuOpen = isLeads ? leadMenuOpen : accountMenuOpen;
                      const subItems = isLeads
                        ? LEAD_SUB_ITEMS
                        : ACCOUNT_SUB_ITEMS;
                      const activeSubTab = isLeads ? leadTab : accountTab;

                      return (
                        <div key={item.id} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (isLeads) {
                                setLeadMenuOpen((o) => !o);
                              } else {
                                setAccountMenuOpen((o) => !o);
                              }
                              setActiveNav(item.id);
                              setMobileMenuOpen(false);
                              navigateToSection(
                                item.id,
                                isLeads ? leadTab : accountTab,
                              );
                            }}
                            className={`vd-nav-item ${isActive ? "is-active" : ""}`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <Icon size={16} className="shrink-0" />
                              <span className="truncate">{item.label}</span>
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5">
                              {isLeads && pendingEnquiryCount > 0 && (
                                <span className="rounded-full bg-[#dc2626] px-2 py-0.5 text-[12px] font-semibold tabular-nums text-white">
                                  {pendingEnquiryCount}
                                </span>
                              )}
                              <ChevronDown
                                size={15}
                                className={`transition-transform ${
                                  menuOpen ? "rotate-180" : ""
                                }`}
                              />
                            </span>
                          </button>

                          {menuOpen && (
                            <div className="ml-3 space-y-0.5 border-l border-[#1B263B] pl-2.5 pt-0.5">
                              {subItems.map((sub) => {
                                const SubIcon = sub.icon;
                                const subActive =
                                  activeNav === item.id &&
                                  activeSubTab === sub.id;
                                return (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    onClick={() => goToSection(item.id, sub.id)}
                                    className={`vd-subnav-item ${
                                      subActive ? "is-active" : ""
                                    }`}
                                  >
                                    <SubIcon size={14} className="shrink-0" />
                                    <span className="truncate">
                                      {sub.label}
                                    </span>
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
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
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
<<<<<<< HEAD
                  <Phone size={13} className="shrink-0 text-[#778DA9]" />
=======
                  <Phone size={13} className="shrink-0 text-[#34D399]" />
>>>>>>> origin/deployment
                  <span>{SUPPORT_INFO.mobile}</span>
                </a>
                <a
                  href={`https://wa.me/${SUPPORT_INFO.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
                >
<<<<<<< HEAD
                  <MessageSquare size={13} className="shrink-0 text-[#E0E1DD]" />
=======
                  <MessageSquare
                    size={13}
                    className="shrink-0 text-[#25D366]"
                  />
>>>>>>> origin/deployment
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
          </nav>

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

          {/* Workspace Content */}
          <main className="vd-content">
            {/* =============================================================== */}
            {/* 1. DASHBOARD                                                    */}
            {/* =============================================================== */}
            {activeNav === "dashboard" && <DashboardHome />}

            {/* =============================================================== */}
            {/* 2. ACCOUNT MANAGE (Details | Services | Media | Brochures)      */}
            {/* =============================================================== */}
            {activeNav === "account" && <AccountSection />}

            {/* =============================================================== */}
            {/* 3. LEADS AND INQUIRY (CLEAN SINGLE REPLY FIELD — NO QUOTE BOX)  */}
            {/* =============================================================== */}
            {activeNav === "leads" && <LeadsSection />}

            {/* =============================================================== */}
            {/* 4. MEMBERSHIP AND PLANS (BASIC, GOLD & PLATINUM PACKAGES)       */}
            {/* =============================================================== */}
            {activeNav === "plans" && <PlansSection />}

            {/* =============================================================== */}
            {/* 5. BOOKINGS AND CALENDAR (NEXT 3 MONTHS + BOOKING HISTORY)      */}
            {/* =============================================================== */}
            {activeNav === "bookings" && <BookingsSection />}

            {/* =============================================================== */}
            {/* 6. ANALYTICS                                                    */}
            {/* =============================================================== */}
            {activeNav === "analytics" && <AnalyticsSection />}

            {/* =============================================================== */}
            {/* 7. AD MANAGEMENT                                                */}
            {/* =============================================================== */}
            {activeNav === "ads" && <AdsSection />}

            {/* =============================================================== */}
            {/* 8. SETTINGS (NOTIFICATIONS + PRIVACY + CHANGE PASSWORD + LOGOUT)*/}
            {/* =============================================================== */}
            {activeNav === "settings" && <SettingsSection />}
          </main>
        </div>
      </div>
    </VendorDashboardContext.Provider>
  );
}
