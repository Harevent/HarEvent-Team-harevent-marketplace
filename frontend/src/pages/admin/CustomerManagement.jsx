import AdminDateFilter, { useAdminDateRange } from "./AdminDateFilter";
import AdminPagination from "./AdminPagination";
import { useEffect, useMemo, useState } from "react";
import {
  getAdminCustomerById,
  getAdminCustomers,
  mapAdminCustomer,
  updateAdminCustomerStatus,
} from "../../services/adminCustomerService";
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

export default function CustomerManagement(props) {
  const range = useAdminDateRange();
  const { leads = [], activeSub } = props;

  const [mongoCustomers, setMongoCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customersError, setCustomersError] = useState("");

  useEffect(() => {
  let cancelled = false;

  const loadCustomers = async () => {
    setCustomersLoading(true);
    setCustomersError("");

    try {
      const firstResponse = await getAdminCustomers({
        page: 1,
        limit: 50,
      });

      if (!firstResponse?.success) {
        throw new Error(
          firstResponse?.message || "Failed to load customers."
        );
      }

      const allCustomers = [...(firstResponse.data || [])];
      const totalPages = Number(firstResponse.totalPages) || 1;

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await getAdminCustomers({
          page,
          limit: 50,
        });

        if (!response?.success) {
          throw new Error(
            response?.message || `Failed to load customer page ${page}.`
          );
        }

        allCustomers.push(...(response.data || []));
      }

      if (!cancelled) {
        setMongoCustomers(allCustomers.map(mapAdminCustomer));
      }
    } catch (error) {
      if (!cancelled) {
        setCustomersError(
          error.message || "Unable to load customers."
        );
      }
    } finally {
      if (!cancelled) {
        setCustomersLoading(false);
      }
    }
  };

  loadCustomers();

  return () => {
    cancelled = true;
  };
}, []);
 const filteredCustomers = mongoCustomers.filter((c) =>
  range.includes(c.registrationDate)
);
  const filteredLeads = leads.filter((l) => range.includes(l.receivedAt));
  return <>
<CustomerManagementContent
  {...props}
  dateRange={range}
  customers={filteredCustomers}
  setCustomers={setMongoCustomers}
  customersLoading={customersLoading}
  customersError={customersError}
  leads={filteredLeads}
/>
  </>;
}

