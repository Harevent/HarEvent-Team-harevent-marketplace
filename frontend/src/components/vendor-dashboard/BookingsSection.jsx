import { History } from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

// Calendar availability states map to the same status terms used in Booking
// History, so a booked date reads as "Booked" everywhere.
const CALENDAR_STATE_LABELS = {
  booked: "Booked",
  blocked: "Blocked",
  available: "Available",
};

export default function BookingsSection() {
  const { BOOKING_HISTORY_BADGE, CalendarIcon, activeMonthKey, activeMonthMeta, blockDateInput, blockError, blockReasonInput, bookingHistoryFilter, bookingHistoryRange, currentMonthSchedule, filteredBookingHistory, handleBlockSpecificDate, handleCycleCalendarDay, monthGridCells, nextThreeMonths, setActiveMonthKey, setBlockDateInput, setBlockError, setBlockReasonInput, setBookingHistoryFilter, setBookingHistoryRange, upcomingThreeMonthEvents } = useVendorDashboard();
  return (
<div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="vd-card p-5 sm:p-6 xl:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Next 3 Months Availability
                      </h2>
                      <p className="text-[13px] text-[#778DA9]">
                        View booked dates and click any date to block or
                        unblock.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {nextThreeMonths.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setActiveMonthKey(m.key)}
                          className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                            activeMonthKey === m.key
                              ? "bg-[#1B263B] text-white"
                              : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                          }`}
                        >
                          {m.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-3 flex flex-wrap gap-4 text-[13px] text-[#415A77]">
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#0D1B2A] bg-[#1B263B]" />
                      Booked
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#778DA9] bg-[#E0E1DD]" />
                      Blocked (Unavailable)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#E0E1DD] bg-white" />
                      Available
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-[#778DA9] sm:gap-2 sm:text-[12px]">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (d) => (
                        <div key={d} className="py-1">
                          {d}
                        </div>
                      ),
                    )}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
                    {monthGridCells.map((day, idx) => {
                      if (!day)
                        return <div key={`e-${idx}`} className="h-14" />;
                      const info = currentMonthSchedule[day];
                      const state = info?.state || "available";
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            handleCycleCalendarDay(activeMonthMeta.key, day)
                          }
                          className={`vd-cal-day ${
                            state === "booked"
                              ? "is-booked"
                              : state === "blocked"
                                ? "is-blocked"
                                : ""
                          }`}
                        >
                          <span className="text-[13px] font-semibold tabular-nums sm:text-[14px]">
                            {day}
                          </span>
                          {state !== "available" && (
                            <span className="w-full truncate text-[10px] font-medium capitalize sm:text-[11px]">
                              {CALENDAR_STATE_LABELS[state] || state}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-5 xl:col-span-4">
                  <form
                    onSubmit={handleBlockSpecificDate}
                    className="vd-card space-y-3 p-5"
                  >
                    <p className="text-[13px] font-bold uppercase tracking-wider text-[#0D1B2A]">
                      Block a Date
                    </p>
                    <input
                      type="date"
                      value={blockDateInput}
                      onChange={(e) => {
                        setBlockDateInput(e.target.value);
                        setBlockError("");
                      }}
                      className={`vd-input h-10 px-3 ${
                        blockError ? "is-error" : ""
                      }`}
                    />
                    <input
                      type="text"
                      placeholder="Reason (optional, e.g. Private event)"
                      value={blockReasonInput}
                      onChange={(e) => setBlockReasonInput(e.target.value)}
                      className="vd-input h-10 px-3"
                    />
                    {blockError && (
                      <p className="vd-error-text">{blockError}</p>
                    )}
                    <button
                      type="submit"
                      className="vd-btn-primary h-10 w-full"
                    >
                      Blocked
                    </button>
                  </form>

                  <div className="vd-card p-5">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Next 3 Months Schedule
                    </p>
                    <div className="mt-3 max-h-[280px] space-y-2.5 overflow-y-auto">
                      {upcomingThreeMonthEvents.map((ev, i) => (
                        <div
                          key={`${ev.monthKey}-${ev.day}-${i}`}
                          className="flex items-start justify-between gap-2 rounded-lg border border-[#E0E1DD] p-3 text-[13px]"
                        >
                          <div>
                            <p className="font-semibold tabular-nums text-[#0D1B2A]">
                              {ev.day} {ev.monthShort}
                            </p>
                            <p className="text-[12.5px] text-[#415A77]">
                              {ev.note}
                            </p>
                          </div>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                              ev.state === "booked"
                                ? "vd-badge-accepted"
                                : "vd-badge-rejected"
                            }`}
                          >
                            {CALENDAR_STATE_LABELS[ev.state] || ev.state}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* BOOKING HISTORY SECTION */}
              <section className="vd-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                      <History size={17} />
                    </span>
                    <div>
                      <h2 className="text-[18px] font-bold text-[#0D1B2A]">
                        Booking History
                      </h2>
                      <p className="text-[13px] text-[#778DA9]">
                        Booked and blocked dates from your calendar.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {["All", "Booked", "Blocked"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setBookingHistoryFilter(st)}
                        className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                          bookingHistoryFilter === st
                            ? "bg-[#1B263B] text-white"
                            : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}

                    <span className="mx-1 hidden h-6 w-px bg-[#E0E1DD] sm:block" />

                    <div className="flex items-center gap-1.5">
                      <input
                        type="date"
                        aria-label="From date"
                        value={bookingHistoryRange.from}
                        onChange={(e) =>
                          setBookingHistoryRange((prev) => ({
                            ...prev,
                            from: e.target.value,
                          }))
                        }
                        className="vd-input h-8 w-[138px] px-2 text-[12.5px]"
                      />
                      <span className="text-[13px] text-[#778DA9]">to</span>
                      <input
                        type="date"
                        aria-label="To date"
                        value={bookingHistoryRange.to}
                        onChange={(e) =>
                          setBookingHistoryRange((prev) => ({
                            ...prev,
                            to: e.target.value,
                          }))
                        }
                        className="vd-input h-8 w-[138px] px-2 text-[12.5px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <div className="min-w-[560px]">
                    <div className="grid grid-cols-[140px_130px_1fr] gap-3 border-b border-[#E0E1DD] bg-[#F4F5F3] px-5 py-2.5 text-[11.5px] font-bold uppercase tracking-wider text-[#778DA9]">
                      <span>Date</span>
                      <span>Status</span>
                      <span>Reason</span>
                    </div>

                    {filteredBookingHistory.length === 0 ? (
                      <p className="px-5 py-8 text-center text-[14px] text-[#778DA9]">
                        No bookings found for the selected filter.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E0E1DD]">
                        {filteredBookingHistory.map((bk) => (
                          <div
                            key={bk.id}
                            className="grid grid-cols-[140px_130px_1fr] items-center gap-3 px-5 py-3.5 text-[14px] hover:bg-[#F8F9F8]"
                          >
                            <span className="flex items-center gap-2 tabular-nums text-[#0D1B2A]">
                              <CalendarIcon size={15} className="text-[#778DA9]" />
                              {bk.eventDate}
                            </span>
                            <span
                              className={`w-fit rounded px-2.5 py-0.5 text-[12px] font-semibold ${BOOKING_HISTORY_BADGE[bk.status]}`}
                            >
                              {bk.status}
                            </span>
                            <span className="text-[#415A77]">{bk.notes}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
  );
}
