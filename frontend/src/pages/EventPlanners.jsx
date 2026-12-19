import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  FileCheck,
  MapPin,
  Search,
  Send,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useMediaQuery from "../hooks/useMediaQuery";

const EASE_OUT = [0.22, 1, 0.36, 1];

// ==========================================
// COMPREHENSIVE EVENT PLANNERS ROSTER (12 PLANNERS)
// ==========================================
const allPlanners = [
  {
    id: "complete-wedding-planning",
    slug: "royal-moments",
    name: "Aura Weddings & Events",
    specialty: "Complete Wedding Planning",
    city: "Mumbai & Pune",
    occasions: ["Weddings", "Anniversaries & Parties"],
    servicesIncluded: [
      "Decor",
      "Catering",
      "Photography",
      "Makeup",
      "Entertainment",
    ],
    blurb:
      "Venue support, mandap, catering, photography, makeup and entertainment in one package.",
    image: "/Golden Mandap Wedding Ceremony.png",
  },
  {
    id: "luxury-destination-events",
    slug: "mayur-mandap-floral",
    name: "Regal Canvas Destination Planners",
    specialty: "Luxury Wedding & Destination Events",
    city: "Goa, Udaipur & Jaipur",
    occasions: ["Weddings", "Anniversaries & Parties"],
    servicesIncluded: [
      "Decor",
      "Logistics",
      "Catering",
      "Photography",
      "Entertainment",
    ],
    blurb:
      "End-to-end styling, travel and logistics for destination celebrations.",
    image: "/Waterfront Romance Under a Floral Canopy.png",
  },
  {
    id: "birthday-milestone-planning",
    slug: "silver-spoons-hospitality",
    name: "Celebrations Unlimited",
    specialty: "Birthday & Milestone Planning",
    city: "Bengaluru & Hyderabad",
    occasions: ["Birthdays", "Anniversaries & Parties"],
    servicesIncluded: ["Decor", "Catering", "Photography", "Entertainment"],
    blurb:
      "Themes, decor, cake, entertainers and photos for birthdays and anniversaries.",
    image: "/Joyful Birthday Cake Celebration.png",
  },
  {
    id: "corporate-event-management",
    slug: "apex-stage-designs",
    name: "Apex Corporate Conclaves",
    specialty: "Corporate Event Management",
    city: "Delhi NCR & Pune",
    occasions: ["Corporate Events"],
    servicesIncluded: [
      "Venue Support",
      "Stage & AV",
      "Catering",
      "Photography",
      "Hosts",
    ],
    blurb:
      "Venue, stage, AV, catering and hosts for conferences and annual days.",
    image: "/Corporate Summit Networking Reception.png",
  },
  {
    id: "heritage-rituals-planning",
    slug: "royal-moments",
    name: "Sanskriti Ceremonies & Celebrations",
    specialty: "Traditional & Ritual Coordination",
    city: "Pune & Mumbai",
    occasions: ["Weddings"],
    servicesIncluded: [
      "Decor",
      "Mandap Design",
      "Catering",
      "Photography",
      "Rituals",
    ],
    blurb:
      "Complete traditional setups, pandit arrangements, mandap decor, and ritual timing management.",
    image: "/Lavish Red and Gold Wedding Stage.png",
  },
  {
    id: "social-gatherings-curators",
    slug: "mayur-mandap-floral",
    name: "Velvet Harmony Event Curators",
    specialty: "Bespoke Gatherings & Cocktail Soirées",
    city: "Delhi NCR & Bengaluru",
    occasions: ["Anniversaries & Parties", "Birthdays"],
    servicesIncluded: [
      "Decor",
      "Catering",
      "Music & DJ",
      "Photography",
      "Coordination",
    ],
    blurb:
      "Intimate dinners, stylish cocktail parties, and milestone anniversaries, handled seamlessly.",
    image: "/Elegant Banquet Table Inspection.png",
  },
  {
    id: "royal-palace-heritage-weddings",
    slug: "royal-moments",
    name: "Grandeur Palace & Heritage Planners",
    specialty: "Royal Palace & Heritage Weddings",
    city: "Jaipur, Jodhpur & Udaipur",
    occasions: ["Weddings", "Anniversaries & Parties"],
    servicesIncluded: [
      "Palace Venues",
      "Mandap Styling",
      "Royal Catering",
      "Cinematography",
      "Hospitality",
    ],
    blurb:
      "Specializing in royal forts, majestic palace setups, baraat coordination, and luxury hospitality.",
    image: "/Opulent Indian Garden Wedding Mandap.png",
  },
  {
    id: "sparkle-confetti-milestones",
    slug: "silver-spoons-hospitality",
    name: "Sparkle & Confetti Milestone Curators",
    specialty: "1st Birthdays & Themed Kids Parties",
    city: "Mumbai & Thane",
    occasions: ["Birthdays"],
    servicesIncluded: [
      "Theme Decor",
      "Dessert Tables",
      "Live Entertainers",
      "Photography",
      "Custom Favors",
    ],
    blurb:
      "Whimsical theme styling, interactive kids entertainment, artisanal cakes, and photo memories.",
    image: "/Circle of Henna Hands.png",
  },
  {
    id: "horizon-summits-mice",
    slug: "apex-stage-designs",
    name: "Horizon Summits & MICE Managers",
    specialty: "Tech Summits, Product Launches & Expos",
    city: "Bengaluru & Hyderabad",
    occasions: ["Corporate Events"],
    servicesIncluded: [
      "LED Stage & AV",
      "Keynote Setup",
      "Catering",
      "Live Streaming",
      "Delegates RSVP",
    ],
    blurb:
      "Flawless corporate conferences, annual general meetings, brand launches, and gala dinners.",
    image: "/conference event planner.jpg",
  },
  {
    id: "vows-varmala-traditional",
    slug: "royal-moments",
    name: "Vows & Varmala Wedding Directors",
    specialty: "Traditional South & North Indian Ceremonies",
    city: "Hyderabad & Chennai",
    occasions: ["Weddings", "Anniversaries & Parties"],
    servicesIncluded: [
      "Temple Decor",
      "Authentic Feasts",
      "Nadaswaram & Music",
      "Candid Photos",
      "Ritual Support",
    ],
    blurb:
      "Deep cultural reverence, traditional floral mandaps, auspicious rituals, and feast coordination.",
    image: "/Joyful Indian Wedding Procession.png",
  },
  {
    id: "golden-jubilee-reunions",
    slug: "mayur-mandap-floral",
    name: "Timeless Jubilee & Reunion Galas",
    specialty: "Silver & Golden Jubilees, Family Reunions",
    city: "Delhi NCR & Kolkata",
    occasions: ["Anniversaries & Parties"],
    servicesIncluded: [
      "Elegant Decor",
      "Live Acoustics",
      "Banquet Feasts",
      "Cinematic Videos",
      "Memory Walls",
    ],
    blurb:
      "Honoring milestone anniversaries, family get-togethers, and farewell celebrations with elegance.",
    image: "/Farewell and Retirement Celebrations.png",
  },
  {
    id: "ocean-breeze-destination",
    slug: "royal-moments",
    name: "Ocean Breeze Coastal Planners",
    specialty: "Beachside Weddings & Cocktail Nights",
    city: "Goa & Alibaug",
    occasions: ["Weddings", "Anniversaries & Parties"],
    servicesIncluded: [
      "Beachfront Venues",
      "Boho Floral Decor",
      "Sundowner Cocktails",
      "Drone Coverage",
      "Live DJ",
    ],
    blurb:
      "Golden hour ceremonies by the sea, breezy tropical styling, sundowner parties, and guest transit.",
    image: "/Golden-Hour Garden Wedding Ceremony.png",
  },
];

