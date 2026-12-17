import { useMemo, useState } from "react";
import { useVendorDashboard } from "./VendorDashboardContext";

const RANGE_FILTERS = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "last7days", label: "Last 7 Days" },
  { id: "custom", label: "Custom Range" },
];

// The same records can be read two ways: every individual profile view, or one
// row per customer (a "new customer" is a customer seen in the selected range).
const VIEW_MODE = {
  views: "views",
  newCustomers: "newCustomers",
};

export default function ViewCountTab() {
  const { INITIAL_PROFILE_VIEW_GROUPS } = useVendorDashboard();
  const [range, setRange] = useState("today");
  const [viewMode, setViewMode] = useState(VIEW_MODE.views);

  const groups = useMemo(() => {
    if (range === "today" || range === "yesterday") {
      return INITIAL_PROFILE_VIEW_GROUPS.filter((g) => g.range === range);
    }
    // Last 7 Days & Custom Range → all recorded day groups.
    return INITIAL_PROFILE_VIEW_GROUPS;
  }, [INITIAL_PROFILE_VIEW_GROUPS, range]);

  const totalViews = useMemo(
    () => groups.reduce((sum, g) => sum + g.viewers.length, 0),
    [groups],
  );

  // One row per unique customer in the selected range (their first view wins).
  const newCustomers = useMemo(() => {
    const byPhone = new Map();
    groups.forEach((group) => {
      group.viewers.forEach((viewer) => {
        if (!byPhone.has(viewer.phone)) {
          byPhone.set(viewer.phone, { ...viewer, day: group.day });
        }
      });
    });
    return Array.from(byPhone.values());
  }, [groups]);

  const stats = [
    {
      id: VIEW_MODE.views,
      label: "Total Views",
      value: totalViews,
      hint: "Show every profile view",
    },
    {
      id: VIEW_MODE.newCustomers,
      label: "New Customers",
      value: newCustomers.length,
      hint: "Show one row per customer",
    },
  ];

  return (
    <div className="vd-card p-5 sm:p-6">
      {/* Header + Range Filters */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E0E1DD] pb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#0D1B2A]">
            Profile View Count
          </h2>
          <p className="mt-0.5 text-[14px] text-[#778DA9]">
            {viewMode === VIEW_MODE.views
              ? "Day-wise record of customers who viewed your profile."
              : "One row per customer who viewed your profile in this period."}
          </p>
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

      {/* Stats — click a card to switch the records shown below */}
      <div className="mt-5 grid max-w-md grid-cols-2 gap-4">
        {stats.map((stat) => {
          const active = viewMode === stat.id;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setViewMode(stat.id)}
              aria-pressed={active}
              title={stat.hint}
              className={`rounded-xl border p-4 text-left transition ${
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

      {/* Day-wise Viewer List (Total Views) OR customer list (New Customers) */}
      <div className="mt-5 space-y-5">
        {viewMode === VIEW_MODE.views ? (
          groups.length === 0 ? (
            <p className="rounded-xl border border-[#E0E1DD] px-4 py-8 text-center text-[14px] text-[#778DA9]">
              No profile views in this period.
            </p>
          ) : (
            groups.map((group) => (
              <div
                key={group.day}
                className="overflow-hidden rounded-xl border border-[#E0E1DD]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F4F5F3] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-[#0D1B2A]">
                      {group.day}
                    </span>
                    <span className="text-[13px] text-[#778DA9]">
                      {group.dateLabel}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-[#415A77]">
                    {group.viewers.length} views
                  </span>
                </div>
                <div className="divide-y divide-[#E0E1DD] bg-white">
                  {group.viewers.map((viewer) => (
                    <div
                      key={viewer.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-semibold text-[#0D1B2A]">
                          {viewer.name}
                        </p>
                        <p className="mt-0.5 truncate text-[13px] text-[#415A77]">
                          +91 {viewer.phone} · {viewer.city} · {viewer.source}
                        </p>
                      </div>
                      <span className="shrink-0 text-[13px] text-[#778DA9]">
                        {viewer.time}
                      </span>
                    </div>
                  ))}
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
            <div className="divide-y divide-[#E0E1DD] bg-white">
              {newCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-[#0D1B2A]">
                      {customer.name}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-[#415A77]">
                      +91 {customer.phone} · {customer.city} · {customer.source}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[13px] text-[#778DA9]">
                      {customer.time}
                    </p>
                    <p className="text-[12px] text-[#778DA9]">
                      {customer.day}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
