import { useId, useMemo, useState } from "react";
import { BarChart3, Calendar, Eye, MessageSquare, MousePointer, TrendingUp } from "lucide-react";
import "./VendorAnalytics.css";

const COLORS = ["#415a77", "#1b263b", "#778da9", "#829389", "#b08a68", "#a7adb7"];
const count = (rows, field) => {
  const groups = new Map();
  rows.forEach((row) => {
    const key = row[field] || "Unknown";
    groups.set(key, (groups.get(key) || 0) + 1);
  });
  return [...groups].sort((a, b) => b[1] - a[1]);
};
const dateKey = (date) => {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const daysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dateKey(d);
};
const money = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;
const percent = (part, total) => total ? (part / total * 100).toFixed(1) + "%" : "—";
const compactGroups = (groups) => groups.length <= 5 ? groups : [...groups.slice(0, 5), ["Other", groups.slice(5).reduce((sum, [, n]) => sum + n, 0)]];

const PALETTES = {
  status: ["#16866a", "#e5a13c", "#647ac3", "#d05c68", "#8b67b5", "#a4aab4"],
  sources: ["#3879c5", "#35a2b5", "#7065c4", "#89a9cb", "#a08acb", "#b7c6d8"],
  cities: ["#dc7654", "#e9a540", "#b95c79", "#d390a6", "#ae865b", "#d4b9a5"],
  types: ["#7356ad", "#a668b2", "#d07896", "#b58acb", "#6175bf", "#b4a4ca"],
};

const STATUS_COLORS = {
  Pending: "#d99a23", Viewed: "#527fc9", Accepted: "#17966d",
  Rejected: "#d34c62", Converted: "#168a87", Cancelled: "#8a789c",
};

function StatusChart({ entries, total }) {
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hovered ?? pinned;
  const radius = 48, circumference = 2 * Math.PI * radius;
  let offset = 0;
  const parts = entries.map(([label, n], i) => {
    const length = n / total * circumference;
    const part = { label, n, length, offset, color: STATUS_COLORS[label] || PALETTES.status[i % 6] };
    offset += length;
    return part;
  });
  const current = parts.find((part) => part.label === active);
  return <div className="vd-status-chart" onMouseLeave={() => setHovered(null)}>
    <div className="vd-status-ring">
      <svg viewBox="0 0 120 120" aria-label="Enquiry status distribution" role="img">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#edf1f5" strokeWidth="15" />
        {parts.map((part) => <circle key={part.label} cx="60" cy="60" r={radius} fill="none"
          stroke={part.color} strokeWidth={active === part.label ? 19 : 15}
          strokeDasharray={`${Math.max(0, part.length - (parts.length > 1 ? 2 : 0))} ${circumference}`}
          strokeDashoffset={-part.offset} transform="rotate(-90 60 60)"
          opacity={!active || active === part.label ? 1 : .35}
          onMouseEnter={() => setHovered(part.label)} onClick={() => setPinned(pinned === part.label ? null : part.label)}>
          <title>{part.label}: {part.n} ({percent(part.n, total)})</title>
        </circle>)}
      </svg>
      <div className="vd-status-center" aria-live="polite"><strong>{current ? current.n : total}</strong><span>{current ? current.label : "Enquiries"}</span></div>
    </div>
    <div className="vd-status-legend">
      {parts.map((part) => <button key={part.label} type="button"
        aria-pressed={pinned === part.label} onMouseEnter={() => setHovered(part.label)}
        onFocus={() => setHovered(part.label)} onBlur={() => setHovered(null)}
        onClick={() => setPinned(pinned === part.label ? null : part.label)}>
        <span className="vd-legend-dot" style={{ background: part.color }} /><span>{part.label}</span>
        <strong>{part.n}</strong><small>{percent(part.n, total)}</small>
      </button>)}
    </div>
  </div>;
}