// ==========================================
// PACKAGE TYPES DATA
// ==========================================
const packageTypes = [
  {
    title: "Full-service package",
    tagline: "Total Peace of Mind",
    description: "The planner manages everything for your event.",
    details: [
      "Concept, theme & spatial layout",
      "Venue, decor & catering management",
      "Photography, makeup & entertainment",
      "End-to-end on-day execution",
    ],
    badge: "Most Popular",
  },
  {
    title: "Customised package",
    tagline: "Pick & Choose Your Services",
    description:
      "You pick the services you need, such as decor, catering and photography, and the planner manages those.",
    details: [
      "Tailor-made to your exact budget",
      "Retain control over select elements",
      "Bundle major services together",
      "Clear transparent invoicing",
    ],
    badge: "Flexible",
  },
  {
    title: "Day-of coordination",
    tagline: "Flawless Execution",
    description:
      "The planner runs the event on the day, while you have arranged the rest.",
    details: [
      "Timeline & master schedule creation",
      "Vendor point-of-contact handover",
      "Guest flow & stage coordination",
      "Instant on-site crisis resolution",
    ],
    badge: "On-Site Focus",
  },
  {
    title: "Destination package",
    tagline: "Away From Home",
    description: "Venue, travel, stay and logistics for events away from home.",
    details: [
      "Hotels, stay & room block bookings",
      "Airport welcomes & ground transit",
      "Multi-day celebrations setup",
      "Local permissions & vendor liaisons",
    ],
    badge: "Complete Travel",
  },
];

