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
import { FaInstagram, FaLinkedinIn } from "react-icons/fa";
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
import "./VendorProfile.css";

function toVendorProfile(listing) {
  if (!listing) return null;

  return {
    ...listing,
    fullName: listing.fullName || listing.businessName,
    startingPrice:
      listing.startingPrice ||
      [listing.priceFrom, listing.priceNote].filter(Boolean).join(" "),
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

    console.log("SEND ENQUIRY BUTTON CLICKED", data);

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
      console.log("Enquiry validation failed:", next);
      return;
    }

    try {
      console.log("Calling onSubmit...");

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

function AvailabilityCalendar({
  open,
  onClose,
  onSelect,
  selectedDate,
  publicAvailability,
}) {
  const [viewMonth, setViewMonth] = useState(new Date());

  const year = viewMonth.getFullYear();
  const monthIndex = viewMonth.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minDate = new Date();
  minDate.setHours(0, 0, 0, 0);

  const monthLabel = viewMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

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

  const blockedDates = new Set(
    (publicAvailability?.blockedDates || []).map((item) =>
      getDateKey(item.bookedDate),
    ),
  );

  const manualBookedDates = new Set(
    (publicAvailability?.manualBookedDates || []).map((item) =>
      getDateKey(item.bookedDate),
    ),
  );

  const acceptedBookedDates = new Set(
    (publicAvailability?.bookedDates || []).map((item) =>
      getDateKey(item.eventDate),
    ),
  );

  const goPrev = () =>
    setViewMonth((v) => new Date(v.getFullYear(), v.getMonth() - 1, 1));

  const goNext = () =>
    setViewMonth((v) => new Date(v.getFullYear(), v.getMonth() + 1, 1));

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

    return date < minDate || Boolean(getDayStatus(d));
  };

  const isSelected = (d) => {
    return getDayKey(d) === selectedDate;
  };

  const isToday = (d) => {
    const date = new Date(year, monthIndex, d);
    date.setHours(0, 0, 0, 0);
    return date.getTime() === today.getTime();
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
        <button
          type="button"
          className="he-calendar-close"
          onClick={onClose}
          aria-label="Close calendar"
        >
          <X size={18} />
        </button>

        <div className="he-calendar-head">
          <h2 className="he-calendar-title">Check availability</h2>
          <p className="he-calendar-sub">
            Pick your event date. We will use it in your enquiry to this vendor.
          </p>
        </div>

        <div className="he-calendar-nav">
          <button
            type="button"
            className="he-calendar-nav-btn"
            onClick={goPrev}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="he-calendar-month">{monthLabel}</span>

          <button
            type="button"
            className="he-calendar-nav-btn"
            onClick={goNext}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="he-calendar-week">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="he-calendar-weekday">
              {d}
            </div>
          ))}
        </div>

        <div className="he-calendar-grid">
          {[...Array(firstDay)].map((_, i) => (
            <div key={`pad-${i}`} className="he-calendar-day pad" />
          ))}

          {[...Array(daysInMonth)].map((_, i) => {
            const d = i + 1;
            const status = getDayStatus(d);
            const disabled = isDisabled(d);

            return (
              <button
                key={d}
                type="button"
                className={`he-calendar-day
                  ${disabled ? "disabled" : ""}
                  ${status}
                  ${isSelected(d) ? "selected" : ""}
                  ${isToday(d) ? "today" : ""}
                `}
                onClick={() => handleDay(d)}
                disabled={disabled}
                title={
                  status === "blocked"
                    ? "Blocked by vendor"
                    : status === "booked"
                      ? "Already booked"
                      : ""
                }
              >
                {d}
              </button>
            );
          })}

          {[...Array(Math.max(0, 42 - firstDay - daysInMonth))].map((_, i) => (
            <div key={`pad2-${i}`} className="he-calendar-day pad" />
          ))}
        </div>

        <button
          type="button"
          className="he-calendar-done"
          onClick={onClose}
          disabled={!selectedDate}
        >
          Done{selectedDate ? ` — ${selectedDate}` : ""}
        </button>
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

        const response = await getPublicVendors();

        if (!response?.success) {
          throw new Error(response?.message || "Unable to load vendors.");
        }

        const vendors = response.data?.vendors || response.data || [];

        const localVendor =
          getVendorById(vendorId) || getVendorListingBySlug(vendorId);

        const matchedVendor = vendors.find(
          (item) =>
            item.publicVendorId === vendorId ||
            item.businessName?.toLowerCase() ===
              localVendor?.fullName?.toLowerCase() ||
            item.businessName?.toLowerCase() ===
              localVendor?.businessName?.toLowerCase(),
        );
        if (isMounted) {
          console.table(
            vendors.map((item) => ({
              mongoId: item._id,
              publicVendorId: item.publicVendorId,
              businessName: item.businessName,
              categoryIds: item.categoryIds,
            })),
          );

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
    if (!backendVendor?._id) return;

    let cancelled = false;

    const loadPublicAvailability = async () => {
      try {
        const response = await getPublicVendorCalendarAvailability(
          backendVendor._id,
        );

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
  }, [backendVendor?._id]);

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
    console.log("Vendor event types with IDs:", eventTypes);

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
      fullAddress: [
        address.address,
        address.city,
        address.state,
        address.country,
      ]
        .filter(Boolean)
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
      { key: "Documents", icon: FileText, count: 0 },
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
    console.log("SEND ENQUIRY HANDLER CALLED", data);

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

      console.log("Enquiry payload:", payload);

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
          <div className="he-vendor-summary">
            <div className="he-summary-title">
              <h1 className="he-heading-playfair" title={vendor.fullName}>
                {vendor.fullName}
              </h1>
              <div className="he-summary-address">
                <div className="he-summary-location-row">
                  <span className="he-summary-location">
                    <MapPin size={14} />
                    {vendor.location}
                  </span>

                  <div
                    className="he-summary-toolbar"
                    aria-label="Profile actions"
                  >
                    <button
                      type="button"
                      className="he-quick-icon he-toolbar-icon"
                      onClick={handleShareProfile}
                      aria-label="Share profile"
                      title="Share profile"
                    >
                      <Share2 size={17} />
                    </button>

                    <button
                      type="button"
                      className={`he-quick-icon he-quick-save${isSaved ? " is-saved" : ""}`}
                      onClick={handleToggleSaveVendor}
                      aria-label={
                        isSaved ? "Remove saved vendor" : "Save vendor"
                      }
                      title={isSaved ? "Remove saved vendor" : "Save vendor"}
                    >
                      <Bookmark
                        size={17}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                {vendor.rating !== "New" && vendor.reviewCount > 0 && (
                  <span className="he-summary-rating">
                    <Star size={14} fill="currentColor" />
                    {vendor.rating}
                    <span>({vendor.reviewCount} reviews)</span>
                  </span>
                )}

                {vendor.fullAddress && (
                  <span className="he-summary-full-address">
                    {vendor.fullAddress}
                  </span>
                )}
              </div>
            </div>

            <div className="he-summary-price">
              <div className="he-summary-price-copy">
                <span>Starting price</span>

                <div className="he-summary-price-value">
                  <strong>
                    {formatVendorPrice(
                      vendor.startingPrice ?? vendor.priceFrom,
                    )}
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
                <Phone size={17} />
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
                <MessageCircle size={17} />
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
                <FaInstagram size={17} />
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
                <FaLinkedinIn size={17} />
              </button>
            </div>

            <div className="he-summary-footer">
              <span>
                <ShieldCheck size={14} />
                Verified profile
              </span>

              <span>
                <Clock3 size={14} />
                Flexible packages
              </span>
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

                    <strong>{formatVendorPrice(vendor.startingPrice)}</strong>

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

            {/* Similar Vendors */}
            {similarVendors.length > 0 && (
              <div className="he-sidebar-card">
                <div className="he-sidebar-card-header">
                  <h3>Similar vendors</h3>
                </div>

                <div className="he-similar-list">
                  {similarVendors.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => navigate(`/vendors/${item.slug}`)}
                    >
                      <img
                        src={item.portfolioImage}
                        alt={item.fullName}
                        onError={(e) => {
                          e.currentTarget.src = "/preview.png";
                        }}
                      />

                      <div>
                        <strong>{item.fullName}</strong>

                        <div className="he-similar-meta">
                          <span className="he-similar-price">
                            {item.startingPrice}
                          </span>

                          {Number(item.rating) ? (
                            <span className="he-similar-rate">
                              <Star size={11} fill="currentColor" />
                              {item.rating}
                            </span>
                          ) : (
                            <span className="he-similar-rate is-new">New</span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* Contact */}
            <div className="he-contact-card">
              <div>
                <Phone size={24} />
              </div>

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
                <button
                  type="button"
                  className="he-recommend-card"
                  key={item.id}
                  onClick={() => navigate(`/vendors/${item.slug}`)}
                >
                  <span className="he-recommend-media">
                    <img
                      src={item.portfolioImage}
                      alt={item.fullName}
                      onError={(e) => {
                        e.currentTarget.src = "/preview.png";
                      }}
                    />

                    <span className="he-recommend-badge">
                      <BadgeCheck size={12} />
                      Verified
                    </span>
                  </span>

                  <span className="he-recommend-body">
                    <span className="he-recommend-cat">{item.category}</span>

                    <strong className="he-recommend-name">
                      {item.fullName}
                    </strong>

                    <span className="he-recommend-meta">
                      <MapPin size={13} />
                      {item.location}
                    </span>

                    <span className="he-recommend-foot">
                      <strong>{item.startingPrice}</strong>

                      <span className="he-recommend-rate">
                        {Number(item.rating) ? (
                          <>
                            <Star size={11} fill="currentColor" />
                            {item.rating}
                          </>
                        ) : (
                          "New"
                        )}
                      </span>
                    </span>
                  </span>
                </button>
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
