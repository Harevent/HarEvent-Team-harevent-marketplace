import { useEffect, useRef, useState } from "react";
import { MessageSquare, Phone, Search, Send } from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
const LEADS_PER_PAGE = 6;

const PAGE_BUTTON_CLASS =
  "inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-[#D7DBE3] bg-white px-2 text-[12.5px] font-semibold text-[#415A77] transition hover:border-[#415A77] hover:text-[#0D1B2A] disabled:cursor-not-allowed disabled:opacity-40";
const ACTIVE_PAGE_BUTTON_CLASS =
  "inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-[#0D1B2A] bg-[#0D1B2A] px-2 text-[12.5px] font-semibold text-white";

export default function LeadsInquiryTab() {
  const {
    STATUS_BADGE_CLASS,
    activeLead,
    digitsOnly,
    filteredEnquiries,
    handleSelectLead,
    handleSendInquiryReply,
    leadFilter,
    leadSearch,
    replyDraft,
    replyError,
    setLeadFilter,
    setLeadSearch,
    setReplyDraft,
    setReplyError,
    enquiriesLoading,
    enquiriesError,
<<<<<<< HEAD
=======
    enquiries,
>>>>>>> origin/deployment
  } = useVendorDashboard();

  const listRef = useRef(null);
  const [leadPage, setLeadPage] = useState(1);

  const totalLeadPages = Math.max(
    1,
    Math.ceil(filteredEnquiries.length / LEADS_PER_PAGE),
  );
  const activeLeadPage = Math.min(leadPage, totalLeadPages);
  const visibleLeads = filteredEnquiries.slice(
    (activeLeadPage - 1) * LEADS_PER_PAGE,
    activeLeadPage * LEADS_PER_PAGE,
  );
  const leadRangeStart = (activeLeadPage - 1) * LEADS_PER_PAGE + 1;
  const leadRangeEnd = Math.min(
    activeLeadPage * LEADS_PER_PAGE,
    filteredEnquiries.length,
  );

  useEffect(() => {
    setLeadPage(1);
  }, [leadFilter, leadSearch]);

  // Keep the selected lead visible when it is opened from another section.
  useEffect(() => {
    if (!activeLead?.id) return;

    const index = filteredEnquiries.findIndex(
      (item) => item.id === activeLead.id,
    );

    if (index === -1) return;

    setLeadPage(Math.floor(index / LEADS_PER_PAGE) + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLead?.id]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [activeLeadPage]);

  return (
    <div className="vd-card grid min-h-[580px] grid-cols-1 overflow-hidden xl:grid-cols-12">
      {/* LEFT: Search + Filters + Lead List */}
      <div className="flex flex-col border-b border-[#E0E1DD] xl:col-span-5 xl:border-b-0 xl:border-r">
        <div className="space-y-3 border-b border-[#E0E1DD] p-4">
          <div className="vd-input-group">
            <Search size={15} className="shrink-0 text-[#778DA9]" />
            <input
              type="text"
              value={leadSearch}
              onChange={(e) => setLeadSearch(e.target.value)}
<<<<<<< HEAD
              placeholder="Search client, event, or city..."
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["All", "Pending", "Viewed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setLeadFilter(st)}
                className={`rounded-md px-3 py-1 text-[13px] font-medium transition ${
                  leadFilter === st
                    ? "bg-[#0D1B2A] text-white"
                    : "bg-[#E0E1DD]/55 text-[#415A77] hover:bg-[#E0E1DD]"
                }`}
              >
                {st}
              </button>
            ))}
=======
              placeholder="Search client name, phone number or city..."
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {["All", "Pending", "Viewed"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setLeadFilter(st)}
                  className={`rounded-md px-3 py-1 text-[13px] font-medium transition ${
                    leadFilter === st
                      ? "bg-[#0D1B2A] text-white"
                      : "bg-[#E0E1DD]/55 text-[#415A77] hover:bg-[#E0E1DD]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-md bg-[#F4F5F3] px-3 py-1.5">
              <span className="text-[13px] font-medium text-[#737D8A]">
                {leadFilter === "All"
                  ? "Total Enquiries"
                  : `Total ${leadFilter}`}
              </span>

              <span className="text-[15px] font-bold tabular-nums text-[#0D1B2A]">
                {leadFilter === "All"
                  ? enquiries.length
                  : enquiries.filter((item) => item.status === leadFilter)
                      .length}
              </span>
            </div>
>>>>>>> origin/deployment
          </div>
        </div>

        <div
          ref={listRef}
          className="flex-1 divide-y divide-[#E0E1DD] overflow-y-auto"
        >
          {enquiriesLoading ? (
            <p className="p-6 text-center text-sm text-[#778DA9]">
              Loading enquiries...
            </p>
          ) : enquiriesError ? (
            <p className="p-6 text-center text-sm text-red-600">
              {enquiriesError}
            </p>
          ) : filteredEnquiries.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#778DA9]">
              No enquiries received yet.
            </p>
          ) : (
            visibleLeads.map((item) => {
              const active = activeLead?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLead(item)}
                  className={`block w-full border-l-3 p-4 text-left transition ${
                    active
                      ? "border-l-[#1B263B] bg-[#F4F5F3]"
                      : "border-l-transparent hover:bg-[#F8F9F8]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[15px] font-semibold text-[#0D1B2A]">
                      {item.clientName}
                    </span>

                    <span className="text-[12px] text-[#778DA9]">
                      {item.receivedAt}
                    </span>
                  </div>

                  <p className="mt-1 text-[13px] text-[#415A77]">{item.city}</p>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[13px] font-medium tabular-nums text-[#778DA9]">
                      {item.eventDate} · {item.budget}
                    </span>

                    <span
                      className={`rounded-md px-2.5 py-0.5 text-[12px] font-semibold ${
                        STATUS_BADGE_CLASS[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {!enquiriesLoading &&
          !enquiriesError &&
          filteredEnquiries.length > 0 &&
          totalLeadPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E0E1DD] px-4 py-3">
              <p className="text-[12.5px] font-medium text-[#778DA9]">
                Showing{" "}
                <span className="tabular-nums text-[#0D1B2A]">
                  {leadRangeStart}–{leadRangeEnd}
                </span>{" "}
                of{" "}
                <span className="tabular-nums text-[#0D1B2A]">
                  {filteredEnquiries.length}
                </span>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLeadPage(Math.max(1, activeLeadPage - 1))}
                  disabled={activeLeadPage === 1}
                  className={PAGE_BUTTON_CLASS}
                >
                  Prev
                </button>

                {Array.from({ length: totalLeadPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setLeadPage(page)}
<<<<<<< HEAD
                      aria-current={page === activeLeadPage ? "page" : undefined}
=======
                      aria-current={
                        page === activeLeadPage ? "page" : undefined
                      }
>>>>>>> origin/deployment
                      className={
                        page === activeLeadPage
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
                    setLeadPage(Math.min(totalLeadPages, activeLeadPage + 1))
                  }
                  disabled={activeLeadPage === totalLeadPages}
                  className={PAGE_BUTTON_CLASS}
                >
                  Next
                </button>
              </div>
            </div>
          )}
      </div>

      {/* RIGHT: Lead Detail */}
      <div className="p-5 sm:p-6 xl:col-span-7">
        {activeLead ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E0E1DD] pb-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                    {activeLead.enquiryNumber}
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[activeLead.status]}`}
                  >
                    {activeLead.status}
                  </span>
                </div>
                <h2 className="mt-1 break-words text-[21px] font-bold text-[#0D1B2A]">
                  {activeLead.clientName}
                </h2>
                <p className="break-words text-[14px] text-[#415A77]">
                  {activeLead.phone} · {activeLead.email}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${activeLead.phone}`}
                  className="vd-btn-call h-9 px-3.5"
                >
                  <Phone size={14} /> Call
                </a>
                <a
                  href={`https://wa.me/${digitsOnly(activeLead.phone)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="vd-btn-whatsapp h-9 px-3.5"
                >
                  <MessageSquare size={14} /> WhatsApp
                </a>
              </div>
            </div>

            <div className="vd-card-soft grid grid-cols-2 gap-4 p-4 md:grid-cols-4">
              <div>
                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                  Event Date
                </p>
                <p className="mt-1 text-[14px] font-semibold tabular-nums">
                  {activeLead.eventDate}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                  City
                </p>
                <p className="mt-1 text-[14px] font-semibold">
                  {activeLead.city}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                  Guests
                </p>
                <p className="mt-1 text-[14px] font-semibold">
                  {activeLead.guests}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                  Budget
                </p>
                <p className="mt-1 text-[14px] font-semibold tabular-nums">
                  {activeLead.budget}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                Customer Requirements
              </p>
              <p className="mt-1.5 rounded-lg border border-[#E0E1DD] p-4 text-[14px] leading-relaxed text-[#1B263B]">
                {activeLead.notes}
              </p>
            </div>

            <form
              onSubmit={handleSendInquiryReply}
              className="vd-card-soft space-y-3 p-4"
            >
              <textarea
                rows={2}
                value={replyDraft}
                onChange={(e) => {
                  setReplyDraft(e.target.value);
                  setReplyError("");
                }}
                placeholder="Write your response or next steps for this enquiry..."
                className={`vd-input p-3 ${replyError ? "is-error" : ""}`}
              />
              {replyError && <p className="vd-error-text">{replyError}</p>}
              <div className="flex justify-end">
                <button type="submit" className="vd-btn-primary h-9.5 px-4">
                  <Send size={14} /> Send Response
                </button>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