// ==========================================
// STREAMLINED FAQS DATA (TOP 7 CORE QUESTIONS)
// ==========================================
const faqsList = [
  {
    q: "What is an event planner on HarEvent?",
    a: "An event planner is a company that manages your whole event under one package, such as decor, food, photography, makeup and entertainment, with one team and one point of contact.",
  },
  {
    q: "What is the difference between an event planner and a vendor?",
    a: "A vendor provides one service, such as photography or catering. An event planner manages many services together and coordinates them for you.",
  },
  {
    q: "What does a full package include?",
    a: "It depends on the planner. Many cover venue support, decor, catering, photography, makeup, entertainment and on-day coordination. Check each profile or ask in your enquiry.",
  },
  {
    q: "Can I customise a package?",
    a: "Many planners let you choose the services you need. Ask the planner what can be changed when you send your enquiry.",
  },
  {
    q: "How much does a planner cost?",
    a: "It depends on your event, date, guest count and the services in your package. Planners share a transparent price in a quote after you send an enquiry.",
  },
  {
    q: "How early should I book a planner?",
    a: "A good guide is at least 2 to 6 months ahead. For weddings and peak seasons, booking earlier is recommended.",
  },
  {
    q: "How do I get a quote?",
    a: "Open a planner's card, click Send Inquiry, and share your date, guest count, and requirements.",
  },
];

