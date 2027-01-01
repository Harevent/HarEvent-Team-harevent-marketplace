import { useState } from "react";
import { Megaphone, MousePointer, Eye, Wallet, Plus, Search, X } from "lucide-react";
import { initialCampaigns } from "../../data/workspaceActivity";
import { readDemoSetting, writeDemoSetting } from "../../services/marketplaceDemoStore";
import { Metrics, money, ReportTable, exportReport } from "./AdminInsights";

const placements = ["Category Top Slot", "Home Featured Vendor", "City Search Banner"];
const blank = () => ({ name: "", vendorId: "", placement: placements[0], budget: "", status: "Paused", duration: "", daysRemaining: 0, spent: 0, clicks: 0, impressions: 0 });

export default function AdvertiseManagement({ vendors = [] }) {
  const [campaigns, setCampaigns] = useState(() => readDemoSetting("advertising_campaigns", initialCampaigns()));
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [placement, setPlacement] = useState("All");
  const [draft, setDraft] = useState(null);
  const [notice, setNotice] = useState("");
  const vendorName = (id) => vendors.find((v) => v.vendorId === id)?.businessName || id || "Unassigned";
  const filtered = campaigns.filter((c) => (status === "All" || c.status === status) &&
    (placement === "All" || c.placement === placement) &&
    [c.name, c.placement, vendorName(c.vendorId)].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  const sum = (key) => campaigns.reduce((n, c) => n + Number(c[key] || 0), 0);
  function save(next) { setCampaigns(next); writeDemoSetting("advertising_campaigns", next); }
  function submit(e) {
    e.preventDefault();
    if (!draft.name.trim() || !draft.vendorId || !Number.isFinite(Number(draft.budget)) || Number(draft.budget) <= 0) return;
    const record = { ...draft, id: draft.id || "ad-" + Date.now(), name: draft.name.trim(), budget: Number(draft.budget) };
    save(draft.id ? campaigns.map((c) => c.id === draft.id ? record : c) : [record, ...campaigns]);
    setDraft(null); setNotice("Campaign saved in this browser.");
  }
  const headers = ["Campaign", "Vendor", "Placement", "Budget", "Spend", "Impressions", "Clicks", "Status", "Action"];
  return <div className="ad-section-stack">
    <div className="ad-workspace-intro"><span className="ad-workspace-icon"><Megaphone size={21} /></span><div><h2>Advertise Management</h2><p>Review campaign placements, spend and performance.</p></div></div>
    <p className="ad-demo-note">Campaign workspace data is saved in this browser.</p>
    <Metrics items={[["Active campaigns", campaigns.filter((c) => c.status === "Active").length, Megaphone, "Currently active"],
      ["Recorded spend", money(sum("spent")), Wallet, "Across campaigns"], ["Impressions", sum("impressions").toLocaleString("en-IN"), Eye, "Recorded displays"],
      ["Clicks", sum("clicks").toLocaleString("en-IN"), MousePointer, "Recorded interactions"]]} />
    {notice && <p className="ad-inline-notice" role="status">{notice}</p>}
    <section className="ad-panel"><div className="ad-panel-head"><div><h3 className="ad-panel-title">Campaigns</h3><p className="ad-panel-sub">Manage website advertising placements.</p></div>
      <button className="ad-btn ad-btn-primary" onClick={() => setDraft(blank())}><Plus size={15} /> Add campaign</button></div>
      <div className="ad-toolbar"><div className="ad-search"><Search size={15} /><input aria-label="Search campaigns" placeholder="Search campaigns or vendors" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <select className="ad-filter" aria-label="Campaign status" value={status} onChange={(e) => setStatus(e.target.value)}>{["All", "Active", "Paused", "Ended"].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="ad-filter" aria-label="Placement" value={placement} onChange={(e) => setPlacement(e.target.value)}>{["All", ...placements].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="ad-btn ad-btn-ghost" onClick={() => exportReport("campaigns", headers.slice(0, -1), filtered.map((c) => [c.name, vendorName(c.vendorId), c.placement, c.budget, c.spent, c.impressions, c.clicks, c.status]))}>Export CSV</button>
      </div>
      <ReportTable headers={headers} resetKey={JSON.stringify([query, status, placement])} rows={filtered.map((c) => [
        c.name, vendorName(c.vendorId), c.placement, money(c.budget), money(c.spent), c.impressions, c.clicks,
        <span className={"ad-badge " + (c.status === "Active" ? "is-approved" : "is-pending")}>{c.status}</span>,
        <button className="ad-btn ad-btn-ghost" onClick={() => setDraft({ ...c })}>Edit</button>
      ])} />
    </section>
    {draft && <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label="Campaign details">
      <button className="vm-modal-backdrop" aria-label="Close" onClick={() => setDraft(null)} />
      <form className="vm-modal ad-workspace-form" onSubmit={submit}><div className="ad-panel-head"><h3>{draft.id ? "Edit campaign" : "Add campaign"}</h3><button type="button" className="ad-icon-action" onClick={() => setDraft(null)} aria-label="Close"><X size={16} /></button></div>
        <div className="insight-form-grid">
          <label>Campaign name<input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          <label>Vendor<select required value={draft.vendorId} onChange={(e) => setDraft({ ...draft, vendorId: e.target.value })}><option value="">Select vendor</option>{vendors.map((v) => <option key={v.vendorId} value={v.vendorId}>{v.businessName}</option>)}</select></label>
          <label>Placement<select value={draft.placement} onChange={(e) => setDraft({ ...draft, placement: e.target.value })}>{placements.map((p) => <option key={p}>{p}</option>)}</select></label>
          <label>Budget in ₹<input type="number" required min="1" value={draft.budget} onChange={(e) => setDraft({ ...draft, budget: e.target.value })} /></label>
          <label>Status<select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>{["Active", "Paused", "Ended"].map((s) => <option key={s}>{s}</option>)}</select></label>
        </div><div className="vm-modal-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setDraft(null)}>Cancel</button><button className="ad-btn ad-btn-primary">Save campaign</button></div>
      </form>
    </div>}
  </div>;
}