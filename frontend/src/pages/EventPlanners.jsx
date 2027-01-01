import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, MapPin, Search, X } from "lucide-react";
import { searchIndianSubdistricts } from "../data/cities";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Banner from "../components/Banner";

const PAGE_SIZE = 12;

const SUBCATEGORIES = [
  "All",
  "Wedding",
  "Destination Wedding",
  "Birthday",
  "Naming Ceremony/Baby Shower",
  "Corporate Events",
];

const eventPlanners = [
  {
    id: "aura-weddings-events",
    businessName: "Aura Weddings & Events",
    subcategory: "Wedding",
    description:
      "Full wedding planning with decor, catering, photography, makeup and entertainment in one package.",
    location: "Mumbai & Pune",
    priceFrom: "₹2.5 Lakh",
    services: [
      "Mandap Decorators",
      "Wedding Caterers",
      "Wedding Photography",
      "Wedding Makeup",
      "DJs",
    ],
    portfolioImage: "/Golden Mandap Wedding Ceremony.png",
    imageAlt: "Golden mandap wedding ceremony",
  },
  {
    id: "pune-royal-knots",
    businessName: "Royal Knots Pune",
    subcategory: "Wedding",
    description:
      "End-to-end Pune wedding management covering venue booking, floral styling, sangeet and makeup.",
    location: "Pune",
    priceFrom: "₹1.9 Lakh",
    services: [
      "Wedding Hall",
      "Floral Decorators",
      "Sangeet Choreographers",
      "Bridal Makeup Artists",
      "DJs",
    ],
    portfolioImage: "/Luxurious Ivory Floral Wedding Stage.png",
    imageAlt: "Ivory floral wedding stage in Pune",
  },
  {
    id: "regal-canvas-destination",
    businessName: "Regal Canvas Destination Planners",
    subcategory: "Destination Wedding",
    description:
      "End-to-end styling, venue selection and logistics for destination weddings and celebrations.",
    location: "Goa & Udaipur",
    priceFrom: "₹6 Lakh",
    services: [
      "Destination Wedding",
      "Resorts",
      "Floral Decorators",
      "Outdoor Catering",
      "Drone Photography",
    ],
    portfolioImage: "/Waterfront Romance Under a Floral Canopy.png",
    imageAlt: "Waterfront wedding under a floral canopy",
  },
  {
    id: "grandeur-palace-heritage",
    businessName: "Grandeur Palace & Heritage Planners",
    subcategory: "Destination Wedding",
    description:
      "Royal fort and palace weddings with mandap styling, catering and cinematic photography.",
    location: "Jaipur",
    priceFrom: "₹8.5 Lakh",
    services: [
      "Palace & Heritage Venues",
      "Mandap Decorators",
      "Wedding Caterers",
      "Cinematic Video",
      "Bridal Mehndi",
    ],
    portfolioImage: "/Opulent Indian Garden Wedding Mandap.png",
    imageAlt: "Opulent garden wedding mandap",
  },
  {
    id: "sanskriti-ceremonies",
    businessName: "Sanskriti Ceremonies & Celebrations",
    subcategory: "Wedding",
    description:
      "Traditional weddings with mandap decor, pandit arrangements and ritual coordination.",
    location: "Mumbai",
    priceFrom: "₹1.5 Lakh",
    services: [
      "Mandap Decorators",
      "Wedding Pandits",
      "Traditional Decorators",
      "Wedding Caterers",
      "Dhol Pathak",
    ],
    portfolioImage: "/Lavish Red and Gold Wedding Stage.png",
    imageAlt: "Red and gold traditional wedding stage",
  },
  {
    id: "ocean-breeze-coastal",
    businessName: "Ocean Breeze Coastal Planners",
    subcategory: "Destination Wedding",
    description:
      "Beachfront weddings and sundowner cocktail nights with floral styling and drone coverage.",
    location: "Goa",
    priceFrom: "₹4.2 Lakh",
    services: [
      "Destination Wedding",
      "Resorts",
      "Outdoor Event Decorators",
      "Drone Photography",
      "Club DJs",
    ],
    portfolioImage: "/Golden-Hour Garden Wedding Ceremony.png",
    imageAlt: "Golden hour garden wedding ceremony",
  },
  {
    id: "celebrations-unlimited",
    businessName: "Celebrations Unlimited",
    subcategory: "Birthday",
    description:
      "Themed birthday parties with balloon decor, custom cake, games, entertainment and photography.",
    location: "Bengaluru",
    priceFrom: "₹1.1 Lakh",
    services: [
      "Theme Decorators",
      "Birthday Hall",
      "Birthday Party Caterers",
      "Birthday Photography",
      "Anchors",
    ],
    portfolioImage: "/Joyful Birthday Cake Celebration.png",
    imageAlt: "Joyful birthday cake celebration",
  },
  {
    id: "apex-corporate-conclaves",
    businessName: "Apex Corporate Conclaves",
    subcategory: "Corporate Events",
    description:
      "Annual days, corporate galas and team celebrations with venue, stage, catering and hosting.",
    location: "Delhi NCR",
    priceFrom: "₹1.8 Lakh",
    services: [
      "Corporate Decorators",
      "Stage Decorators",
      "Corporate Caterers",
      "Anchors",
      "Corporate Event Photography",
    ],
    portfolioImage: "/Corporate Summit Networking Reception.png",
    imageAlt: "Corporate summit networking reception",
  },
  {
    id: "horizon-summits-mice",
    businessName: "Horizon Summits & MICE Managers",
    subcategory: "Corporate Events",
    description:
      "Conferences, seminars, product launches and tech summits with hall, lighting and live coverage.",
    location: "Hyderabad",
    priceFrom: "₹3.5 Lakh",
    services: [
      "Conference & Meeting Halls",
      "Corporate Decorators",
      "Lighting Decorators",
      "Cinematic Video",
      "Anchors",
    ],
    portfolioImage: "/conference event planner.jpg",
    imageAlt: "Conference event planning stage",
  },
  {
    id: "mewar-royal-weddings",
    businessName: "Mewar Royal Weddings",
    subcategory: "Destination Wedding",
    description:
      "Lakefront Udaipur weddings with folk artists, royal processions and luxury decor.",
    location: "Udaipur",
    priceFrom: "₹7.2 Lakh",
    services: [
      "Palace & Heritage Venues",
      "Luxury Decorators",
      "Rajasthani Caterers",
      "Ghodi & Band Services",
      "Traditional Video",
    ],
    portfolioImage: "/Joyful Indian Wedding Procession.png",
    imageAlt: "Royal Indian wedding procession",
  },
  {
    id: "blossom-milestones",
    businessName: "Blossom Milestones & Parties",
    subcategory: "Naming Ceremony/Baby Shower",
    description:
      "Baby showers and naming ceremonies with pastel floral setups, return gifts and candid photography.",
    location: "Pune",
    priceFrom: "₹85,000",
    services: [
      "Naming Ceremony/Baby Shower",
      "Floral Decorators",
      "Return Gift Suppliers",
      "Candid Photography",
      "Anchors",
    ],
    portfolioImage: "/Elegant Pastel Baby Shower Celebration.png",
    imageAlt: "Pastel baby shower celebration",
  },
  {
    id: "velvet-vows-planners",
    businessName: "Velvet Vows Wedding Studio",
    subcategory: "Wedding",
    description:
      "Intimate sangeet, engagement and reception planning with lighting, DJ and choreography.",
    location: "Ahmedabad",
    priceFrom: "₹2.2 Lakh",
    services: [
      "Sangeet Ceremony",
      "Wedding Choreographers",
      "Lighting Decorators",
      "DJs",
      "Reception",
    ],
    portfolioImage: "/Glittering Indian Wedding Dance Stage.png",
    imageAlt: "Glittering Indian wedding dance stage",
  },
  {
    id: "summit-pro-events",
    businessName: "SummitPro Corporate Events",
    subcategory: "Corporate Events",
    description:
      "Award nights, dealer meets and corporate celebrations managed end to end.",
    location: "Mumbai",
    priceFrom: "₹2.4 Lakh",
    services: [
      "Award Ceremonies",
      "Banquet Halls",
      "Stage Decorators",
      "Corporate Caterers",
      "Singers & Dancers",
    ],
    portfolioImage: "/corporate event planner.jpg",
    imageAlt: "Corporate event setup",
  },
  {
    id: "marigold-festivities",
    businessName: "Marigold Festivities",
    subcategory: "Wedding",
    description:
      "Weddings, anniversaries and family milestone dinners with traditional decor, catering and photography.",
    location: "Chennai",
    priceFrom: "₹95,000",
    services: [
      "Anniversary",
      "Traditional Decorators",
      "South Indian Caterers",
      "Traditional Photography",
      "Live Instrumental Groups",
    ],
    portfolioImage: "/Joyful Indian Family Celebration.png",
    imageAlt: "Indian family celebration",
  },
  {
    id: "saffron-knot-co",
    businessName: "Saffron Knot & Co.",
    subcategory: "Wedding",
    description:
      "Complete wedding execution from mehndi and haldi to grand reception under one roof.",
    location: "Jaipur & Udaipur",
    priceFrom: "₹3.8 Lakh",
    services: [
      "Wedding Decorators",
      "Bridal Mehndi",
      "Mandap Decorators",
      "Wedding Caterers",
      "Reception",
    ],
    portfolioImage: "/Lavish Nighttime Wedding Canopy.png",
    imageAlt: "Nighttime wedding canopy",
  },
  {
    id: "sparkle-bash-planners",
    businessName: "Sparkle Bash Planners",
    subcategory: "Wedding",
    description:
      "Wedding receptions, anniversary dinners and couple celebrations with floral decor, catering and live music.",
    location: "Delhi NCR & Gurugram",
    priceFrom: "₹1.2 Lakh",
    services: [
      "Anniversary",
      "Floral Decorators",
      "Outdoor Catering",
      "Candid Photography",
      "DJs",
    ],
    portfolioImage: "/Romantic Anniversary Cake Cutting Celebration.png",
    imageAlt: "Anniversary cake cutting celebration",
  },
  {
    id: "confetti-crew-birthdays",
    businessName: "Confetti Crew Birthdays",
    subcategory: "Birthday",
    description:
      "Kids and milestone birthday parties with balloon decor, party hall, catering and magic shows.",
    location: "Mumbai",
    priceFrom: "₹65,000",
    services: [
      "Balloon Decorators",
      "Birthday Hall",
      "Birthday Party Caterers",
      "Birthday Photography",
      "DJs",
    ],
    portfolioImage: "/birthday.jpg",
    imageAlt: "Birthday party celebration",
  },
  {
    id: "happy-candles-events",
    businessName: "Happy Candles Birthday Co.",
    subcategory: "Birthday",
    description:
      "Custom theme birthday celebrations with photo booths, party games, anchors and dessert counters.",
    location: "Pune",
    priceFrom: "₹75,000",
    services: [
      "Theme Decorators",
      "Photo Booth & Backdrop Decorators",
      "Birthday Party Caterers",
      "Anchors",
      "Return Gift Suppliers",
    ],
    portfolioImage: "/birthday decorators.jpg",
    imageAlt: "Themed birthday decoration",
  },
  {
    id: "little-steps-naming",
    businessName: "Little Steps Baby & Naming",
    subcategory: "Naming Ceremony/Baby Shower",
    description:
      "Naming ceremony and baby shower planners with floral cradle decor, pandits and family catering.",
    location: "Bengaluru",
    priceFrom: "₹70,000",
    services: [
      "Naming Ceremony/Baby Shower",
      "Floral Decorators",
      "Ganesh Puja Pandits",
      "Naming Ceremony/Baby Shower Photography",
      "Return Gift Suppliers",
    ],
    portfolioImage: "/Elegant Indian Naming Ceremony Celebration.png",
    imageAlt: "Indian naming ceremony celebration",
  },
  {
    id: "angel-bloom-baby-shower",
    businessName: "Angel Bloom Baby Showers",
    subcategory: "Naming Ceremony/Baby Shower",
    description:
      "Complete godh bharai and baby shower planning with balloon backdrops, makeup and mehndi.",
    location: "Hyderabad",
    priceFrom: "₹60,000",
    services: [
      "Balloon Decorators",
      "Naming Ceremony/Baby Shower Makeup Artists",
      "Naming Ceremony/Baby Shower Mehndi",
      "Candid Photography",
      "Anchors",
    ],
    portfolioImage: "/babyshower.jpg",
    imageAlt: "Baby shower celebration",
  },
];

