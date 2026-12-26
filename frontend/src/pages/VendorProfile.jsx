import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  BookOpen,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  Images,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Video,
  X,
  Eye,
  Download,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SearchableSelect from "../components/SearchableSelect";
import CitySearchSelect from "../components/CitySearchSelect";
import VendorBadges from "../components/VendorBadges";
import { getVendorById } from "../data/vendors";
import {
  getPublicVendors,
  getPublicVendorBrochures,
  createEnquiry,
  getCurrentAccount,
  recordVendorProfileView,
  getPublicVendorCalendarAvailability,
} from "../services/api";
import { getVendorListingBySlug, vendorListings } from "../data/vendorListings";
import {
  CALENDAR_STATE_LABELS,
  getMonthGrid,
  getNextThreeMonths,
} from "../data/vendorAvailability";
import "./VendorProfile.css";

function toVendorProfile(listing) {
  if (!listing) return null;

  return {
    ...listing,
    fullName: listing.fullName || listing.businessName,
    startingPrice:
      listing.startingPrice || listing.priceValue || listing.priceFrom || "",
    rating: listing.rating ?? "New",
    reviewCount: listing.reviewCount ?? 0,
    primaryMarket:
      listing.primaryMarket || listing.cities?.join(", ") || listing.location,
    about: listing.about || listing.description,
    filterCategory:
      listing.filterCategory || listing.serviceType || listing.category,
    services: listing.services?.length
      ? listing.services
      : [listing.serviceType || listing.category],
  };
}

const tabs = [
  "Overview",
  "Pricing & Packages",
  "Service & Facilities",
  "Gallery",
];

const verificationItems = ["Business", "Contact", "Photos", "Pricing"];

function QuoteForm({ vendor, onSubmit, onSuccess, initialDate }) {
  const [customerDetails, setCustomerDetails] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
  });

  const [customerLoading, setCustomerLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCustomerDetails = async () => {
      try {
        const response = await getCurrentAccount();

        if (active) {
          const account = response.user || {};

          setCustomerDetails({
            fullName: account.fullName || "",
            email: account.email || "",
            phoneNumber: account.phoneNumber || "",
          });
        }
      } catch (error) {
        console.error("Failed to load customer details:", error);
      } finally {
        if (active) setCustomerLoading(false);
      }
    };

    loadCustomerDetails();

    return () => {
      active = false;
    };
  }, []);
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    date: initialDate || "",
    city: "",
    guests: "",
    budget: "",
    requirements: "",
  });
  useEffect(() => {
    setData((old) => ({ ...old, date: initialDate || "" }));
  }, [initialDate]);

  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setData((old) => ({
      ...old,
      [key]: value,
    }));
  };
  const resetForm = () => {
    setData((old) => ({
      ...old,
      date: "",
      city: "",
      guests: "",
      budget: "",
      requirements: "",
    }));

    setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();

    const next = {};

    if (!data.date) {
      next.date = "Select event date.";
    }

    if (!data.guests || Number(data.guests) < 1) {
      next.guests = "Enter a valid guest count.";
    }

    if (!data.city.trim()) {
      next.city = "Select or enter city.";
    }

    if (!data.budget || Number(data.budget) < 1) {
      next.budget = "Enter a valid budget.";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) {
      return;
    }

    try {
      const result = await onSubmit(data);

      if (result?.success) {
        resetForm();
      }
    } catch (error) {
      console.error("Enquiry submission failed:", error);
    }
  };

  return (
    <form className="he-quote-card" onSubmit={submit} noValidate>
      <div className="he-quote-head">
        <h2 className="he-quote-title">Enquiry Form</h2>
      </div>

      <div className="he-quote-body">
        <div className="he-quote-step">
          <div className="he-quote-grid">
            <label className="he-field">
              <span>Full Name</span>
              <input
                type="text"
                value={
                  customerLoading ? "Loading..." : customerDetails.fullName
                }
                readOnly
                placeholder="Customer name"
              />
            </label>

            <label className="he-field">
              <span>Mobile</span>
              <input
                type="tel"
                value={
                  customerLoading ? "Loading..." : customerDetails.phoneNumber
                }
                readOnly
                placeholder="Customer mobile"
              />
            </label>
          </div>

          <label className="he-field">
            <span>Email</span>
            <input
              type="email"
              value={customerLoading ? "Loading..." : customerDetails.email}
              readOnly
              placeholder="Customer email"
            />
          </label>

          <div className="he-quote-grid">
            <label className="he-field">
              <span>Event Date</span>
              <div className="he-input-icon">
                <CalendarDays size={15} />
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={data.date}
                  onChange={(e) => update("date", e.target.value)}
                />
              </div>
              {errors.date && <small className="he-error">{errors.date}</small>}
            </label>

            <label className="he-field">
              <span>Number of Guests</span>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Enter expected number of guests"
                value={data.guests}
                onChange={(e) => update("guests", e.target.value)}
              />
              {errors.guests && (
                <small className="he-error">{errors.guests}</small>
              )}
            </label>
          </div>

          <div className="he-field">
            <span>City</span>
            <CitySearchSelect
              value={data.city}
              onChange={(value) => update("city", value)}
              priorityCities={vendor.cities || []}
              placeholder="Search or select city"
              ariaLabel="City"
            />
            {errors.city && <small className="he-error">{errors.city}</small>}
          </div>

          <label className="he-field">
            <span>Budget (₹)</span>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Enter your total budget"
              value={data.budget}
              onChange={(e) => update("budget", e.target.value)}
            />
            {errors.budget && (
              <small className="he-error">{errors.budget}</small>
            )}
          </label>

          <label className="he-field">
            <span>Customer Requirements</span>
            <textarea
              rows={3}
              maxLength={5000}
              placeholder="Share your event details, preferences, or special requests..."
              value={data.requirements}
              onChange={(e) => update("requirements", e.target.value)}
            />
          </label>
        </div>

        <button className="he-quote-submit" type="submit">
          <Send size={15} />
          <span>Submit Inquiry</span>
        </button>
      </div>
    </form>
  );
}

function formatVendorPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "Contact for price";
  }

  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice)) {
    return price;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numericPrice);
}

