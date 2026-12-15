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
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getVendorById } from "../data/vendors";
import {
  getVendorListingBySlug,
  vendorListings,
} from "../data/vendorListings";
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
      listing.primaryMarket ||
      listing.cities?.join(", ") ||
      listing.location,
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

const eventTypes = [
  "Wedding",
  "Reception",
  "Pre-Wedding",
  "Birthday",
  "Corporate",
  "Other",
];

const verificationItems = [
  "Business",
  "Contact",
  "Photos",
  "Pricing",
];

function QuoteForm({ vendor, onSubmit }) {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    eventType: "Wedding",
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

        <p>
          Share a few details and {vendor.fullName} will get back
          with a tailored quote.
        </p>
      </div>

      <div className="he-quote-body">
        <div className="he-quote-step">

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

            <label className="he-field">
              <span>Guests</span>
              <select
                value={data.guests}
                onChange={(e) => update("guests", e.target.value)}
              >
                <option value="">Select guests</option>
                <option>Below 50</option>
                <option>50 - 100</option>
                <option>100 - 250</option>
                <option>250 - 500</option>
                <option>500 - 1000</option>
                <option>1000+</option>
              </select>
              {errors.guests && (
                <small className="he-error">{errors.guests}</small>
              )}
            </label>
          </div>

          <div className="he-event-picker">
            <span className="he-field-label">Event type</span>

            <div className="he-event-chips">
              {eventTypes.map((type) => (
                <button
                  type="button"
                  key={type}
                  className={
                    data.eventType === type ? "is-active" : ""
                  }
                  aria-pressed={data.eventType === type}
                  onClick={() => update("eventType", type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <label className="he-field">
            <span>Budget</span>
            <select
              value={data.budget}
              onChange={(e) => update("budget", e.target.value)}
            >
              <option value="">Select budget</option>
              <option>Below ₹50,000</option>
              <option>₹50,000 - ₹1 Lakh</option>
              <option>₹1 Lakh - ₹3 Lakh</option>
              <option>₹3 Lakh - ₹5 Lakh</option>
              <option>Above ₹5 Lakh</option>
            </select>
          </label>

        </div>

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
                    e.target.value.replace(/\D/g, "").slice(0, 10)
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

export default function VendorProfile() {
  const { vendorId } = useParams();
  const navigate = useNavigate();

  const listing = getVendorListingBySlug(vendorId);
  const profileVendor = getVendorById(vendorId);
  const vendor = useMemo(
    () => toVendorProfile(profileVendor || listing),
    [profileVendor, listing]
  );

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

    const images = [vendor.portfolioImage, ...(vendor.gallery || [])];

    return [...new Set(images.filter(Boolean))];
  }, [vendor]);

  const mediaTabs = useMemo(
    () => [
      { key: "All media", icon: Images, count: gallery.length },
      { key: "Photos", icon: Camera, count: gallery.length },
      { key: "Videos", icon: Video, count: 0 },
      { key: "Documents", icon: FileText, count: 0 },
      { key: "Brochures", icon: BookOpen, count: 0 },
    ],
    [gallery.length]
  );

  const visibleMedia = useMemo(
    () =>
      mediaFilter === "All media" || mediaFilter === "Photos"
        ? gallery
        : [],
    [mediaFilter, gallery]
  );

  const similarVendors = useMemo(() => {
    if (!vendor) return [];

    return vendorListings
      .filter(
        (item) =>
          item.id !== vendor.id &&
          (getVendorById(item.id)?.filterCategory ||
            item.filterCategory ||
            item.serviceType ||
            item.category) === vendor.filterCategory
      )
      .slice(0, 3)
      .map((item) => {
        const profile = getVendorById(item.id);

        return toVendorProfile(
          profile
            ? { ...item, ...profile, slug: item.slug }
            : item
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
          profile
            ? { ...item, ...profile, slug: item.slug }
            : item
        );
      })
      .filter((item) => item?.fullName && item?.slug);

    const sameCategory = candidates.filter(
      (item) => item.filterCategory === vendor.filterCategory
    );

    const others = candidates.filter(
      (item) => item.filterCategory !== vendor.filterCategory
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
      showNotice("Could not copy the profile link. Please copy it from the address bar.");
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

  if (!vendor) {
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
              <img
                src={gallery[activeImage]}
                alt={vendor.imageAlt}
                onError={(e) => {
                  e.currentTarget.src = "/preview.png";
                }}
              />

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
                        (activeImage - 1 + gallery.length) %
                          gallery.length
                      )
                    }
                    aria-label="Previous image"
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    className="he-gallery-arrow he-gallery-right"
                    onClick={() =>
                      setActiveImage(
                        (activeImage + 1) % gallery.length
                      )
                    }
                    aria-label="Next image"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>

            <div className="he-thumbnail-row">
              {gallery.map((image, index) => (
                <button
                  key={image}
                  className={`he-thumbnail ${
                    activeImage === index ? "active" : ""
                  }`}
                  onClick={() => setActiveImage(index)}
                >
                  <img
                    src={image}
                    alt={`${vendor.fullName} ${index + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = "/preview.png";
                    }}
                  />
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
                    {vendor.priceFrom || vendor.startingPrice}
                  </strong>
                </div>

                <small>Serving {vendor.primaryMarket}</small>
              </div>
            </div>

            <div className="he-summary-services">
              <span className="he-summary-label">Specialises in</span>

              <div className="he-summary-chips">
                {vendor.services.slice(0, 3).map((service) => (
                  <span key={service}>{service}</span>
                ))}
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
                    "noopener,noreferrer"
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
                      vendor.fullAddress || vendor.location
                    )}`,
                    "_blank",
                    "noopener,noreferrer"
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
                      Based in {vendor.location}, the vendor brings
                      a personal, detail-led approach to every
                      celebration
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

                    <strong>{vendor.startingPrice}</strong>

                    <p>
                      Final quote depends on your date, guest
                      count and chosen package.
                    </p>
                  </article>

                  <article className="he-services-preview">
                    <div className="he-feature-head">
                      <div>
                        <span className="he-eyebrow">
                          What's included
                        </span>
                        <h3>Services offered</h3>
                      </div>

                      <span className="he-count-pill">
                        {vendor.services.length}
                      </span>
                    </div>

                    <ul>
                      {vendor.services.slice(0, 4).map((service) => (
                        <li key={service}>
                          <span>
                            <Check size={13} />
                          </span>
                          {service}
                        </li>
                      ))}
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
                      {gallery.slice(0, 4).map((image, index) => (
                        <button
                          key={image}
                          onClick={() => {
                            setActiveImage(index);
                            setLightbox(true);
                          }}
                        >
                          <img
                            src={image}
                            alt={`${vendor.fullName} portfolio`}
                            onError={(e) => {
                              e.currentTarget.src = "/preview.png";
                            }}
                          />
                          <span>
                            <Camera size={15} />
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
                      Choose a package below or request a custom
                      quote for your event.
                    </p>
                  </div>

                  <span className="he-count-pill">
                    {vendor.packages?.length || 0} packages
                  </span>
                </div>

                <div className="he-package-list">
                  {(vendor.packages || []).map((pkg) => (
                    <article
                      className="he-package-card"
                      key={pkg.name}
                    >
                      <div className="he-package-head">
                        <h3>{pkg.name}</h3>

                        <strong className="he-package-price">
                          {pkg.price}
                        </strong>
                      </div>

                      {pkg.inclusions?.length > 0 && (
                        <ul className="he-package-inclusions">
                          {pkg.inclusions.map((item) => (
                            <li key={item}>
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
                  Packages can be tailored to your celebration. Final
                  pricing is confirmed after your enquiry.
                </p>
              </section>
            )}

            {/* SERVICES & FACILITIES */}
            {activeTab === "Service & Facilities" && (
              <section className="he-section-card he-services-tab">
                <div className="he-section-heading">
                  <div>
                    <span className="he-eyebrow">
                      What's included
                    </span>
                    <h2>Services & facilities</h2>
                    <p>
                      Everything you can book with this vendor.
                    </p>
                  </div>

                  <span className="he-count-pill">
                    {vendor.services.length} services
                  </span>
                </div>

                <div className="he-service-showcase">
                  {vendor.services.map((service, index) => (
                    <article
                      className="he-service-card"
                      key={service}
                    >
                      <span
                        className="he-service-number"
                        aria-hidden="true"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="he-service-card-name">
                        {service}
                      </span>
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

                  <span className="he-count-pill">
                    {gallery.length} media
                  </span>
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
                        className={
                          mediaFilter === item.key ? "active" : ""
                        }
                        onClick={() => setMediaFilter(item.key)}
                      >
                        <Icon size={16} />
                        <span>{item.key}</span>
                        <span className="he-media-count">
                          {item.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {visibleMedia.length > 0 ? (
                  <div className="he-photo-mosaic">
                    {visibleMedia.map((image, index) => (
                      <button
                        key={image}
                        className="he-photo-tile"
                        onClick={() => {
                          setActiveImage(index);
                          setLightbox(true);
                        }}
                      >
                        <img
                          src={image}
                          alt={`${vendor.fullName} gallery ${
                            index + 1
                          }`}
                          onError={(e) => {
                            e.currentTarget.src = "/preview.png";
                          }}
                        />

                        <span className="he-photo-overlay">
                          <Camera size={16} />
                          View photo
                        </span>
                      </button>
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
                      onClick={() =>
                        navigate(`/vendors/${item.slug}`)
                      }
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

              <p>
                Need help choosing the right vendor for your
                event?
              </p>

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

                <p>
                  More verified professionals for your celebration.
                </p>
              </div>

              <Link
                to="/vendor-categories"
                className="he-recommend-link"
              >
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
                    <span className="he-recommend-cat">
                      {item.category}
                    </span>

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
        <div
          className="he-lightbox"
          onClick={() => setLightbox(false)}
        >
          <button
            className="he-lightbox-close"
            onClick={() => setLightbox(false)}
            aria-label="Close image"
          >
            <X />
          </button>

          <button
            className="he-lightbox-prev"
            onClick={(e) => {
              e.stopPropagation();

              setActiveImage(
                (activeImage - 1 + gallery.length) %
                  gallery.length
              );
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft />
          </button>

          <img
            src={gallery[activeImage]}
            alt={vendor.fullName}
            onClick={(e) => e.stopPropagation()}
          />

          <button
            className="he-lightbox-next"
            onClick={(e) => {
              e.stopPropagation();

              setActiveImage(
                (activeImage + 1) % gallery.length
              );
            }}
            aria-label="Next photo"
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