import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Check,
  Compass,
  Eye,
  HeartHandshake,
  Layers,
  PartyPopper,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Users,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useMediaQuery from "../hooks/useMediaQuery";

const EASE_OUT = [0.22, 1, 0.36, 1];

// Anchor Celebrations for Visual Mosaic (6 distinct anchors)
const eventVisuals = [
  {
    title: "Weddings & Pre-Wedding",
    subtitle: "Haldi, Sangeet, Mandap & Receptions",
    image: "/Golden Mandap Wedding Ceremony.png",
    aspect: "col-span-1 md:col-span-2 row-span-2",
  },
  {
    title: "Engagements & Rokas",
    subtitle: "Ring ceremonies & bespoke floral styling",
    image: "/Rohan and Eisha’s Floral Engagement.png",
    aspect: "col-span-1",
  },
  {
    title: "Birthdays & Milestones",
    subtitle: "Themed decor, artisanal cakes & entertainers",
    image: "/Joyful Birthday Cake Celebration.png",
    aspect: "col-span-1",
  },
  {
    title: "Corporate Conclaves",
    subtitle: "Summits, product launches & annual galas",
    image: "/Corporate Summit Networking Reception.png",
    aspect: "col-span-1 md:col-span-2",
  },
  {
    title: "Traditional Rituals",
    subtitle: "Intricate Mehndi artistry, pujas & ceremonies",
    image: "/Circle of Henna Hands.png",
    aspect: "col-span-1",
  },
  {
    title: "Milestone Anniversaries",
    subtitle: "Intimate family dinners to grand jubilees",
    image: "/Romantic Anniversary Cake Cutting Celebration.png",
    aspect: "col-span-1",
  },
];

// Additional celebrations (NO DUPLICATES with the 6 visual cards above)
const additionalOccasions = [
  "Baby Showers & Godh Bharai",
  "Naming Ceremonies",
  "Housewarmings (Griha Pravesh)",
  "College & School Fests",
  "Festival Celebrations & Diwali Soirées",
  "Religious & Cultural Events",
  "Concerts & Live Stage Shows",
  "Private Cocktail Evenings",
];

