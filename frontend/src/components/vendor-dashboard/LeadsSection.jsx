import {
  Clock,
  Hash,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function LeadsSection() {
  const { STATUS_BADGE_CLASS, account, activeLead, digitsOnly, filteredEnquiries, handleSelectLead, handleSendInquiryReply, handleUpdateLeadStatus, leadFilter, leadSearch, replyDraft, replyError, setLeadFilter, setLeadSearch, setReplyDraft, setReplyError } = useVendorDashboard();
  return (
<div className="space-y-4">
              <div className="vd-card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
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
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#778DA9]">
                        {account.category}
                      </p>
                      <h2 className="break-words text-[21px] font-bold leading-snug text-[#0D1B2A] sm:text-[24px]">
                        {account.businessName}
                      </h2>
                      {account.vendorId && (
                        <span className="mt-1.5 vd-badge-pending inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold tracking-wide">
                          <Hash size={11} />
                          Vendor ID: {account.vendorId}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="vd-badge-pending inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold">
                    <ShieldCheck size={13} />
                    Under Review
                  </span>
                </div>

                {account.description && (
                  <p className="mt-3.5 text-[14px] leading-relaxed text-[#415A77]">
                    {account.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] font-medium text-[#778DA9]">
                  {account.cities?.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-[#1B263B]">
                      <MapPin size={14} className="text-[#415A77]" />
                      {account.cities.join(", ")}
                    </span>
                  )}
                  {account.cities?.length > 0 &&
                    account.typicalResponseTime && <span>·</span>}
                  {account.typicalResponseTime && (
                    <span className="inline-flex items-center gap-1.5 text-[#1B263B]">
                      <Clock size={14} className="text-[#415A77]" />
                      Replies {account.typicalResponseTime.toLowerCase()}
                    </span>
                  )}
                </div>
              </div>

              <div className="vd-card grid min-h-[580px] grid-cols-1 overflow-hidden xl:grid-cols-12">
                <div className="flex flex-col border-b border-[#E0E1DD] xl:col-span-5 xl:border-b-0 xl:border-r">
                  <div className="space-y-3 border-b border-[#E0E1DD] p-4">
                    <div className="vd-input-group">
                      <Search size={15} className="shrink-0 text-[#778DA9]" />
                      <input
                        type="text"
                        value={leadSearch}
                        onChange={(e) => setLeadSearch(e.target.value)}
                        placeholder="Search client, event, or city..."
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["All", "Pending", "Viewed", "Accepted", "Rejected"].map(
                        (st) => (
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
                        ),
                      )}
                    </div>
                  </div>

                  <div className="flex-1 divide-y divide-[#E0E1DD] overflow-y-auto">
                    {filteredEnquiries.map((item) => {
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
                          <p className="mt-1 text-[13px] text-[#415A77]">
                            {item.eventType} · {item.city}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[13px] font-medium tabular-nums text-[#778DA9]">
                              {item.eventDate} · {item.budget}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 sm:p-6 xl:col-span-7">
                  {activeLead ? (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                              {activeLead.id}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE_CLASS[activeLead.status]}`}
                            >
                              {activeLead.status}
                            </span>
                          </div>
                          <h2 className="mt-1 break-words text-[21px] font-bold text-[#0D1B2A]">
                            {activeLead.clientName}
                          </h2>
                          <p className="break-words text-[14px] text-[#415A77]">
                            +91 {activeLead.phone} · {activeLead.email}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`tel:+91${digitsOnly(activeLead.phone)}`}
                            className="vd-btn-secondary h-9 px-3.5"
                          >
                            <Phone size={14} /> Call
                          </a>
                          <a
                            href={`https://wa.me/91${digitsOnly(activeLead.phone)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="vd-btn-primary h-9 px-3.5"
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

                      <div>
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Lead Status
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {["Pending", "Viewed", "Accepted", "Rejected"].map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  handleUpdateLeadStatus(activeLead.id, st)
                                }
                                className={`rounded-lg border px-3.5 py-1.5 text-[13.5px] font-medium transition ${
                                  activeLead.status === st
                                    ? "border-[#0D1B2A] bg-[#0D1B2A] text-white"
                                    : "border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                                }`}
                              >
                                {st}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      {activeLead.replies.length > 0 && (
                        <div className="space-y-2">
                          {activeLead.replies.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-lg border border-[#778DA9]/40 bg-[#F4F5F3] p-3.5 text-[14px]"
                            >
                              <p className="text-[#0D1B2A]">{r.text}</p>
                              <span className="mt-1 block text-[12px] text-[#415A77]">
                                Sent {r.timestamp}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Clean Single Response Composer (Small empty Quote box removed) */}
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
                          className={`vd-input p-3 ${
                            replyError ? "is-error" : ""
                          }`}
                        />
                        {replyError && (
                          <p className="vd-error-text">{replyError}</p>
                        )}
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="vd-btn-primary h-9.5 px-4"
                          >
                            <Send size={14} /> Send Response
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
  );
}
