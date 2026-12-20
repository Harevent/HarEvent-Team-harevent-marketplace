import { useEffect, useMemo, useState } from "react";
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
import { getVendorById } from "../data/vendors";
import { getPublicVendors, getPublicVendorBrochures } from "../services/api";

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

const guestOptions = [
  "Below 50",
  "50 - 100",
  "100 - 250",
  "250 - 500",
  "500 - 1000",
  "1000+",
];

const budgetOptions = [
  "Below ₹50,000",
  "₹50,000 - ₹1 Lakh",
  "₹1 Lakh - ₹3 Lakh",
  "₹3 Lakh - ₹5 Lakh",
  "Above ₹5 Lakh",
];

const verificationItems = ["Business", "Contact", "Photos", "Pricing"];

function QuoteForm({ vendor, onSubmit }) {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    city: "",
    guests: "",
    budget: "",
    requirements: "",
  });

  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setData((old) => ({
      ...old,
      [key]: value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    const next = {};

    if (!data.name.trim()) {
      next.name = "Enter your name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      next.email = "Enter a valid email.";
    }

    if (!/^[6-9]\d{9}$/.test(data.phone)) {
      next.phone = "Enter a valid 10-digit mobile number.";
    }

    if (!data.date) {
      next.date = "Select event date.";
    }

    if (!data.guests) {
      next.guests = "Select guests.";
    }

    if (!data.city.trim()) {
      next.city = "Select or enter city.";
    }

    setErrors(next);

    if (Object.keys(next).length === 0) {
      onSubmit(data);
    }
  };

  return (
    <form className="he-quote-card" onSubmit={submit} noValidate>
      <div className="he-quote-intro">
        <span className="he-quote-badge">
          <Sparkles size={13} />
          Free enquiry
        </span>

        <h2 className="he-quote-title">{vendor.fullName}</h2>

        <p>Share a few details to get a tailored quote for your event.</p>
      </div>

      <div className="he-quote-body">
        <div className="he-quote-step">
          <div className="he-quote-step">
            <div className="he-quote-grid">
              <label className="he-field">
                <span>Full name</span>
                <input
                  type="text"
                  placeholder="Your name"
                  value={data.name}
                  onChange={(e) => update("name", e.target.value)}
                />
                {errors.name && (
                  <small className="he-error">{errors.name}</small>
                )}
              </label>

              <label className="he-field">
                <span>Mobile</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength="10"
                  placeholder="10-digit number"
                  value={data.phone}
                  onChange={(e) =>
                    update(
                      "phone",
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                />
                {errors.phone && (
                  <small className="he-error">{errors.phone}</small>
                )}
              </label>
            </div>

            <label className="he-field">
              <span>Email</span>
              <input
                type="email"
                placeholder="you@example.com"
                value={data.email}
                onChange={(e) => update("email", e.target.value)}
              />
              {errors.email && (
                <small className="he-error">{errors.email}</small>
              )}
            </label>
            <div className="he-quote-grid">
              <label className="he-field">
                <span>Event date</span>
                <div className="he-input-icon">
                  <CalendarDays size={15} />
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={data.date}
                    onChange={(e) => update("date", e.target.value)}
                  />
                </div>
                {errors.date && (
                  <small className="he-error">{errors.date}</small>
                )}
              </label>

              <div className="he-field">
                <span>Guests</span>
                <SearchableSelect
                  searchable={false}
                  showSearchIcon={false}
                  value={data.guests}
                  onChange={(value) => update("guests", value)}
                  options={guestOptions}
                  placeholder="Select guests"
                  ariaLabel="Guests"
                />
                {errors.guests && (
                  <small className="he-error">{errors.guests}</small>
                )}
              </div>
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

            <div className="he-field">
              <span>Budget</span>
              <SearchableSelect
                searchable={false}
                showSearchIcon={false}
                value={data.budget}
                onChange={(value) => update("budget", value)}
                options={budgetOptions}
                placeholder="Select budget"
                ariaLabel="Budget"
              />
            </div>
          </div>

          <label className="he-field">
            <span>Customer requirements</span>
            <textarea
              rows={3}
              placeholder="Share your event details, preferences, or special requests..."
              value={data.requirements}
              onChange={(e) => update("requirements", e.target.value)}
            />
          </label>
        </div>

        <button className="he-quote-submit" type="submit">
          <span>Send enquiry</span>
          <ArrowRight size={17} />
        </button>

        <p className="he-secure-note">
          <ShieldCheck size={13} />
          Shared only with this vendor. No spam.
        </p>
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

export default function VendorProfile() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [backendVendor, setBackendVendor] = useState(null);
  const [vendorLoading, setVendorLoading] = useState(true);
  const [brochures, setBrochures] = useState([]);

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

          console.log("Current profile slug:", vendorId);

          setBackendVendor(matchedVendor || null);
          console.log("Matched HEV-001:", matchedVendor);
          console.log("Vendor packages:", matchedVendor?.packages);
          console.log("Profile photo:", matchedVendor?.profilePhoto);
          console.log("Portfolio media:", matchedVendor?.portfolioMedia);
          console.table(
            (matchedVendor?.portfolioMedia || []).map((item) => ({
              publicId: item.publicId,
              resourceType: item.resourceType,
              type: item.type,
              format: item.format,
              secureUrl: item.secureUrl,
            })),
          );
          console.log("Event types:", matchedVendor?.eventTypeIds);
          console.log("Contact details:", {
            phone: matchedVendor?.contactPhone,
            email: matchedVendor?.contactEmail,
            whatsapp: matchedVendor?.whatsapp,
            website: matchedVendor?.website,
          });
          console.log("Experience:", matchedVendor?.experienceYears);
          console.log("Verification:", {
            approvalStatus: matchedVendor?.approvalStatus,
            isActive: matchedVendor?.isActive,
          });
          console.log(
            "Backend category details:",
            JSON.stringify(matchedVendor?.categoryIds, null, 2),
          );

          console.log(
            "Backend location details:",
            JSON.stringify(matchedVendor?.location, null, 2),
          );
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
      .map((event) => event?.name)
      .filter(Boolean);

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

  const handleQuoteSubmit = () => {
    requireLogin("Submitting your quote request");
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
              <h1 title={vendor.fullName}>{vendor.fullName}</h1>

              <div className="he-summary-address">
                <span className="he-summary-location">
                  <MapPin size={14} />
                  {vendor.location}
                </span>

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
                onClick={scrollToQuote}
              >
                <CalendarDays size={17} />
                Check availability
              </button>

              <button
                type="button"
                className="he-secondary-action"
                onClick={() => requireLogin("Hiring this vendor")}
              >
                Hire vendor
              </button>
            </div>

            <div className="he-summary-quick">
              <button
                type="button"
                className="he-quick-icon"
                onClick={handleShareProfile}
                aria-label="Share profile"
                title="Share profile"
              >
                <Share2 size={17} />
              </button>

              <button
                type="button"
                className="he-quick-icon"
                onClick={handleCall}
                aria-label="Call vendor"
                title="Call vendor"
              >
                <Phone size={17} />
              </button>

              <button
                type="button"
                className="he-quick-icon"
                onClick={() => requireLogin("Saving this vendor")}
                aria-label="Save vendor"
                title="Save vendor"
              >
                <Bookmark size={17} />
              </button>

              <button
                type="button"
                className="he-quick-icon"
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
                className="he-quick-icon"
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      vendor.fullAddress || vendor.location,
                    )}`,
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
                aria-label="Get directions"
                title="Get directions"
              >
                <MapPin size={17} />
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

                    <h2>Meet {vendor.fullName}</h2>

                    <p className="he-overview-lead">{vendor.about}</p>

                    <p className="he-overview-secondary">
                      Based in {vendor.location}, the vendor brings a personal,
                      detail-led approach to every celebration
                      {hasDistinctMarket
                        ? ` and regularly works across ${vendor.primaryMarket}.`
                        : ` and works across nearby destinations.`}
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
                          {item} verified
                        </li>
                      ))}
                    </ul>
                  </aside>
                </div>

                <div className="he-overview-bento">
                  <article className="he-price-spotlight">
                    <div className="he-price-spotlight-head">
                      <span>Starting price</span>
                      <Sparkles size={18} />
                    </div>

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
                    <h2>Pricing & packages</h2>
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
                    <h2>Services & facilities</h2>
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
                <div className="he-section-heading">
                  <div>
                    <h2>Gallery</h2>
                  </div>
                  <span className="he-count-pill">{allMedia.length} media</span>
                </div>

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
                          <video
                            src={media.url}
                            controls
                            preload="metadata"
                            playsInline
                            className="he-gallery-video"
                          />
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
              <QuoteForm vendor={vendor} onSubmit={handleQuoteSubmit} />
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
                        <span>{item.startingPrice}</span>
                        <small>
                          {Number(item.rating)
                            ? `★ ${item.rating}`
                            : "New vendor"}
                        </small>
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

              <p>Need help choosing the right vendor for your event?</p>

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
    </div>
  );
}
