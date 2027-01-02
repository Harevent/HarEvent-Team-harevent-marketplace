import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Clock3,
  Headphones,
  HeartHandshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SearchableSelect from "../components/SearchableSelect";

const SUPPORT_EMAIL = "harevent.support@gmail.com";
const SUPPORT_PHONE = "+91 74481 81396";
const WHATSAPP_URL = "https://wa.me/917448181396";
const INSTAGRAM_URL = "https://www.instagram.com/harevent_official/?hl=en";
const OFFICE_ADDRESS = "Walgaon Road, Amravati, Maharashtra, India";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Walgaon+Road%2C+Amravati%2C+Maharashtra%2C+India";

const contactOptions = [
  {
    eyebrow: "For Customers",
    title: "Planning an event?",
    description:
      "Get help discovering verified vendors, exploring categories, or sending event enquiries.",
    Icon: HeartHandshake,
    links: [
      {
        label: SUPPORT_EMAIL,
        href: `mailto:${SUPPORT_EMAIL}`,
        Icon: Mail,
      },
      {
        label: "Chat with us on WhatsApp",
        href: WHATSAPP_URL,
        Icon: MessageCircle,
        external: true,
      },
    ],
  },
  {
    eyebrow: "For Vendors",
    title: "Grow your business",
    description:
      "Need assistance with your vendor listing, portfolio setup, or leads dashboard?",
    Icon: Store,
    links: [
      {
        label: SUPPORT_EMAIL,
        href: `mailto:${SUPPORT_EMAIL}`,
        Icon: Mail,
      },
      {
        label: SUPPORT_PHONE,
        href: "tel:+917448181396",
        Icon: Phone,
      },
      {
        label: "List your business",
        href: "/signup?form=vendor",
        Icon: ArrowRight,
        internal: true,
      },
    ],
  },
  {
    eyebrow: "Media & Partnerships",
    title: "Work with us",
    description:
      "Reach out for brand collaborations, press enquiries, and strategic partnerships.",
    Icon: Users,
    links: [
      {
        label: SUPPORT_EMAIL,
        href: `mailto:${SUPPORT_EMAIL}`,
        Icon: Mail,
      },
    ],
  },
];