export default function EventPlanners() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  // SEO
  useEffect(() => {
    document.title = "Event Planners | All-in-One Event Packages | HarEvent";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        "content",
        "Find event planners who manage your whole wedding, birthday or corporate event in one package: decor, catering, photography, makeup and more.",
      );
    }
  }, []);

  // Filter & Search states
  const [selectedFilter, setSelectedFilter] = useState("All Occasions");
  const [searchQuery, setSearchQuery] = useState("");
  const [isViewAllExpanded, setIsViewAllExpanded] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const filters = [
    "All Occasions",
    "Weddings",
    "Birthdays",
    "Corporate Events",
    "Anniversaries & Parties",
  ];

  const matchedPlanners = useMemo(() => {
    return allPlanners.filter((planner) => {
      const matchesFilter =
        selectedFilter === "All Occasions" ||
        planner.occasions.includes(selectedFilter);

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        planner.name.toLowerCase().includes(query) ||
        planner.city.toLowerCase().includes(query) ||
        planner.specialty.toLowerCase().includes(query) ||
        planner.occasions.some((occ) => occ.toLowerCase().includes(query)) ||
        planner.servicesIncluded.some((srv) =>
          srv.toLowerCase().includes(query),
        );

      return matchesFilter && matchesSearch;
    });
  }, [selectedFilter, searchQuery]);

  const displayedPlanners = useMemo(() => {
    // If user has filtered, searched, or expanded "View All", show all matching planners
    if (
      isViewAllExpanded ||
      searchQuery.trim() ||
      selectedFilter !== "All Occasions"
    ) {
      return matchedPlanners;
    }
    // Otherwise show the first 6 featured planners by default
    return matchedPlanners.slice(0, 6);
  }, [matchedPlanners, isViewAllExpanded, searchQuery, selectedFilter]);

  const scrollToDirectory = () => {
    const el = document.getElementById("featured-planners-directory");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleViewAllClick = () => {
    setSelectedFilter("All Occasions");
    setSearchQuery("");
    setIsViewAllExpanded(true);
    scrollToDirectory();
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#FFFDFE] font-poppins text-[#30232B] antialiased">
        {/* ============================================================ */}
        {/* HERO SECTION                                                 */}
        {/* ============================================================ */}
        <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF9F6] to-white px-4 pb-14 pt-10 sm:px-6 sm:pb-18 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-40 top-0 -z-10 h-96 w-96 rounded-full bg-gradient-to-br from-[#D4145A]/10 to-[#FF7628]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 top-20 -z-10 h-96 w-96 rounded-full bg-gradient-to-bl from-[#FF7628]/10 to-[#D4145A]/10 blur-3xl"
          />

          <div className="mx-auto max-w-[1040px] text-center">
            {/* Tag / Eyebrow */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="mb-4 inline-flex items-center justify-center gap-2.5 rounded-full border border-[#F8D7E2] bg-white/80 px-4 py-1.5 shadow-[0_2px_8px_rgba(212,20,90,0.06)] backdrop-blur-sm"
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628]" />
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                ALL-IN-ONE EVENT PLANNING
              </span>
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628]" />
            </motion.div>

            {/* Heading */}
            <motion.h1
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              className="font-playfair text-[36px] font-bold leading-[1.16] tracking-[-0.5px] text-[#21151d] sm:text-[48px] lg:text-[54px]"
            >
              One Planner.{" "}
              <span className="bg-gradient-to-r from-[#D4145A] to-[#FF7628] bg-clip-text text-transparent">
                Your Entire Event.
              </span>
            </motion.h1>

            {/* Sub-text */}
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
              className="mx-auto mt-4 max-w-3xl text-[15px] leading-relaxed text-[#6E5964] sm:text-[16.5px] sm:leading-8"
            >
              Hand your wedding, birthday or corporate event to one company that
              manages everything, from decor and food to photography and makeup.
              Compare planners and send an enquiry to get a package quote.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
            >
              <button
                type="button"
                onClick={scrollToDirectory}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-7 py-3 text-[14.5px] font-semibold text-white shadow-[0_6px_18px_rgba(212,20,90,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(212,20,90,0.3)] hover:brightness-105"
              >
                <span>Find an Event Planner</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              <Link
                to="/enquiry?category=Event+Planner"
                state={{ returnTo: "/event-planners" }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EED5DF] bg-white px-7 py-3 text-[14.5px] font-semibold text-[#493640] shadow-[0_2px_8px_rgba(71,34,52,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4145A] hover:text-[#D4145A]"
              >
                <Send size={14} className="text-[#D4145A]" />
                <span>Send an Inquiry</span>
              </Link>
            </motion.div>

            {/* Quick Trust Badges Strip */}
            <motion.div
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.26 }}
              className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] font-medium text-[#78646E]"
            >
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-[#D4145A]" /> 100% Free Quotes
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-[#D4145A]" /> Verified Event
                Companies
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-[#D4145A]" /> All-in-One
                Timeline
              </span>
            </motion.div>

            {/* Hero Search Box */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3, ease: EASE_OUT }}
              className="mx-auto mt-8 max-w-2xl"
            >
              <div className="relative flex items-center rounded-2xl border border-[#F1DDE5] bg-white p-2 shadow-[0_8px_24px_rgba(71,34,52,0.07)] transition-all focus-within:border-[#D4145A] focus-within:shadow-[0_10px_28px_rgba(212,20,90,0.12)]">
                <Search size={18} className="ml-3 shrink-0 text-[#D4145A]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search event planners by city or event type"
                  className="w-full bg-transparent px-3 py-2 text-[14px] text-[#30232B] outline-none placeholder:text-[#A896A0]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="mr-2 p-1 text-[#A896A0] hover:text-[#D4145A]"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={scrollToDirectory}
                  className="rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:brightness-105"
                >
                  Search
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. WHAT AN EVENT PLANNER DOES (3 CORE VALUE PILLARS)         */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-white px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                SIMPLIFIED CELEBRATIONS
              </span>
              <h2 className="mt-1 font-playfair text-[28px] font-bold tracking-tight text-[#21151d] sm:text-[34px]">
                Everything for Your Event, Under One Roof
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#78646E] sm:text-base">
                An event planner is a company that takes care of your whole
                event for you. Instead of booking each vendor yourself, you
                choose one planner and one package, and they manage the rest.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="group relative rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-[0_2px_12px_rgba(71,34,52,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:shadow-[0_12px_26px_rgba(71,34,52,0.07)]">
                <span className="pointer-events-none absolute left-0 top-0 h-[3px] w-0 rounded-t-2xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />
                <div className="mb-4.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A] shadow-[0_3px_10px_rgba(212,20,90,0.12)]">
                  <UserCheck size={24} strokeWidth={2.2} />
                </div>
                <h3 className="font-playfair text-[19px] font-bold text-[#21151d]">
                  One point of contact
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                  One team to talk to, from the first idea to the last guest
                  leaving.
                </p>
              </div>

              <div className="group relative rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-[0_2px_12px_rgba(71,34,52,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:shadow-[0_12px_26px_rgba(71,34,52,0.07)]">
                <span className="pointer-events-none absolute left-0 top-0 h-[3px] w-0 rounded-t-2xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />
                <div className="mb-4.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-[#FFF2E8] text-[#FF7628] shadow-[0_3px_10px_rgba(255,118,40,0.14)]">
                  <FileCheck size={24} strokeWidth={2.2} />
                </div>
                <h3 className="font-playfair text-[19px] font-bold text-[#21151d]">
                  One package, one quote
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                  Share your requirements once and get a single quote for the
                  whole event.
                </p>
              </div>

              <div className="group relative rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-[0_2px_12px_rgba(71,34,52,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:shadow-[0_12px_26px_rgba(71,34,52,0.07)]">
                <span className="pointer-events-none absolute left-0 top-0 h-[3px] w-0 rounded-t-2xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />
                <div className="mb-4.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A] shadow-[0_3px_10px_rgba(212,20,90,0.12)]">
                  <CalendarDays size={24} strokeWidth={2.2} />
                </div>
                <h3 className="font-playfair text-[19px] font-bold text-[#21151d]">
                  One plan
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                  Decor, food, photography, makeup and entertainment fit
                  together on one timeline.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. COMPARISON MATRIX (PLANNER VS DIY SEPARATE VENDORS)       */}
        {/* ============================================================ */}
        <section className="bg-[#FAF5F7] px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mx-auto max-w-[1140px]">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                DECISION GUIDE
              </span>
              <h2 className="mt-1 font-playfair text-[28px] font-bold tracking-tight text-[#21151d] sm:text-[34px]">
                One Planner or Separate Vendors?
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#78646E]">
                Compare the two approaches to see which model best matches your
                celebration style.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white shadow-[0_4px_20px_rgba(71,34,52,0.04)]">
              <div className="grid grid-cols-1 divide-y divide-[#F1DDE5] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                <div className="hidden bg-[#FAF5F7] p-5.5 font-semibold text-[#493640] lg:block">
                  <h3 className="font-playfair text-[19px] text-[#21151d]">
                    Key Considerations
                  </h3>
                  <p className="mt-1 text-[13px] text-[#8A7580]">
                    Comparing coordination, quotes &amp; effort
                  </p>
                </div>

                <div className="relative bg-gradient-to-b from-[#FFF5F8] to-white p-5.5">
                  <div className="mb-2 inline-block rounded-full bg-[#D4145A] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                    RECOMMENDED
                  </div>
                  <h3 className="font-playfair text-[20px] font-bold text-[#D4145A]">
                    With an event planner
                  </h3>
                  <p className="text-[12.5px] text-[#78646E]">
                    A single unified package &amp; master coordination
                  </p>
                </div>

                <div className="bg-[#FAF5F7] p-5.5">
                  <div className="mb-2 inline-block rounded-full bg-[#78646E] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                    DIY APPROACH
                  </div>
                  <h3 className="font-playfair text-[20px] font-bold text-[#30232B]">
                    Booking vendors one by one
                  </h3>
                  <p className="text-[12.5px] text-[#78646E]">
                    Hands-on control over every single vendor
                  </p>
                </div>
              </div>

              {[
                {
                  label: "Who coordinates",
                  planner: "The planner",
                  individual: "You",
                },
                {
                  label: "Who you talk to",
                  planner: "One point of contact",
                  individual: "Each vendor separately",
                },
                {
                  label: "Quote",
                  planner: "One package quote",
                  individual: "A separate quote from each vendor",
                },
                {
                  label: "Your time",
                  planner: "Less, because the planner manages the vendors",
                  individual: "More, because you manage them",
                },
                {
                  label: "Choice and control",
                  planner:
                    "You choose a package and adjust it with the planner",
                  individual: "You choose every vendor yourself",
                },
                {
                  label: "Best for",
                  planner:
                    "Larger or multi-function events, or when you are short on time",
                  individual:
                    "Smaller events, or when you want full control of each choice",
                },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 border-t border-[#F1DDE5] transition-colors hover:bg-[#FFFDFE] lg:grid-cols-3"
                >
                  <div className="bg-[#FAF5F7]/60 px-5.5 py-3.5 font-semibold text-[#493640] max-lg:pt-4">
                    <span className="text-[13px] uppercase tracking-wide text-[#78646E] lg:hidden">
                      Parameter:{" "}
                    </span>
                    <span className="text-[14.5px] font-semibold text-[#21151d]">
                      {row.label}
                    </span>
                  </div>

                  <div className="bg-[#FFF5F8]/30 px-5.5 py-3.5 text-[14px] font-medium text-[#21151d]">
                    <span className="text-[12.5px] font-semibold text-[#D4145A] lg:hidden">
                      With Planner:{" "}
                    </span>
                    {row.planner}
                  </div>

                  <div className="px-5.5 py-3.5 text-[14px] text-[#6E5964]">
                    <span className="text-[12.5px] font-semibold text-[#78646E] lg:hidden">
                      One by One:{" "}
                    </span>
                    {row.individual}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#F8D7E2] bg-gradient-to-r from-[#FFF5F8] via-white to-[#FFF5F8] p-5 text-center sm:flex-row sm:text-left">
              <div>
                <p className="font-semibold text-[#30232B] text-[14.5px]">
                  Both ways work. On HarEvent you can find a planner here, or
                  browse vendors by category.
                </p>
                <p className="mt-0.5 text-[13px] text-[#78646E]">
                  Explore photographers, caterers, decorators, and venues across
                  India.
                </p>
              </div>
              <Link
                to="/vendor-categories"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#F1DDE5] bg-white px-5 py-2 text-[13.5px] font-semibold text-[#D4145A] shadow-xs transition hover:border-[#D4145A]"
              >
                <span>Browse Vendor Categories</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. FEATURED EVENT PLANNERS DIRECTORY                         */}
        {/* ============================================================ */}
        <section
          id="featured-planners-directory"
          className="border-t border-[#F7E7ED] bg-[#FFFDFC] px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
        >
          <div className="mx-auto max-w-[1340px]">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                  HANDPICKED PARTNERS
                </span>
                <h2 className="mt-1 font-playfair text-[28px] font-bold tracking-tight text-[#21151d] sm:text-[34px]">
                  Featured Event Planners
                </h2>
                <p className="mt-1.5 text-[14.5px] text-[#78646E]">
                  Explore planners, see the services in their packages, and send
                  an enquiry to the ones you like.
                </p>
              </div>
              <button
                type="button"
                onClick={handleViewAllClick}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#D4145A] hover:underline"
              >
                <span>
                  {isViewAllExpanded &&
                  selectedFilter === "All Occasions" &&
                  !searchQuery
                    ? "View All Planners (12)"
                    : "View All Planners"}
                </span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Filter Pills */}
            <div className="mt-7 flex flex-wrap items-center gap-2">
              {filters.map((filter) => {
                const isActive = selectedFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      setSelectedFilter(filter);
                    }}
                    className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-[0_3px_10px_rgba(212,20,90,0.2)]"
                        : "border border-[#F1DDE5] bg-white text-[#51434B] hover:border-[#E9A0BA] hover:text-[#D4145A]"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            {/* Planners Cards Grid */}
            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {displayedPlanners.map((planner, index) => (
                  <motion.article
                    key={planner.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    className="group relative flex flex-col overflow-hidden rounded-[20px] border border-[#F1DDE5] bg-white shadow-[0_3px_14px_rgba(71,34,52,0.03)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1.5 hover:border-[#E9A0BA] hover:shadow-[0_14px_32px_rgba(71,34,52,0.1)]"
                  >
                    <span className="pointer-events-none absolute left-0 top-0 z-30 h-[3px] w-0 bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />

                    <div className="relative h-[200px] w-full overflow-hidden bg-[#FAF0F4]">
                      <img
                        src={planner.image}
                        alt={planner.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                      {/* Single Featured Tag (Per User Specification) */}
                      <span className="absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)]">
                        <Sparkles size={11} />
                        Featured
                      </span>

                      <span className="absolute bottom-3 left-3.5 z-10 inline-flex items-center gap-1 text-[12px] font-semibold text-white drop-shadow">
                        <MapPin size={13} className="text-[#FF7628]" />
                        {planner.city}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div>
                        <h3 className="font-playfair text-[19px] font-bold leading-tight text-[#21151d] transition-colors group-hover:text-[#D4145A]">
                          {planner.name}
                        </h3>
                        <p className="mt-1 text-[13px] font-semibold text-[#D4145A]">
                          {planner.specialty}
                        </p>
                      </div>

                      <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#6E5964]">
                        {planner.blurb}
                      </p>

                      <div className="mt-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#A896A0]">
                          Services in Package:
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {planner.servicesIncluded.map((service, sIdx) => (
                            <span
                              key={sIdx}
                              className="rounded-md border border-[#F1DDE5] bg-[#FFF8FA] px-2 py-0.5 text-[11px] font-medium text-[#51434B]"
                            >
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-2 pt-3.5 border-t border-[#F7E7ED]">
                        <Link
                          to={`/enquiry?vendor=${encodeURIComponent(
                            planner.name,
                          )}&category=Event+Planner`}
                          state={{ returnTo: "/event-planners" }}
                          className="flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] py-2 text-[12.5px] font-semibold text-white shadow-[0_2px_6px_rgba(212,20,90,0.18)] transition hover:brightness-105"
                        >
                          <Send size={12} />
                          <span>Send Inquiry</span>
                        </Link>

                        <Link
                          to={`/vendors/${planner.slug}`}
                          className="flex items-center justify-center gap-1 rounded-full border border-[#EED5DF] bg-white py-2 text-[12.5px] font-semibold text-[#493640] transition hover:border-[#D4145A] hover:text-[#D4145A]"
                        >
                          <span>View Profile</span>
                          <ChevronRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>

            {/* Toggle / View All 12 Planners at Bottom */}
            {!searchQuery.trim() && selectedFilter === "All Occasions" && (
              <div className="mt-10 flex flex-col items-center justify-center gap-2">
                {!isViewAllExpanded ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsViewAllExpanded(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D4145A] bg-[#FFF8FA] px-7 py-3 text-[14px] font-semibold text-[#D4145A] shadow-xs transition hover:bg-[#D4145A] hover:text-white"
                    >
                      <span>View All 12 Event Planners</span>
                      <ArrowRight size={15} />
                    </button>
                    <p className="text-[12.5px] text-[#8A7580]">
                      Showing 6 featured planners. Click to view all 12 across
                      India.
                    </p>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsViewAllExpanded(false);
                      scrollToDirectory();
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#EED5DF] bg-white px-6 py-2.5 text-[13.5px] font-semibold text-[#51434B] shadow-xs transition hover:border-[#D4145A] hover:text-[#D4145A]"
                  >
                    <span>Show Featured Only (6)</span>
                  </button>
                )}
              </div>
            )}

            {displayedPlanners.length === 0 && (
              <div className="mt-10 rounded-2xl border border-dashed border-[#F1DDE5] bg-white p-10 text-center">
                <Search size={32} className="mx-auto text-[#D4145A]/60" />
                <h3 className="mt-3 font-playfair text-[18px] font-bold text-[#21151d]">
                  No event planners match your criteria
                </h3>
                <p className="mt-1 text-[13.5px] text-[#78646E]">
                  Try clearing your search term or selecting "All Occasions".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFilter("All Occasions");
                    setSearchQuery("");
                  }}
                  className="mt-3.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-4 py-1.5 text-[12.5px] font-semibold text-white"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. TYPES OF PACKAGES (4 SERVICE TIERS)                       */}
        {/* ============================================================ */}
        <section className="bg-[#FAF5F7] px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                SERVICE TIERS
              </span>
              <h2 className="mt-1 font-playfair text-[28px] font-bold tracking-tight text-[#21151d] sm:text-[34px]">
                Choose the Package That Fits
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#78646E]">
                Planners usually offer different levels of service. Ask what
                each one includes. Names and options vary by planner.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {packageTypes.map((pkg, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-[#F1DDE5] bg-white p-6 shadow-[0_2px_12px_rgba(71,34,52,0.02)] transition duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:shadow-[0_10px_24px_rgba(71,34,52,0.07)]"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#FFF0F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#D4145A]">
                      {pkg.badge}
                    </span>
                    <h3 className="mt-2.5 font-playfair text-[18px] font-bold text-[#21151d]">
                      {pkg.title}
                    </h3>
                    <p className="mt-0.5 text-[12px] font-semibold text-[#FF7628]">
                      {pkg.tagline}
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#6E5964]">
                      {pkg.description}
                    </p>
                    <ul className="mt-3.5 space-y-1.5 border-t border-[#F7E7ED] pt-3.5">
                      {pkg.details.map((point, pIdx) => (
                        <li
                          key={pIdx}
                          className="flex items-start gap-1.5 text-[12px] text-[#51434B]"
                        >
                          <Check
                            size={13}
                            className="mt-0.5 shrink-0 text-[#D4145A]"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={`/enquiry?category=Event+Planner&package=${encodeURIComponent(
                      pkg.title,
                    )}`}
                    state={{ returnTo: "/event-planners" }}
                    className="mt-5 flex w-full items-center justify-center gap-1 rounded-full border border-[#EED5DF] bg-[#FFF8FA] py-1.5 text-[12.5px] font-semibold text-[#D4145A] transition hover:bg-[#D4145A] hover:text-white"
                  >
                    <span>Ask in Enquiry</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. HOW IT WORKS                                              */}
        {/* ============================================================ */}
        <section className="bg-white px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mx-auto max-w-[1140px]">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                FOUR SIMPLE STEPS
              </span>
              <h2 className="mt-1 font-playfair text-[28px] font-bold tracking-tight text-[#21151d] sm:text-[34px]">
                How It Works
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#78646E]">
                From your initial idea to celebration day in four seamless
                steps.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Choose your event and city",
                  desc: "Select the occasion you are celebrating and the city where it will take place.",
                },
                {
                  step: "02",
                  title: "Compare planners",
                  desc: "Browse profiles, compare services included in their packages, and review past portfolios.",
                },
                {
                  step: "03",
                  title: "Send one enquiry",
                  desc: "Share your date, expected guest count and specific requirements with a single form.",
                },
                {
                  step: "04",
                  title: "Get quotes & chat",
                  desc: "Receive customized quotes, chat directly with planners, and choose the one that fits.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="relative rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-5 shadow-[0_2px_8px_rgba(71,34,52,0.02)]"
                >
                  <span className="font-playfair text-[32px] font-bold text-[#F1DDE5]">
                    {item.step}
                  </span>
                  <h3 className="mt-1.5 font-playfair text-[16.5px] font-bold text-[#21151d]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E5964]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 8. CONVERSION BANNER (NOT SURE WHERE TO START?)              */}
        {/* ============================================================ */}
        <section className="bg-white px-4 pb-14 sm:px-6 sm:pb-18 lg:px-8">
          <div className="mx-auto max-w-[1200px]">
            <div className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-r from-[#2B1B25] via-[#3B2232] to-[#2B1B25] px-6 py-10 text-center shadow-lg sm:px-10 sm:py-14">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(212,20,90,0.35),transparent_70%)]"
              />

              <h2 className="font-playfair text-[26px] font-bold text-white sm:text-[34px]">
                Not Sure Where to Start?
              </h2>
              <p className="mx-auto mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-white/85 sm:text-[15.5px]">
                Tell us about your event, guest count and budget range, and send
                one enquiry to the planners you like.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/enquiry?category=Event+Planner"
                  state={{ returnTo: "/event-planners" }}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-7 py-3 text-[14.5px] font-semibold text-white shadow-md transition hover:brightness-105"
                >
                  <Send size={14} />
                  <span>Send an Inquiry</span>
                </Link>

                <button
                  type="button"
                  onClick={scrollToDirectory}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5.5 py-3 text-[14px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <span>Or explore all planners on your own</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 9. TOP FAQS ACCORDION                                        */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-[#FAF5F7] px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mx-auto max-w-[840px]">
            <div className="mb-10 text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                COMMON QUESTIONS
              </span>
              <h2 className="mt-1 font-playfair text-[28px] font-bold tracking-tight text-[#21151d] sm:text-[34px]">
                Frequently Asked Questions
              </h2>
              <p className="mt-1.5 text-[14px] text-[#78646E]">
                Everything you need to know about booking an event planner on
                HarEvent.
              </p>
            </div>

            <div className="space-y-2.5">
              {faqsList.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white transition-[border-color,box-shadow] hover:border-[#E9A0BA]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(index)}
                      className="flex w-full items-center justify-between gap-4 px-5.5 py-4 text-left text-[15px] font-semibold text-[#21151d]"
                      aria-expanded={isOpen}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 text-[#D4145A] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#F8EAF0] px-5.5 pb-4 pt-2.5 text-[14px] leading-relaxed text-[#6E5964]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
