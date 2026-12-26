import AdminPagination from "./AdminPagination";
import { useMemo, useState } from "react";
import { CheckCircle2, Download, Eye, Search, Shield, UserCheck, Users, X } from "lucide-react";

const STATUS_BADGE = {
  Active: "is-approved",
  Inactive: "is-pending",
  Blocked: "is-rejected",
};
const VERIFY_BADGE = {
  Verified: "is-approved",
  Pending: "is-pending",
  Missing: "is-rejected",
};

function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function verifyLabel(v) { return v ? "Verified" : "Missing"; }
function statusBadge(status) { return STATUS_BADGE[status] || "is-pending"; }
function verifyBadge(v) { return VERIFY_BADGE[verifyLabel(v)] || "is-rejected"; }

const LEAD_STATUS_TONE = {
  Converted: "is-approved",
  Accepted: "is-approved",
  Contacted: "is-approved",
  Assigned: "is-pending",
  New: "is-pending",
  Pending: "is-pending",
  "Follow-up Required": "is-pending",
  Lost: "is-rejected",
  Cancelled: "is-rejected",
  Rejected: "is-rejected",
};

function leadTone(status) { return LEAD_STATUS_TONE[status] || "is-pending"; }
function daysSince(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return Math.floor((Date.now() - d.getTime()) / 86400000);
}