const faqs = [
  {
    question: "How soon will you reply?",
    answer:
      "Our support hours are Monday to Friday, 10:00 AM to 6:00 PM. We aim to respond during working hours. Messages received outside these hours will be reviewed on the next working day.",
  },
  {
    question: "Do I contact HarEvent to get a quote?",
    answer:
      "You can open any vendor's profile and send an enquiry directly. The vendor will discuss your event requirements and share a tailored quote.",
  },
  {
    question: "How do I list my business on HarEvent?",
    answer: `Visit the List Your Business page (/signup?form=vendor) to get started. You can also contact our team at ${SUPPORT_EMAIL} if you need onboarding help.`,
  },
  {
    question: "How do I report a problem with a vendor or a listing?",
    answer:
      "Select 'Report a problem' as the subject in the contact form. Include the vendor or listing name, the date of your enquiry, and a clear description so our team can review it.",
  },
];

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Customer",
    subject: "Planning an event",
    message: "",
    privacy: false,
  });

  const [notice, setNotice] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    document.title = "Contact HarEvent";
  }, []);

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (notice) setNotice("");
  };

  const updateSelectField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    if (notice) setNotice("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      const msg = "Please fill in your name, email address, and message.";
      setNotice(msg);
      toast.error(msg);
      return;
    }

    if (!form.privacy) {
      const msg = "Please agree to the Privacy Policy before continuing.";
      setNotice(msg);
      toast.error(msg);
      return;
    }

    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone || "Not provided"}`,
      `I am a: ${form.role}`,
      `Subject: ${form.subject}`,
      "",
      "Message:",
      form.message,
    ].join("\n");

    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      `HarEvent Contact: ${form.subject}`,
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    const successMsg =
      "Your email app should open with your message ready to send. Please send the email there to complete your enquiry.";
    setNotice(successMsg);
    toast.success("Message prepared in your email app.");
  };

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#FFF9F7] font-poppins text-[16px] text-[#24171F]"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <Navbar />

      <main className="text-[16px]">
        {/* Light Warm Editorial Hero */}
        <section className="relative overflow-hidden border-b border-[#F1DDE5] bg-gradient-to-br from-[#FFF8FA] via-[#FFF5F2] to-[#FEF0E1]">
          <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#D4145A]/8 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#FF7628]/10 blur-3xl" />

          <div className="relative mx-auto grid w-full max-w-[1380px] items-center gap-10 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[1.06fr_0.94fr] lg:px-10 lg:pb-14 lg:pt-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F0D3DE] bg-white px-4 py-1.5 text-[14px] font-medium text-[#D4145A] shadow-sm">
                <Sparkles size={15} className="text-[#FF7628]" />
                We&apos;re Here For You
              </span>

              <h1 className="mt-5 text-[36px] font-bold leading-[1.15] tracking-[-0.8px] text-[#24171F] sm:text-[46px] lg:text-[54px]">
                Let&apos;s Talk About{" "}
                <span className="bg-gradient-to-r from-[#D4145A] via-[#E83E5A] to-[#FF7628] bg-clip-text text-transparent">
                  Your Next Event
                </span>
              </h1>

              <p className="mt-5 max-w-[560px] text-[16px] leading-7 text-[#5E4E56]">
                Planning a celebration or listing your event business? Reach out
                to the right HarEvent team for quick, reliable assistance.
              </p>

              <div className="mt-7 flex flex-wrap gap-3.5">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 text-[14px] font-semibold text-white shadow-[0_10px_25px_rgba(212,20,90,0.22)] transition hover:-translate-y-0.5"
                >
                  <MessageCircle size={16} />
                  Chat on WhatsApp
                </a>
                <a
                  href="tel:+917448181396"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#DFC8D1] bg-white px-6 text-[14px] font-semibold text-[#3A2B33] shadow-sm transition hover:border-[#D4145A] hover:text-[#D4145A]"
                >
                  <Phone size={15} />
                  {SUPPORT_PHONE}
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#EEDCE3] pt-6 text-[14px] text-[#43353C]">
                <span className="inline-flex items-center gap-2">
                  <Headphones size={16} className="text-[#D4145A]" />
                  Customer &amp; Vendor Support
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#D4145A]" />
                  Direct Team Help
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3 size={16} className="text-[#D4145A]" />
                  Mon – Fri, 10 AM – 6 PM
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="h-[340px] overflow-hidden rounded-2xl border border-[#EFE2E7] shadow-sm sm:h-[390px]">
                <img
                  src="/Opulent Indian Garden Wedding Mandap.png"
                  alt="Beautifully decorated wedding venue"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              </div>

              <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#F1DDE5] bg-white/95 p-4 text-[#24171F] shadow-[0_14px_34px_rgba(36,23,31,0.12)] backdrop-blur sm:absolute sm:bottom-5 sm:left-5 sm:right-5 sm:mt-0">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-white">
                  <Phone size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-[#685760]">
                    Need Quick Assistance?
                  </p>
                  <a
                    href="tel:+917448181396"
                    className="block truncate text-[16px] font-bold text-[#D4145A] hover:underline"
                  >
                    {SUPPORT_PHONE}
                  </a>
                </div>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FFF0F5] px-3 py-2 text-[14px] font-semibold text-[#D4145A] transition hover:bg-[#FFE0EA]"
                >
                  WhatsApp
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Three Ways to Reach Us */}
        <section className="mx-auto w-full max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                Get In Touch
              </span>
              <h2 className="mt-2 text-[28px] font-bold text-[#24171F] sm:text-[34px]">
                Three Ways to Reach{" "}
                <span className="text-[#D4145A]">Our Team</span>
              </h2>
            </div>
            <p className="max-w-[420px] text-[16px] leading-7 text-[#685760]">
              Choose the channel that best matches your question so we can route
              you faster.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {contactOptions.map(({ eyebrow, title, description, Icon, links }) => (
              <article
                key={eyebrow}
                className="flex flex-col justify-between rounded-2xl border border-[#EFE2E7] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#E5B8C8] hover:shadow-[0_14px_30px_rgba(212,20,90,0.08)]"
              >
                <div>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFF0F5] to-[#FFF4EC] text-[#D4145A]">
                    <Icon size={22} />
                  </span>
                  <span className="mt-4 block text-[14px] font-semibold uppercase tracking-[0.8px] text-[#D4145A]">
                    {eyebrow}
                  </span>
                  <h3 className="mt-1.5 text-[20px] font-bold text-[#24171F]">
                    {title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-6 text-[#685760]">
                    {description}
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 border-t border-[#F4E9ED] pt-4">
                  {links.map(({ label, href, Icon: LinkIcon, external, internal }) =>
                    internal ? (
                      <Link
                        key={label}
                        to={href}
                        className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[14px] font-medium text-[#3A2B33] transition hover:bg-[#FFF5F8] hover:text-[#D4145A]"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <LinkIcon size={15} className="shrink-0 text-[#D4145A]" />
                          <span className="truncate">{label}</span>
                        </span>
                        <ChevronRight
                          size={14}
                          className="shrink-0 text-[#D4145A] transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                    ) : (
                      <a
                        key={label}
                        href={href}
                        {...(external
                          ? { target: "_blank", rel: "noreferrer" }
                          : {})}
                        className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[14px] font-medium text-[#3A2B33] transition hover:bg-[#FFF5F8] hover:text-[#D4145A]"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <LinkIcon size={15} className="shrink-0 text-[#D4145A]" />
                          <span className="truncate">{label}</span>
                        </span>
                        <ChevronRight
                          size={14}
                          className="shrink-0 text-[#D4145A] transition-transform group-hover:translate-x-0.5"
                        />
                      </a>
                    ),
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Form + Contact Info Split */}
        <section className="border-y border-[#EFE2E7] bg-white py-12 lg:py-14">
          <div className="mx-auto grid w-full max-w-[1380px] gap-8 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
            {/* Contact Form */}
            <div className="rounded-3xl border border-[#EFE2E7] bg-[#FFFDFC] p-6 sm:p-9">
              <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                Write To Us
              </span>
              <h2 className="mt-2 text-[26px] font-bold text-[#24171F] sm:text-[30px]">
                Send Us a <span className="text-[#D4145A]">Message</span>
              </h2>
              <p className="mt-2 text-[16px] leading-7 text-[#685760]">
                Fill out the form below and we&apos;ll prepare your enquiry for
                our support team.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                    >
                      Full Name <span className="text-[#D4145A]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      value={form.name}
                      onChange={updateField}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                      className="h-11 w-full rounded-xl border border-[#E5D5DC] bg-white px-3.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                    >
                      Email Address <span className="text-[#D4145A]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={updateField}
                      placeholder="Enter your email"
                      autoComplete="email"
                      required
                      className="h-11 w-full rounded-xl border border-[#E5D5DC] bg-white px-3.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                    >
                      Phone Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={updateField}
                      placeholder="Enter your phone number"
                      autoComplete="tel"
                      className="h-11 w-full rounded-xl border border-[#E5D5DC] bg-white px-3.5 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]">
                      I am a <span className="text-[#D4145A]">*</span>
                    </span>
                    <SearchableSelect
                      name="role"
                      value={form.role}
                      onChange={(value) => updateSelectField("role", value)}
                      options={["Customer", "Vendor", "Other"]}
                      placeholder="Select your role"
                      searchPlaceholder="Type to search roles..."
                      ariaLabel="I am a"
                      required
                    />
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]">
                    Subject <span className="text-[#D4145A]">*</span>
                  </span>
                  <SearchableSelect
                    name="subject"
                    value={form.subject}
                    onChange={(value) => updateSelectField("subject", value)}
                    options={[
                      "Planning an event",
                      "Listing my business",
                      "Vendor plans",
                      "Report a problem",
                      "Feedback",
                      "Other",
                    ]}
                    placeholder="Select a subject"
                    searchPlaceholder="Type to search subjects..."
                    ariaLabel="Subject"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-[14px] font-medium text-[#3A2B33]"
                  >
                    Your Message <span className="text-[#D4145A]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={form.message}
                    onChange={updateField}
                    placeholder="Tell us how we can help..."
                    rows={4}
                    required
                    className="w-full resize-none rounded-xl border border-[#E5D5DC] bg-white px-3.5 py-3 text-[14px] text-[#24171F] outline-none transition placeholder:text-[13px] placeholder:text-[#9C8B93] focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/15"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-[14px] text-[#5E4E56]">
                  <input
                    type="checkbox"
                    name="privacy"
                    checked={form.privacy}
                    onChange={updateField}
                    required
                    className="mt-1 h-4 w-4 accent-[#D4145A]"
                  />
                  <span>
                    I agree to HarEvent&apos;s{" "}
                    <Link
                      to="/privacy-policy"
                      className="font-semibold text-[#D4145A] hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                {notice && (
                  <p
                    role="status"
                    className="rounded-xl border border-[#F2CFD9] bg-[#FFF5F8] px-4 py-3 text-[14px] text-[#5B2138]"
                  >
                    {notice}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 text-[14px] font-semibold text-white shadow-[0_10px_22px_rgba(212,20,90,0.22)] transition hover:-translate-y-0.5"
                  >
                    Prepare Message
                    <Send size={15} />
                  </button>

                  <span className="inline-flex items-center gap-1.5 text-[14px] text-[#685760]">
                    <ShieldCheck size={15} className="text-[#D4145A]" />
                    Used only to reply to your enquiry
                  </span>
                </div>
              </form>
            </div>

            {/* Contact Information Panel */}
            <aside className="flex flex-col justify-between rounded-3xl border border-[#F1DDE5] bg-gradient-to-br from-[#FFF6F8] via-[#FFF8F4] to-[#FEF0E1] p-6 text-[#24171F] sm:p-9">
              <div>
                <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                  Direct Contact
                </span>
                <h2 className="mt-2 text-[26px] font-bold text-[#24171F] sm:text-[30px]">
                  Contact Information
                </h2>
                <p className="mt-2 text-[16px] leading-7 text-[#5E4E56]">
                  Prefer reaching out directly? Connect with our team via phone,
                  email, or WhatsApp.
                </p>

                <div className="mt-7 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <MapPin size={20} />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#24171F]">
                        Our Office
                      </p>
                      <p className="mt-0.5 text-[14px] leading-6 text-[#5E4E56]">
                        {OFFICE_ADDRESS}
                      </p>
                      <a
                        href={MAPS_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[14px] font-semibold text-[#D4145A] hover:underline"
                      >
                        Get directions <ArrowRight size={13} />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <Mail size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#24171F]">
                        Email Us
                      </p>
                      <a
                        href={`mailto:${SUPPORT_EMAIL}`}
                        className="mt-0.5 block truncate text-[14px] font-semibold text-[#D4145A] hover:underline"
                      >
                        {SUPPORT_EMAIL}
                      </a>
                      <p className="mt-0.5 text-[14px] text-[#685760]">
                        For customer, vendor &amp; general enquiries
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <Phone size={20} />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#24171F]">
                        Call or WhatsApp
                      </p>
                      <a
                        href="tel:+917448181396"
                        className="mt-0.5 block text-[14px] font-semibold text-[#24171F] hover:text-[#D4145A]"
                      >
                        {SUPPORT_PHONE}
                      </a>
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[14px] font-semibold text-[#D4145A] hover:underline"
                      >
                        Message us on WhatsApp <ArrowRight size={13} />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <CalendarClock size={20} />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#24171F]">
                        Business Hours
                      </p>
                      <p className="mt-0.5 text-[14px] text-[#5E4E56]">
                        Monday – Friday · 10:00 AM – 6:00 PM
                      </p>
                      <p className="mt-0.5 text-[14px] text-[#685760]">
                        Closed on Saturday &amp; Sunday
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-[#EFE2E7] bg-white p-4 shadow-sm">
                <div>
                  <p className="text-[14px] font-semibold text-[#24171F]">
                    Stay Connected
                  </p>
                  <p className="text-[14px] text-[#685760]">
                    Follow HarEvent for updates
                  </p>
                </div>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-4 py-2 text-[14px] font-semibold text-white transition hover:brightness-110"
                >
                  Instagram
                  <ArrowRight size={14} />
                </a>
              </div>
            </aside>
          </div>
        </section>

        {/* Map & Office Photo */}
        <section className="mx-auto w-full max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="relative overflow-hidden rounded-3xl border border-[#EFE2E7] bg-white shadow-[0_14px_34px_rgba(36,23,31,0.05)]">
              <iframe
                title="Map showing Walgaon Road, Amravati"
                src="https://www.google.com/maps?q=Walgaon+Road%2C+Amravati%2C+Maharashtra%2C+India&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[340px] w-full border-0 sm:h-[380px]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE2E7] bg-white px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#24171F]">
                      Find Us Here
                    </p>
                    <p className="text-[14px] text-[#685760]">{OFFICE_ADDRESS}</p>
                  </div>
                </div>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF0F5] px-4 py-2 text-[14px] font-semibold text-[#D4145A] transition hover:bg-[#FFE0EA]"
                >
                  Directions
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-[#EFE2E7] bg-[#24171F]">
              <img
                src="/Luxurious Ivory Floral Wedding Stage.png"
                alt="Elegant event venue prepared for a celebration"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D1018]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/95 p-4 backdrop-blur">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-white">
                  <HeartHandshake size={18} />
                </span>
                <p className="text-[14px] font-semibold text-[#24171F]">
                  We&apos;re more than happy to meet and assist you!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Help + FAQs */}
        <section className="border-t border-[#EFE2E7] bg-white py-12 lg:py-14">
          <div className="mx-auto grid w-full max-w-[1380px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
            <div>
              <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                Need A Hand?
              </span>
              <h2 className="mt-2 text-[28px] font-bold text-[#24171F] sm:text-[32px]">
                Quick <span className="text-[#D4145A]">Help</span>
              </h2>
              <p className="mt-2 text-[16px] leading-7 text-[#685760]">
                Jump straight to the right resource or message us directly.
              </p>

              <div className="mt-6 space-y-3">
                <Link
                  to="/event-categories"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-[#EFE2E7] bg-[#FFF9F7] p-4 transition hover:border-[#D4145A]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <CalendarClock size={18} />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#24171F]">
                        Looking for vendors?
                      </p>
                      <p className="text-[14px] text-[#685760]">
                        Explore event categories for your occasion.
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-[#D4145A] transition-transform group-hover:translate-x-0.5"
                  />
                </Link>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-[#EFE2E7] bg-[#FFF9F7] p-4 transition hover:border-[#D4145A]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <MessageCircle size={18} />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#24171F]">
                        Need a quick answer?
                      </p>
                      <p className="text-[14px] text-[#685760]">
                        Chat with the HarEvent team on WhatsApp.
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-[#D4145A] transition-transform group-hover:translate-x-0.5"
                  />
                </a>

                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                    "HarEvent grievance / complaint",
                  )}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-[#EFE2E7] bg-[#FFF9F7] p-4 transition hover:border-[#D4145A]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#D4145A] shadow-sm">
                      <ShieldCheck size={18} />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#24171F]">
                        Have a complaint?
                      </p>
                      <p className="text-[14px] text-[#685760]">
                        Email us with details and we&apos;ll review it.
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-[#D4145A] transition-transform group-hover:translate-x-0.5"
                  />
                </a>
              </div>
            </div>

            <div>
              <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                Quick Answers
              </span>
              <h2 className="mt-2 text-[28px] font-bold text-[#24171F] sm:text-[32px]">
                Frequently Asked <span className="text-[#D4145A]">Questions</span>
              </h2>

              <div className="mt-6 space-y-3">
                {faqs.map(({ question, answer }, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={question}
                      className="overflow-hidden rounded-2xl border border-[#EFE2E7] bg-[#FFF9F7]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqIndex(isOpen ? null : index)
                        }
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[14px] font-semibold text-[#24171F] transition hover:text-[#D4145A]"
                      >
                        <span>{question}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-[#D4145A] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-[#EFE2E7] bg-white px-5 py-4 text-[14px] leading-6 text-[#685760]">
                          {answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto w-full max-w-[1380px] px-4 py-10 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#F1DDE5] bg-gradient-to-r from-[#FFF4F7] via-[#FFF7F0] to-[#FEF0E1] px-6 py-8 text-[#24171F] sm:px-10 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-white">
                <MessageCircle size={22} />
              </span>
              <div>
                <span className="text-[14px] font-semibold uppercase tracking-[1px] text-[#D4145A]">
                  We&apos;re Just A Message Away
                </span>
                <h2 className="mt-1 text-[24px] font-bold sm:text-[28px]">
                  Let&apos;s make your next event special.
                </h2>
                <p className="mt-1 text-[14px] text-[#5E4E56]">
                  Tell us what you&apos;re planning and we&apos;ll help you take
                  the next step.
                </p>
              </div>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 text-[14px] font-semibold text-white shadow-[0_10px_22px_rgba(212,20,90,0.22)] transition hover:-translate-y-0.5"
            >
              Chat on WhatsApp
              <ArrowRight size={16} />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
