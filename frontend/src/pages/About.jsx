import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CalendarHeart,
  CheckCircle2,
  Compass,
  HeartHandshake,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const pillars = [
  {
    icon: Search,
    title: "Curated Discovery",
    text: "Filter venues, decorators, caterers, and artists by event type, style, and city without endless tab switching.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Portfolios",
    text: "Inspect real event galleries, service inclusions, and business details before you shortlist anyone.",
  },
  {
    icon: HeartHandshake,
    title: "Direct Conversations",
    text: "Reach out to vendors directly to discuss dates, customisation, and pricing with complete clarity.",
  },
  {
    icon: Compass,
    title: "Built for Every Scale",
    text: "From intimate home ceremonies to multi-day destination weddings and corporate summits across India.",
  },
];

const audienceModes = {
  hosts: {
    badge: "For Event Hosts & Families",
    heading: "Plan every celebration with clarity, not chaos",
    summary:
      "Stop juggling scattered contacts and unverified referrals. HarEvent brings trusted event professionals into one calm, structured workspace.",
    highlights: [
      "Explore vendors tailored to your exact occasion and budget",
      "Compare real portfolios, service areas, and offerings side by side",
      "Send direct enquiries and track responses in one place",
      "Book confidently after aligning on every detail",
    ],
    ctaLabel: "Explore Event Categories",
    ctaTo: "/event-categories",
    secondaryLabel: "Browse All Vendors",
    secondaryTo: "/vendor-categories",
    image: "/Rohan and Eisha’s Floral Engagement.png",
    imageAlt: "Floral engagement celebration",
    statTitle: "All-in-One Planning",
    statSub: "Venues, decor, catering & more",
  },
  vendors: {
    badge: "For Event Professionals",
    heading: "Showcase your craft to high-intent clients",
    summary:
      "Turn your portfolio into a steady stream of genuine enquiries from families, planners, and corporate teams actively looking to book.",
    highlights: [
      "Build a rich business profile with photos, packages, and service cities",
      "Get discovered by customers searching for your exact specialty",
      "Receive structured enquiries with event dates and requirements",
      "Manage leads, bookings, and visibility from one dashboard",
    ],
    ctaLabel: "Join as a Vendor",
    ctaTo: "/signup?form=vendor",
    secondaryLabel: "Contact Partner Team",
    secondaryTo: "/contact",
    image: "/Elegant Banquet Table Inspection.png",
    imageAlt: "Event vendor preparing banquet table",
    statTitle: "Vendor Dashboard",
    statSub: "Leads, portfolio & bookings",
  },
};

const journeySteps = [
  {
    step: "01",
    title: "Pick Your Occasion",
    text: "Start with the celebration you are planning or the exact vendor service you need.",
  },
  {
    step: "02",
    title: "Shortlist Portfolios",
    text: "Browse real work, check service locations, and save your favourite professionals.",
  },
  {
    step: "03",
    title: "Enquire Directly",
    text: "Share your event date, guest count, and vision directly with shortlisted vendors.",
  },
  {
    step: "04",
    title: "Celebrate Stress-Free",
    text: "Finalise the team that fits your style and budget, and enjoy your big day.",
  },
];

const celebrationGallery = [
  {
    title: "Grand Weddings",
    tag: "Mandaps, Decor & Venues",
    image: "/Golden Mandap Wedding Ceremony.png",
  },
  {
    title: "Sangeet & Mehendi",
    tag: "Artists, Stages & Choreography",
    image: "/Glittering Indian Wedding Dance Stage.png",
  },
  {
    title: "Birthdays & Milestones",
    tag: "Themes, Cakes & Entertainment",
    image: "/Joyful Birthday Cake Celebration.png",
  },
  {
    title: "Corporate Summits",
    tag: "Conferences, AV & Hospitality",
    image: "/Corporate Summit Networking Reception.png",
  },
];

