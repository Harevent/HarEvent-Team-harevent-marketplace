import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";

function localKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function useAdminDateRange() {
  const [period, setPeriod] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const now = new Date();
  const today = localKey(now);
  const range = useMemo(() => {
    const current = new Date(`${today}T12:00:00`);
    if (period === "today") return [today, today];
    if (period === "week") {
      current.setDate(current.getDate() - (current.getDay() + 6) % 7);
      return [localKey(current), today];
    }
    if (period === "month") return [today.slice(0, 7) + "-01", today];
    if (period === "year") return [today.slice(0, 4) + "-01-01", today];
    if (period === "custom") return [from, to];
    return ["", ""];
  }, [period, from, to, today]);
  const valid = period !== "custom" || Boolean(from && to && from <= to);
  function includes(value) {
    if (period === "all") return true;
    if (!valid || !value) return false;
    const key = String(value).slice(0, 10);
    return key >= range[0] && key <= range[1];
  }
  return { period, setPeriod, from, setFrom, to, setTo, valid, includes };
}

export default function AdminDateFilter({
  range,
  label = "Date range",
  compact = false,
}) {
  return (
    <div className="ad-date-filter">
      <label className="ad-date-filter-label">
        <CalendarDays size={16} /> {!compact && label}

        <select
          className="ad-filter"
          aria-label={label}
          value={range.period}
          onChange={(e) => range.setPeriod(e.target.value)}
        >
          {[
            ["all", compact ? "Date range" : "All time"],
            ["today", "Today"],
            ["week", "This week"],
            ["month", "This month"],
            ["year", "This year"],
            ["custom", "Custom range"],
          ].map(([value, title]) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
        </select>
      </label>

      {range.period === "custom" && (
        <>
          <label>
            From
            <input
              type="date"
              value={range.from}
              max={range.to || undefined}
              onChange={(e) => range.setFrom(e.target.value)}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={range.to}
              min={range.from || undefined}
              onChange={(e) => range.setTo(e.target.value)}
            />
          </label>

          {!range.valid && (
            <span role="status">
              Select a valid start and end date.
            </span>
          )}
        </>
      )}
    </div>
  );
}