function Breakdown({ title, subtitle, groups, variant }) {
  const [active, setActive] = useState(null);
  const interaction = (label, description) => ({
    onMouseEnter: () => setActive(label), onMouseLeave: () => setActive(null),
    onFocus: () => setActive(label), onBlur: () => setActive(null),
    "aria-label": description,
  });
  const entries = compactGroups(groups);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  const colors = PALETTES[variant];
  let angle = 0;
  const segments = entries.map(([, n], i) => {
    const start = angle;
    angle += n / total * 100;
    return `${colors[i]} ${start}% ${angle}%`;
  });
  const legend = <ul className="vd-legend">{entries.map(([label, n], i) => <li key={label}>
    <span className="vd-legend-dot" style={{ background: colors[i] }} />
    <span>{label}</span><strong>{n} <small>({percent(n, total)})</small></strong>
  </li>)}</ul>;
  return <section className={`vd-analytics-panel vd-breakdown-${variant}`}>
    <h3>{title}</h3><p className="vd-analytics-muted">{subtitle}</p>
    {!total ? <p className="vd-analytics-empty">No records in this period.</p> :
      variant === "status" ? <StatusChart entries={entries} total={total} /> : variant === "sources" ? <div className="vd-source-bars">
        {entries.map(([label, n], i) => <button type="button" key={label} className={active === label ? "is-highlighted" : ""} {...interaction(label, `${label}: ${n} views, ${percent(n, total)}`)}>
          <div><span>{label}</span><strong>{percent(n, total)}</strong></div>
          <div className="vd-source-track"><i style={{ width: percent(n, total), background: colors[i] }} /></div>
        </button>)}
      </div> : variant === "cities" ? <div className="vd-city-chart" role="img" aria-label={entries.map(([label, n]) => `${label}: ${n} views`).join(", ")}>
        {entries.map(([label, n], i) => <button type="button" key={label} className={`vd-city-column ${active === label ? "is-highlighted" : ""}`} {...interaction(label, `${label}: ${n} views`)}>
          <strong>{n}</strong><div className="vd-city-track"><i style={{ height: `${n / Math.max(...entries.map(([, value]) => value)) * 100}%`, background: colors[i] }} /></div>
          <span>{label}</span>
        </button>)}
      </div> : <div className="vd-type-chart">
        <div className="vd-type-strip" role="img" aria-label={entries.map(([label, n]) => `${label}: ${n}`).join(", ")}>
          {entries.map(([label, n], i) => <button type="button" key={label} {...interaction(label, `${label}: ${n} enquiries`)} title={`${label}: ${n}`} style={{ flex: n, background: colors[i] }} />)}
        </div>{legend}
      </div>}
    {active && variant !== "status" && <p className="vd-breakdown-detail" role="status">{active}</p>}
  </section>;
}