export default function About() {
  const [activeMode, setActiveMode] = useState("hosts");
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    eventCity: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const currentAudience = audienceModes[activeMode];

  useEffect(() => {
    document.title = "About HarEvent";

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute(
        "content",
        "HarEvent connects customers with venues, decorators, caterers, photographers, planners and other event professionals across India.",
      );
    }
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (submitted) setSubmitted(false);
  };

  const handleQuickConnect = (event) => {
    event.preventDefault();
    if (!formData.name.trim() || !formData.contact.trim()) {
      toast.error("Please enter your name and email or phone number.");
      return;
    }
    setSubmitted(true);
    toast.success("Thanks for reaching out! Our team will connect with you shortly.");
    setFormData({
      name: "",
      contact: "",
      eventCity: "",
      message: "",
    });
  };

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#FFF9F7] font-poppins text-[16px] text-[#24171F]"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <Navbar />

      <main className="text-[16px]">
        {/* Clean White Editorial Hero */}
        <section className="border-b border-[#F1DDE5] bg-white">
          <div className="mx-auto grid w-full max-w-[1380px] items-center gap-10 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-10 lg:pb-14 lg:pt-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F0D3DE] bg-[#FFF8FA] px-4 py-1.5 text-[14px] font-semibold text-[#D4145A]">
                <Sparkles size={15} className="text-[#FF7628]" />
                About HarEvent
              </span>

              <h1 className="mt-5 text-[36px] font-bold leading-[1.14] tracking-[-0.8px] text-[#24171F] sm:text-[46px] lg:text-[52px]">
                Everything You Need for{" "}
                <span className="bg-gradient-to-r from-[#D4145A] to-[#FF7628] bg-clip-text text-transparent">
                  Every Celebration
                </span>
              </h1>

              <p className="mt-4 max-w-[560px] text-[16px] leading-7 text-[#5E4E56]">
                HarEvent connects families, hosts, and businesses across India
                with verified venues, decorators, caterers, photographers, and
                planners—making event planning simple and transparent.
              </p>

              <div className="mt-7 flex flex-wrap gap-3.5">
                <Link
                  to="/event-categories"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(212,20,90,0.22)] transition hover:-translate-y-0.5"
                >
                  Explore Events
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/vendor-categories"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E5CED7] bg-white px-6 text-[14px] font-semibold text-[#3A2B33] transition hover:border-[#D4145A] hover:text-[#D4145A]"
                >
                  <Search size={15} />
                  Find a Vendor
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#F3E4EA] pt-6">
                <div>
                  <p className="text-[16px] font-bold text-[#24171F]">Curated</p>
                  <p className="mt-0.5 text-[14px] text-[#685760]">
                    Vendor portfolios
                  </p>
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#24171F]">Direct</p>
                  <p className="mt-0.5 text-[14px] text-[#685760]">
                    Zero middlemen
                  </p>
                </div>
                <div>
                  <p className="text-[16px] font-bold text-[#24171F]">Pan-India</p>
                  <p className="mt-0.5 text-[14px] text-[#685760]">
                    Every celebration
                  </p>
                </div>
              </div>
            </div>

            {/* Single Clean Framed Visual */}
            <div className="relative">
              <div className="h-[340px] overflow-hidden rounded-[24px] border border-[#F1DDE5] bg-[#FFF8FA] shadow-[0_18px_40px_rgba(36,23,31,0.08)] sm:h-[400px] lg:h-[430px]">
                <img
                  src="/Lavish Red and Gold Wedding Stage.png"
                  alt="Lavish Indian wedding stage decor"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[#F1DDE5] bg-white/95 p-4 shadow-[0_12px_30px_rgba(36,23,31,0.1)] backdrop-blur sm:absolute sm:bottom-5 sm:left-5 sm:mt-0 sm:w-[300px]">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-white">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-[#24171F]">
                    Verified Event Pros
                  </p>
                  <p className="text-[14px] text-[#685760]">
                    Real portfolios &amp; direct quotes
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Story & Bento Pillars */}
        <section className="mx-auto w-full max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <div className="overflow-hidden rounded-2xl border border-[#EFE2E7] bg-white shadow-[0_14px_34px_rgba(36,23,31,0.05)]">
              <div className="h-[250px] w-full overflow-hidden">
                <img
                  src="/Joyful Indian Family Celebration.png"
                  alt="Indian family celebration"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-7">
                <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                  Our Story
                </span>
                <h2 className="mt-2 text-[26px] font-bold leading-[1.25] text-[#24171F] sm:text-[30px]">
                  Bringing order and joy to event planning
                </h2>
                <p className="mt-3 text-[16px] leading-7 text-[#5E4E56]">
                  Planning a celebration in India often means endless phone
                  calls, scattered screenshots, and guesswork. HarEvent replaces
                  that friction with a transparent marketplace where quality
                  speaks first.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {pillars.map(({ icon: Icon, title, text }) => (
                <article
                  key={title}
                  className="group rounded-2xl border border-[#EFE2E7] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#E5B8C8] hover:shadow-[0_12px_28px_rgba(212,20,90,0.07)]"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFF0F5] to-[#FFF4EC] text-[#D4145A]">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 text-[16px] font-bold text-[#24171F]">
                    {title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-6 text-[#685760]">
                    {text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Dual-Experience Switcher */}
        <section className="border-y border-[#EFE2E7] bg-white py-12 lg:py-14">
          <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                  Two Sides, One Platform
                </span>
                <h2 className="mt-2 text-[28px] font-bold text-[#24171F] sm:text-[34px]">
                  Designed for Hosts &amp; Vendors
                </h2>
                <p className="mt-2 max-w-[560px] text-[16px] leading-7 text-[#685760]">
                  Switch between experiences to see how HarEvent supports both
                  celebration planners and service professionals.
                </p>
              </div>

              <div className="inline-flex w-fit rounded-xl border border-[#EBDCE2] bg-[#FFF9F7] p-1.5">
                <button
                  type="button"
                  onClick={() => setActiveMode("hosts")}
                  className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[14px] font-semibold transition ${
                    activeMode === "hosts"
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-sm"
                      : "text-[#5E4E56] hover:text-[#24171F]"
                  }`}
                >
                  <Users size={15} />
                  For Hosts
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMode("vendors")}
                  className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[14px] font-semibold transition ${
                    activeMode === "vendors"
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-sm"
                      : "text-[#5E4E56] hover:text-[#24171F]"
                  }`}
                >
                  <Store size={15} />
                  For Vendors
                </button>
              </div>
            </div>

            <div className="mt-8 grid overflow-hidden rounded-2xl border border-[#EFE2E7] bg-[#FFF9F7] lg:grid-cols-[1.08fr_0.92fr]">
              <div className="p-6 sm:p-9 lg:p-10">
                <span className="inline-block rounded-full bg-[#FFEBF1] px-3.5 py-1 text-[14px] font-semibold text-[#D4145A]">
                  {currentAudience.badge}
                </span>

                <h3 className="mt-4 text-[24px] font-bold leading-[1.3] text-[#24171F] sm:text-[28px]">
                  {currentAudience.heading}
                </h3>

                <p className="mt-3 text-[16px] leading-7 text-[#5E4E56]">
                  {currentAudience.summary}
                </p>

                <ul className="mt-6 grid gap-3">
                  {currentAudience.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[14px] leading-6 text-[#43353C]"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-[#D4145A]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to={currentAudience.ctaTo}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 text-[14px] font-semibold text-white transition hover:-translate-y-0.5"
                  >
                    {currentAudience.ctaLabel}
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    to={currentAudience.secondaryTo}
                    className="inline-flex h-11 items-center rounded-xl border border-[#DEC9D2] bg-white px-5 text-[14px] font-semibold text-[#43353C] transition hover:border-[#D4145A] hover:text-[#D4145A]"
                  >
                    {currentAudience.secondaryLabel}
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[300px] lg:min-h-full">
                <img
                  src={currentAudience.image}
                  alt={currentAudience.imageAlt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D1018]/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/20 bg-white/95 p-4 backdrop-blur">
                  <p className="text-[14px] font-bold text-[#24171F]">
                    {currentAudience.statTitle}
                  </p>
                  <p className="mt-0.5 text-[14px] text-[#685760]">
                    {currentAudience.statSub}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Celebration Spectrum */}
        <section className="mx-auto w-full max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                Celebrations We Power
              </span>
              <h2 className="mt-2 text-[28px] font-bold text-[#24171F] sm:text-[34px]">
                Every Occasion, Handled
              </h2>
            </div>
            <Link
              to="/event-categories"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#D4145A] hover:underline"
            >
              View all event categories
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {celebrationGallery.map((item) => (
              <Link
                key={item.title}
                to="/event-categories"
                className="group relative h-[300px] overflow-hidden rounded-2xl bg-[#24171F]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D1018]/90 via-[#1D1018]/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[14px] text-[#FFD5C2] backdrop-blur-sm">
                    {item.tag}
                  </span>
                  <h3 className="mt-2 text-[18px] font-bold text-white">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4-Step Journey */}
        <section className="border-y border-[#EFE2E7] bg-white py-12 lg:py-14">
          <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-[620px] text-center">
              <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                How It Works
              </span>
              <h2 className="mt-2 text-[28px] font-bold text-[#24171F] sm:text-[34px]">
                From Idea to Celebration in 4 Steps
              </h2>
              <p className="mt-2 text-[16px] leading-7 text-[#685760]">
                A simple, guided flow built so you spend less time searching and
                more time celebrating.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {journeySteps.map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-[#EFE2E7] bg-[#FFF9F7] p-6"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-[14px] font-bold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-[16px] font-bold text-[#24171F]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-6 text-[#685760]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Quick Connect Section */}
        <section className="mx-auto w-full max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
          <div className="grid overflow-hidden rounded-3xl border border-[#EFE2E7] bg-white shadow-[0_18px_40px_rgba(36,23,31,0.06)] lg:grid-cols-[0.95fr_1.05fr]">
            <div className="flex flex-col justify-between bg-gradient-to-br from-[#FFF4F7] via-[#FFF6F0] to-[#FEF0E1] p-7 text-[#24171F] sm:p-10">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F0D3DE] bg-white px-3.5 py-1 text-[14px] font-medium text-[#D4145A]">
                  <CalendarHeart size={15} />
                  Quick Connect
                </span>
                <h2 className="mt-4 text-[28px] font-bold leading-[1.25] sm:text-[32px]">
                  Have an upcoming event or want to partner with us?
                </h2>
                <p className="mt-3 text-[16px] leading-7 text-[#5E4E56]">
                  Drop a quick note with your city and event type. Whether you
                  are planning a wedding or listing your services, we are happy
                  to help.
                </p>
              </div>

              <div className="mt-8 space-y-3 border-t border-[#EEDCE3] pt-6 text-[14px] text-[#43353C]">
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="shrink-0 text-[#D4145A]" />
                  <span>Serving celebrations across major Indian cities</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck size={16} className="shrink-0 text-[#D4145A]" />
                  <span>Dedicated support for hosts and registered vendors</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleQuickConnect}
              className="p-7 sm:p-10"
              noValidate
            >
              <h3 className="text-[20px] font-bold text-[#24171F]">
                Send Us a Quick Note
              </h3>
              <p className="mt-1 text-[14px] text-[#685760]">
                Tell us briefly what you are looking for.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="about-name"
                    className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                  >
                    Your Name
                  </label>
                  <input
                    id="about-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    className="h-11 w-full rounded-xl border border-[#E5D5DC] bg-[#FFFDFC] px-3.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="about-contact"
                    className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                  >
                    Email or Phone
                  </label>
                  <input
                    id="about-contact"
                    name="contact"
                    type="text"
                    value={formData.contact}
                    onChange={handleInputChange}
                    placeholder="you@example.com or +91 98..."
                    className="h-11 w-full rounded-xl border border-[#E5D5DC] bg-[#FFFDFC] px-3.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="about-event-city"
                  className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                >
                  Event Type &amp; City
                </label>
                <input
                  id="about-event-city"
                  name="eventCity"
                  type="text"
                  value={formData.eventCity}
                  onChange={handleInputChange}
                  placeholder="e.g. Wedding in Jaipur, Birthday in Pune"
                  className="h-11 w-full rounded-xl border border-[#E5D5DC] bg-[#FFFDFC] px-3.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="about-message"
                  className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                >
                  Message
                </label>
                <textarea
                  id="about-message"
                  name="message"
                  rows={3}
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Share your event requirements or vendor enquiry..."
                  className="w-full resize-none rounded-xl border border-[#E5D5DC] bg-[#FFFDFC] px-3.5 py-2.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(212,20,90,0.2)] transition hover:-translate-y-0.5"
                >
                  Send Message
                  <Send size={15} />
                </button>

                {submitted && (
                  <span className="text-[14px] font-medium text-[#1C7C54]">
                    Message received! We&apos;ll get back to you soon.
                  </span>
                )}
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
