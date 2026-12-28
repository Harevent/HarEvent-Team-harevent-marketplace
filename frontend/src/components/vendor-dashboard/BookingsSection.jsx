import { History } from "lucide-react";
import { useMemo, useState } from "react";
import { useVendorDashboard } from "./VendorDashboardContext";

// Calendar availability states map to the same status terms used in Booking
// History, so a booked date reads as "Booked" everywhere.
const CALENDAR_STATE_LABELS = {
  booked: "Booked",
  blocked: "Blocked",
  available: "Available",
};

export default function BookingsSection() {
  const [historyFilter, setHistoryFilter] = useState("All");
  const [recentEventKey, setRecentEventKey] = useState("");
  const {
    BOOKING_HISTORY_BADGE,
    CalendarIcon,
    activeMonthKey,
    activeMonthMeta,
    blockDateInput,
    blockError,
    blockReasonInput,
    bookingHistoryRange,
    calendarMap,
    calendarLoading,
    currentMonthSchedule,
    handleBlockSpecificDate,
    handleCycleCalendarDay,
    monthGridCells,
    nextThreeMonths,
    setActiveMonthKey,
    setBlockDateInput,
    setBlockError,
    setBlockReasonInput,
    setBookingHistoryRange,
    upcomingThreeMonthEvents,
  } = useVendorDashboard();
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const isPastDate = (dateString) => {
    if (!dateString) return false;

    const selected = new Date(`${dateString}T00:00:00`);
    return selected < today;
  };

  const sortedUpcomingEvents = useMemo(
    () =>
      [...upcomingThreeMonthEvents].sort((a, b) => {
        const aKey = `${a.monthKey}-${String(a.day).padStart(2, "0")}`;
        const bKey = `${b.monthKey}-${String(b.day).padStart(2, "0")}`;
        if (aKey === recentEventKey) return -1;
        if (bKey === recentEventKey) return 1;
        return bKey.localeCompare(aKey);
      }),
    [upcomingThreeMonthEvents, recentEventKey],
  );

  const handleCalendarDayClick = (monthKey, day) => {
    const entry = calendarMap[monthKey]?.[day];

    // Accepted Harevent bookings cannot be removed.
    if (entry?.bookingType === "accepted") {
      return;
    }

    // Only manually created entries can be removed.
    if (entry?.bookingType === "manual") {
      setRecentEventKey(`${monthKey}-${String(day).padStart(2, "0")}`);
      handleCycleCalendarDay(monthKey, day);
    }
  };
  const handleSideBlock = async (event, status) => {
    event.preventDefault();

    if (!blockDateInput) {
      setBlockError("Please select a date.");
      return;
    }

    if (isPastDate(blockDateInput)) {
      setBlockError("Past dates cannot be booked or blocked.");
      return;
    }

    setRecentEventKey(
      `${blockDateInput.slice(0, 7)}-${blockDateInput.slice(8).padStart(2, "0")}`,
    );

    await handleBlockSpecificDate(event, status);
  };

  const calendarBookingHistory = useMemo(() => {
    const entries = [];

    Object.entries(calendarMap).forEach(([monthKey, days]) => {
      Object.entries(days || {}).forEach(([day, event]) => {
        if (!["blocked", "booked"].includes(event.state)) return;

        const eventDate = `${monthKey}-${String(day).padStart(2, "0")}`;

        entries.push({
          id:
            event.bookingId || event.enquiryId || `${eventDate}-${event.state}`,
          key: eventDate,
          eventDate,
          status: event.state === "blocked" ? "Blocked" : "Booked",
          bookingSource: event.bookingType === "accepted" ? "Harevent" : "",
          notes: event.note || "",
        });
      });
    });

    const { from, to } = bookingHistoryRange;

    return entries
      .filter((booking) => {
        if (historyFilter !== "All" && booking.status !== historyFilter) {
          return false;
        }

        if (from && booking.eventDate < from) return false;
        if (to && booking.eventDate > to) return false;

        return true;
      })
      .sort((a, b) => {
        if (a.key === recentEventKey) return -1;
        if (b.key === recentEventKey) return 1;
        return b.eventDate.localeCompare(a.eventDate);
      });
  }, [calendarMap, historyFilter, bookingHistoryRange, recentEventKey]);

  return (
    <div className="space-y-6">
      {calendarLoading && (
        <p className="mb-2 text-center text-[13px] text-[#778DA9]">
          Loading calendar availability...
        </p>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="vd-card p-5 sm:p-6 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                Next 3 Months Availability
              </h2>
              <p className="text-[13px] text-[#778DA9]">
                Accepted bookings are automatic. Click a manually blocked or
                booked date to remove it.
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
              Blocked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-[#E0E1DD] bg-white" />
              Available
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-[#778DA9] sm:gap-2 sm:text-[12px]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
            {monthGridCells.map((day, idx) => {
              if (!day) return <div key={`e-${idx}`} className="h-14" />;
              const info = currentMonthSchedule[day];

              const cellDate = new Date(
                activeMonthMeta.year,
                activeMonthMeta.monthIndex,
                day,
              );
              cellDate.setHours(0, 0, 0, 0);

              const isPast = cellDate < today;
              const state = info?.state || "available";
              const isToday =
                activeMonthMeta.year === today.getFullYear() &&
                activeMonthMeta.monthIndex === today.getMonth() &&
                day === today.getDate();
              return (
                <button
                  key={day}
                  type="button"
                  disabled={
                    calendarLoading || isPast || info?.bookingType !== "manual"
                  }
                  onClick={() =>
                    handleCalendarDayClick(activeMonthMeta.key, day)
                  }
                  className={`vd-cal-day ${
                    isPast
                      ? "cursor-not-allowed border-[#E0E1DD] bg-[#E0E1DD]/60 text-[#778DA9] opacity-50"
                      : state === "booked"
                        ? "is-booked"
                        : state === "blocked"
                          ? "is-blocked"
                          : ""
                  } ${
                    isToday
                      ? "!border-[#1EBE5A] !bg-[#1EBE5A] !text-[#7C2D12] ring-2 ring-[#1EBE5A] ring-offset-2"
                      : ""
                  }`}
                >
                  <span
                    className={`text-[13px] font-semibold tabular-nums sm:text-[14px] ${
                      isToday
                        ? "flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1EBE5A] px-1 text-[11px] text-white"
                        : ""
                    }`}
                  >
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
            onSubmit={(event) => event.preventDefault()}
            className="vd-card space-y-3 p-5"
          >
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#0D1B2A]">
              Manage Calendar Availability
            </p>
            {/* Date */}
            <input
              type="date"
              min={`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`}
              value={blockDateInput}
              onChange={(e) => {
                setBlockDateInput(e.target.value);
                setBlockError("");
              }}
              className={`vd-input h-10 px-3 ${blockError ? "is-error" : ""}`}
            />
            {/* Reason */}
            <input
              type="text"
              placeholder="Reason (optional, e.g. Private event)"
              value={blockReasonInput}
              onChange={(e) => setBlockReasonInput(e.target.value)}
              className="vd-input h-10 px-3"
            />
            {/* Status buttons BELOW reason */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={calendarLoading}
                onClick={(e) => handleSideBlock(e, "blocked")}
                className="vd-btn-primary h-10 w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                Blocked
              </button>

              <button
                type="button"
                disabled={calendarLoading}
                onClick={(e) => handleSideBlock(e, "booked")}
                className="vd-btn-primary h-10 w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                Booked
              </button>
            </div>
            {blockError && <p className="vd-error-text">{blockError}</p>}
          </form>

          <div className="vd-card p-5">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
              Next 3 Months Schedule
            </p>
            <div className="mt-3 max-h-[280px] space-y-2.5 overflow-y-auto">
              {sortedUpcomingEvents.map((ev, i) => (
                <div
                  key={`${ev.monthKey}-${ev.day}-${i}`}
                  className="flex items-start justify-between gap-2 rounded-lg border border-[#E0E1DD] p-3 text-[13px]"
                >
                  <div>
                    <p className="font-semibold tabular-nums text-[#0D1B2A]">
                      {ev.day} {ev.monthShort}
                    </p>
                    <p className="text-[12.5px] text-[#415A77]">{ev.note}</p>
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
                onClick={() => setHistoryFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                  historyFilter === st
                    ? "bg-[#1B263B] text-white"
                    : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                }`}
              >
                {st}
              </button>
            ))}
            {historyFilter !== "All" && (
  <div className="flex shrink-0 items-center gap-2 rounded-md bg-[#F4F5F3] px-3 py-1.5">
    <span className="text-[13px] font-medium text-[#737D8A]">
      {historyFilter === "Booked" ? "Total Bookings" : "Total Blocked"}
    </span>
    <span className="text-[14px] font-bold tabular-nums text-[#1B263B]">
      {calendarBookingHistory.length}
    </span>
  </div>
)}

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

        <div className="overflow-hidden rounded-xl border border-[#E0E1DD]">
          {calendarBookingHistory.length === 0 ? (
            <p className="px-4 py-8 text-center text-[14px] text-[#778DA9]">
              No bookings found for the selected filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center">
                <colgroup>
                  <col style={{ width: "30%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "50%" }} />
                </colgroup>

                <thead>
                  <tr className="bg-[#1B263B] text-white">
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Reason
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E0E1DD]">
                  {calendarBookingHistory.map((bk) => (
                    <tr
                      key={bk.id}
                      className="bg-white transition hover:bg-[#F8F9F8]"
                    >
                      <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#415A77]">
                        {bk.eventDate}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded px-2.5 py-1 text-[12px] font-semibold ${
                            BOOKING_HISTORY_BADGE[bk.status]
                          }`}
                        >
                          {bk.status}
                        </span>
                      </td>

                      <td className="break-words px-4 py-3.5 text-[13px] text-[#415A77]">
                        {bk.notes || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