function CustomerManagementContent({
  activeSub,
  onNavigate,
  customers,
  setCustomers,
  customersLoading = false,
  customersError = "",
  leads = [],
  dateRange,
}) {
  const [query, setQuery] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
const [selectedProfile, setSelectedProfile] = useState(null);
const [profileLoading, setProfileLoading] = useState(false);
const [profileError, setProfileError] = useState("");


// Fetch selected customer profile when selectedId changes
useEffect(() => {
  if (!selectedId) {
    setSelectedProfile(null);
    setProfileError("");
    return;
  }

  let cancelled = false;

  async function fetchCustomerProfile() {
    setProfileLoading(true);
    setProfileError("");
    setSelectedProfile(null);

    try {
      const response = await getAdminCustomerById(selectedId);

      if (cancelled) return;

      if (!response?.success || !response?.data) {
        throw new Error("Customer profile not found.");
      }

      setSelectedProfile(response.data);
    } catch (error) {
      if (!cancelled) {
        setProfileError(
          error.message || "Failed to load customer profile."
        );
      }
    } finally {
      if (!cancelled) {
        setProfileLoading(false);
      }
    }
  }

  fetchCustomerProfile();

  return () => {
    cancelled = true;
  };
}, [selectedId]);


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

 
async function updateCustomerStatus(id, action) {
  setStatusUpdating(true);
  setStatusError("");

  try {
    const customer = customers.find(
  (item) => item.customerId === id
);

const mongoId = customer?._id || id;

const response = await updateAdminCustomerStatus(mongoId, action);

    const backendStatus = response.data.user.accountStatus;

    const accountStatusMap = {
      active: "Active",
      suspended: "Inactive",
      disabled: "Blocked",
    };

    const displayStatus = accountStatusMap[backendStatus];

    setCustomers((prev) =>
      prev.map((customer) =>
        customer.customerId === id
          ? {
              ...customer,
              accountStatus: displayStatus,
            }
          : customer
      )
    );
  } catch (error) {
    setStatusError(
      error.message || "Failed to update customer status."
    );
  } finally {
    setStatusUpdating(false);
  }
}


  function exportCsv() {
    const header = ["Customer ID", "Name", "Mobile Number", "Email", "City", "District", "State", "Registration Date", "Mobile Verification", "Enquiries"];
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

  const profileUser = selectedProfile?.userId || {};
  const profileCustomer = selectedProfile || selected;

  const history = (selectedProfile?.enquiryHistory || []).map((enquiry) => ({
    id: enquiry.enquiryNumber || String(enquiry._id),
    eventType: enquiry.eventTypeId?.name || "—",
    city: enquiry.eventLocation || "—",
    eventDate: enquiry.eventDate,
    status: (enquiry.status || "pending").replace(/^\w/, (c) => c.toUpperCase()),
  }));

  const accountStatusMap = {
    active: "Active",
    suspended: "Inactive",
    disabled: "Blocked",
  };

  const rows = [
  [
    "Customer ID",
    profileCustomer.publicCustomerId || profileCustomer._id || selected.customerId,
  ],
  ["Name", profileUser.fullName || selected.name],
  ["Mobile Number", profileUser.phoneNumber || selected.phone],
  ["Email", profileUser.email || selected.email],
  ["City", profileCustomer.city || selected.city || "—"],
  ["District", profileCustomer.district || selected.district || "—"],
  ["State", profileCustomer.state || selected.state || "—"],
  [
    "Registration Date",
    fmtDate(profileUser.createdAt || selected.registrationDate),
  ],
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
            {profileLoading && (
  <div className="ad-empty" style={{ padding: 24 }}>
    Loading customer profile...
  </div>
)}

{profileError && (
  <div
    className="ad-empty"
    style={{ padding: 24, color: "#dc2626" }}
  >
    {profileError}
  </div>
)}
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
                   {history.length > 0 ? (
  history.map((l) => (
    <tr key={l.id}>
      <td>
        <span className="vm-ref" style={{ cursor: "default" }}>
          {l.id}
        </span>
      </td>
      <td>{l.eventType}</td>
      <td>{l.city}</td>
      <td>{fmtDate(l.eventDate)}</td>
      <td>
        <span className={`ad-badge ${leadTone(l.status)}`}>
          {l.status}
        </span>
      </td>
    </tr>
  ))
) : (
  <tr>
    <td colSpan={5} className="text-center">
      No enquiry history found.
    </td>
  </tr>
)}
                  </tbody></table></div>
                )}
              </div>
            </section>

            {statusError && (
  <p style={{ color: "#dc2626", padding: "0 22px" }}>
    {statusError}
  </p>
)}
        
<div className="vm-drawer-foot">
  <button
    type="button"
    className="ad-btn ad-btn-approve"
    disabled={statusUpdating}
    onClick={() =>
      updateCustomerStatus(selected.customerId, "activate")
    }
  >
    Activate
  </button>

  <button
    type="button"
    className="ad-btn ad-btn-ghost"
    disabled={statusUpdating}
    onClick={() =>
      updateCustomerStatus(selected.customerId, "deactivate")
    }
  >
    Deactivate
  </button>

  <button
    type="button"
    className="ad-btn ad-btn-reject"
    disabled={statusUpdating}
    onClick={() =>
      updateCustomerStatus(selected.customerId, "block")
    }
  >
    Block
  </button>
</div>
</div>

        </aside>
      </div>
    );
  }

if (activeSub === "Overview") {
    if (customersLoading) {
      return (
        <section className="ad-panel">
          <div className="ad-empty" style={{ padding: 40 }}>
            Loading customer dashboard data...
          </div>
        </section>
      );
    }

    if (customersError) {
      return (
        <section className="ad-panel">
          <div
            className="ad-empty"
            style={{ padding: 40, color: "#dc2626" }}
          >
            {customersError}
          </div>
        </section>
      );
    }

    const recent = [...customers].sort((a, b) =>
      String(b.registrationDate).localeCompare(String(a.registrationDate))
    ).slice(0, 6);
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
          <AdminDateFilter range={dateRange} label="Registered" />
        </div>
            {customersLoading ? (
          <div className="ad-empty" style={{ padding: 32 }}>
            Loading customers from database...
          </div>
        ) : customersError ? (
          <div
            className="ad-empty"
            style={{ padding: 32, color: "#dc2626" }}
          >
            {customersError}
          </div>
        ) : (
          renderTable(filtered)
        )}
      </section>


      {renderProfile()}
    </div>
  );
}