export default function CustomerManagement({ activeSub, onNavigate, customers, setCustomers, leads = [] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);

  const selected = customers.find((c) => c.customerId === selectedId) || null;
  const cities = useMemo(() => ["All", ...Array.from(new Set(customers.map((c) => c.city).filter(Boolean)))], [customers]);
  const customerLeads = useMemo(() => {
    const map = {};
    leads.forEach((l) => {
      const key = (l.email || l.phone || l.customerName || "").toLowerCase();
      if (!key) return;
      map[key] = map[key] || [];
      map[key].push(l);
    });
    return map;
  }, [leads]);

  function leadsForCustomer(c) {
    const keys = [c.email, c.phone, c.name].filter(Boolean).map((v) => String(v).toLowerCase());
    const found = [];
    const seen = new Set();
    keys.forEach((k) => (customerLeads[k] || []).forEach((l) => { if (!seen.has(l.id)) { seen.add(l.id); found.push(l); } }));
    return found.sort((a, b) => String(b.receivedAt || "").localeCompare(String(a.receivedAt || "")));
  }

  const counts = useMemo(() => {
    const unverified = customers.filter((c) => !c.mobileVerified).length;
    const blocked = customers.filter((c) => c.accountStatus === "Blocked").length;
    const inactive = customers.filter((c) => c.accountStatus === "Inactive").length;
    const withEnquiries = customers.filter((c) => {
      const keys = [c.email, c.phone, c.name].filter(Boolean).map((v) => String(v).toLowerCase());
      const hasLead = keys.some((k) => (customerLeads[k] || []).length > 0);
      return hasLead || Number(c.enquiries || 0) > 0;
    }).length;
    const newLeads = leads.filter((l) => l.status === "New").length;
    const pendingLeads = leads.filter((l) => ["New", "Pending", "Assigned", "Follow-up Required"].includes(l.status)).length;
    return { attention: customers.filter((c) => c.accountStatus !== "Active" || !c.mobileVerified || (daysSince(c.lastLoginAt) ?? 0) > 14).length, total: customers.length, active: customers.filter((c) => c.accountStatus === "Active").length, newCustomers: customers.filter((c) => { const age = daysSince(c.registrationDate); return age !== null && age >= 0 && age < 7; }).length, blocked, inactive, unverified, withEnquiries, newLeads, pendingLeads };
  }, [customers, leads, customerLeads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      const matchQ = !q || [c.customerId, c.name, c.phone, c.email, c.city, c.district, c.state, c.accountStatus].join(" ").toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || c.accountStatus === statusFilter;
      const matchCity = cityFilter === "All" || c.city === cityFilter;
      return matchQ && matchStatus && matchCity;
    });
  }, [customers, query, statusFilter, cityFilter]);

  function patch(id, changes) { setCustomers((prev) => prev.map((c) => (c.customerId === id ? { ...c, ...changes } : c))); }

  function exportCsv() {
    const header = ["Customer ID", "Name", "Mobile Number", "Email", "City", "District", "State", "Registration Date", "Last Login", "Account Status", "Mobile Verification", "Enquiries"];
    const rows = filtered.map((c) => [c.customerId, c.name, c.phone, c.email, c.city, c.district || "", c.state || "", c.registrationDate, c.lastLoginAt || "", c.accountStatus, verifyLabel(c.mobileVerified), c.enquiries || 0]);
    const csv = [header, ...rows].map((r) => r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "harevent-customers.csv"; a.click(); URL.revokeObjectURL(a.href);
  }


  function renderTable(list, showActions = true) {
    return <AdminPagination items={list} resetKey={JSON.stringify([query, statusFilter, cityFilter])}>
      {(pageItems) => renderTableRows(pageItems, showActions)}
    </AdminPagination>;
  }
  function renderTableRows(list, showActions = true) {
    return (
      <div className="ad-table-wrap">
        <table className="ad-table ad-mobile-cards">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact</th>
              <th>City</th>
              <th>Registered</th>
              <th>Status</th>
              <th>Verification</th>
              {showActions && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr><td colSpan={showActions ? 7 : 6}><div className="ad-empty">No customers found.</div></td></tr>
            ) : list.map((c) => (
              <tr key={c.customerId}>
                <td data-label="Customer"><div className="ad-person-cell ad-customer-cell"><div><p className="ad-vendor-name ad-customer-name">{c.name}</p><p className="ad-vendor-meta">{c.customerId}</p></div></div></td>
                <td data-label="Contact"><p className="ad-cell-main">{c.email}</p><p className="ad-vendor-meta">+91 {c.phone}</p></td>
                <td data-label="City">{c.city}</td>
                <td data-label="Registered">{fmtDate(c.registrationDate)}</td>
                <td data-label="Status"><span className={`ad-badge ${statusBadge(c.accountStatus)}`}>{c.accountStatus}</span></td>
                <td data-label="Verification"><span className={`ad-badge ${verifyBadge(c.mobileVerified)}`}>{verifyLabel(c.mobileVerified)}</span></td>
                {showActions && (
                  <td data-label="Action">
                    <div className="ad-actions">
                      <button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(c.customerId)}><Eye size={14} /> View</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderProfile() {
    if (!selected) return null;
    const history = leadsForCustomer(selected);
    const rows = [
      ["Customer ID", selected.customerId],
      ["Name", selected.name],
      ["Mobile", `+91 ${selected.phone}`],
      ["Email", selected.email],
      ["City", selected.city],
      ["District", selected.district || "—"],
      ["State", selected.state || "—"],
      ["Registered", fmtDate(selected.registrationDate)],
      ["Last login", fmtDate(selected.lastLoginAt)],
      ["Account status", selected.accountStatus],
      ["Mobile verification", verifyLabel(selected.mobileVerified)],
      ["Enquiries", String(history.length || selected.enquiries || 0)],
    ];
    return (
      <div className="vm-drawer-wrap" role="dialog" aria-modal="true" aria-label="Customer profile">
        <button type="button" className="vm-drawer-backdrop" aria-label="Close profile" onClick={() => setSelectedId(null)} />
        <aside className="vm-drawer" style={{ width: "min(720px, 100%)" }}>
          <div className="vm-drawer-head">
            <div className="vm-drawer-title">
              <div>
                <p className="ad-page-eyebrow">Customer Profile</p>
                <h2>{selected.name}</h2>
                <p>{selected.customerId} · {selected.city}</p>
              </div>
            </div>
            <button type="button" className="ad-icon-btn" onClick={() => setSelectedId(null)} aria-label="Close"><X size={18} /></button>
          </div>
          <div className="vm-drawer-body">
            <section className="ad-panel" style={{ boxShadow: "none" }}>
              <div className="ad-panel-head"><div><h2 className="ad-panel-title">Profile details</h2><p className="ad-panel-sub">Customer ID is read-only.</p></div><span className={`ad-badge ${statusBadge(selected.accountStatus)}`}>{selected.accountStatus}</span></div>
              <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                {rows.map(([k, v]) => (
                  <div key={k}>
                    <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>{k}</p>
                    <p style={{ margin: "6px 0 0", fontSize: 14, color: "#2c0b1e", fontWeight: 500, wordBreak: "break-word" }}>{v}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="ad-panel" style={{ boxShadow: "none" }}>
              <div className="ad-panel-head"><div><h2 className="ad-panel-title">Enquiry history</h2><p className="ad-panel-sub">Demand raised by this customer.</p></div></div>
              <div style={{ padding: "0 22px 22px" }}>
                {history.length === 0 ? <div className="ad-empty" style={{ padding: "16px 0", textAlign: "left" }}>No enquiries found for this customer.</div> : (
                  <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Lead ID</th><th>Event</th><th>City</th><th>Date</th><th>Status</th></tr></thead><tbody>
                    {history.map((l) => <tr key={l.id}><td><span className="vm-ref" style={{ cursor: "default" }}>{l.id}</span></td><td>{l.eventType}</td><td>{l.city}</td><td>{fmtDate(l.eventDate)}</td><td><span className={`ad-badge ${leadTone(l.status)}`}>{l.status}</span></td></tr>)}
                  </tbody></table></div>
                )}
              </div>
            </section>
          </div>
          <div className="vm-drawer-foot">
            <button type="button" className="ad-btn ad-btn-approve" onClick={() => patch(selected.customerId, { accountStatus: "Active" })}>Activate</button>
            <button type="button" className="ad-btn ad-btn-ghost" onClick={() => patch(selected.customerId, { accountStatus: "Inactive" })}>Deactivate</button>
            <button type="button" className="ad-btn ad-btn-reject" onClick={() => patch(selected.customerId, { accountStatus: "Blocked" })}>Block</button>
          </div>
        </aside>
      </div>
    );
  }

  if (activeSub === "Overview") {
    const recent = [...customers].sort((a, b) => String(b.registrationDate).localeCompare(String(a.registrationDate))).slice(0, 6);
    const needsAttention = customers
      .map((c) => {
        const reasons = [];
        if (c.accountStatus === "Blocked") reasons.push("Blocked account");
        if (c.accountStatus === "Inactive") reasons.push("Inactive account");
        if (!c.mobileVerified) reasons.push("Mobile not verified");
        const d = daysSince(c.lastLoginAt);
        if (d !== null && d > 14 && c.accountStatus === "Active") reasons.push("No login 14+ days");
        return { c, reasons };
      })
      .filter((x) => x.reasons.length)
      .slice(0, 6);
    const recentLeads = [...leads].sort((a, b) => String(b.receivedAt || "").localeCompare(String(a.receivedAt || ""))).slice(0, 5);
    return (
      <>
        <section className="ad-kpi-grid ad-kpi-row">
          {[
            ["Total customers", counts.total, Users, "is-plum", "All registered customers"],
            ["Active", counts.active, UserCheck, "is-sage", "Ready to enquire/book"],
            ["New signups", counts.newCustomers, CheckCircle2, "is-maroon", "Recently registered"],
            ["Needs attention", counts.attention, Shield, "is-stone", `${counts.blocked} blocked · ${counts.unverified} unverified`],
            ["Open enquiries", counts.pendingLeads, CheckCircle2, "is-maroon", `${counts.newLeads} new · ${counts.withEnquiries} customers have enquired`],
          ].map(([label, value, Icon, tone, note]) => (
            <article className="ad-kpi" key={label}>
              <div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div>
              <p className="ad-kpi-value">{value}</p>
              <p className="ad-kpi-note">{note}</p>
            </article>
          ))}
        </section>

        <div className="ad-grid-2 ad-customer-overview-grid">
          <section className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Needs attention</h2><p className="ad-panel-sub">Accounts that need a closer look.</p></div><span className={`ad-badge ${needsAttention.length ? "is-pending" : "is-approved"}`}>{needsAttention.length} items</span></div>
            <div className="ad-attention-list">
              {needsAttention.length === 0 ? <div className="ad-empty">No customers need attention.</div> : needsAttention.map(({ c, reasons }) => (
                <article className="ad-attention-item" key={c.customerId}>
                  <div className="ad-review-copy">
                    <p className="ad-vendor-name ad-customer-name">{c.name}</p>
                    <p className="ad-vendor-meta">{c.customerId} · {c.city}</p>
                    <div className="ad-attention-tags">{reasons.map((reason) => <span key={reason} className={`ad-badge ${reason === "Blocked account" ? "is-rejected" : "is-pending"}`}>{reason}</span>)}</div>
                  </div>
                  <button type="button" className="ad-btn ad-btn-ghost ad-attention-action" onClick={() => setSelectedId(c.customerId)}>View</button>
                </article>
              ))}
            </div>
            <div className="ad-panel-footer"><button type="button" className="ad-text-btn" onClick={() => onNavigate("Customers")}>View customer directory →</button></div>
          </section>

          <section className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Recent demand</h2><p className="ad-panel-sub">Latest enquiries from customers (real business signal).</p></div></div>
            <div className="ad-demand-feed">
              {recentLeads.length ? recentLeads.map((l) => <article key={l.id} className="ad-demand-item">
                <div><p className="ad-vendor-name">{l.eventType}</p><p className="ad-vendor-meta">{l.customerName} · {l.city}</p></div>
                <span className={`ad-badge ${leadTone(l.status)}`}>{l.status}</span>
              </article>) : <div className="ad-empty">No recent enquiries.</div>}
            </div>
          </section>
        </div>

        <section className="ad-panel">
          <div className="ad-panel-head"><div><h2 className="ad-panel-title">Recent customers</h2><p className="ad-panel-sub">Latest signups with quick actions.</p></div></div>
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Customer ID</th><th>Name</th><th>City</th><th>Mobile</th><th>Status</th><th>Registered</th><th>Action</th></tr></thead>
              <tbody>
                {recent.map((c) => (
                  <tr key={c.customerId}>
                    <td><span className="vm-ref" style={{ cursor: "default" }}>{c.customerId}</span></td>
                    <td><p className="ad-vendor-name" style={{ margin: 0 }}>{c.name}</p></td>
                    <td>{c.city}</td>
                    <td><span className={`ad-badge ${verifyBadge(c.mobileVerified)}`}>{verifyLabel(c.mobileVerified)}</span></td>
                    <td><span className={`ad-badge ${statusBadge(c.accountStatus)}`}>{c.accountStatus}</span></td>
                    <td>{fmtDate(c.registrationDate)}</td>
                    <td><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(c.customerId)}><Eye size={14} /> View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {renderProfile()}
      </>
    );
  }

  if (activeSub === "Demand Insights") {
    const cityDemand = Object.values(leads.reduce((acc, l) => {
      const key = l.city || "Unknown";
      acc[key] = acc[key] || { city: key, leads: 0, converted: 0, open: 0 };
      acc[key].leads += 1;
      if (l.status === "Converted") acc[key].converted += 1;
      if (["New", "Pending", "Assigned", "Follow-up Required", "Contacted"].includes(l.status)) acc[key].open += 1;
      return acc;
    }, {})).sort((a, b) => b.leads - a.leads);
    const categoryDemand = Object.values(leads.reduce((acc, l) => {
      const key = l.selectedCategory || "Other";
      acc[key] = acc[key] || { category: key, leads: 0, converted: 0 };
      acc[key].leads += 1;
      if (l.status === "Converted") acc[key].converted += 1;
      return acc;
    }, {})).sort((a, b) => b.leads - a.leads);
    const topCustomers = customers.map((c) => ({ ...c, leadCount: leadsForCustomer(c).length || Number(c.enquiries || 0) })).sort((a, b) => b.leadCount - a.leadCount).slice(0, 6);
    return (
      <>
        <section className="ad-kpi-grid">
          {[
            ["Total enquiries", leads.length, Users, "is-plum", "Customer demand received"],
            ["Open enquiries", counts.pendingLeads, CheckCircle2, "is-maroon", "Need vendor response/follow-up"],
            ["Converted", leads.filter((l) => l.status === "Converted").length, UserCheck, "is-sage", "Demand turned into business"],
            ["Active customers", counts.active, Shield, "is-stone", "Potential repeat demand"],
          ].map(([label, value, Icon, tone, note]) => (
            <article className="ad-kpi" key={label}>
              <div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div>
              <p className="ad-kpi-value">{value}</p>
              <p className="ad-kpi-note">{note}</p>
            </article>
          ))}
        </section>
        <div className="ad-grid-2">
          <section className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Demand by city</h2><p className="ad-panel-sub">Where customer enquiries are coming from.</p></div></div>
            <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>City</th><th>Enquiries</th><th>Open</th><th>Converted</th></tr></thead><tbody>
              {cityDemand.map((r) => <tr key={r.city}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{r.city}</td><td>{r.leads}</td><td><span className={`ad-badge ${r.open ? "is-pending" : "is-approved"}`}>{r.open}</span></td><td><span className="ad-badge is-approved">{r.converted}</span></td></tr>)}
            </tbody></table></div>
          </section>
          <section className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Demand by service</h2><p className="ad-panel-sub">Categories customers are asking for.</p></div></div>
            <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Category</th><th>Enquiries</th><th>Converted</th></tr></thead><tbody>
              {categoryDemand.map((r) => <tr key={r.category}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{r.category}</td><td>{r.leads}</td><td><span className="ad-badge is-approved">{r.converted}</span></td></tr>)}
            </tbody></table></div>
          </section>
        </div>
        <section className="ad-panel">
          <div className="ad-panel-head"><div><h2 className="ad-panel-title">Top customers by enquiries</h2><p className="ad-panel-sub">Useful for follow-up and repeat-business support.</p></div></div>
          <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Customer ID</th><th>Name</th><th>City</th><th>Status</th><th>Enquiries</th><th>Action</th></tr></thead><tbody>
            {topCustomers.map((c) => <tr key={c.customerId}><td><span className="vm-ref" style={{ cursor: "default" }}>{c.customerId}</span></td><td><p className="ad-vendor-name" style={{ margin: 0 }}>{c.name}</p></td><td>{c.city}</td><td><span className={`ad-badge ${statusBadge(c.accountStatus)}`}>{c.accountStatus}</span></td><td>{c.leadCount}</td><td><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(c.customerId)}><Eye size={14} /> View</button></td></tr>)}
          </tbody></table></div>
        </section>
        {selected && renderProfile()}
      </>
    );
  }


  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div><h2 className="ad-panel-title">All Customers</h2><p className="ad-panel-sub">Master customer list. Search, filter, manage status, and export from one place.</p></div>
          <div className="ad-header-tools">
            <div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, ID, phone, email, city..." aria-label="Search customers" /></div>
            <button type="button" className="ad-btn ad-btn-primary" onClick={exportCsv}><Download size={14} /> Export CSV</button>
          </div>
        </div>
        <div className="ad-panel-head" style={{ paddingTop: 14, paddingBottom: 14 }}>
          <div className="ad-filters">
            {["All", "Active", "Inactive", "Blocked"].map((s) => <button key={s} type="button" className={`ad-filter ${statusFilter === s ? "is-active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>)}
            <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="ad-filter" style={{ padding: "8px 12px" }}>{cities.map((c) => <option key={c} value={c}>{c === "All" ? "All cities" : c}</option>)}</select>
          </div>
        </div>
        {renderTable(filtered)}
      </section>


      {renderProfile()}
    </div>
  );
}
