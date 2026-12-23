import { useMemo, useState } from "react";
import { useVendorDashboard } from "./VendorDashboardContext";

const RANGE_FILTERS = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "last7days", label: "Last 7 Days" },
  { id: "custom", label: "Custom Range" },
];

const VIEW_MODE = {
  views: "views",
  newCustomers: "newCustomers",
};

const INDIA_TIMEZONE = "Asia/Kolkata";

function getIndiaDateKey(date) {
  if (!date) return "";

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: INDIA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(date));

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function shiftDateKey(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatIndiaDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: INDIA_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatIndiaTime(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: INDIA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
}

function formatPhone(phone) {
  if (!phone) return "Phone unavailable";

  return phone.startsWith("+") ? phone : `+91 ${phone}`;
}

export default function ViewCountTab() {
  const {
    profileViews = [],
    profileViewsLoading,
    profileViewsError,
  } = useVendorDashboard();

  const [range, setRange] = useState("today");
  const [viewMode, setViewMode] = useState(VIEW_MODE.views);
  const [customRange, setCustomRange] = useState({
    from: "",
    to: "",
  });

  const todayKey = getIndiaDateKey(new Date());
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const sevenDaysAgoKey = shiftDateKey(todayKey, -6);

  // Filter records according to the selected date range.
  const groups = useMemo(() => {
    const filteredViews = profileViews.filter((view) => {
      const dateKey = getIndiaDateKey(view.viewDate || view.viewedAt);

      if (range === "today") return dateKey === todayKey;

      if (range === "yesterday") return dateKey === yesterdayKey;

      if (range === "last7days") {
        return dateKey >= sevenDaysAgoKey && dateKey <= todayKey;
      }

      if (range === "custom") {
        if (customRange.from && dateKey < customRange.from) return false;
        if (customRange.to && dateKey > customRange.to) return false;
      }

      return true;
    });

    const grouped = new Map();

    filteredViews.forEach((viewer) => {
      const date = viewer.viewDate || viewer.viewedAt;
      const dateKey = getIndiaDateKey(date);

      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }

      grouped.get(dateKey).push(viewer);
    });

    return Array.from(grouped.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([dateKey, viewers]) => ({
        day:
          dateKey === todayKey
            ? "Today"
            : dateKey === yesterdayKey
              ? "Yesterday"
              : formatIndiaDate(viewers[0]?.viewDate || viewers[0]?.viewedAt),
        dateLabel: formatIndiaDate(
          viewers[0]?.viewDate || viewers[0]?.viewedAt,
        ),
        viewers,
      }));
  }, [
    profileViews,
    range,
    todayKey,
    yesterdayKey,
    sevenDaysAgoKey,
    customRange,
  ]);

  // Total Views = acknowledged records only.
  const totalViews = useMemo(
    () =>
      groups.reduce(
        (sum, group) =>
          sum + group.viewers.filter((view) => view.countedInTotal).length,
        0,
      ),
    [groups],
  );

  // New Customers = pending records only.
  const newCustomers = useMemo(
    () =>
      groups.flatMap((group) =>
        group.viewers
          .filter((view) => !view.countedInTotal)
          .map((view) => ({
            ...view,
            day: group.dateLabel,
          })),
      ),
    [groups],
  );

  const stats = [
    {
      id: VIEW_MODE.views,
      label: "Total Views",
      value: totalViews,
      hint: "Show every counted profile view",
    },
    {
      id: VIEW_MODE.newCustomers,
      label: "New Customers",
      value: newCustomers.length,
      hint: "Show pending new customers",
    },
  ];

  return (
    <div className="vd-card p-5 sm:p-6">
      {/* Header + Range Filters */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E0E1DD] pb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#0D1B2A]">Profile View</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {RANGE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRange(f.id)}
              className={`rounded-lg px-3.5 py-1.5 text-[13.5px] font-medium transition ${
                range === f.id
                  ? "bg-[#1B263B] text-white"
                  : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9] hover:text-[#0D1B2A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Date Range */}
      {range === "custom" && (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[13px] font-medium text-[#415A77]">
            From
            <input
              type="date"
              value={customRange.from}
              max={customRange.to || todayKey}
              onChange={(e) =>
                setCustomRange((prev) => ({
                  ...prev,
                  from: e.target.value,
                }))
              }
              className="rounded-lg border border-[#E0E1DD] px-3 py-2 text-[13px]"
            />
          </label>

          <label className="flex flex-col gap-1 text-[13px] font-medium text-[#415A77]">
            To
            <input
              type="date"
              value={customRange.to}
              min={customRange.from || undefined}
              max={todayKey}
              onChange={(e) =>
                setCustomRange((prev) => ({
                  ...prev,
                  to: e.target.value,
                }))
              }
              className="rounded-lg border border-[#E0E1DD] px-3 py-2 text-[13px]"
            />
          </label>

          <button
            type="button"
            onClick={() => setCustomRange({ from: "", to: "" })}
            className="rounded-lg border border-[#E0E1DD] px-3 py-2 text-[13px] font-medium text-[#415A77] hover:bg-[#F4F5F3]"
          >
            Clear dates
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-4">
        {stats.map((stat) => {
          const active = viewMode === stat.id;

          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setViewMode(stat.id)}
              aria-pressed={active}
              title={stat.hint}
              className={`rounded-xl border p-4 text-center transition ${
                active
                  ? "border-[#1B263B] bg-[#F4F5F3]"
                  : "border-[#E0E1DD] bg-white hover:border-[#778DA9]"
              }`}
            >
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                {stat.label}
              </p>
              <p className="mt-1.5 text-[26px] font-bold leading-none text-[#0D1B2A]">
                {stat.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Records */}
      <div className="mt-5 space-y-5">
        {profileViewsLoading ? (
          <p className="rounded-xl border border-[#E0E1DD] px-4 py-8 text-center text-[14px] text-[#778DA9]">
            Loading profile views...
          </p>
        ) : profileViewsError ? (
          <p className="rounded-xl border border-[#E0E1DD] px-4 py-8 text-center text-[14px] text-red-600">
            {profileViewsError}
          </p>
        ) : viewMode === VIEW_MODE.views ? (
          groups.length === 0 ? (
            <p className="rounded-xl border border-[#E0E1DD] px-4 py-8 text-center text-[14px] text-[#778DA9]">
              No profile views in this period.
            </p>
          ) : (
            groups.map((group) => (
              <div
                key={group.day + group.dateLabel}
                className="overflow-hidden rounded-xl border border-[#E0E1DD]"
              >
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-center">
                    <colgroup>
                      <col style={{ width: "10%" }} />
                      <col style={{ width: "12%" }} />
                      <col style={{ width: "10%" }} />
                      <col style={{ width: "14%" }} />
                      <col style={{ width: "25%" }} />
                      <col style={{ width: "19%" }} />
                      <col style={{ width: "10%" }} />
                    </colgroup>
                    <thead>
                      <tr className="bg-[#1B263B] text-white">
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Day
                        </th>
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Views
                        </th>
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Phone
                        </th>
                        <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                          Time
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E0E1DD]">
                      {group.viewers
                        .filter((view) => view.countedInTotal)
                        .map((viewer) => (
                          <tr
                            key={viewer.id}
                            className="bg-white transition hover:bg-[#F8F9F8]"
                          >
                            <td className="px-4 py-3.5 text-[14px] font-semibold text-[#0D1B2A]">
                              {group.day}
                            </td>
                            <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#415A77]">
                              {group.dateLabel}
                            </td>
                            <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#415A77]">
                              {
                                group.viewers.filter(
                                  (view) => view.countedInTotal,
                                ).length
                              }
                            </td>
                            <td className="px-4 py-3.5 text-[14px] font-semibold text-[#0D1B2A]">
                              {viewer.name}
                            </td>
                            <td className="px-4 py-3.5 text-[13px] text-[#415A77] break-words">
                              {viewer.email || "Email unavailable"}
                            </td>
                            <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#415A77] break-words">
                              {formatPhone(viewer.phone)}
                            </td>
                            <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#778DA9]">
                              {formatIndiaTime(viewer.viewedAt)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )
        ) : newCustomers.length === 0 ? (
          <p className="rounded-xl border border-[#E0E1DD] px-4 py-8 text-center text-[14px] text-[#778DA9]">
            No new customers in this period.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E0E1DD]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center">
                <thead>
                  <tr className="bg-[#1B263B] text-white">
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0E1DD]">
                  {newCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="bg-white transition hover:bg-[#F8F9F8]"
                    >
                      <td className="px-4 py-3.5 text-[14px] font-semibold text-[#0D1B2A]">
                        {customer.name}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[#415A77] break-words">
                        {customer.email || "Email unavailable"}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#415A77]">
                        {formatPhone(customer.phone)}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[#415A77]">
                        {customer.day}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#778DA9]">
                        {formatIndiaTime(customer.viewedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