function PriceValue({ price }) {
  const text = formatVendorPrice(price);
  const match = text.match(/^(.*?)\s+(onwards)$/i);

  if (!match) return text;

  return (
    <>
<<<<<<< HEAD
      {match[1]}{" "}
      <span className="he-price-suffix">{match[2]}</span>
    </>
  );
}

=======
      {match[1]} <span className="he-price-suffix">{match[2]}</span>
    </>
  );
}
>>>>>>> origin/deployment
function AvailabilityCalendar({
  open,
  onClose,
  onSelect,
  selectedDate,
  publicAvailability,
}) {
  const months = useMemo(() => getNextThreeMonths(), []);
  const [activeMonthKey, setActiveMonthKey] = useState(months[0].key);

  // Mirror the vendor panel calendar so blocked/booked dates stay in sync.
  const localAvailability = useMemo(() => {
    const blocked = new Set();
    const booked = new Set();

    if (open) {
      try {
        const raw = localStorage.getItem("harevent_vendor_availability");
        const parsed = raw ? JSON.parse(raw) : null;

        if (parsed && typeof parsed === "object") {
          Object.entries(parsed).forEach(([monthKey, days]) => {
            Object.entries(days || {}).forEach(([day, entry]) => {
              const key = `${monthKey}-${String(day).padStart(2, "0")}`;

              if (entry?.state === "blocked") blocked.add(key);
              else if (entry?.state === "booked") booked.add(key);
            });
          });
        }
      } catch {
        // Ignore malformed storage and rely on backend availability.
      }
    }

    return { blocked, booked };
  }, [open]);
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
  const activeMonth =
    months.find((month) => month.key === activeMonthKey) || months[0];
  const cells = getMonthGrid(activeMonth.year, activeMonth.monthIndex);

  const year = activeMonth.year;
  const monthIndex = activeMonth.monthIndex;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minDate = new Date();
  minDate.setHours(0, 0, 0, 0);

  // Convert dates into YYYY-MM-DD consistently.
  const getDateKey = (value) => {
    if (!value) return "";
    if (typeof value === "string") return value.slice(0, 10);

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return [
      date.getUTCFullYear(),
      String(date.getUTCMonth() + 1).padStart(2, "0"),
      String(date.getUTCDate()).padStart(2, "0"),
    ].join("-");
  };
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
  const blockedDates = new Set([
    ...(publicAvailability?.blockedDates || []).map((item) =>
      getDateKey(item.bookedDate),
    ),
    ...localAvailability.blocked,
  ]);

  const manualBookedDates = new Set([
    ...(publicAvailability?.manualBookedDates || []).map((item) =>
      getDateKey(item.bookedDate),
    ),
    ...localAvailability.booked,
  ]);

  const acceptedBookedDates = new Set(
    (publicAvailability?.bookedDates || []).map((item) =>
      getDateKey(item.eventDate),
    ),
  );

  const getDayKey = (d) =>
    `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const getDayStatus = (d) => {
    const key = getDayKey(d);

    if (blockedDates.has(key)) return "blocked";
    if (manualBookedDates.has(key)) return "booked";
    if (acceptedBookedDates.has(key)) return "booked";

    return "";
  };

  const isDisabled = (d) => {
    const date = new Date(year, monthIndex, d);
    date.setHours(0, 0, 0, 0);

    return date < today || Boolean(getDayStatus(d));
  };

  const isSelected = (d) => {
    return getDayKey(d) === selectedDate;
  };

  const isToday = (d) => {
    const date = new Date(year, monthIndex, d);
    date.setHours(0, 0, 0, 0);

    return date.getTime() === today.getTime();
  };

  const isPast = (d) => {
    const date = new Date(year, monthIndex, d);
    date.setHours(0, 0, 0, 0);

    return date < today;
  };

  const handleDay = (d) => {
    if (isDisabled(d)) return;
    onSelect(getDayKey(d));
  };

  if (!open) return null;

  return (
    <div
      className="he-calendar-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Check availability"
    >
      <div className="he-calendar-backdrop" onClick={onClose} />

      <section
        className="he-calendar-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-bold text-[#0D1B2A]">
              Next 3 Months Availability
            </h2>
            <p className="text-[13px] text-[#778DA9]">
              View booked dates and click any available date to select it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {months.map((month) => (
              <button
                key={month.key}
                type="button"
                onClick={() => setActiveMonthKey(month.key)}
                style={
                  activeMonthKey === month.key
                    ? {
                        backgroundImage:
                          "linear-gradient(135deg,#d4145a 0%,#ff7628 100%)",
                      }
                    : undefined
                }
                className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                  activeMonthKey === month.key
                    ? "text-white shadow-[0_8px_18px_rgba(212,20,90,0.28)]"
                    : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                }`}
              >
                {month.shortLabel}
              </button>
            ))}

            <button
              type="button"
              className="he-calendar-close"
              onClick={onClose}
              aria-label="Close calendar"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-4 text-[13px] text-[#415A77]">
          <span className="flex items-center gap-1.5">
            <span
              className="h-3.5 w-3.5 rounded border border-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(135deg,#d4145a 0%,#ff7628 100%)",
              }}
            />
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-[#778DA9] bg-[#E0E1DD]" />
            Blocked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-[#E0E1DD] bg-white" />
            Available
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-[#778DA9] sm:gap-2 sm:text-[12px]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
          {cells.map((day, idx) => {
            if (!day) return <div key={`e-${idx}`} className="h-14" />;

            const state = getDayStatus(day);

            return (
              <button
                key={day}
                type="button"
                disabled={isDisabled(day)}
                onClick={() => handleDay(day)}
                className={`he-calendar-day ${
                  isPast(day)
                    ? "cursor-not-allowed border-[#E0E1DD] bg-[#E0E1DD]/60 text-[#778DA9] opacity-50"
                    : state === "booked"
                      ? "is-booked"
                      : state === "blocked"
                        ? "is-blocked"
                        : ""
                } ${
                  isToday(day)
                    ? "!border-[#1EBE5A] !bg-[#1EBE5A] !text-[#7C2D12] ring-2 ring-[#1EBE5A] ring-offset-2"
                    : ""
                } ${isSelected(day) ? "is-selected" : ""}`}
              >
                <span
                  className={`text-[13px] font-semibold tabular-nums sm:text-[14px] ${
                    isToday(day)
                      ? "flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1EBE5A] px-1 text-[11px] text-white"
                      : ""
                  }`}
                >
                  {day}
                </span>
                {state && (
                  <span className="w-full truncate text-[10px] font-medium capitalize sm:text-[11px]">
                    {CALENDAR_STATE_LABELS[state] || state}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function VendorProfile() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [backendVendor, setBackendVendor] = useState(null);
  const [vendorLoading, setVendorLoading] = useState(true);
  const [brochures, setBrochures] = useState([]);

  const [publicAvailability, setPublicAvailability] = useState({
    blockedDates: [],
    manualBookedDates: [],
    bookedDates: [],
  });

  useEffect(() => {
    if (!vendorId) return;

    let cancelled = false;

    const loadBrochures = async () => {
      try {
        const response = await getPublicVendorBrochures(vendorId);

        if (!cancelled) {
          setBrochures(response.data || []);
        }
      } catch (error) {
        console.error("Failed to load vendor brochures:", error);

        if (!cancelled) {
          setBrochures([]);
        }
      }
    };

    loadBrochures();

    return () => {
      cancelled = true;
    };
  }, [vendorId]);

  useEffect(() => {
    let isMounted = true;

    const loadBackendVendor = async () => {
      try {
        setVendorLoading(true);

        const response = await getPublicVendors({ limit: 50 });

        if (!response?.success) {
          throw new Error(response?.message || "Unable to load vendors.");
        }

        const vendors = response.data?.vendors || response.data || [];

        const localVendor =
          getVendorById(vendorId) || getVendorListingBySlug(vendorId);

        const matchedVendor = vendors.find(
          (item) =>
            item._id === vendorId ||
            item.publicVendorId === vendorId ||
            item.publicVendorId === localVendor?.id ||
            item.businessName?.toLowerCase() ===
              localVendor?.fullName?.toLowerCase() ||
            item.businessName?.toLowerCase() ===
              localVendor?.businessName?.toLowerCase(),
        );
        if (isMounted) {
          setBackendVendor(matchedVendor || null);
        }
      } catch (error) {
        console.error("Failed to load backend vendor:", error);
      } finally {
        if (isMounted) {
          setVendorLoading(false);
        }
      }
    };

    loadBackendVendor();

    return () => {
      isMounted = false;
    };
  }, [vendorId]);

  useEffect(() => {
    const resolvedId = backendVendor?._id;

    // Frontend-only demo listings have no backend record to sync with.
    const isLocalOnlyListing =
      !resolvedId &&
      Boolean(getVendorById(vendorId) || getVendorListingBySlug(vendorId));

    if (isLocalOnlyListing) return;

    // Fall back to the profile identifier (object id or public vendor id).
    const availabilityTarget = resolvedId || vendorId;

    if (!availabilityTarget) return;
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
    let cancelled = false;

    const loadPublicAvailability = async () => {
      try {
        const response =
<<<<<<< HEAD
          await getPublicVendorCalendarAvailability(availabilityTarget);
=======
          await await getPublicVendorCalendarAvailability(availabilityTarget);
>>>>>>> origin/deployment

        if (!response?.success) {
          throw new Error("Unable to load vendor availability.");
        }

        if (!cancelled) {
          setPublicAvailability({
            blockedDates: response.data?.blockedDates || [],
            manualBookedDates: response.data?.manualBookedDates || [],
            bookedDates: response.data?.bookedDates || [],
          });
        }
      } catch (error) {
        console.error("Failed to load public vendor availability:", error);
      }
    };

    loadPublicAvailability();

    return () => {
      cancelled = true;
    };
  }, [backendVendor?._id, vendorId]);

  // Record one unique daily profile view for logged-in customers.
  useEffect(() => {
    if (!backendVendor?._id) return;

    let cancelled = false;

    const trackProfileView = async () => {
      try {
        const response = await getCurrentAccount();

        if (cancelled || response?.user?.role !== "customer") {
          return;
        }

        await recordVendorProfileView(backendVendor._id);
      } catch (error) {
        if (!cancelled) {
          console.log("Profile view tracking skipped:", error.message);
        }
      }
    };

    trackProfileView();

    return () => {
      cancelled = true;
    };
  }, [backendVendor?._id]);

  const listing = getVendorListingBySlug(vendorId);
  const profileVendor = getVendorById(vendorId);
  const [selectedBrochure, setSelectedBrochure] = useState(null);
  const vendor = useMemo(() => {
    const baseVendor = profileVendor || listing || {};

    if (!backendVendor) {
      return toVendorProfile(baseVendor);
    }

    const address = backendVendor.location || {};

    const portfolioMedia = (backendVendor.portfolioMedia || [])
      .filter(
        (item) =>
          ["image", "video"].includes(item.resourceType) && item.secureUrl,
      )
      .map((item) => ({
        url: item.secureUrl,
        type: item.resourceType,
      }));

    const portfolioImages = portfolioMedia
      .filter((item) => item.type === "image")
      .map((item) => item.url);

    const portfolioVideos = portfolioMedia
      .filter((item) => item.type === "video")
      .map((item) => item.url);

    const profilePhoto = backendVendor.profilePhoto?.secureUrl || "";

    const galleryImages = [...portfolioImages];
    const eventTypes = (backendVendor.eventTypeIds || [])
      .filter((event) => event?._id && event?.name)
      .map((event) => ({
        id: event._id,
        name: event.name,
      }));
<<<<<<< HEAD
=======
    console.log("Vendor event types with IDs:", eventTypes);
>>>>>>> origin/deployment

    const selectedServices = (backendVendor.selectedVendorServiceIds || []).map(
      (service) => {
        if (typeof service === "string") {
          return service;
        }

        return service?.name || "";
      },
    );

    const uniqueServices = [
      ...new Map(
        selectedServices
          .filter(Boolean)
          .map((service) => [service.trim().toLowerCase(), service.trim()]),
      ).values(),
    ];

    const backendProfile = {
      ...baseVendor,

      id: backendVendor.publicVendorId,
      fullName: backendVendor.businessName,
      businessName: backendVendor.businessName,

      description: backendVendor.description || "",
      about: backendVendor.description || "",

      category: backendVendor.categoryIds?.[0]?.name || "",
      filterCategory: backendVendor.categoryIds?.[0]?.name || "",
      services: uniqueServices,

      location: address.city || "",
      city: address.city || "",
      addressLine: address.address || "",
      state: address.state || "",
      addressCity: address.city || "",
      fullAddress: [
        address.address,
        address.city,
        backendVendor.district,
        address.state,
        backendVendor.pincode,
        address.country,
      ]
        .filter(Boolean)
        .filter((value, index, list) => list.indexOf(value) === index)
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
        .join(", "),

      cities: backendVendor.serviceAreas || [],
      primaryMarket: (backendVendor.serviceAreas || []).join(", "),

      startingPrice: backendVendor.startingPrice ?? null,

      profilePhoto,
      portfolioImage: galleryImages[0] || "",
      gallery: galleryImages,
      portfolioVideos,

      eventTypes,

      packages: backendVendor.packages || [],

      contactPhone: backendVendor.contactPhone || "",
      contactEmail: backendVendor.contactEmail || "",
      whatsapp: backendVendor.whatsapp || "",
      website: backendVendor.website || "",
      instagram: backendVendor.instagram || "",
      facebook: backendVendor.facebook || "",

      experienceYears: backendVendor.experienceYears || "",
      district: backendVendor.district || "",
      pincode: backendVendor.pincode || "",
      ownerName: backendVendor.ownerName || "",
      typicalResponseTime: backendVendor.typicalResponseTime || "",
      subcategories: [
        ...new Map(
          (backendVendor.selectedCategories || [])
            .flatMap((selection) => selection.serviceIds || [])
            .map((service) => service?.name)
            .filter(Boolean)
            .map((name) => [name.trim().toLowerCase(), name.trim()]),
        ).values(),
      ],
      currency: backendVendor.currency || "INR",
      brochures: backendVendor.brochures || [],
    };

    return toVendorProfile(backendProfile);
  }, [profileVendor, listing, backendVendor]);

  const [activeTab, setActiveTab] = useState("Overview");
  const [activeImage, setActiveImage] = useState(0);
  const [mediaFilter, setMediaFilter] = useState("All media");
  const [notice, setNotice] = useState("");
  const [lightbox, setLightbox] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!vendor?.id) return;

    try {
      const savedVendorIds = JSON.parse(
        window.localStorage.getItem("harevent-saved-vendors") || "[]",
      );
      setIsSaved(savedVendorIds.includes(String(vendor.id)));
    } catch {
      setIsSaved(false);
    }
  }, [vendor?.id]);

  useEffect(() => {
    if (vendor) {
      document.title = `${vendor.fullName} | HarEvent`;
    }
  }, [vendor]);

  const gallery = useMemo(() => {
    if (!vendor) return [];

    const images = [vendor.portfolioImage, ...(vendor.gallery || [])]
      .filter(Boolean)
      .map((url) => ({
        url,
        type: "image",
      }));

    const videos = (vendor.portfolioVideos || [])
      .filter(Boolean)
      .map((url) => ({
        url,
        type: "video",
      }));

    return [
      ...new Map(
        [...images, ...videos].map((item) => [
          `${item.type}-${item.url}`,
          item,
        ]),
      ).values(),
    ];
  }, [vendor]);

  const allMedia = useMemo(() => {
    const galleryItems = gallery.map((item) => ({
      ...item,
      type: item.type === "image" ? "photo" : item.type,
    }));

    const brochureItems = brochures
      .map((item, index) => {
        const url =
          typeof item === "string"
            ? item
            : item?.secureUrl ||
              item?.url ||
              item?.fileUrl ||
              item?.downloadUrl;

        if (!url) return null;

        return {
          type: "brochure",
          url,
          name:
            typeof item === "string"
              ? `Brochure ${index + 1}`
              : item?.title ||
                item?.originalName ||
                item?.name ||
                `Brochure ${index + 1}`,
          originalName:
            typeof item === "string"
              ? item.split("/").pop()
              : item?.originalName || item?.name || "Brochure.pdf",
          size: typeof item === "object" ? item?.size : null,
          id: item?._id || `brochure-${index}`,
        };
      })
      .filter(Boolean);

    return [...galleryItems, ...brochureItems];
  }, [gallery, brochures]);

  const mediaTabs = useMemo(
    () => [
      { key: "All media", icon: Images, count: allMedia.length },
      {
        key: "Photos",
        icon: Camera,
        count: gallery.filter((item) => item.type === "image").length,
      },
      {
        key: "Videos",
        icon: Video,
        count: gallery.filter((item) => item.type === "video").length,
      },
      { key: "Brochures", icon: BookOpen, count: brochures.length },
    ],
    [allMedia.length, gallery, brochures.length],
  );

  const visibleMedia = useMemo(() => {
    if (mediaFilter === "All media") return allMedia;

    if (mediaFilter === "Photos") {
      return allMedia.filter((item) => item.type === "photo");
    }

    if (mediaFilter === "Videos") {
      return allMedia.filter((item) => item.type === "video");
    }

    if (mediaFilter === "Brochures") {
      return allMedia.filter((item) => item.type === "brochure");
    }

    return [];
  }, [mediaFilter, allMedia]);

  const similarVendors = useMemo(() => {
    if (!vendor) return [];

    return vendorListings
      .filter(
        (item) =>
          item.id !== vendor.id &&
          (getVendorById(item.id)?.filterCategory ||
            item.filterCategory ||
            item.serviceType ||
            item.category) === vendor.filterCategory,
      )
      .slice(0, 3)
      .map((item) => {
        const profile = getVendorById(item.id);

        return toVendorProfile(
          profile ? { ...item, ...profile, slug: item.slug } : item,
        );
      });
  }, [vendor]);

  const recommendedVendors = useMemo(() => {
    if (!vendor) return [];

    const candidates = vendorListings
      .filter((item) => item.id !== vendor.id)
      .map((item) => {
        const profile = getVendorById(item.id);

        return toVendorProfile(
          profile ? { ...item, ...profile, slug: item.slug } : item,
        );
      })
      .filter((item) => item?.fullName && item?.slug);

    const sameCategory = candidates.filter(
      (item) => item.filterCategory === vendor.filterCategory,
    );

    const others = candidates.filter(
      (item) => item.filterCategory !== vendor.filterCategory,
    );

    const seen = new Set();

    return [...sameCategory, ...others]
      .filter((item) => {
        if (seen.has(item.id)) return false;

        seen.add(item.id);

        return true;
      })
      .slice(0, 4);
  }, [vendor]);

  const showNotice = (message) => {
    setNotice(message);

    window.setTimeout(() => {
      setNotice("");
    }, 2800);
  };

  const handleShareProfile = async () => {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${vendor.fullName} | HarEvent`,
          text: `View ${vendor.fullName}'s profile on HarEvent.`,
          url,
        });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      showNotice("Profile link copied to clipboard.");
    } catch {
      showNotice(
        "Could not copy the profile link. Please copy it from the address bar.",
      );
    }
  };
  const handleToggleSaveVendor = () => {
    if (!vendor?.id) return;

    const vendorIdValue = String(vendor.id);

    try {
      const savedVendorIds = JSON.parse(
        window.localStorage.getItem("harevent-saved-vendors") || "[]",
      );
      const savedSet = new Set(savedVendorIds.map(String));
      const willSave = !savedSet.has(vendorIdValue);

      if (willSave) {
        savedSet.add(vendorIdValue);
        showNotice("Vendor saved to your favourites.");
      } else {
        savedSet.delete(vendorIdValue);
        showNotice("Vendor removed from your favourites.");
      }

      window.localStorage.setItem(
        "harevent-saved-vendors",
        JSON.stringify([...savedSet]),
      );
      setIsSaved(willSave);
    } catch {
      showNotice("Could not update your saved vendors.");
    }
  };

  const requireLogin = (action) => {
    showNotice(`${action} requires login. Redirecting...`);

    window.setTimeout(() => {
      navigate("/?form=customer");
    }, 1000);
  };

  const scrollToQuote = () => {
    document.getElementById("quote-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const openTab = (tab) => {
    setActiveTab(tab);

    document.getElementById("details-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleQuoteSubmit = async (data) => {
    try {
      if (!backendVendor?._id) {
        showNotice("Vendor information is unavailable. Please try again.");
        return;
      }

      const guestCount = Number(data.guests);
      const budget = Number(data.budget);

      if (!Number.isInteger(guestCount) || guestCount < 1) {
        showNotice("Please enter a valid number of guests.");
        return;
      }

      if (!Number.isFinite(budget) || budget < 1) {
        showNotice("Please enter a valid budget.");
        return;
      }

      const payload = {
        vendorId: backendVendor._id,
        eventDate: data.date,
        eventLocation: data.city.trim(),
        guestCount,
        budget,
        message: data.requirements?.trim() || undefined,
      };

      const response = await createEnquiry(payload);

      if (response?.success) {
        toast.success(
          response.message || "Your enquiry has been submitted successfully!",
        );
      } else {
        toast.error(response?.message || "Failed to submit enquiry.");
      }

      return response;
    } catch (error) {
      console.error("Enquiry submission failed:", error);

      if (error.message?.toLowerCase().includes("authentication")) {
        requireLogin("Submitting your quote request");
        return { success: false };
      }

      toast.error(
        error.message || "Failed to submit enquiry. Please try again.",
      );

      return { success: false };
    }
  };

  const handleCall = () => {
    window.location.href = "tel:+917448181396";
  };

  if (!vendor && !backendVendor && vendorLoading) {
    return (
      <>
        <Navbar />
        <div className="he-not-found">
          <h1>Loading vendor...</h1>
        </div>
        <Footer />
      </>
    );
  }

  if (!vendor && !backendVendor) {
    return (
      <>
        <Navbar />

        <div className="he-not-found">
          <h1>Vendor Not Found</h1>

          <p>The vendor you are looking for does not exist.</p>

          <Link to="/" className="he-main-gradient-button">
            Back to Home
          </Link>
        </div>

        <Footer />
      </>
    );
  }

  const hasDistinctMarket =
    vendor.primaryMarket && vendor.primaryMarket !== vendor.location;

  return (
    <div className="he-profile-page">
      <Navbar />

      <main className="he-profile-container">
        {/* =========================================
            HERO PROFILE SECTION
        ========================================= */}
        <section className="he-profile-hero">
          {/* LEFT - IMAGE GALLERY */}
          <div className="he-gallery-area">
            <div className="he-main-gallery">
              {gallery[activeImage]?.type === "video" ? (
                <video
                  src={gallery[activeImage].url}
                  controls
                  playsInline
                  className="he-main-gallery-video"
                />
              ) : (
                <img
                  src={gallery[activeImage]?.url || "/preview.png"}
                  alt={vendor.imageAlt}
                  onError={(e) => {
                    e.currentTarget.src = "/preview.png";
                  }}
                />
              )}
<<<<<<< HEAD

              <VendorBadges vendor={vendor} size="lg" className="left-4" />

=======
              <VendorBadges vendor={vendor} size="lg" className="left-4" />
>>>>>>> origin/deployment
              <div className="he-verified-badge">
                <BadgeCheck size={17} />
                HarEvent Verified
              </div>

              {gallery.length > 1 && (
                <>
                  <button
                    className="he-gallery-arrow he-gallery-left"
                    onClick={() =>
                      setActiveImage(
                        (activeImage - 1 + gallery.length) % gallery.length,
                      )
                    }
                    aria-label="Previous image"
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    className="he-gallery-arrow he-gallery-right"
                    onClick={() =>
                      setActiveImage((activeImage + 1) % gallery.length)
                    }
                    aria-label="Next image"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>

            <div className="he-thumbnail-row">
              {gallery.map((media, index) => (
                <button
                  key={`${media.type}-${media.url}`}
                  className={`he-thumbnail ${
                    activeImage === index ? "active" : ""
                  }`}
                  onClick={() => setActiveImage(index)}
                >
                  {media.type === "video" ? (
                    <video
                      src={media.url}
                      preload="metadata"
                      muted
                      playsInline
                    />
                  ) : (
                    <img
                      src={media.url}
                      alt={`${vendor.fullName} ${index + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = "/preview.png";
                      }}
                    />
                  )}
                </button>
              ))}

              <button
                className="he-view-all-photos"
                onClick={() => openTab("Gallery")}
              >
                <Camera size={18} />
                <span>View All</span>
              </button>
            </div>
          </div>

          {/* RIGHT - VENDOR SUMMARY */}
          <div className="he-summary-column">
            <div className="he-vendor-summary">
              <div className="he-summary-title">
                <h1 title={vendor.fullName}>{vendor.fullName}</h1>
                <div className="he-summary-address">
                  <div className="he-summary-meta">
                    <div className="he-summary-meta-tags">
                      <span className="he-summary-location">
                        <MapPin size={14} />
                        {vendor.location}
                      </span>

                      {vendor.experienceYears ? (
                        <span className="he-summary-experience">
                          <Clock3 size={14} />
                          {`${vendor.experienceYears} Years Experience`}
                        </span>
                      ) : null}
                    </div>

                    {vendor.rating !== "New" && vendor.reviewCount > 0 && (
                      <span className="he-summary-rating">
                        <Star size={14} fill="currentColor" />
                        {vendor.rating}
                        <span>({vendor.reviewCount} reviews)</span>
                      </span>
                    )}
                  </div>

                  {vendor.fullAddress && (
                    <span className="he-summary-full-address">
                      {vendor.fullAddress}
                    </span>
                  )}
                </div>
              </div>

              <div className="he-summary-price">
                <div className="he-summary-price-copy">
                  <span className="he-summary-price-label">Starting price</span>

                  <div className="he-summary-price-value">
                    <strong>
                      <PriceValue
                        price={vendor.startingPrice ?? vendor.priceFrom}
                      />
                    </strong>
                  </div>

                  <small>Serving {vendor.primaryMarket}</small>
                </div>
              </div>

              <div className="he-summary-services">
                <span className="he-summary-label">Specialises in</span>

                <div className="he-summary-chips">
                  {vendor.services.slice(0, 3).map((service, index) => {
                    const serviceName =
                      typeof service === "string"
                        ? service
                        : service?.name || "Service";

                    return (
                      <span key={`${serviceName}-${index}`}>{serviceName}</span>
                    );
                  })}
                </div>
              </div>

              <div className="he-summary-actions">
                <button
                  type="button"
                  className="he-primary-action"
                  onClick={() => {
                    setCalendarOpen(true);
                    setSelectedDate("");
                  }}
                >
                  <CalendarDays size={17} />
                  Check availability
                </button>

                <button
                  type="button"
                  className="he-secondary-action"
                  onClick={() => {
                    scrollToQuote();
                    showNotice(
                      "Fill the enquiry form to send this vendor a hiring enquiry.",
                    );
                  }}
                >
                  Send Enquiry
                </button>
              </div>

              <div className="he-summary-quick">
                <button
                  type="button"
                  className="he-quick-icon he-quick-call"
                  onClick={handleCall}
                  aria-label="Call vendor"
                  title="Call vendor"
                >
                  <img src="/call.png" alt="Call" />
                </button>

                <button
                  type="button"
                  className="he-quick-icon he-quick-whatsapp"
                  onClick={() =>
                    window.open(
                      "https://wa.me/917448181396",
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                  aria-label="WhatsApp"
                  title="WhatsApp"
                >
                  <img src="/whatsapp.webp" alt="WhatsApp" />
                </button>

                <button
                  type="button"
                  className="he-quick-icon he-quick-instagram"
                  onClick={() =>
                    vendor.instagram
                      ? window.open(
                          `https://www.instagram.com/${String(
                            vendor.instagram,
                          ).replace(/^@/, "")}`,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      : null
                  }
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <img src="/instagram.webp" alt="Instagram" />
                </button>

                <button
                  type="button"
                  className="he-quick-icon he-quick-linkedin"
                  onClick={() =>
                    vendor.linkedin
                      ? window.open(
                          vendor.linkedin,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      : null
                  }
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
<<<<<<< HEAD
                  <img src="/linkedin.jpg" alt="LinkedIn" />
=======
                  <img src="/linkedin.jpg.jpeg" alt="LinkedIn" />
>>>>>>> origin/deployment
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            MAIN CONTENT + SIDEBAR
        ========================================= */}
        <div className="he-content-layout">
          <div className="he-main-content" id="details-section">
            {/* TABS */}
            <div className="he-tabs" role="tablist">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={activeTab === tab ? "active" : ""}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* OVERVIEW */}
            {activeTab === "Overview" && (
              <section className="he-section-card he-overview">
                <div className="he-overview-top">
                  <div className="he-overview-copy">
                    <span className="he-eyebrow">The vendor</span>

                    <h2 className="he-heading-playfair">
                      Meet {vendor.fullName}
                    </h2>

                    <p className="he-overview-lead">{vendor.about}</p>

                    <p className="he-overview-secondary">
                      A personal, detail-led approach to every celebration
                      {hasDistinctMarket
                        ? `, with regular work across ${vendor.primaryMarket}.`
                        : `, with work across nearby destinations.`}
                    </p>

                    <div className="he-overview-tags">
                      <span>
                        <Building2 size={14} />
                        {vendor.category}
                      </span>

                      <span>
                        <MapPin size={14} />
                        {vendor.location}
                      </span>
                    </div>
                  </div>

                  <aside className="he-verified-panel">
                    <div className="he-verified-panel-head">
                      <span className="he-verified-icon">
                        <BadgeCheck size={19} />
                      </span>

                      <div>
                        <strong>Verified by HarEvent</strong>
                        <small>Every detail checked</small>
                      </div>
                    </div>

                    <ul>
                      {verificationItems.map((item) => (
                        <li key={item}>
                          <Check size={14} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </aside>
                </div>

                <div className="he-overview-bento">
                  <article className="he-price-spotlight">
                    <span>Starting price</span>

                    <strong>
                      <PriceValue price={vendor.startingPrice} />
                    </strong>

                    <p>
                      Final quote depends on your date, guest count and chosen
                      package.
                    </p>
                  </article>

                  <article className="he-services-preview">
                    <div className="he-feature-head">
                      <div>
                        <span className="he-eyebrow">What's included</span>
                        <h3>Services offered</h3>
                      </div>

                      <span className="he-count-pill">
                        {vendor.services.length}
                      </span>
                    </div>

                    <ul>
                      {vendor.services.slice(0, 4).map((service, index) => {
                        const serviceName =
                          typeof service === "string"
                            ? service
                            : service?.name || "Service";

                        return (
                          <li key={`${serviceName}-${index}`}>
                            <span>
                              <Check size={13} />
                            </span>
                            {serviceName}
                          </li>
                        );
                      })}
                    </ul>
                  </article>

                  <article className="he-work-preview">
                    <div className="he-feature-head">
                      <div>
                        <span className="he-eyebrow">Portfolio</span>
                        <h3>Recent work</h3>
                      </div>
                    </div>

                    <div className="he-work-strip">
                      {gallery.slice(0, 4).map((media, index) => (
                        <button
                          key={`${media.type}-${media.url}`}
                          type="button"
                          onClick={() => {
                            setActiveImage(index);
                            setLightbox(true);
                          }}
                        >
                          {media.type === "video" ? (
                            <video
                              src={media.url}
                              muted
                              playsInline
                              preload="metadata"
                            />
                          ) : (
                            <img
                              src={media.url}
                              alt={`${vendor.fullName} portfolio`}
                              onError={(e) => {
                                e.currentTarget.src = "/preview.png";
                              }}
                            />
                          )}

                          <span>
                            {media.type === "video" ? (
                              <Video size={15} />
                            ) : (
                              <Camera size={15} />
                            )}
                            View
                          </span>
                        </button>
                      ))}
                    </div>
                  </article>
                </div>
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
                <div className="he-business-details">
                  <div className="he-details-head">
                    <span className="he-eyebrow">Business details</span>
                    <h3>Vendor information</h3>
                  </div>

                  <dl className="he-details-grid">
                    <div className="he-detail">
                      <dt>Business Name</dt>
                      <dd>{vendor.businessName || vendor.fullName || "—"}</dd>
                    </div>

                    <div className="he-detail">
                      <dt>Owner / Contact Name</dt>
                      <dd>{vendor.ownerName || "—"}</dd>
                    </div>

                    <div className="he-detail">
                      <dt>Years of Experience</dt>
                      <dd>{vendor.experienceYears || "—"}</dd>
                    </div>

                    <div className="he-detail">
                      <dt>Typical Response Time</dt>
                      <dd>{vendor.typicalResponseTime || "—"}</dd>
                    </div>

                    <div className="he-detail">
                      <dt>Starting Price</dt>
                      <dd>
                        {formatVendorPrice(
                          vendor.startingPrice ?? vendor.priceFrom,
                        )}
                      </dd>
                    </div>

                    <div className="he-detail">
                      <dt>Primary Vendor Category</dt>
                      <dd>{vendor.category || "—"}</dd>
                    </div>
                  </dl>

                  {vendor.subcategories?.length > 0 && (
                    <div className="he-details-block">
                      <span className="he-details-label">Subcategories</span>
                      <div className="he-details-chips">
                        {vendor.subcategories.map((item, index) => (
                          <span key={`${item}-${index}`}>{item}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="he-details-block">
                    <span className="he-details-label">Business Address</span>
                    <p className="he-details-address">
                      {vendor.fullAddress || "—"}
                    </p>
                  </div>

                  {vendor.cities?.length > 0 && (
                    <div className="he-details-block">
                      <span className="he-details-label">Service Cities</span>
                      <div className="he-details-chips">
                        {vendor.cities.map((item, index) => (
                          <span key={`${item}-${index}`}>{item}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="he-details-block">
                    <span className="he-details-label">About Our Business</span>
                    <p className="he-details-about">{vendor.about || "—"}</p>
                  </div>
                </div>
              </section>
            )}

            {/* PRICING & PACKAGES */}
            {activeTab === "Pricing & Packages" && (
              <section className="he-section-card he-pricing-tab">
                <div className="he-section-heading">
                  <div>
                    <span className="he-eyebrow">Packages</span>
                    <p>
                      Choose a package below or request a custom quote for your
                      event.
                    </p>
                  </div>

                  <span className="he-count-pill">
                    {vendor.packages?.length || 0} packages
                  </span>
                </div>
                <div className="he-package-list">
                  {(vendor.packages || []).map((pkg, index) => (
                    <article
                      className="he-package-card"
                      key={pkg.id || `${pkg.name}-${index}`}
                    >
                      <div className="he-package-head">
                        <h3>{pkg.name}</h3>

                        <strong className="he-package-price">
                          {formatVendorPrice(pkg.price)}
                        </strong>
                      </div>

                      {pkg.inclusions?.length > 0 && (
                        <ul className="he-package-inclusions">
                          {pkg.inclusions.map((item, itemIndex) => (
                            <li key={`${pkg.name}-inclusion-${itemIndex}`}>
                              <Check size={14} />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>

                <p className="he-pricing-note">
                  <ShieldCheck size={14} />
                  Packages can be tailored to your celebration. Final pricing is
                  confirmed after your enquiry.
                </p>
              </section>
            )}

            {/* SERVICES & FACILITIES */}
            {activeTab === "Service & Facilities" && (
              <section className="he-section-card he-services-tab">
                <div className="he-section-heading">
                  <div>
                    <span className="he-eyebrow">What's included</span>
                    <p>Everything you can book with this vendor.</p>
                  </div>

                  <span className="he-count-pill">
                    {vendor.services.length} services
                  </span>
                </div>

                <div className="he-service-showcase">
                  {vendor.services.map((service, index) => (
                    <article className="he-service-card" key={service}>
                      <span className="he-service-number" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="he-service-card-name">{service}</span>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* GALLERY */}
            {activeTab === "Gallery" && (
              <section className="he-section-card he-gallery-tab">
                <div className="he-media-tabs" role="tablist">
                  {mediaTabs.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="tab"
                        aria-selected={mediaFilter === item.key}
                        className={mediaFilter === item.key ? "active" : ""}
                        onClick={() => setMediaFilter(item.key)}
                      >
                        <Icon size={16} />
                        <span>{item.key}</span>
                        <span className="he-media-count">{item.count}</span>
                      </button>
                    );
                  })}
                </div>

                {visibleMedia.length > 0 ? (
                  <div className="he-photo-mosaic">
                    {visibleMedia.map((media, index) => (
                      <div
                        key={`${media.type}-${media.url}`}
                        className={
                          media.type === "brochure"
                            ? "he-brochure-tile"
                            : "he-photo-tile"
                        }
                      >
                        {media.type === "brochure" ? (
                          <article className="he-public-brochure-card">
                            <div className="he-public-brochure-icon">
                              <FileText size={23} />
                            </div>

                            <div className="he-public-brochure-info">
                              <h3>{media.name}</h3>

                              <p>
                                {media.originalName}
                                {media.size
                                  ? ` · ${(media.size / (1024 * 1024)).toFixed(1)} MB`
                                  : ""}
                              </p>
                            </div>

                            <div className="he-public-brochure-actions">
                              <button
                                type="button"
                                className="he-public-brochure-view"
                                onClick={() =>
                                  window.open(
                                    media.url,
                                    "_blank",
                                    "noopener,noreferrer",
                                  )
                                }
                              >
                                <Eye size={17} />
                                View
                              </button>

                              <a
                                href={media.url}
                                download={media.originalName || "Brochure.pdf"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="he-public-brochure-download"
                              >
                                <Download size={17} />
                                Download
                              </a>
                            </div>
                          </article>
                        ) : media.type === "video" ? (
                          <button
                            type="button"
                            className="he-photo-button"
                            onClick={() => {
                              const videoIndex = gallery.findIndex(
                                (item) =>
                                  item.type === "video" &&
                                  item.url === media.url,
                              );

                              if (videoIndex !== -1) {
                                setActiveImage(videoIndex);
                                setLightbox(true);
                              }
                            }}
                          >
                            <video
                              src={media.url}
                              muted
                              preload="metadata"
                              playsInline
                              className="he-gallery-video"
                            />

                            <span className="he-photo-overlay">
                              <Video size={16} />
                              View video
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="he-photo-button"
                            onClick={() => {
                              const imageIndex = gallery.findIndex(
                                (item) => item.url === media.url,
                              );

                              if (imageIndex !== -1) {
                                setActiveImage(imageIndex);
                                setLightbox(true);
                              }
                            }}
                          >
                            <img
                              src={media.url}
                              alt={`${vendor.fullName} gallery ${index + 1}`}
                              onError={(e) => {
                                e.currentTarget.src = "/preview.png";
                              }}
                            />

                            <span className="he-photo-overlay">
                              <Camera size={16} />
                              View photo
                            </span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="he-gallery-empty">
                    No {mediaFilter.toLowerCase()} available yet.
                  </p>
                )}
              </section>
            )}
          </div>

          {/* =========================================
              RIGHT SIDEBAR
          ========================================= */}
          <aside className="he-sidebar">
            <div id="quote-section">
              <QuoteForm
                vendor={vendor}
                onSubmit={handleQuoteSubmit}
                initialDate={selectedDate}
              />
            </div>
            {/* NEED HELP */}
            <div className="he-contact-card">
              <h3>Need help?</h3>

              <p>Talk to our event experts for free guidance.</p>

              <button onClick={handleCall}>
                <Phone size={15} />
                Call HarEvent
              </button>

              <Link to="/contact">
                Talk to an expert
                <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>

        {/* RECOMMENDED VENDORS */}
        {recommendedVendors.length > 0 && (
          <section className="he-recommend">
            <div className="he-recommend-head">
              <div>
                <span className="he-eyebrow">You may also like</span>

                <h2>Recommended vendors</h2>

                <p>More verified professionals for your celebration.</p>
              </div>

              <Link to="/vendor-categories" className="he-recommend-link">
                Browse all vendors
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="he-recommend-grid">
              {recommendedVendors.map((item) => (
                <article className="he-recommend-card" key={item.id}>
                  <span className="he-recommend-media">
                    <img
                      src={item.portfolioImage}
                      alt={item.fullName}
                      onError={(e) => {
                        e.currentTarget.src = "/preview.png";
                      }}
                    />
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
                    <VendorBadges vendor={item} />
                  </span>

                  <span className="he-recommend-body">
                    <span className="he-recommend-title-row">
                      <strong className="he-recommend-name">
                        {item.fullName}
                      </strong>
                      <span className="he-recommend-price-block">
                        <strong className="he-recommend-price">
                          {item.priceFrom || item.startingPrice}
                        </strong>
                      </span>
                    </span>

                    <span className="he-recommend-meta">
                      <MapPin size={13} />
                      {item.location}
                    </span>

                    <p className="he-recommend-desc">
                      {item.description || item.about || item.category}
                    </p>

                    <span className="he-recommend-actions">
                      <Link
                        to="/enquiry"
                        state={{ returnTo: `/vendors/${item.slug}` }}
                        className="he-recommend-inquiry"
                      >
                        Send Inquiry
                      </Link>
                      <Link
                        to={`/vendors/${item.slug}`}
                        className="he-recommend-profile"
                      >
                        View Profile
                      </Link>
                    </span>
                  </span>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* LIGHTBOX */}
      {lightbox && gallery[activeImage] && (
        <div className="he-lightbox" onClick={() => setLightbox(false)}>
          <button
            className="he-lightbox-close"
            onClick={() => setLightbox(false)}
            aria-label="Close media"
          >
            <X />
          </button>

          <button
            className="he-lightbox-prev"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImage(
                (activeImage - 1 + gallery.length) % gallery.length,
              );
            }}
            aria-label="Previous media"
          >
            <ChevronLeft />
          </button>

          {gallery[activeImage].type === "video" ? (
            <video
              src={gallery[activeImage].url}
              controls
              autoPlay
              playsInline
              className="he-lightbox-media"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <img
              src={gallery[activeImage].url}
              alt={vendor.fullName}
              className="he-lightbox-media"
              onClick={(e) => e.stopPropagation()}
              onError={(e) => {
                e.currentTarget.src = "/preview.png";
              }}
            />
          )}

          <button
            className="he-lightbox-next"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImage((activeImage + 1) % gallery.length);
            }}
            aria-label="Next media"
          >
            <ChevronRight />
          </button>
        </div>
      )}

      {/* NOTICE */}
      {notice && (
        <div className="he-notice">
          <CheckCircle2 size={17} />
          <span>{notice}</span>

          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {calendarOpen && (
        <AvailabilityCalendar
          open={calendarOpen}
          selectedDate={selectedDate}
          publicAvailability={publicAvailability}
          onClose={() => setCalendarOpen(false)}
          onSelect={(date) => {
            setSelectedDate(date);
            setCalendarOpen(false);
            document.getElementById("quote-section")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        />
      )}
    </div>
  );
}