function PlannerCard({ planner, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.4,
        delay: (index % PAGE_SIZE) * 0.03,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[16px] border border-[#F1DDE5] bg-white shadow-[0_3px_14px_rgba(71,34,52,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E69CB8] hover:shadow-[0_14px_30px_rgba(212,20,90,0.12)] sm:h-[224px] sm:flex-row"
    >
      <span className="pointer-events-none absolute left-0 top-0 z-30 h-[3px] w-0 bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />

      {/* Left Image */}
      <div className="relative h-[165px] w-full shrink-0 overflow-hidden bg-[#FFF4F8] sm:h-full sm:w-[210px] xl:w-[225px]">
        <img
          src={planner.portfolioImage}
          alt={planner.imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
        />
      </div>

      {/* Right Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 pb-2">
        <div>
          <div className="flex items-start justify-between gap-2.5">
            <h3 className="min-w-0 truncate font-poppins text-[16.5px] font-bold leading-[1.25] text-[#261A22] transition-colors duration-300 group-hover:text-[#B41049]">
              {planner.businessName}
            </h3>
            <span className="shrink-0 rounded-full bg-[#FFF3F7] px-2.5 py-0.5 text-[13px] font-bold text-[#B41049]">
              {planner.priceFrom}
            </span>
          </div>

          <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] font-medium text-[#7D6772]">
            <MapPin size={12} className="shrink-0 text-[#D4145A]" />
            <span className="truncate">{planner.location}</span>
          </p>

          <p className="mt-1.5 line-clamp-2 min-h-[34px] text-[13px] leading-[1.42] text-[#6F5E67]">
            {planner.description}
          </p>

          <div className="relative mt-2 flex h-[48px] flex-wrap content-start gap-1.5 overflow-hidden pr-5">
            {planner.services.slice(0, 5).map((service) => (
              <span
                key={service}
                className="inline-flex h-[21px] items-center rounded-full border border-[#F2DFE6] bg-[#FFF9FB] px-2 text-[12px] font-medium whitespace-nowrap text-[#5A3948]"
              >
                {service}
              </span>
            ))}
            {planner.services.length > 5 && (
              <span className="absolute bottom-0 right-0 bg-white pl-1 text-[13px] font-bold leading-[21px] text-[#5A3948]">
                ...
              </span>
            )}
          </div>
        </div>

        <div className="-mx-3.5 mt-2 grid grid-cols-2 gap-2 border-t border-[#F5EAEF] px-3.5 py-2">
          <Link
            to={`/enquiry?vendor=${encodeURIComponent(planner.businessName)}&category=Event+Planner`}
            state={{ returnTo: "/event-planners" }}
            className="inline-flex h-8 min-w-0 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-2 text-[12px] font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.97]"
          >
            Send Inquiry
          </Link>

          <Link
            to={`/vendors/${planner.id}`}
            state={{
              vendor: {
                ...planner,
                category: "Event Planner",
                serviceType: planner.subcategory,
                subcategories: [planner.subcategory],
              },
              returnTo: "/event-planners",
            }}
            className="inline-flex h-8 min-w-0 w-full items-center justify-center rounded-full border border-[#EED8C0] bg-[#FFF7EC] px-2 text-[12px] font-semibold text-[#3A2B33] transition hover:border-[#D4145A]/40 hover:bg-[#FFF0F5] hover:text-[#B41049] active:scale-[0.97]"
          >
            View Profile
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function EventPlanners() {
  const [searchQuery, setSearchQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState(null);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const cityRef = useRef(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (cityRef.current && !cityRef.current.contains(event.target)) {
        setCityDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = cityQuery.trim();

    if (trimmed.length < 2) {
      setCitySuggestions([]);
      setCityDropdownOpen(false);
      return;
    }

    if (
      selectedCity &&
      (selectedCity.name === trimmed || selectedCity.city === trimmed)
    ) {
      setCitySuggestions([]);
      setCityDropdownOpen(false);
      return;
    }

    let isActive = true;

    const timer = setTimeout(async () => {
      try {
        setCityLoading(true);
        const results = await searchIndianSubdistricts(trimmed, { limit: 8 });
        if (isActive) {
          setCitySuggestions(Array.isArray(results) ? results : []);
          setCityDropdownOpen(true);
        }
      } catch (error) {
        console.error("City search error:", error);
        if (isActive) {
          setCitySuggestions([]);
        }
      } finally {
        if (isActive) {
          setCityLoading(false);
        }
      }
    }, 350);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [cityQuery, selectedCity]);

  const filteredPlanners = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const activeCity = (
      selectedCity?.city ||
      selectedCity?.name ||
      cityQuery.trim()
    )
      .trim()
      .toLowerCase();

    const cityAliases =
      activeCity === "bangalore"
        ? ["bangalore", "bengaluru"]
        : activeCity === "gurgaon"
          ? ["gurgaon", "gurugram"]
          : activeCity === "new delhi"
            ? ["new delhi", "delhi"]
            : activeCity
              ? [activeCity]
              : [];

    return eventPlanners.filter((planner) => {
      if (
        selectedSubcategory !== "All" &&
        planner.subcategory !== selectedSubcategory
      ) {
        return false;
      }

      if (cityAliases.length > 0) {
        const loc = planner.location.toLowerCase();
        const matchesCity = cityAliases.some((alias) => loc.includes(alias));
        if (!matchesCity) return false;
      }

      if (tokens.length === 0) return true;

      const searchableText = [
        planner.businessName,
        planner.description,
        planner.subcategory,
        planner.location,
        ...(planner.services || []),
      ]
        .join(" ")
        .toLowerCase();

      return tokens.every((token) => searchableText.includes(token));
    });
  }, [searchQuery, selectedSubcategory, cityQuery, selectedCity]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPlanners.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedPlanners = filteredPlanners.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleSubcategoryChange = (subcategory) => {
    setSelectedSubcategory(subcategory);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 260, behavior: "smooth" });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-x-hidden bg-gradient-to-b from-[#FFFDFD] via-[#FFF9FB] to-white font-poppins text-[#30232B]">
        <Banner title="India's Most Trusted Online Event Planner Marketplace" />

        <section className="mx-auto max-w-[1440px] overflow-x-hidden px-4 pb-14 pt-8 sm:px-6 sm:pb-16 sm:pt-9 lg:px-8">
          {/* Header & Search */}
          <div className="flex flex-col gap-6 border-b border-[#F3E4EA] pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-poppins text-[26px] font-bold text-[#261A22] sm:text-[30px]">
                Top Event Planners
              </h1>
              <p className="mt-1 whitespace-normal text-[16px] leading-[1.55] text-[#756871] xl:whitespace-nowrap">
                Browse planners who manage your whole event in one package and
                send an enquiry to the ones you like.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row lg:ml-auto lg:w-[520px] lg:justify-end">
              <div className="relative w-full sm:w-[280px]">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9A8590]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search name or service"
                  className="h-10 w-full rounded-full border border-[#EAD4DD] bg-white pl-10 pr-3 text-[13px] text-[#30232B] placeholder-[#9E8B94] outline-none transition focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A8590] hover:text-[#D4145A]"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div ref={cityRef} className="relative w-full sm:w-[190px]">
                <MapPin
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#D4145A]"
                />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setSelectedCity(null);
                    setCityDropdownOpen(true);
                    setCurrentPage(1);
                  }}
                  onFocus={() => {
                    if (cityQuery.trim().length >= 2) {
                      setCityDropdownOpen(true);
                    }
                  }}
                  placeholder="Filter by city..."
                  className="h-10 w-full rounded-full border border-[#EAD4DD] bg-white pl-9 pr-5 text-[13px] text-[#30232B] placeholder-[#9E8B94] outline-none transition focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                />
                {cityQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setCityQuery("");
                      setSelectedCity(null);
                      setCitySuggestions([]);
                      setCityDropdownOpen(false);
                      setCurrentPage(1);
                    }}
                    aria-label="Clear city filter"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A8590] hover:text-[#D4145A]"
                  >
                    <X size={14} />
                  </button>
                )}

                {cityDropdownOpen && cityQuery.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-[#EAD4DD] bg-white py-1.5 shadow-[0_14px_32px_rgba(48,35,43,0.12)]">
                    {cityLoading ? (
                      <p className="px-3.5 py-2 text-[16px] text-[#8A7580]">
                        Searching cities...
                      </p>
                    ) : citySuggestions.length > 0 ? (
                      citySuggestions.map((item) => {
                        const cityName = item.city || item.name;
                        return (
                          <button
                            key={item.code || `${cityName}-${item.state}`}
                            type="button"
                            onClick={() => {
                              setSelectedCity(item);
                              setCityQuery(cityName);
                              setCityDropdownOpen(false);
                              setCitySuggestions([]);
                              setCurrentPage(1);
                            }}
                            className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-[16px] text-[#30232B] transition hover:bg-[#FFF5F8] hover:text-[#B41049]"
                          >
                            <span className="truncate font-medium">{cityName}</span>
                            {item.state && (
                              <span className="shrink-0 text-[16px] text-[#8A7580]">
                                {item.state}
                              </span>
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <p className="px-3.5 py-2 text-[16px] text-[#8A7580]">
                        No matching cities found
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Subcategory Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {SUBCATEGORIES.map((sub) => {
              const active = selectedSubcategory === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => handleSubcategoryChange(sub)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-[0_4px_12px_rgba(212,20,90,0.22)]"
                      : "border border-[#EEDCE3] bg-white text-[#5B4752] hover:border-[#D4145A]/45 hover:bg-[#FFF5F8] hover:text-[#B41049]"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          {paginatedPlanners.length > 0 ? (
            <>
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                {paginatedPlanners.map((planner, index) => (
                  <PlannerCard key={planner.id} planner={planner} index={index} />
                ))}
              </div>

              {/* Pagination Bar (12 per page) */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3E4EA] pt-5">
                <span className="text-[16px] font-medium text-[#7A636E]">
                  Showing {startIndex + 1}–{startIndex + paginatedPlanners.length} of{" "}
                  {filteredPlanners.length} planners
                </span>

                {totalPages > 1 && (
                  <nav
                    aria-label="Event planners pagination"
                    className="flex items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage - 1)}
                      disabled={safePage === 1}
                      aria-label="Previous page"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EADCE2] bg-white text-[#5B4752] transition hover:border-[#D4145A]/45 hover:text-[#D4145A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => handlePageChange(page)}
                          aria-current={page === safePage ? "page" : undefined}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-[16px] font-semibold transition ${
                            page === safePage
                              ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-[0_6px_14px_rgba(212,20,90,0.28)]"
                              : "border border-[#EADCE2] bg-white text-[#3A2B33] hover:border-[#D4145A]/45 hover:text-[#D4145A]"
                          }`}
                        >
                          {page}
                        </button>
                      ),
                    )}

                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage + 1)}
                      disabled={safePage === totalPages}
                      aria-label="Next page"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EADCE2] bg-white text-[#5B4752] transition hover:border-[#D4145A]/45 hover:text-[#D4145A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </nav>
                )}
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#F1DDE5] bg-white p-8 text-center">
              <p className="font-poppins text-[19px] font-bold text-[#2E2230]">
                No matching event planners found
              </p>
              <p className="mt-1 text-[16px] text-[#7A6872]">
                Try another keyword or clear your subcategory filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCityQuery("");
                  setSelectedCity(null);
                  setCitySuggestions([]);
                  setCityDropdownOpen(false);
                  setSelectedSubcategory("All");
                  setCurrentPage(1);
                }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 text-[12.5px] font-semibold text-white transition hover:brightness-105"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}