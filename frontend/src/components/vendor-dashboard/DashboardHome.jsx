import { useState } from "react";
import {
  ArrowUpRight,
  Calendar as CalendarIcon,
  Check,
  Clock,
  Crown,
  Eye,
  Hash,
  Info,
  Lightbulb,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

const INQUIRIES_PER_PAGE = 9;

const PAGE_BUTTON_CLASS =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-[#D7DBE3] bg-white px-2.5 text-[13px] font-semibold text-[#415A77] transition hover:border-[#415A77] hover:text-[#0D1B2A] disabled:cursor-not-allowed disabled:opacity-40";
const ACTIVE_PAGE_BUTTON_CLASS =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-[#0D1B2A] bg-[#0D1B2A] px-2.5 text-[13px] font-semibold text-white";

export default function DashboardHome() {
  const {
    profileViews = [],
    PRO_TIPS,
    STATUS_BADGE_CLASS,

    account,
    activePlan,
    completionChecklist,
    completionPercent,
    enquiries,
    goToSection,
    handleSelectLead,
    pendingEnquiryCount,
    setPreviewModalOpen,
  } = useVendorDashboard();
  const [verificationInfoOpen, setVerificationInfoOpen] = useState(false);
  const [inquiryPage, setInquiryPage] = useState(1);
<<<<<<< HEAD
  const totalViewCount = profileViews.filter(
    (view) => view.countedInTotal,
  ).length;

=======
>>>>>>> origin/deployment
  const totalInquiryPages = Math.max(
    1,
    Math.ceil(enquiries.length / INQUIRIES_PER_PAGE),
  );
<<<<<<< HEAD
=======
  const totalViewCount = profileViews.filter(
    (view) => view.countedInTotal,
  ).length;
  const totalLeads = enquiries.length + totalViewCount;

>>>>>>> origin/deployment
  const activeInquiryPage = Math.min(inquiryPage, totalInquiryPages);
  const visibleEnquiries = enquiries.slice(
    (activeInquiryPage - 1) * INQUIRIES_PER_PAGE,
    activeInquiryPage * INQUIRIES_PER_PAGE,
  );
  const inquiryRangeStart = (activeInquiryPage - 1) * INQUIRIES_PER_PAGE + 1;
  const inquiryRangeEnd = Math.min(
    activeInquiryPage * INQUIRIES_PER_PAGE,
    enquiries.length,
  );
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
  return (
    <div className="space-y-6">
      {/* Asymmetric Split Executive Header */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="vd-hero-identity-card xl:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#1B263B]">
                  {account.profilePhoto ? (
                    <img
                      src={account.profilePhoto}
                      alt={account.businessName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[20px] font-bold text-[#E0E1DD]">
                      {account.businessName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#778DA9]">
                    {account.category}
                  </p>
                  <h2 className="mt-0.5 text-[24px] font-bold leading-snug tracking-tight text-[#0D1B2A] sm:text-[26px]">
                    {account.businessName}
                  </h2>
                  {account.vendorId && (
                    <p className="mt-1.5">
                      <span className="vd-badge-pending inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold tracking-wide">
                        <Hash size={11} />
                        Vendor ID: {account.vendorId}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="relative flex items-center gap-1.5">
<<<<<<< HEAD
                <span className="vd-badge-pending inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold">
                  <ShieldCheck size={13} />
                  Under Review
=======
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold ${
                    account.hasPendingProfileChanges
                      ? "vd-badge-pending"
                      : account.approvalStatus === "approved"
                        ? "bg-green-100 text-green-700"
                        : account.approvalStatus === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "vd-badge-pending"
                  }`}
                >
                  <ShieldCheck size={13} />
                  {account.hasPendingProfileChanges
                    ? "Under Review"
                    : account.approvalStatus === "approved"
                      ? "Approved"
                      : account.approvalStatus === "rejected"
                        ? "Rejected"
                        : "Under Review"}
>>>>>>> origin/deployment
                </span>
                <div
                  className="relative"
                  onMouseEnter={() => setVerificationInfoOpen(true)}
                  onMouseLeave={() => setVerificationInfoOpen(false)}
                  onFocus={() => setVerificationInfoOpen(true)}
                  onBlur={() => setVerificationInfoOpen(false)}
                >
                  <button
                    type="button"
                    aria-label="About verification status"
                    aria-expanded={verificationInfoOpen}
                    aria-describedby="verification-status-tip"
                    onClick={() => setVerificationInfoOpen(true)}
                    className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D7DBE3] bg-white text-[#415A77] shadow-[0_1px_2px_rgba(13,27,42,0.06)] transition-colors duration-150 hover:border-[#415A77] hover:bg-[#F4F5F3] hover:text-[#0D1B2A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#415A77]/40"
                  >
                    <Info size={13} strokeWidth={2.25} />
                  </button>
                  <div
                    id="verification-status-tip"
                    role="tooltip"
                    className={`absolute right-0 top-full z-40 mt-2.5 w-64 origin-top-right rounded-xl border border-[#E0E1DD] bg-white p-3.5 text-left shadow-[0_16px_36px_rgba(13,27,42,0.16)] transition-all duration-150 ${
                      verificationInfoOpen
                        ? "visible translate-y-0 scale-100 opacity-100"
                        : "invisible translate-y-1 scale-95 opacity-0"
                    }`}
                  >
                    <span className="absolute -top-1 right-2.5 h-2.5 w-2.5 rotate-45 border-l border-t border-[#E0E1DD] bg-white" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
<<<<<<< HEAD
                      Review status
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-[#0D1B2A]">
                      Under Review
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#415A77]">
                      The HarEvent team is reviewing your profile. Once
                      approved, this status will change.
=======
                      {account.hasPendingProfileChanges
                        ? "Profile change status"
                        : account.approvalStatus === "approved"
                          ? "Verification status"
                          : "Review status"}
                    </p>

                    <p className="mt-1 text-[13px] font-bold text-[#0D1B2A]">
                      {account.hasPendingProfileChanges
                        ? "Profile Changes Under Review"
                        : account.approvalStatus === "approved"
                          ? "Verified"
                          : account.approvalStatus === "rejected"
                            ? "Application Rejected"
                            : "Under Review"}
                    </p>

                    <p className="mt-1 text-[12px] leading-relaxed text-[#415A77]">
                      {account.hasPendingProfileChanges
                        ? "Your profile changes have been submitted and are awaiting admin approval. Your existing approved profile remains active until the changes are reviewed."
                        : account.approvalStatus === "approved"
                          ? "Your vendor profile has been verified by the HarEvent team. You can now access your approved vendor features."
                          : account.approvalStatus === "rejected"
                            ? "Your application was not approved. Please review the feedback and update your application."
                            : "The HarEvent team is reviewing your profile. Once approved, this status will change."}{" "}
>>>>>>> origin/deployment
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] font-medium text-[#778DA9]">
              <span className="inline-flex items-center gap-1.5 text-[#1B263B]">
                <MapPin size={14} className="text-[#415A77]" />
                {account.cities.join(", ")}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-[#1B263B]">
                <Clock size={14} className="text-[#415A77]" />
                Replies {account.typicalResponseTime.toLowerCase()}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#E0E1DD] pt-4">
            <button
              type="button"
              onClick={() => goToSection("account", "details")}
              className="vd-btn-primary h-9.5 px-4"
            >
              <Store size={15} />
              <span>Account Manage</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewModalOpen(true)}
              className="vd-btn-secondary h-9.5 px-4"
            >
              <Eye size={15} className="text-[#415A77]" />
              <span>Preview Customer View</span>
            </button>

            <button
              type="button"
              onClick={() => goToSection("leads")}
              className="vd-btn-secondary h-9.5 px-4"
            >
              <MessageSquare size={15} className="text-[#415A77]" />
              <span>Inquiries ({enquiries.length})</span>
            </button>
          </div>
        </div>

        <div className="vd-hero-plan-card xl:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#415A77] text-white">
                  <Crown size={15} />
                </span>
                <div>
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                    Current Plan
                  </p>
                  <p className="text-[16px] font-bold text-white">
                    {activePlan.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => goToSection("plans")}
                className="inline-flex items-center gap-1 rounded-lg border border-[#778DA9]/40 bg-[#0D1B2A]/70 px-3 py-1.5 text-[13px] font-semibold text-[#E0E1DD] transition hover:border-[#E0E1DD] hover:text-white"
              >
                <span>View Plans</span>
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-[#415A77]/35 bg-[#0D1B2A]/55 p-4">
              <div className="flex items-center justify-between text-[14px]">
                <span className="font-medium text-[#E0E1DD]">
                  Profile Readiness
                </span>
                <a
                  href="#profile-completion-guide"
                  className="font-bold tabular-nums text-white hover:underline"
                >
                  {completionPercent}% →
                </a>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#415A77]/35">
                <div
                  className="h-full rounded-full bg-[#E0E1DD] transition-all duration-300"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#415A77]/35 pt-4 sm:grid-cols-3">
            <div className="vd-hero-stat-cell">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                Total Leads
              </p>
              <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
<<<<<<< HEAD
                {enquiries.length}
=======
                {totalLeads}
>>>>>>> origin/deployment
              </p>
            </div>
            <div className="vd-hero-stat-cell">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                Pending
              </p>
              <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                {pendingEnquiryCount}
              </p>
            </div>
            <div className="vd-hero-stat-cell">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                Profile View
              </p>
              <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                {totalViewCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal QUICK ACTIONS (Top-level main actions ONLY, NO sub-sub items) */}
      <section className="vd-card p-5 sm:p-6">
        <div className="mb-4">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
            QUICK ACTIONS
          </p>
          <h3 className="mt-1 text-[19px] font-bold tracking-tight text-[#0D1B2A]">
            Move faster across your workspace
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Account Manage",
              desc: "Profile details, services, media & documents.",
              icon: Store,
              nav: "account",
              sub: "details",
              tinted: false,
            },
            {
              title: "Leads & Inquiry",
              desc: "Review enquiries and reply to customers.",
              icon: MessageSquare,
              nav: "leads",
              tinted: true,
            },
            {
              title: "Bookings & Calendar",
              desc: "View next 3 months, history & block dates.",
              icon: CalendarIcon,
              nav: "bookings",
              tinted: false,
            },
            {
              title: "Membership Plans",
              desc: "Compare Basic, Gold & Platinum tiers.",
              icon: Crown,
              nav: "plans",
              tinted: true,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => goToSection(card.nav, card.sub)}
                className={`vd-quick-card ${card.tinted ? "is-tinted" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <div className="vd-quick-icon">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold text-[#0D1B2A]">
                      {card.title}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-[#778DA9]">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={15}
                  className="mt-0.5 shrink-0 text-[#778DA9]"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Profile Completion Checklist + All Inquiries Table */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section
          id="profile-completion-guide"
          className="vd-card p-5 xl:col-span-5"
        >
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
              Profile Readiness
            </p>
            <h3 className="mt-0.5 text-[18px] font-bold text-[#0D1B2A]">
              Completion Guide ({completionPercent}%)
            </h3>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
            <div
              className="h-full rounded-full bg-[#415A77] transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {completionChecklist.map((step) => (
              <div
                key={step.id}
                className="vd-card-soft flex items-start justify-between gap-2.5 p-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                      step.done
                        ? "bg-[#1B263B] text-[#E0E1DD]"
                        : "border border-[#778DA9] bg-white text-[#415A77]"
                    }`}
                  >
                    {step.done ? <Check size={12} /> : "!"}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#0D1B2A]">
                      {step.label}
                    </p>
                    <p className="text-[13px] text-[#415A77]">{step.how}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => goToSection(step.targetNav, step.targetSubTab)}
                  className="shrink-0 text-[13px] font-semibold text-[#1B263B] hover:underline"
                >
                  {step.done ? "Edit" : "Fill"} →
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="vd-card flex flex-col xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E0E1DD] px-5 py-4">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                Customer Enquiries ({enquiries.length})
              </p>
              <h3 className="mt-0.5 text-[18px] font-bold text-[#0D1B2A]">
                All Inquiries
              </h3>
            </div>
            <button
              type="button"
              onClick={() => goToSection("leads")}
              className="vd-btn-primary h-9 px-3.5"
            >
              Open Inbox →
            </button>
          </div>

          <div className="divide-y divide-[#E0E1DD]">
            {visibleEnquiries.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-[#F8F9F8] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[15px] font-semibold text-[#0D1B2A]">
                      {item.clientName}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#415A77]">
                    {item.eventType} · {item.city} ·{" "}
                    <span className="tabular-nums">{item.eventDate}</span> ·{" "}
                    {item.budget}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleSelectLead(item);
                    goToSection("leads");
                  }}
                  className="vd-btn-secondary h-9 shrink-0 px-3.5"
                >
                  Review Brief
                </button>
              </div>
            ))}
          </div>

          {totalInquiryPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E0E1DD] px-5 py-3.5">
              <p className="text-[13px] font-medium text-[#778DA9]">
                Showing{" "}
                <span className="tabular-nums text-[#0D1B2A]">
                  {inquiryRangeStart}–{inquiryRangeEnd}
                </span>{" "}
                of{" "}
                <span className="tabular-nums text-[#0D1B2A]">
                  {enquiries.length}
                </span>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
<<<<<<< HEAD
                  onClick={() => setInquiryPage(Math.max(1, activeInquiryPage - 1))}
=======
                  onClick={() =>
                    setInquiryPage(Math.max(1, activeInquiryPage - 1))
                  }
>>>>>>> origin/deployment
                  disabled={activeInquiryPage === 1}
                  className={PAGE_BUTTON_CLASS}
                >
                  Prev
                </button>

                {Array.from({ length: totalInquiryPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setInquiryPage(page)}
                      aria-current={page === activeInquiryPage}
                      className={
                        page === activeInquiryPage
                          ? ACTIVE_PAGE_BUTTON_CLASS
                          : PAGE_BUTTON_CLASS
                      }
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() =>
                    setInquiryPage(
                      Math.min(totalInquiryPages, activeInquiryPage + 1),
                    )
                  }
                  disabled={activeInquiryPage === totalInquiryPages}
                  className={PAGE_BUTTON_CLASS}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Pro Tips for Best Customer Inquiries */}
      <section className="vd-card p-5 sm:p-6 xl:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
              <Lightbulb size={14} className="text-[#415A77]" />
              <span>PRO TIPS</span>
            </div>
            <h3 className="mt-1 text-[18px] font-bold tracking-tight text-[#0D1B2A]">
              How to get better customer inquiries
            </h3>
          </div>
          <button
            type="button"
            onClick={() => goToSection("account", "details")}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1B263B] hover:underline"
          >
            Optimize Profile
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {PRO_TIPS.map((tip, idx) => {
            const TipIcon = tip.icon || Lightbulb;

            return (
              <button
                key={tip.title}
                type="button"
                onClick={() => goToSection(tip.nav, tip.subTab)}
                className="group flex h-full flex-col rounded-xl border border-[#E0E1DD] bg-white p-4 text-left transition duration-150 hover:-translate-y-0.5 hover:border-[#778DA9] hover:shadow-[0_10px_24px_rgba(13,27,42,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#415A77]/35"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F5F3] text-[#1B263B] ring-1 ring-[#E0E1DD]">
                    <TipIcon size={18} />
                  </span>
                  <span className="text-[12px] font-bold tabular-nums text-[#778DA9]">
                    0{idx + 1}
                  </span>
                </div>
                <h4 className="mt-4 text-[15px] font-semibold leading-snug text-[#0D1B2A]">
                  {tip.title}
                </h4>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-[#415A77]">
                  {tip.detail}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1B263B]">
                  {tip.action}
                  <ArrowUpRight
                    size={14}
                    className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
