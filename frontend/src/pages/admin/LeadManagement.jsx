import AdminPagination from "./AdminPagination";
import { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock3, Filter, Search, Users, XCircle } from "lucide-react";

const STATUS_OPTIONS = ["New", "Pending", "Assigned", "Contacted", "Follow-up Required", "Accepted", "Converted", "Lost", "Cancelled", "Rejected"];
const badge = (s) => (["Converted", "Accepted", "Contacted"].includes(s) ? "is-approved" : ["Lost", "Cancelled", "Rejected"].includes(s) ? "is-rejected" : "is-pending");

export default function LeadManagement({ activeSub, leads, setLeads, vendors, assignments, setAssignments }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.id || null);
  const [assignLeadIds, setAssignLeadIds] = useState([]);
  const [assignVendorIds, setAssignVendorIds] = useState([]);
  const [manualLead, setManualLead] = useState(leads[0]?.id || "");
  const [manualVendor, setManualVendor] = useState(vendors[0]?.vendorId || "");
  const [priorityDraft, setPriorityDraft] = useState({});


  const selectedLead = leads.find((l) => l.id === selectedLeadId) || leads[0] || null;
  const cities = useMemo(() => ["All", ...Array.from(new Set(leads.map((l) => l.city)))], [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      const matchQ = !q || [l.id, l.customerName, l.phone, l.email, l.eventType, l.city, l.selectedCategory, l.status].join(" ").toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || l.status === statusFilter;
      const matchCity = cityFilter === "All" || l.city === cityFilter;
      return matchQ && matchStatus && matchCity;
    });
  }, [leads, query, statusFilter, cityFilter]);

  const counts = useMemo(() => ({
    total: leads.length,
    new: leads.filter((l) => l.status === "New").length,
    pending: leads.filter((l) => ["Pending", "Assigned", "Follow-up Required"].includes(l.status)).length,
    rejected: leads.filter((l) => l.status === "Rejected").length,
    accepted: leads.filter((l) => l.status === "Accepted").length,
    converted: leads.filter((l) => l.status === "Converted").length,
  }), [leads]);

  function updateLead(id, changes) { setLeads((prev) => prev.map((l) => l.id === id ? { ...l, ...changes } : l)); }
  function toggle(setter, arr, value) { setter(arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value]); }

  function assignPairs(leadIds, vendorIds, mode) {
    if (!leadIds.length || !vendorIds.length) return;
    const newAssignments = [];
    const vendorMap = Object.fromEntries(vendors.map((v) => [v.vendorId, `${v.vendorId} ${v.businessName}`]));
    setLeads((prev) => prev.map((l) => {
      if (!leadIds.includes(l.id)) return l;
      const add = vendorIds.map((id) => vendorMap[id]).filter(Boolean);
      const merged = Array.from(new Set([...(l.assignedVendors || []), ...add]));
      return { ...l, assignedVendors: merged, status: l.status === "New" || l.status === "Pending" ? "Assigned" : l.status };
    }));
    leadIds.forEach((leadId) => {
      const lead = leads.find((l) => l.id === leadId);
      vendorIds.forEach((vendorId) => {
        const vendor = vendors.find((v) => v.vendorId === vendorId);
        if (!lead || !vendor) return;
        newAssignments.push({ id: `la-${Date.now()}-${leadId}-${vendorId}-${Math.random().toString(36).slice(2,6)}`, leadId, leadName: `${lead.eventType} - ${lead.customerName}`, vendorId, vendorName: vendor.businessName, assignedBy: "Admin", assignedAt: new Date().toLocaleString("en-IN"), mode });
      });
    });
    setAssignments((prev) => [...newAssignments, ...prev]);
  }

  function renderLeadTable(list, options = {}) {
    return <AdminPagination items={list} resetKey={JSON.stringify([query, statusFilter, cityFilter, activeSub])}>
      {(pageItems) => renderLeadRows(pageItems, options)}
    </AdminPagination>;
  }
  function renderLeadRows(list, { showAssign = false } = {}) {
    return (
    <div className="ad-table-wrap"><table className="ad-table"><thead><tr>{showAssign && <th>Select</th>}<th>Lead</th><th>Event</th><th>City</th><th>Date</th><th>Status</th><th>Priority</th><th>Assigned Vendors</th></tr></thead><tbody>
      {list.length === 0 ? <tr><td colSpan={showAssign ? 8 : 7}><div className="ad-empty">No leads found.</div></td></tr> : list.map((l) => (
        <tr key={l.id} onClick={() => setSelectedLeadId(l.id)} style={{ cursor: "pointer", background: selectedLeadId === l.id ? "#fcf8f8" : undefined }}>
          {showAssign && <td><input type="checkbox" checked={assignLeadIds.includes(l.id)} onChange={() => toggle(setAssignLeadIds, assignLeadIds, l.id)} onClick={(e) => e.stopPropagation()} /></td>}
          <td><div><p className="ad-vendor-name">{l.customerName}</p><p className="ad-vendor-meta">{l.id} · +91 {l.phone}</p></div></td>
          <td>{l.eventType}</td><td>{l.city}</td><td>{l.eventDate}</td>
          <td><span className={`ad-badge ${badge(l.status)}`}>{l.status}</span></td>
          <td><span className={`ad-badge ${l.priority === "High" ? "is-rejected" : l.priority === "Medium" ? "is-pending" : "is-approved"}`}>{l.priority}</span></td>
          <td style={{ color: "#615555", fontSize: 12 }}>{(l.assignedVendors || []).length ? l.assignedVendors.join(", ") : "Not assigned"}</td>
        </tr>
      ))}
    </tbody></table></div>
    );
  }

  function renderLeadDetails() {
    if (!selectedLead) return null;
    return (
    <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Lead Details</h2><p className="ad-panel-sub">Complete enquiry information, assignments and vendor responses.</p></div><span className={`ad-badge ${badge(selectedLead.status)}`}>{selectedLead.status}</span></div>
      <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {[ ["Lead ID", selectedLead.id], ["Customer Name", selectedLead.customerName], ["Phone", `+91 ${selectedLead.phone}`], ["Email", selectedLead.email], ["Event Type", selectedLead.eventType], ["Event Date", selectedLead.eventDate], ["Selected Category", selectedLead.selectedCategory], ["Selected City", selectedLead.selectedCity], ["Guests", selectedLead.guests], ["Budget", selectedLead.budget], ["Preferred Vendor", selectedLead.preferredVendor || "—"], ["Received At", selectedLead.receivedAt], ["Priority", selectedLead.priority] ].map(([k, v]) => (<div key={k}><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>{k}</p><p style={{ margin: "6px 0 0", fontSize: 14, color: "#2c0b1e", fontWeight: 500 }}>{v}</p></div>))}
        <div style={{ gridColumn: "1 / -1" }}><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>Customer Message</p><p style={{ margin: "6px 0 0", fontSize: 14, color: "#3f3a39", lineHeight: 1.7 }}>{selectedLead.message}</p></div>
        <div><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>Assigned Vendors</p><div style={{ marginTop: 8, display: "grid", gap: 6 }}>{(selectedLead.assignedVendors || []).length ? selectedLead.assignedVendors.map((v) => <span key={v} className="ad-badge is-approved" style={{ width: "fit-content" }}>{v}</span>) : <span style={{ fontSize: 13, color: "#7a7875" }}>No vendors assigned.</span>}</div></div>
        <div><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>Vendor Responses</p><div style={{ marginTop: 8, display: "grid", gap: 8 }}>{(selectedLead.vendorResponses || []).length ? selectedLead.vendorResponses.map((r, i) => <div key={i} style={{ fontSize: 13, color: "#3f3a39" }}><strong style={{ color: "#2c0b1e" }}>{r.vendor}:</strong> {r.response} <span style={{ color: "#828d85" }}>({r.at})</span></div>) : <span style={{ fontSize: 13, color: "#7a7875" }}>No responses yet.</span>}</div></div>
      </div>
    </section>
    );
  }

  if (activeSub === "Lead Dashboard") {
    return (<>
      <section className="ad-kpi-grid">
        {[ ["Total Leads", counts.total, Users, "is-plum", "All enquiries generated"], ["New Leads", counts.new, Clock3, "is-maroon", "Recently received"], ["Pending Leads", counts.pending, Filter, "is-stone", "Awaiting action/follow-up"], ["Accepted Leads", counts.accepted, CheckCircle2, "is-sage", "Accepted for processing"], ["Rejected Leads", counts.rejected, XCircle, "is-maroon", "Rejected enquiries"], ["Converted", counts.converted, Calendar, "is-sage", "Converted to business"] ].map(([label, value, Icon, tone, note]) => (
          <article className="ad-kpi" key={label}><div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div><p className="ad-kpi-value">{value}</p><p className="ad-kpi-note">{note}</p></article>
        ))}
      </section>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Recent leads</h2><p className="ad-panel-sub">Latest customer enquiries.</p></div></div>{renderLeadTable([...leads].sort((a,b)=> (b.receivedAt||"").localeCompare(a.receivedAt||"")).slice(0,6))}</section>
    </>);
  }

  const isAssignmentView = ["Lead Assignment", "Multiple Vendors – Multiple Leads", "Multiple Leads – Multiple Vendors", "Manual Vendor Assignment"].includes(activeSub);
  if (isAssignmentView) {
    return (<div style={{ display: "grid", gap: 20 }}>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">{activeSub}</h2><p className="ad-panel-sub">Select leads and vendors, then assign. Assignments update lead status and history.</p></div></div>
        <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          <div><p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: "#2c0b1e" }}>Select Leads</p><div style={{ display: "grid", gap: 8, maxHeight: 260, overflow: "auto", paddingRight: 4 }}>{leads.map((l) => <label key={l.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "#3f3a39" }}><input type="checkbox" checked={assignLeadIds.includes(l.id)} onChange={() => toggle(setAssignLeadIds, assignLeadIds, l.id)} /><span><strong style={{ color: "#2c0b1e" }}>{l.id}</strong> — {l.customerName} ({l.eventType}, {l.city})</span></label>)}</div></div>
          <div><p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: "#2c0b1e" }}>Select Vendors</p><div style={{ display: "grid", gap: 8, maxHeight: 260, overflow: "auto", paddingRight: 4 }}>{vendors.filter((v) => v.status === "Active" || v.status === "Pending").map((v) => <label key={v.vendorId} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "#3f3a39" }}><input type="checkbox" checked={assignVendorIds.includes(v.vendorId)} onChange={() => toggle(setAssignVendorIds, assignVendorIds, v.vendorId)} /><span><strong style={{ color: "#2c0b1e" }}>{v.vendorId}</strong> — {v.businessName} ({v.category}, {v.city})</span></label>)}</div></div>
        </div>
        <div style={{ padding: "0 22px 22px", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" className="ad-btn ad-btn-primary" onClick={() => assignPairs(assignLeadIds, assignVendorIds, activeSub === "Manual Vendor Assignment" ? "Manual" : activeSub.includes("Multiple Vendors") ? "Multiple Vendors – Multiple Leads" : "Lead Assignment")}>Assign Selected</button>
          <span style={{ fontSize: 12, color: "#828d85" }}>{assignLeadIds.length} lead(s), {assignVendorIds.length} vendor(s) selected</span>
        </div>
      </section>

      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Manual single assignment</h2><p className="ad-panel-sub">Assign one lead to one vendor.</p></div></div>
        <div style={{ padding: 22, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
          <label style={{ display: "grid", gap: 6, minWidth: 260 }}><span style={{ fontSize: 12, fontWeight: 600, color: "#615555" }}>Lead</span><select value={manualLead} onChange={(e) => setManualLead(e.target.value)} style={{ height: 42, border: "1px solid #d8d9d4", borderRadius: 10, padding: "0 12px", font: "inherit" }}>{leads.map((l) => <option key={l.id} value={l.id}>{l.id} — {l.customerName}</option>)}</select></label>
          <label style={{ display: "grid", gap: 6, minWidth: 260 }}><span style={{ fontSize: 12, fontWeight: 600, color: "#615555" }}>Vendor</span><select value={manualVendor} onChange={(e) => setManualVendor(e.target.value)} style={{ height: 42, border: "1px solid #d8d9d4", borderRadius: 10, padding: "0 12px", font: "inherit" }}>{vendors.map((v) => <option key={v.vendorId} value={v.vendorId}>{v.vendorId} — {v.businessName}</option>)}</select></label>
          <button type="button" className="ad-btn ad-btn-primary" onClick={() => assignPairs([manualLead], [manualVendor], "Manual")}>Assign Lead</button>
        </div>
      </section>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Current leads</h2><p className="ad-panel-sub">Click a row to view details below.</p></div></div>{renderLeadTable(leads, { showAssign: true })}</section>
      {renderLeadDetails()}
    </div>);
  }

  if (activeSub === "Lead Assignment History") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Lead Assignment History</h2><p className="ad-panel-sub">Record of which leads were assigned to which vendors.</p></div></div>
      <AdminPagination items={assignments}>{(pageItems) => <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Assignment ID</th><th>Lead</th><th>Vendor</th><th>Mode</th><th>Assigned By</th><th>Assigned At</th></tr></thead><tbody>{assignments.length === 0 ? <tr><td colSpan={6}><div className="ad-empty">No assignments yet.</div></td></tr> : pageItems.map((a) => (<tr key={a.id}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{a.id}</td><td><span style={{ fontWeight: 600 }}>{a.leadId}</span><div style={{ fontSize: 12, color: "#7a7875" }}>{a.leadName}</div></td><td>{a.vendorId} — {a.vendorName}</td><td><span className="ad-badge is-pending">{a.mode}</span></td><td>{a.assignedBy}</td><td>{a.assignedAt}</td></tr>))}</tbody></table></div>}</AdminPagination></section>);
  }

  if (activeSub === "Lead Status Management") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Lead Status Management</h2><p className="ad-panel-sub">Update lead progress status (Assigned, Contacted, Follow-up, Converted, Lost, Cancelled etc.).</p></div></div>
      <AdminPagination items={leads}>{(pageItems) => <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Lead</th><th>Event</th><th>City</th><th>Current Status</th><th>Update Status</th></tr></thead><tbody>{pageItems.map((l) => (<tr key={l.id}><td><p className="ad-vendor-name">{l.id}</p><p className="ad-vendor-meta">{l.customerName}</p></td><td>{l.eventType}</td><td>{l.city}</td><td><span className={`ad-badge ${badge(l.status)}`}>{l.status}</span></td><td><select value={l.status} onChange={(e) => updateLead(l.id, { status: e.target.value })} style={{ height: 38, border: "1px solid #d8d9d4", borderRadius: 8, padding: "0 10px", font: "inherit", background: "#fff" }}>{STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}</select></td></tr>))}</tbody></table></div>}</AdminPagination></section>);
  }

  if (activeSub === "Lead Details") {
    return (<div style={{ display: "grid", gap: 20 }}>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Lead Details</h2><p className="ad-panel-sub">Select a lead to view full details.</p></div><div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads..." aria-label="Search leads" /></div></div>{renderLeadTable(filtered)}</section>
      {renderLeadDetails()}
    </div>);
  }

  if (activeSub === "Date-wise Lead Priority") {
    const sorted = [...leads].sort((a, b) => (a.eventDate || "").localeCompare(b.eventDate || ""));
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Date-wise Lead Priority</h2><p className="ad-panel-sub">Organize leads by event date and set priority (High/Medium/Low).</p></div></div>
      <AdminPagination items={sorted}>{(pageItems) => <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Event Date</th><th>Lead</th><th>Customer</th><th>City</th><th>Event</th><th>Status</th><th>Priority</th></tr></thead><tbody>{pageItems.map((l) => (<tr key={l.id}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{l.eventDate}</td><td>{l.id}</td><td>{l.customerName}</td><td>{l.city}</td><td>{l.eventType}</td><td><span className={`ad-badge ${badge(l.status)}`}>{l.status}</span></td><td><select value={priorityDraft[l.id] || l.priority} onChange={(e) => { setPriorityDraft((p) => ({ ...p, [l.id]: e.target.value })); updateLead(l.id, { priority: e.target.value }); }} style={{ height: 38, border: "1px solid #d8d9d4", borderRadius: 8, padding: "0 10px", font: "inherit", background: "#fff" }}><option>High</option><option>Medium</option><option>Low</option></select></td></tr>))}</tbody></table></div>}</AdminPagination></section>);
  }

  if (activeSub === "Lead Analytics & Reports") {
    const byCity = {};
    const byCategory = {};
    const byVendor = {};
    const byDate = {};
    leads.forEach((l) => { byCity[l.city] = (byCity[l.city] || 0) + 1; byCategory[l.selectedCategory] = (byCategory[l.selectedCategory] || 0) + 1; (l.assignedVendors || []).forEach((v) => { byVendor[v] = (byVendor[v] || 0) + 1; }); byDate[l.receivedAt] = (byDate[l.receivedAt] || 0) + 1; });
    const daily = Object.entries(byDate).sort((a,b)=>b[0].localeCompare(a[0]));
    const weekly = [["2026-W50 (Dec 8-14)", leads.filter((l)=>l.receivedAt>="2026-12-08" && l.receivedAt<="2026-12-14").length], ["2026-W51 (Dec 15-21)", leads.filter((l)=>l.receivedAt>="2026-12-15" && l.receivedAt<="2026-12-21").length]];
    const monthly = [["2026-12", leads.filter((l)=>(l.receivedAt||"").startsWith("2026-12")).length]];
    const renderBlock = (title, rows, headA, headB) => (<section className="ad-panel" key={title}><div className="ad-panel-head"><div><h2 className="ad-panel-title">{title}</h2></div></div><div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>{headA}</th><th>{headB}</th></tr></thead><tbody>{rows.map(([k,v]) => <tr key={k}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{k}</td><td>{v}</td></tr>)}</tbody></table></div></section>);
    return (<div style={{ display: "grid", gap: 20 }}>
      <div className="ad-grid-2">{renderBlock("Daily Lead Generation", daily, "Date", "Leads")}{renderBlock("Weekly / Monthly Lead Generation", [...weekly, ...monthly], "Period", "Leads")}</div>
      <div className="ad-grid-2">{renderBlock("City-wise Lead Distribution", Object.entries(byCity).sort((a,b)=>b[1]-a[1]), "City", "Leads")}{renderBlock("Event Category-wise Enquiries", Object.entries(byCategory).sort((a,b)=>b[1]-a[1]), "Category", "Enquiries")}</div>
      {renderBlock("Vendor-wise Received Leads", Object.entries(byVendor).sort((a,b)=>b[1]-a[1]).length ? Object.entries(byVendor).sort((a,b)=>b[1]-a[1]) : [["No assignments yet", 0]], "Vendor", "Leads Assigned/Received")}
    </div>);
  }

  // default lead list
  return (<div style={{ display: "grid", gap: 20 }}>
    <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">{activeSub}</h2><p className="ad-panel-sub">Manage and track customer enquiries.</p></div><div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads..." aria-label="Search leads" /></div></div></div>
      <div className="ad-panel-head" style={{ paddingTop: 14, paddingBottom: 14 }}><div className="ad-filters">{["All", ...STATUS_OPTIONS].slice(0,8).map((s) => <button key={s} type="button" className={`ad-filter ${statusFilter === s ? "is-active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>)}<select value={cityFilter} onChange={(e)=>setCityFilter(e.target.value)} className="ad-filter" style={{ padding: "8px 12px" }}>{cities.map((c)=><option key={c} value={c}>{c==="All"?"All cities":c}</option>)}</select></div></div>
      {renderLeadTable(filtered)}
    </section>
    {renderLeadDetails()}
  </div>);
}
