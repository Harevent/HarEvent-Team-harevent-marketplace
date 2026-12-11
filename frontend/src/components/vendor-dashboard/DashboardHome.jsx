import {
  ArrowUpRight,
  Check,
  Clock,
  Eye,
  Lightbulb,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function DashboardHome() {
  const { CalendarIcon, Crown, MessageSquare, PRO_TIPS, STATUS_BADGE_CLASS, Store, account, activePlan, completionChecklist, completionPercent, enquiries, goToSection, handleAddReminder, handleSelectLead, kycVerified, pendingEnquiryCount, reminderDraft, reminderError, reminders, setPreviewModalOpen, setReminderDraft, setReminderError, setReminders, upcomingThreeMonthEvents, visibleCustomerServices } = useVendorDashboard();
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
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold ${
                          kycVerified
                            ? "vd-badge-accepted"
                            : "border border-[#778DA9]/45 bg-[#F4F5F3] text-[#1B263B]"
                        }`}
                      >
                        <ShieldCheck size={13} />
                        {kycVerified ? "Verified Listing" : "KYC Pending"}
                      </span>
                    </div>

                    <p className="mt-3.5 text-[14px] leading-relaxed text-[#415A77]">
                      {account.description}
                    </p>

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
                        Pending
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                        {pendingEnquiryCount}
                      </p>
                    </div>
                    <div className="vd-hero-stat-cell">
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Booked
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                        {
                          upcomingThreeMonthEvents.filter(
                            (ev) => ev.state === "booked",
                          ).length
                        }
                      </p>
                    </div>
                    <div className="vd-hero-stat-cell">
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Services
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold tabular-nums text-white">
                        {visibleCustomerServices.length}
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
                            <p className="text-[13px] text-[#415A77]">
                              {step.how}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            goToSection(step.targetNav, step.targetSubTab)
                          }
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
                    {enquiries.map((item) => (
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
                            <span className="tabular-nums">
                              {item.eventDate}
                            </span>{" "}
                            · {item.budget}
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
                </section>
              </div>

              {/* Reminders + Pro Tips */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* Reminders Widget */}
                <section className="vd-card p-5 sm:p-6 xl:col-span-5">
                  <div className="mb-4">
                    <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                      REMINDERS
                    </p>
                    <h3 className="mt-1 text-[18px] font-bold text-[#0D1B2A]">
                      Follow-ups &amp; Event Notes
                    </h3>
                  </div>

                  <form onSubmit={handleAddReminder} className="space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        placeholder="Add reminder (e.g. Call bride family)"
                        value={reminderDraft.title}
                        onChange={(e) => {
                          setReminderDraft({
                            ...reminderDraft,
                            title: e.target.value,
                          });
                          setReminderError("");
                        }}
                        className={`vd-input h-10 min-w-0 flex-1 px-3 ${
                          reminderError ? "is-error" : ""
                        }`}
                      />
                      <input
                        type="text"
                        placeholder="When (e.g. Tomorrow)"
                        value={reminderDraft.dueDate}
                        onChange={(e) =>
                          setReminderDraft({
                            ...reminderDraft,
                            dueDate: e.target.value,
                          })
                        }
                        className="vd-input h-10 px-3 sm:w-36"
                      />
                      <button
                        type="submit"
                        className="vd-btn-primary h-10 shrink-0 px-4"
                      >
                        Add
                      </button>
                    </div>
                    {reminderError && (
                      <p className="vd-error-text">{reminderError}</p>
                    )}
                  </form>

                  <div className="mt-4 space-y-2.5">
                    {reminders.map((rem) => (
                      <div
                        key={rem.id}
                        className="vd-card-soft flex items-center justify-between gap-2 p-3"
                      >
                        <div>
                          <p className="text-[14px] font-medium text-[#0D1B2A]">
                            {rem.title}
                          </p>
                          <p className="text-[12px] text-[#778DA9]">
                            {rem.dueDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setReminders((prev) =>
                              prev.filter((r) => r.id !== rem.id),
                            )
                          }
                          className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                          aria-label="Complete reminder"
                        >
                          <Check size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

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
                      className="text-[13px] font-semibold text-[#1B263B] hover:underline"
                    >
                      Optimize Profile →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {PRO_TIPS.map((tip, idx) => (
                      <div key={tip.title} className="vd-card-soft p-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1B263B] text-[12px] font-bold tabular-nums text-[#E0E1DD]">
                          0{idx + 1}
                        </span>
                        <h4 className="mt-2 text-[14px] font-semibold leading-snug text-[#0D1B2A]">
                          {tip.title}
                        </h4>
                        <p className="mt-1 text-[13px] leading-relaxed text-[#415A77]">
                          {tip.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
  );
}