export default function About() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [activeTab, setActiveTab] = useState("customers");

  useEffect(() => {
    document.title = "About HarEvent | Everything for Every Event";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        "content",
        "HarEvent is an event vendor marketplace built to make event planning simple. We bring venues, decorators, caterers, photographers, DJs and more together in one place.",
      );
    }
  }, []);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#FFFDFE] font-poppins text-[#30232B] antialiased selection:bg-[#D4145A] selection:text-white">
        {/* ============================================================ */}
        {/* 1. EDITORIAL LUXURY HERO                                     */}
        {/* ============================================================ */}
        <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF9F6] to-white px-4 pb-20 pt-12 sm:px-6 sm:pb-28 sm:pt-16 lg:px-10 lg:pb-32 lg:pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-48 top-0 -z-10 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-[#D4145A]/15 via-[#FF7628]/10 to-transparent blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-48 top-28 -z-10 h-[520px] w-[520px] rounded-full bg-gradient-to-bl from-[#FF7628]/15 via-[#D4145A]/10 to-transparent blur-[110px]"
          />

          <div className="mx-auto max-w-[1360px]">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Column: Headline & Intro */}
              <div className="text-center lg:col-span-7 lg:text-left">
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#F8D7E2] bg-white/90 px-4 py-1.5 shadow-[0_2px_10px_rgba(212,20,90,0.06)] backdrop-blur-md"
                >
                  <Sparkles size={13} className="text-[#D4145A]" />
                  <span className="text-[12px] font-bold uppercase tracking-[2px] text-[#D4145A]">
                    About HarEvent
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF7628]" />
                  <span className="text-[11.5px] font-semibold text-[#78646E]">
                    India's Event Marketplace
                  </span>
                </motion.div>

                <motion.h1
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT }}
                  className="mt-5 font-playfair text-[42px] font-bold leading-[1.12] tracking-[-0.5px] text-[#21151d] sm:text-[54px] lg:text-[64px]"
                >
                  Everything for{" "}
                  <span className="relative inline-block">
                    <span className="bg-gradient-to-r from-[#D4145A] via-[#E63946] to-[#FF7628] bg-clip-text text-transparent">
                      Every Event.
                    </span>
                    <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] opacity-30" />
                  </span>
                </motion.h1>

                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
                  className="mt-4 max-w-2xl text-[16px] leading-relaxed text-[#6E5964] sm:text-[17.5px] sm:leading-8"
                >
                  HarEvent is an event vendor marketplace built to make event
                  planning simple. We bring venues, decorators, caterers,
                  photographers, DJs and many more services together in one
                  place, so you can find the right people for every celebration.
                </motion.p>

                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.24, ease: EASE_OUT }}
                  className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
                >
                  <Link
                    to="/event-categories"
                    className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-8 py-3.5 text-[15px] font-semibold text-white shadow-[0_8px_22px_rgba(212,20,90,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(212,20,90,0.38)] hover:brightness-105"
                  >
                    <span>Explore Event Categories</span>
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>

                  <Link
                    to="/vendor-categories"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EED5DF] bg-white px-7 py-3.5 text-[15px] font-semibold text-[#493640] shadow-[0_2px_10px_rgba(71,34,52,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4145A] hover:text-[#D4145A]"
                  >
                    <Search size={15} className="text-[#D4145A]" />
                    <span>Find a Vendor</span>
                  </Link>
                </motion.div>
              </div>

              {/* Right Column: Layered Editorial Image Showcase */}
              <div className="relative lg:col-span-5">
                <motion.div
                  initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.18, ease: EASE_OUT }}
                  className="relative mx-auto max-w-[460px] lg:max-w-none"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] border-4 border-white shadow-[0_24px_50px_rgba(71,34,52,0.16)] ring-1 ring-black/5">
                    <img
                      src="/Golden Mandap Wedding Ceremony.png"
                      alt="Opulent Indian wedding ceremony"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-white">
                      <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11.5px] font-bold uppercase tracking-wider backdrop-blur-md">
                        Curated Excellence
                      </span>
                      <p className="mt-2 font-playfair text-[20px] font-bold leading-tight">
                        Every detail, planned to perfection.
                      </p>
                    </div>
                  </div>

                  {/* Floating Badges (Trust & Quality without vanity numbers) */}
                  <motion.div
                    initial={reduced ? false : { opacity: 0, x: -20, y: 20 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.35, ease: EASE_OUT }}
                    className="absolute -bottom-8 -left-6 z-20 flex items-center gap-3.5 rounded-2xl border border-white/80 bg-white/95 p-4 shadow-[0_16px_36px_rgba(71,34,52,0.14)] backdrop-blur-md sm:-bottom-10 sm:-left-10"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-white shadow-md">
                      <ShieldCheck size={22} strokeWidth={2.2} />
                    </div>
                    <div>
                      <p className="font-playfair text-[18px] font-bold text-[#21151d]">
                        Verified Portfolios
                      </p>
                      <p className="text-[12px] font-medium text-[#78646E]">
                        Authentic Work &amp; Direct Quotes
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={reduced ? false : { opacity: 0, x: 20, y: -20 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.45, ease: EASE_OUT }}
                    className="absolute -right-4 -top-6 z-20 flex items-center gap-2 rounded-2xl border border-white/80 bg-white/95 px-4 py-2.5 shadow-[0_12px_28px_rgba(71,34,52,0.12)] backdrop-blur-md"
                  >
                    <Sparkles size={15} className="text-[#D4145A]" />
                    <span className="text-[12.5px] font-bold text-[#21151d]">
                      100% Free Enquiries
                    </span>
                  </motion.div>
                </motion.div>
              </div>
            </div>

            {/* Core Value Pillars Ribbon (Zero Vanity Numbers) */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: EASE_OUT }}
              className="mt-16 grid grid-cols-1 gap-6 rounded-3xl border border-[#F1DDE5] bg-white/90 p-6 shadow-[0_10px_30px_rgba(71,34,52,0.04)] backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4 sm:p-8"
            >
              {[
                {
                  icon: ShieldCheck,
                  title: "Verified Profiles",
                  desc: "Curated vendors with genuine portfolios & real past work.",
                },
                {
                  icon: Compass,
                  title: "Direct Pricing",
                  desc: "Connect directly with vendors without hidden platform fees.",
                },
                {
                  icon: Sparkles,
                  title: "100% Free",
                  desc: "Browse categories, compare options, and request quotes at zero cost.",
                },
                {
                  icon: Users,
                  title: "Pan-India Vision",
                  desc: "Connecting celebrations across cities with trusted local professionals.",
                },
              ].map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-4 first:border-0 lg:border-l lg:border-[#F4E5EB] lg:pl-6 first:lg:border-l-0 first:lg:pl-0"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A] shadow-xs">
                      <Icon size={20} strokeWidth={2.2} />
                    </div>
                    <div>
                      <h4 className="font-playfair text-[17px] font-bold text-[#21151d]">
                        {pillar.title}
                      </h4>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#78646E]">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. UNIFIED EDITORIAL STORY: WHO WE ARE & WHY WE EXIST        */}
        {/* (Merged into one cohesive narrative with ZERO repetition)    */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1300px]">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-7">
                <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                  OUR STORY &amp; ETHOS
                </span>
                <h2 className="mt-2 font-playfair text-[32px] font-bold leading-tight tracking-tight text-[#21151d] sm:text-[44px]">
                  Event planning should feel exciting, not exhausting
                </h2>

                <div className="mt-6 space-y-4 text-[15.5px] leading-relaxed text-[#6E5964]">
                  <p>
                    Planning an event usually means countless calls, scattered
                    contacts and endless comparing. HarEvent was created to
                    change that. We are a marketplace that connects people
                    planning weddings, birthdays, corporate events, engagements,
                    festivals and other special occasions with the vendors who
                    bring those events to life.
                  </p>
                  <p>
                    Good events begin with good choices. For customers, HarEvent
                    is a place to discover clear options and receive transparent
                    quotes. For event professionals, it provides a trusted
                    platform to showcase their artistry and connect with
                    customers across India.
                  </p>
                </div>

                {/* Pull Quote */}
                <div className="relative mt-7 rounded-2xl border-l-4 border-[#D4145A] bg-[#FFF8FA] p-5 shadow-xs">
                  <p className="text-[14.5px] italic leading-relaxed text-[#493640]">
                    "HarEvent was founded with a singular conviction: planning a
                    cherished celebration in India should be as transparent,
                    joyous, and reliable as the celebration itself."
                  </p>
                </div>
              </div>

              {/* Asymmetric Imagery */}
              <div className="relative lg:col-span-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="overflow-hidden rounded-2xl shadow-md">
                    <img
                      src="/Waterfront Romance Under a Floral Canopy.png"
                      alt="Waterfront destination celebration"
                      className="h-[260px] w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="pt-6">
                    <div className="overflow-hidden rounded-2xl shadow-md">
                      <img
                        src="/Glittering Indian Wedding Dance Stage.png"
                        alt="Grand Sangeet celebration"
                        className="h-[260px] w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Pillars */}
            <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                  <Search size={20} strokeWidth={2.2} />
                </div>
                <h3 className="mt-4 font-playfair text-[18px] font-bold text-[#21151d]">
                  One Unified Hub
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                  Browse verified portfolios, service scopes, and authentic
                  reviews without jumping across scattered platforms.
                </p>
              </div>

              <div className="rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF2E8] text-[#FF7628]">
                  <ShieldCheck size={20} strokeWidth={2.2} />
                </div>
                <h3 className="mt-4 font-playfair text-[18px] font-bold text-[#21151d]">
                  Transparent Quotes
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                  Share your date and guest count once to receive tailored,
                  all-inclusive quotes from trusted professionals.
                </p>
              </div>

              <div className="rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                  <Store size={20} strokeWidth={2.2} />
                </div>
                <h3 className="mt-4 font-playfair text-[18px] font-bold text-[#21151d]">
                  Pan-India Opportunity
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                  Giving event businesses and regional artisans the digital
                  tools and audience to scale sustainably.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. OUR VISION & MISSION                                      */}
        {/* ============================================================ */}
        <section className="bg-gradient-to-b from-[#FAF5F7] to-[#FFFDFE] px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1280px]">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                GUIDING LIGHTS
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                Our Vision &amp; Mission
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#F1DDE5] bg-white p-8 sm:p-10 shadow-[0_4px_24px_rgba(71,34,52,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:shadow-[0_16px_36px_rgba(71,34,52,0.08)]">
                <span className="pointer-events-none absolute left-0 top-0 h-[4px] w-0 bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />
                <div>
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A] shadow-md">
                      <Eye size={28} strokeWidth={2.2} />
                    </div>
                    <div>
                      <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#D4145A]">
                        THE HORIZON
                      </span>
                      <h3 className="font-playfair text-[26px] font-bold text-[#21151d]">
                        Our Vision
                      </h3>
                    </div>
                  </div>
                  <p className="mt-6 text-[16px] leading-relaxed text-[#51434B]">
                    To become a trusted destination for event planning in India
                    by making it easier for people to find the right vendors for
                    every occasion.
                  </p>
                </div>
                <div className="mt-8 flex items-center gap-2 text-[13px] font-semibold text-[#D4145A]">
                  <span>Trusted Nationwide</span>
                  <div className="h-1 w-1 rounded-full bg-[#D4145A]" />
                  <span>Pan-India Presence</span>
                </div>
              </div>

              <div className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#F1DDE5] bg-white p-8 sm:p-10 shadow-[0_4px_24px_rgba(71,34,52,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:shadow-[0_16px_36px_rgba(71,34,52,0.08)]">
                <span className="pointer-events-none absolute left-0 top-0 h-[4px] w-0 bg-gradient-to-r from-[#FF7628] to-[#D4145A] transition-[width] duration-500 group-hover:w-full" />
                <div>
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF2E8] text-[#FF7628] shadow-md">
                      <Target size={28} strokeWidth={2.2} />
                    </div>
                    <div>
                      <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#FF7628]">
                        THE COMMITMENT
                      </span>
                      <h3 className="font-playfair text-[26px] font-bold text-[#21151d]">
                        Our Mission
                      </h3>
                    </div>
                  </div>
                  <p className="mt-6 text-[16px] leading-relaxed text-[#51434B]">
                    To simplify event planning, increase visibility for event
                    vendors, and create a convenient platform where customers
                    can discover suitable services for their events.
                  </p>
                </div>
                <div className="mt-8 flex items-center gap-2 text-[13px] font-semibold text-[#FF7628]">
                  <span>Frictionless Discovery</span>
                  <div className="h-1 w-1 rounded-full bg-[#FF7628]" />
                  <span>Fair Opportunity</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. WHAT HAREVENT OFFERS (SEGMENTED BENEFITS)                 */}
        {/* ============================================================ */}
        <section className="bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1280px]">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                WHAT HAREVENT OFFERS
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                Find event vendors for every occasion
              </h2>
              <p className="mt-3 text-[15.5px] text-[#78646E]">
                Tailored solutions designed for celebratory hosts and passionate
                event enterprises.
              </p>

              {/* Segmented Switcher */}
              <div className="mt-8 inline-flex items-center rounded-full border border-[#F1DDE5] bg-[#FAF5F7] p-1.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("customers")}
                  className={`rounded-full px-6 py-2.5 text-[14px] font-semibold transition-all duration-300 ${
                    activeTab === "customers"
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-md"
                      : "text-[#51434B] hover:text-[#D4145A]"
                  }`}
                >
                  For Customers
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("vendors")}
                  className={`rounded-full px-6 py-2.5 text-[14px] font-semibold transition-all duration-300 ${
                    activeTab === "vendors"
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-md"
                      : "text-[#51434B] hover:text-[#D4145A]"
                  }`}
                >
                  For Vendors
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "customers" ? (
                <motion.div
                  key="customers"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                  className="grid grid-cols-1 items-center gap-10 rounded-[30px] border border-[#F1DDE5] bg-[#FFFDFC] p-8 sm:p-12 lg:grid-cols-12 lg:gap-14 shadow-[0_8px_30px_rgba(71,34,52,0.04)]"
                >
                  <div className="lg:col-span-7">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#D4145A]">
                      HOSTS &amp; CELEBRATORS
                    </span>
                    <h3 className="mt-2 font-playfair text-[28px] font-bold text-[#21151d] sm:text-[34px]">
                      Everything you need to plan effortlessly
                    </h3>
                    <div className="mt-6 space-y-4">
                      {[
                        "Explore venues, decorators, caterers, photographers, makeup artists, DJs, planners and more.",
                        "Browse by event, such as weddings, birthdays, corporate events and festivals, or by vendor category.",
                        "See each vendor's services and portfolio, and send an enquiry to get a quote.",
                        "Chat with vendors to ask questions before you decide.",
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF0F5] text-[#D4145A] shadow-xs">
                            <Check size={16} strokeWidth={2.4} />
                          </div>
                          <p className="text-[15px] leading-relaxed text-[#51434B]">
                            {item}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4 pt-6 border-t border-[#F7E7ED]">
                      <Link
                        to="/event-categories"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:brightness-105"
                      >
                        <span>Browse Occasions</span>
                        <ArrowRight size={14} />
                      </Link>
                      <Link
                        to="/vendor-categories"
                        className="inline-flex items-center gap-2 rounded-full border border-[#EED5DF] bg-white px-6 py-2.5 text-[14px] font-semibold text-[#51434B] transition hover:border-[#D4145A] hover:text-[#D4145A]"
                      >
                        <span>View All Categories</span>
                      </Link>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl shadow-xl lg:col-span-5">
                    <img
                      src="/Lavish Red and Gold Wedding Stage.png"
                      alt="Celebration decor on HarEvent"
                      className="h-[360px] w-full object-cover"
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="vendors"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                  className="grid grid-cols-1 items-center gap-10 rounded-[30px] border border-[#F1DDE5] bg-[#FFFDFC] p-8 sm:p-12 lg:grid-cols-12 lg:gap-14 shadow-[0_8px_30px_rgba(71,34,52,0.04)]"
                >
                  <div className="lg:col-span-7">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#FF7628]">
                      EVENT PROFESSIONALS &amp; STUDIOS
                    </span>
                    <h3 className="mt-2 font-playfair text-[28px] font-bold text-[#21151d] sm:text-[34px]">
                      A premier storefront to grow your brand
                    </h3>
                    <div className="mt-6 space-y-4">
                      {[
                        "Create a business profile with your services, cities and portfolio.",
                        "Reach customers who are planning events in your area.",
                        "Receive enquiries, send quotes and manage your calendar from one dashboard.",
                        "Add team members, such as staff and an accountant, with limited access.",
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF2E8] text-[#FF7628] shadow-xs">
                            <Check size={16} strokeWidth={2.4} />
                          </div>
                          <p className="text-[15px] leading-relaxed text-[#51434B]">
                            {item}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4 pt-6 border-t border-[#F7E7ED]">
                      <Link
                        to="/signup?form=vendor"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:brightness-105"
                      >
                        <span>Join as a Vendor Partner</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl shadow-xl lg:col-span-5">
                    <img
                      src="/Corporate Summit Networking Reception.png"
                      alt="Professional event showcase"
                      className="h-[360px] w-full object-cover"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. HOW IT WORKS (HORIZONTAL CONNECTED JOURNEY TIMELINE)      */}
        {/* ============================================================ */}
        <section className="bg-gradient-to-b from-[#FAF5F7] to-[#FFF9FB] px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1300px]">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                EFFORTLESS PATH
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                How It Works
              </h2>
              <p className="mt-2 text-[15.5px] text-[#78646E]">
                Four effortless stages from your first inspiration to
                celebration day.
              </p>
            </div>

            {/* Connected Journey Track */}
            <div className="relative">
              {/* Connecting Gradient Line (Desktop Only) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[12%] right-[12%] top-8 hidden h-[2px] bg-gradient-to-r from-[#D4145A]/20 via-[#FF7628]/40 to-[#D4145A]/20 lg:block"
              />

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    step: "01",
                    title: "Discover",
                    desc: "Choose your event or the service you need, and your city.",
                    icon: Search,
                    tag: "Step 1",
                  },
                  {
                    step: "02",
                    title: "Compare",
                    desc: "Look at services and portfolios on vendor profiles.",
                    icon: Layers,
                    tag: "Step 2",
                  },
                  {
                    step: "03",
                    title: "Connect",
                    desc: "Send an enquiry and get a quote that fits your event.",
                    icon: Compass,
                    tag: "Step 3",
                  },
                  {
                    step: "04",
                    title: "Celebrate",
                    desc: "Confirm your vendor and enjoy the day.",
                    icon: PartyPopper,
                    tag: "Step 4",
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="group relative flex flex-col items-center text-center"
                    >
                      {/* Node Icon with Step Badge */}
                      <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-br from-[#FFF0F5] to-white text-[#D4145A] shadow-[0_6px_20px_rgba(212,20,90,0.1)] transition-all duration-300 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-[#D4145A] group-hover:to-[#FF7628] group-hover:text-white group-hover:shadow-[0_10px_28px_rgba(212,20,90,0.25)]">
                        <Icon size={24} strokeWidth={2.2} />
                        <span className="absolute -bottom-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-[10.5px] font-bold text-white shadow-xs">
                          {item.step}
                        </span>
                      </div>

                      <div className="mt-5 w-full rounded-2xl border border-[#F1DDE5]/80 bg-white/90 p-6 shadow-[0_2px_12px_rgba(71,34,52,0.02)] backdrop-blur-xs transition-all duration-300 group-hover:border-[#E9A0BA] group-hover:bg-white group-hover:shadow-[0_12px_30px_rgba(71,34,52,0.06)]">
                        <span className="inline-block rounded-full bg-[#FAF5F7] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#D4145A]">
                          {item.tag}
                        </span>
                        <h3 className="mt-2 font-playfair text-[21px] font-bold text-[#21151d]">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-[14px] leading-relaxed text-[#6E5964]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. WHAT WE BELIEVE (EDITORIAL MAGAZINE VALUES SPREAD)        */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1300px]">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Column: Manifesto & Brand Conviction */}
              <div className="lg:sticky lg:top-28 lg:col-span-5">
                <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                  THE CORNERSTONES
                </span>
                <h2 className="mt-2 font-playfair text-[32px] font-bold leading-tight tracking-tight text-[#21151d] sm:text-[42px]">
                  Our Values
                </h2>
                <p className="mt-4 text-[16px] leading-relaxed text-[#6E5964]">
                  The convictions that guide how we build and operate HarEvent.
                  We believe planning should be as heartwarming and honest as
                  the celebration itself.
                </p>

                {/* Editorial Pledge Card */}
                <div className="mt-8 rounded-2xl border-l-4 border-[#D4145A] bg-gradient-to-r from-[#FFF5F8] to-[#FFF9F6] p-6 shadow-xs">
                  <div className="flex items-center gap-2 text-[#D4145A]">
                    <Sparkles size={18} />
                    <span className="text-[12px] font-bold uppercase tracking-wider">
                      Our Promise to You
                    </span>
                  </div>
                  <p className="mt-2.5 font-playfair text-[17px] font-semibold italic leading-relaxed text-[#21151d]">
                    "Every celebration in India tells a story of love, culture,
                    and togetherness. We treat every event — big or small — with
                    the same respect."
                  </p>
                </div>
              </div>

              {/* Right Column: 4 Distinct Stacked Value Slabs */}
              <div className="space-y-4 lg:col-span-7">
                {[
                  {
                    title: "Simplicity",
                    desc: "Planning should be easy to start and easy to follow. No scattered WhatsApp chats, lost notes, or endless calling loops.",
                    icon: Compass,
                    accent: "from-[#D4145A] to-[#E63946]",
                  },
                  {
                    title: "Clarity",
                    desc: "Prices depend on your event, so quotes are shared after an enquiry. We want you to know exactly what you are paying for.",
                    icon: ShieldCheck,
                    accent: "from-[#E63946] to-[#FF7628]",
                  },
                  {
                    title: "Fairness to vendors",
                    desc: "Every vendor deserves a chance to be seen for the quality of their work. We empower artisans and businesses of every size.",
                    icon: Users,
                    accent: "from-[#FF7628] to-[#FF9E00]",
                  },
                  {
                    title: "Respect for every celebration",
                    desc: "Every occasion and tradition matters, from a small puja at home to a grand wedding or high-stakes corporate conference.",
                    icon: HeartHandshake,
                    accent: "from-[#D4145A] to-[#FF7628]",
                  },
                ].map((val, idx) => {
                  const Icon = val.icon;
                  return (
                    <div
                      key={idx}
                      className="group flex flex-col sm:flex-row items-start gap-5 rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-6 shadow-[0_2px_12px_rgba(71,34,52,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E9A0BA] hover:bg-white hover:shadow-[0_12px_28px_rgba(71,34,52,0.06)]"
                    >
                      <div
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${val.accent} text-white shadow-md transition-transform duration-300 group-hover:scale-105`}
                      >
                        <Icon size={22} strokeWidth={2.2} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-playfair text-[20px] font-bold text-[#21151d]">
                          {val.title}
                        </h3>
                        <p className="mt-2 text-[14.5px] leading-relaxed text-[#6E5964]">
                          {val.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. EVENTS WE COVER (VISUAL MOSAIC + COMPLEMENTARY TAGS)       */}
        {/* (Tags strictly complement, ZERO duplicate names with cards)   */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-[#FAF5F7] px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1300px]">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                CELEBRATIONS FOR LIFE
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                Events We Cover
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[#6E5964]">
                From intimate family ceremonies at home to grand national
                summits, HarEvent brings trusted event artisans to every
                celebration.
              </p>
            </div>

            {/* Visual Photo Mosaic (6 Key Anchors) */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
              {eventVisuals.map((ev, idx) => (
                <div
                  key={idx}
                  className={`group relative overflow-hidden rounded-[24px] border border-[#F1DDE5] bg-[#21151d] shadow-sm transition-all duration-500 hover:shadow-xl ${ev.aspect}`}
                >
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="h-full w-full min-h-[220px] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent transition-opacity group-hover:opacity-90" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <h3 className="font-playfair text-[20px] font-bold drop-shadow sm:text-[22px]">
                      {ev.title}
                    </h3>
                    <p className="mt-1 text-[13px] text-white/85">
                      {ev.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Complementary Occasions Tag Cloud (NO DUPLICATES WITH CARDS ABOVE) */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
              {additionalOccasions.map((ev, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#F1DDE5] bg-white px-4 py-1.5 text-[13px] font-medium text-[#493640] shadow-2xs transition hover:border-[#D4145A] hover:text-[#D4145A]"
                >
                  {ev}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 8. GRAND CALL TO ACTION                                      */}
        {/* ============================================================ */}
        <section className="bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1240px]">
            <div className="relative isolate overflow-hidden rounded-[34px] bg-gradient-to-r from-[#21151f] via-[#351929] to-[#21151f] px-8 py-16 text-center shadow-2xl sm:px-14 sm:py-20">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(212,20,90,0.4),transparent_70%)]"
              />

              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#FF7628]">
                BEGIN YOUR JOURNEY
              </span>

              <h2 className="mt-2 font-playfair text-[32px] font-bold text-white sm:text-[46px]">
                Ready to plan your next celebration?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-white/85 sm:text-[17px]">
                Explore vendors for every occasion, or tell us what you need.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/event-categories"
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-9 py-4 text-[15px] font-semibold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:brightness-105"
                >
                  <span>Explore Event Categories</span>
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/vendor-categories"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-8 py-4 text-[15px] font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20"
                >
                  <span>Find a Vendor</span>
                </Link>
              </div>

              {/* Vendor Partner Promotion */}
              <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md sm:p-8">
                <p className="text-[15px] text-white/90">
                  <strong className="text-white">Run an event business?</strong>{" "}
                  Join HarEvent and reach more customers across your region.
                </p>
                <Link
                  to="/signup?form=vendor"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-[14px] font-semibold text-[#D4145A] shadow-md transition hover:bg-[#FFF5F8] hover:scale-105"
                >
                  <span>List Your Business</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