function ActivityChart({ buckets }) {
  const id = useId().replace(/:/g, "");
  const [active, setActive] = useState(null);
  const [visible, setVisible] = useState({ views: true, enquiries: true });
  const series = [
    { key: "views", label: "Profile views", color: "#347fc5" },
    { key: "enquiries", label: "Enquiries", color: "#dd7854" },
  ];
  const shown = series.filter((item) => visible[item.key]);
  const max = Math.max(1, ...buckets.flatMap((b) => shown.map((item) => b[item.key])));
  const ceiling = Math.max(4, Math.ceil(max / 4) * 4);
  const width = 800, height = 290, left = 40, right = 20, top = 22, bottom = 250;
  const x = (i) => buckets.length === 1 ? (left + width - right) / 2 : left + i * (width - left - right) / Math.max(1, buckets.length - 1);
  const y = (n) => bottom - n / ceiling * (bottom - top);
  const line = (key) => buckets.map((b, i) => {
    if (!i) return `M ${x(i)} ${y(b[key])}`;
    const mid = (x(i - 1) + x(i)) / 2;
    return `C ${mid} ${y(buckets[i - 1][key])}, ${mid} ${y(b[key])}, ${x(i)} ${y(b[key])}`;
  }).join(" ");
  const area = (key) => buckets.length > 1 ? `${line(key)} L ${x(buckets.length - 1)} ${bottom} L ${x(0)} ${bottom} Z` : "";
  const selected = active === null ? null : buckets[active];
  const labelStep = Math.max(1, Math.ceil(buckets.length / 6));
  function toggle(key) {
    setVisible((previous) => previous[key] && shown.length === 1 ? previous : { ...previous, [key]: !previous[key] });
  }
  return <section className="vd-analytics-panel vd-activity-panel">
    <div className="vd-chart-heading">
      <div><h3>Activity over time</h3><p className="vd-analytics-muted">Profile views and enquiries received</p></div>
      <div className="vd-chart-key" aria-label="Chart series">
        {series.map((item) => <button type="button" key={item.key} aria-pressed={visible[item.key]} onClick={() => toggle(item.key)}>
          <i style={{ background: item.color }} />{item.label}
        </button>)}
      </div>
    </div>
    <div className="vd-activity-totals">{series.map((item) => <div key={item.key}>
      <span style={{ color: item.color }}>{item.label}</span><strong>{buckets.reduce((sum, b) => sum + b[item.key], 0).toLocaleString("en-IN")}</strong>
    </div>)}</div>
    <div className="vd-chart-scroll">
      <div className="vd-chart-interactive" onMouseLeave={() => setActive(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Activity chart. Focus a date to see its values." className="vd-activity-chart">
          <defs>{series.map((item) => <linearGradient key={item.key} id={`${id}-${item.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={item.color} stopOpacity=".3" /><stop offset="100%" stopColor={item.color} stopOpacity=".02" />
          </linearGradient>)}</defs>
          {[0, .25, .5, .75, 1].map((fraction) => <g key={fraction}>
            <line x1={left} x2={width - right} y1={y(ceiling * fraction)} y2={y(ceiling * fraction)} stroke="#dce5ee" strokeDasharray={fraction ? "3 5" : undefined} />
            <text x={left - 8} y={y(ceiling * fraction) + 4} textAnchor="end">{ceiling * fraction}</text>
          </g>)}
          {shown.map((item) => <g key={item.key}>
            <path d={area(item.key)} fill={`url(#${id}-${item.key})`} />
            <path d={line(item.key)} fill="none" stroke={item.color} strokeWidth="3.5" strokeLinecap="round" />
          </g>)}
          {selected && <g pointerEvents="none">
            <line x1={x(active)} x2={x(active)} y1={top} y2={bottom} stroke="#8194a9" strokeDasharray="4 4" />
            {shown.map((item) => <circle key={item.key} cx={x(active)} cy={y(selected[item.key])} r="6" fill={item.color} stroke="white" strokeWidth="2.5" />)}
          </g>}
          {buckets.map((b, i) => <g key={b.key}>
            {(i % labelStep === 0 && (i === 0 || i < buckets.length - 2) || i === buckets.length - 1) && <text x={x(i)} y="278" textAnchor="middle">{b.label}</text>}
            <rect x={Math.max(left, x(i) - (width - left - right) / Math.max(1, buckets.length - 1) / 2)}
              y={top} width={Math.min(width - right - Math.max(left, x(i) - (width - left - right) / Math.max(1, buckets.length - 1) / 2), (width - left - right) / Math.max(1, buckets.length - 1))}
              height={bottom - top} fill="transparent" tabIndex="0" role="button"
              aria-label={`${b.label}: ${b.views} views, ${b.enquiries} enquiries`}
              onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
              onClick={() => setActive(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(i); } }} />
          </g>)}
        </svg>
        {selected && <div className="vd-chart-tooltip" role="status" style={{ left: `${Math.min(78, Math.max(2, x(active) / width * 100 - 9))}%` }}>
          <strong>{selected.label}</strong>
          {shown.map((item) => <span key={item.key}><i style={{ background: item.color }} />{item.label}<b>{selected[item.key]}</b></span>)}
        </div>}
      </div>
    </div>
    <p className="vd-chart-hint">Hover over a date to see activity. Select a series to show or hide it.</p>
  </section>;
}

export default function VendorAnalytics({ views, enquiries, bookings, campaigns }) {
  const [range, setRange] = useState("30");
  const [from, setFrom] = useState(() => daysAgo(29));
  const [to, setTo] = useState(() => daysAgo(0));
  const end = range === "custom" ? to : daysAgo(0);
  const begin = range === "custom" ? from : daysAgo(Number(range) - 1);
  const validRange = Boolean(begin && end && begin <= end && end <= daysAgo(0) && (new Date(end) - new Date(begin)) / 86400000 <= 365);
  const within = (date) => validRange && date && date >= begin && date <= end;
  const selectedViews = views.filter((v) => within(v.date));
  const selectedEnquiries = enquiries.filter((e) => within(dateKey(e.receivedAtISO)));
  const selectedBookings = bookings.filter((b) => within(b.eventDate));
  const confirmed = selectedBookings.filter((b) => b.status === "Confirmed").length;
  const accepted = selectedEnquiries.filter((e) => e.status === "Accepted").length;
  const replyMinutes = selectedEnquiries.flatMap((e) => {
    const received = Date.parse(e.receivedAtISO);
    const firstReply = Date.parse(e.replies?.[0]?.timestampISO);
    return Number.isFinite(received) && Number.isFinite(firstReply) && firstReply >= received
      ? [(firstReply - received) / 60000] : [];
  });
  const averageReply = replyMinutes.length
    ? Math.round(replyMinutes.reduce((sum, n) => sum + n, 0) / replyMinutes.length) : null;
  const buckets = useMemo(() => {
    if (!validRange) return [];
    const dates = [];
    const cursor = new Date(`${begin}T12:00:00`);
    const last = new Date(`${end}T12:00:00`);
    while (cursor <= last) {
      dates.push(dateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    const step = Math.max(1, Math.ceil(dates.length / 31));
    const result = [];
    for (let i = 0; i < dates.length; i += step) {
      const group = dates.slice(i, i + step);
      const keys = new Set(group);
      result.push({
        key: group[0], label: new Date(`${group[0]}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        views: views.filter((v) => keys.has(v.date)).length,
        enquiries: enquiries.filter((e) => keys.has(dateKey(e.receivedAtISO))).length,
      });
    }
    return result;
  }, [begin, end, validRange, views, enquiries]);
  const clicks = campaigns.reduce((s, c) => s + Number(c.clicks || 0), 0);
  const impressions = campaigns.reduce((s, c) => s + Number(c.impressions || 0), 0);
  const spent = campaigns.reduce((s, c) => s + Number(c.spent || 0), 0);
  return <div className="vd-analytics">
    <div className="vd-analytics-hero">
    <header className="vd-analytics-header">
      <div><p className="vd-analytics-kicker"><span className="vd-live-dot" /> Growth & Insights</p><h2>Business analytics</h2><p className="vd-analytics-muted">Explore your visibility, enquiries and booking activity.</p></div>
      <div className="vd-analytics-range">
      <div className="vd-analytics-filters" aria-label="Analytics date range">
        {[["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["custom", "Custom"]].map(([id, label]) =>
          <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>)}
      </div>
    {range === "custom" && <div className="vd-analytics-dates">
      <label>From <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>To <input type="date" value={to} min={from} max={daysAgo(0)} onChange={(e) => setTo(e.target.value)} /></label>
    </div>}
      </div>
    </header>
    <div className="vd-analytics-stats">
      {[
        ["Profile views", selectedViews.length, `${new Set(selectedViews.map((v) => v.phone).filter(Boolean)).size} unique visitors`, Eye],
        ["Enquiries", selectedEnquiries.length, `${selectedEnquiries.filter((e) => e.status === "Pending").length} pending`, MessageSquare],
        ["Confirmed bookings", confirmed, "By event date", Calendar],
        ["Enquiry acceptance", percent(accepted, selectedEnquiries.length), "Currently accepted enquiries", TrendingUp],
      ].map(([label, value, sub, Icon]) => <article className="vd-analytics-stat" key={label}>
        <div><span>{label}</span><Icon size={18} /></div><strong>{value}</strong><p>{sub}</p>
      </article>)}
    </div>
    </div>
    {!validRange && <p role="status">Choose a valid date range ending today or earlier, up to one year.</p>}
    <div className="vd-performance-stage">
      <ActivityChart buckets={buckets} />
      <Breakdown variant="status" title="Enquiry status" subtitle="Current status of enquiries received in this period" groups={count(selectedEnquiries, "status")} />
    </div>
    <div className="vd-section-heading"><div><p className="vd-analytics-kicker">Audience intelligence</p><h3>Explore your audience</h3></div><span>Selected period</span></div>
    <div className="vd-analytics-grid">
      <Breakdown variant="sources" title="Discovery sources" subtitle="Where profile views came from" groups={count(selectedViews, "source")} />
      <Breakdown variant="cities" title="Views by city" subtitle="Cities with the most profile views" groups={count(selectedViews, "city")} />
      <Breakdown variant="types" title="Enquiry types" subtitle="Events customers enquired about" groups={count(selectedEnquiries, "eventType")} />
    </div>
    <div className="vd-section-heading"><div><p className="vd-analytics-kicker">Business performance</p><h3>Operations & campaigns</h3></div></div>
    <div className="vd-analytics-operations">
    <section className="vd-analytics-panel vd-response-panel">
      <div className="vd-chart-heading"><h3>Response time</h3><MessageSquare size={20} /></div>
      <p className="vd-analytics-muted">{averageReply === null ? "No recorded first reply times for this period." : `Average first reply: ${averageReply} minutes across ${replyMinutes.length} enquiries.`}</p>
    </section>
    <section className="vd-analytics-panel">
      <div className="vd-chart-heading"><div><h3>Booking outcomes</h3><p className="vd-analytics-muted">Bookings by event date in the selected period</p></div><BarChart3 size={18} /></div>
      <div className="vd-outcome-list">{["Confirmed", "Completed", "Cancelled"].map((status) => {
        const n = selectedBookings.filter((b) => b.status === status).length;
        return <div key={status}><span>{status}</span><div className="vd-outcome-track"><i style={{ width: percent(n, selectedBookings.length) === "—" ? "0%" : percent(n, selectedBookings.length) }} /></div><strong>{n}</strong></div>;
      })}</div>
    </section>
    </div>
    <section className="vd-analytics-panel vd-ad-panel">
      <div className="vd-chart-heading"><div><h3>Advertising performance</h3><p className="vd-analytics-muted">Campaign totals across all time</p></div><MousePointer size={18} /></div>
      <div className="vd-ad-summary">
        {[["Spend", money(spent)], ["Impressions", impressions.toLocaleString("en-IN")], ["Clicks", clicks.toLocaleString("en-IN")], ["Click rate", percent(clicks, impressions)]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div>
      <div className="vd-campaign-list">{campaigns.length ? campaigns.map((c) => <div key={c.id}>
        <div><strong>{c.name}</strong><p>{c.placement} · {c.status}</p></div>
        <div><strong>{percent(c.clicks, c.impressions)}</strong><p>{c.clicks} clicks · {c.impressions} impressions · {money(c.spent)}</p></div>
      </div>) : <p className="vd-analytics-empty">No campaigns yet.</p>}</div>
    </section>
    <p className="vd-analytics-note">Enquiry dates use recorded receipt times. Booking conversion requires linked enquiry and booking records. Response time uses enquiries with a recorded first reply timestamp.</p>
  </div>;
}
