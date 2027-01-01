import AdminPagination from "./AdminPagination";
import { useEffect, useMemo, useState } from "react";
import { Check, CreditCard, Package, Pencil, Plus, Search, X } from "lucide-react";
import { readDemoSetting, writeDemoSetting, packagesForVendor } from "../../services/marketplaceDemoStore";
import { addPeriod, getCatalog, getCategoryPrices, loadSubscriptions, planPrice, saveCategoryPrices, saveSubscriptions, subscriptionStatus, today } from "../../services/subscriptionWorkspace";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const statusTone = (status) => status === "Active" || status === "Paid" || status === "Published" ? "is-approved" : status === "Expired" || status === "Cancelled" ? "is-rejected" : "is-pending";
const Badge = ({ value }) => <span className={`ad-badge ${statusTone(value)}`}>{value}</span>;

export default function SubscriptionPackages({ vendors, categories }) {
  const [view, setView] = useState("Overview");
  const [catalog, setCatalog] = useState(getCatalog);
  const [prices, setPrices] = useState(getCategoryPrices);
  const [records, setRecords] = useState(() => loadSubscriptions(vendors));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");
  const [pricingView, setPricingView] = useState("Plans");
  const [draft, setDraft] = useState(null);
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState("");
  const [reportPeriod, setReportPeriod] = useState("Monthly");

  useEffect(() => {
    // Initialize the demo ledger once so vendor selections and admin changes share it.
    if (!Array.isArray(readDemoSetting("subscriptions", null))) saveSubscriptions(records);
    const refresh = () => {
      setRecords(loadSubscriptions(vendors)); setCatalog(getCatalog()); setPrices(getCategoryPrices());
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener("focus", refresh); };
  }, [vendors]); // The initial ledger is saved before listening for changes.

  const byVendor = useMemo(() => new Map(vendors.map((v) => [v.vendorId, v])), [vendors]);
  const planName = (id) => catalog.find((p) => p.id === id)?.name || id;
  const rows = records.map((r) => ({ ...r, vendor: byVendor.get(r.vendorId), currentStatus: subscriptionStatus(r) }));
  const events = rows.flatMap((r) => (r.events || []).map((event) => ({ ...event, vendor: r.vendor, vendorId: r.vendorId })));
  const paid = events.filter((e) => e.paymentStatus === "Paid");
  const revenue = paid.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const count = (status) => rows.filter((r) => r.currentStatus === status).length;
  const matches = (...values) => values.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  const filtered = rows.filter((r) => matches(r.vendor?.businessName, r.vendor?.owner, r.vendorId, r.vendor?.category, planName(r.planId)) && (filter === "All" || r.currentStatus === filter) && (planFilter === "All" || r.planId === planFilter));
  const packages = vendors.flatMap((v) => packagesForVendor(v).map((p) => ({ ...p, vendor: v })));
  const filteredPackages = packages.filter((p) => matches(p.name, p.vendor.businessName, p.vendorId) && (filter === "All" || (p.published ? "Published" : "Draft") === filter));

  function switchView(v) { setView(v); setQuery(""); setFilter("All"); setPlanFilter("All"); setNotice(""); setDetail(null); }
  function persist(next) { setRecords(next); saveSubscriptions(next); }
  function saveDraft(e) {
    e.preventDefault();
    if (draft.kind === "plan") {
      const name = draft.name.trim();
      const features = draft.featuresText.split("\n").map((f) => f.trim()).filter(Boolean);
      if (!name || !features.length || catalog.some((p) => p.id !== draft.id && p.name.toLowerCase() === name.toLowerCase())) { setNotice("Use a unique plan name and add at least one feature."); return; }
      const rest = { ...draft };
      delete rest.kind;
      delete rest.featuresText;
      const plan = { ...rest, name, features, price: Number(rest.price) };
      const next = catalog.some((p) => p.id === plan.id) ? catalog.map((p) => p.id === plan.id ? plan : p) : [...catalog, plan];
      setCatalog(next); writeDemoSetting("plan_catalog", next); setNotice("Plan saved.");
    } else if (draft.kind === "pricing") {
      const next = { ...prices, [draft.category]: { ...prices[draft.category], [draft.planId]: draft.price === "" ? null : Number(draft.price) } };
      setPrices(next); saveCategoryPrices(next); setNotice("Category pricing saved.");
    } else {
      const original = records.find((r) => r.id === draft.id);
      if (!original) return;
      const plan = catalog.find((p) => p.id === draft.planId);
      if (!plan) return;
      if (draft.kind === "upgrade" && catalog.findIndex((p) => p.id === plan.id) <= catalog.findIndex((p) => p.id === records.find((r) => r.id === draft.id)?.planId)) { setNotice("Select a higher plan."); return; }
      let updated = { ...original };
      if (draft.kind === "edit") {
        if (draft.expiryDate && draft.expiryDate < draft.startDate) { setNotice("Expiry must be on or after the start date."); return; }
        updated = { ...updated, amount: Number(draft.amount), purchaseDate: draft.purchaseDate, startDate: draft.startDate, expiryDate: draft.expiryDate, paymentStatus: draft.paymentStatus, status: draft.status };
        const transactionIndex = updated.events.findLastIndex((event) => ["Purchase", "Renewal", "Upgrade", "Plan change"].includes(event.type));
        if (transactionIndex >= 0) {
          updated.events = updated.events.map((event, i) => i === transactionIndex ? { ...event, amount: updated.amount, paymentStatus: updated.paymentStatus } : event);
        }
        if (draft.status === "Cancelled" && original.status !== "Cancelled") updated.events = [...updated.events, { type: "Cancellation", date: today(), amount: 0, paymentStatus: "Not required" }];
      } else {
        const date = today();
        const startDate = draft.kind === "renew" && original.expiryDate >= date ? original.expiryDate : date;
        const amount = planPrice(plan, original.category, prices);
        const paymentStatus = amount ? "Pending" : "Not required";
        updated = { ...updated, planId: plan.id, amount, purchaseDate: date, startDate, expiryDate: plan.period === "none" ? "" : addPeriod(startDate, plan.period), status: "Active", paymentStatus,
          events: [...(original.events || []), { type: draft.kind === "renew" ? "Renewal" : "Upgrade", planId: plan.id, date, amount, paymentStatus }] };
      }
      persist(records.map((r) => r.id === updated.id ? updated : r)); setNotice("Subscription updated.");
    }
    setDraft(null);
  }
  function openPlan(plan) {
    setDraft(plan ? { ...plan, kind: "plan", featuresText: plan.features.join("\n") } : {
      kind: "plan", id: `plan-${Date.now()}`, name: "", badge: "CUSTOM", price: 0, period: "yearly", active: true, featuresText: "",
    });
  }
  function openAction(r, kind) {
    setDetail(null); setNotice("");
    setDraft({ ...r, kind, status: r.status || "Active" });
  }
  const categoryNames = [...new Set([...categories.map((c) => c.name), ...vendors.map((v) => v.category).filter(Boolean)])];
  const packageCounts = catalog.map((p) => ({ name: p.name, count: rows.filter((r) => r.planId === p.id && r.currentStatus === "Active").length }));
  const popular = [...packageCounts].sort((a, b) => b.count - a.count)[0];
  const groupRevenue = (getKey) => Object.entries(paid.reduce((acc, e) => {
    const key = getKey(e) || "Unknown"; acc[key] = (acc[key] || 0) + Number(e.amount || 0); return acc;
  }, {})).sort((a, b) => b[1] - a[1]);
  const categoryCounts = Object.entries(rows.reduce((acc, r) => {
    const key = r.vendor?.category || "Unknown"; acc[key] = (acc[key] || 0) + 1; return acc;
  }, {})).sort((a, b) => b[1] - a[1]);
  const renewalRate = rows.length ? Math.round(rows.filter((r) => r.events?.some((e) => e.type === "Renewal")).length / rows.length * 100) : 0;
  const cancellationRate = rows.length ? Math.round(count("Cancelled") / rows.length * 100) : 0;

  function reportList(title, items, format = (n) => n) {
    return <section className="ad-panel"><div className="ad-panel-head"><h3 className="ad-panel-title">{title}</h3></div>
      <div className="ad-permission-list">{items.length ? items.map(([label, value]) => <div key={label}><span>{label}</span><strong>{format(value)}</strong></div>) : <p className="ad-empty">No data available.</p>}</div>
    </section>;
  }

  return <div className="ad-section-stack">
    <div className="ad-workspace-intro"><span className="ad-workspace-icon"><CreditCard size={21} /></span><div><h2>Subscriptions & Packages</h2><p>Manage vendor memberships, pricing and subscription activity.</p></div></div>
    <div className="ad-workspace-tabs" role="tablist" aria-label="Subscription workspace">
      {["Overview", "Plans & Pricing", "Vendor Subscriptions", "Reports", "Vendor Packages"].map((v) => <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? "is-active" : ""} onClick={() => switchView(v)}>{v}</button>)}
    </div>
    <p className="ad-demo-note">Demo workspace. Subscription transactions and prices are sample data stored in this browser.</p>
    {notice && <p className="ad-inline-notice" role="status">{notice}</p>}
    {view === "Overview" && <>
      <div className="ad-summary-grid">{[["Total subscriptions", rows.length], ["Active", count("Active")], ["Expired", count("Expired")], ["Revenue received", money(revenue)]].map(([label, value]) => <article className="ad-panel ad-plan-card" key={label}><p className="ad-vendor-meta">{label}</p><p className="ad-plan-price">{value}</p></article>)}</div>
      {reportList("Active subscribers by plan", packageCounts.map((p) => [p.name, p.count]))}
      <button className="ad-btn ad-btn-ghost" onClick={() => switchView("Vendor Subscriptions")}>Manage vendor subscriptions</button>
    </>}
    {view === "Plans & Pricing" && <>
      <div className="ad-filters">{["Plans", "Category pricing"].map((v) => <button key={v} className={pricingView === v ? "ad-filter is-active" : "ad-filter"} onClick={() => setPricingView(v)}>{v}</button>)}</div>
      {pricingView === "Plans" ? <>
        <button className="ad-btn ad-btn-primary ad-start-button" onClick={() => openPlan(null)}><Plus size={15} /> Create plan</button>
        <div className="ad-plan-grid">{catalog.map((p) => <article className="ad-panel ad-plan-card" key={p.id}>
          <div className="ad-plan-head"><span className="ad-workspace-icon"><CreditCard size={18} /></span><Badge value={p.active ? "Active" : "Inactive"} /></div>
          <h3>{p.name}</h3><p className="ad-plan-price">{money(p.price)} <small>{p.period === "none" ? "" : `/ ${p.period === "yearly" ? "year" : "month"}`}</small></p>
          <p className="ad-vendor-meta">{rows.filter((r) => r.planId === p.id && r.currentStatus === "Active").length} active subscribers</p>
          <ul className="ad-feature-list">{p.features.slice(0, 4).map((f, i) => <li key={i}><Check size={15} />{f}</li>)}</ul>
          {p.features.length > 4 && <details><summary>All features</summary><ul className="ad-feature-list">{p.features.slice(4).map((f, i) => <li key={i}><Check size={15} />{f}</li>)}</ul></details>}
          <button className="ad-btn ad-btn-ghost" onClick={() => openPlan(p)}><Pencil size={14} /> Edit plan</button>
        </article>)}</div>
      </> : <section className="ad-panel"><div className="ad-panel-head"><div><h3 className="ad-panel-title">Category pricing</h3><p className="ad-panel-sub">Set a price for a category and plan. Leave blank to use the plan price.</p></div></div>
        <div className="ad-pricing-grid">{categoryNames.map((category) => <article className="ad-pricing-card" key={category}>
          <h4>{category}</h4>
          {catalog.map((p) => <div className="ad-price-row" key={p.id}>
            <div><p className="ad-vendor-name">{p.name}</p><p className="ad-vendor-meta">{money(planPrice(p, category, prices))} · {prices[category]?.[p.id] == null ? "Default" : "Custom"}</p></div>
            <button className="ad-icon-action" aria-label={`Edit ${category} ${p.name} price`} onClick={() => setDraft({ kind: "pricing", category, planId: p.id, price: prices[category]?.[p.id] ?? "" })}><Pencil size={14} /></button>
          </div>)}
        </article>)}</div>
      </section>}
    </>}
    {view === "Vendor Subscriptions" && <section className="ad-panel">
      <div className="ad-toolbar"><div className="ad-search"><Search size={16} /><input aria-label="Search subscriptions" placeholder="Search vendor or plan..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <select className="ad-filter" aria-label="Subscription status" value={filter} onChange={(e) => setFilter(e.target.value)}>{["All", "Active", "Expired", "Pending", "Cancelled"].map((s) => <option key={s} value={s}>{s === "All" ? "All statuses" : s}</option>)}</select>
        <select className="ad-filter" aria-label="Subscription package" value={planFilter} onChange={(e) => setPlanFilter(e.target.value)}>
          <option value="All">All packages</option>
          {catalog.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <span className="ad-vendor-meta" role="status">{filtered.length} matching {filtered.length === 1 ? "subscription" : "subscriptions"}</span>
      </div>
      <AdminPagination items={filtered} resetKey={JSON.stringify([query, filter, planFilter, view])}>{(pageItems, start) => filtered.length ? pageItems.map((r, index) => <article className="ad-review-item" key={r.id}>
        <span className="ad-list-number" aria-label={`Row ${start + index + 1}`}>{start + index + 1}</span>
        <div className="ad-review-copy">
          <p className="ad-vendor-name">{r.vendor?.businessName || r.vendorId}</p><p className="ad-vendor-meta">{r.vendorId} · {r.vendor?.category} · {planName(r.planId)}</p>
          <p className="ad-vendor-meta">{money(r.amount)} · {r.expiryDate ? `Expires ${r.expiryDate}` : "No expiry"} · {r.paymentStatus}</p>
        </div><Badge value={r.currentStatus} /><button className="ad-btn ad-btn-ghost" onClick={() => setDetail(r)}>View</button>
      </article>) : <div className="ad-empty">No matching subscriptions.</div>}</AdminPagination>
    </section>}
    {view === "Reports" && <>
      <div className="ad-plan-grid">{[["Renewal rate", `${renewalRate}%`], ["Cancellation rate", `${cancellationRate}%`], ["Most popular plan", popular?.count ? popular.name : "No active plans"]].map(([label, value]) => <article className="ad-panel ad-plan-card" key={label}><p className="ad-vendor-meta">{label}</p><p className="ad-plan-price">{value}</p></article>)}</div>
      <div className="ad-grid-2">{reportList("Subscribers by plan", packageCounts.map((p) => [p.name, p.count]))}{reportList("Subscriptions by category", categoryCounts)}</div>
      <div className="ad-grid-2">{reportList("Revenue by city", groupRevenue((e) => e.vendor?.city), money)}
        <section className="ad-panel"><div className="ad-panel-head"><h3 className="ad-panel-title">Revenue by period</h3><select className="ad-filter" value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)}><option>Monthly</option><option>Yearly</option></select></div>
          <div className="ad-permission-list">{groupRevenue((e) => e.date?.slice(0, reportPeriod === "Monthly" ? 7 : 4)).sort((a,b) => b[0].localeCompare(a[0])).map(([key, value]) => <div key={key}><span>{key}</span><strong>{money(value)}</strong></div>)}{!paid.length && <p className="ad-empty">No paid transactions.</p>}</div>
        </section>
      </div>
      <p className="ad-demo-note">Rates use all subscription records as the denominator. Revenue includes paid transactions only.</p>
    </>}
    {view === "Vendor Packages" && <section className="ad-panel"><div className="ad-toolbar"><div className="ad-search"><Search size={16} /><input aria-label="Search vendor packages" placeholder="Search packages..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      <select className="ad-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>{["All", "Published", "Draft"].map((s) => <option key={s}>{s}</option>)}</select></div>
      <AdminPagination items={filteredPackages} resetKey={JSON.stringify([query, filter, view])}>{(pageItems) => <>{pageItems.map((p, i) => <article className="ad-review-item" key={`${p.vendor.vendorId}-${p.id}-${i}`}><span className="ad-workspace-icon"><Package size={18} /></span><div className="ad-review-copy"><p className="ad-vendor-name">{p.name}</p><p className="ad-vendor-meta">{p.vendor.businessName} · {money(p.price)}</p></div><Badge value={p.published ? "Published" : "Draft"} /><button className="ad-btn ad-btn-ghost" onClick={() => setDetail({ ...p, packageDetail: true })}>Details</button></article>)}
      {!filteredPackages.length && <div className="ad-empty">No matching packages.</div>}</>}</AdminPagination>
    </section>}
    {detail && <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label="Details"><button className="vm-modal-backdrop" aria-label="Close" onClick={() => setDetail(null)} /><div className="vm-modal ad-workspace-form">
      <div className="ad-dialog-heading"><h3>{detail.packageDetail ? detail.name : "Subscription details"}</h3><button className="ad-icon-action" aria-label="Close" onClick={() => setDetail(null)}><X size={16} /></button></div>
      {detail.packageDetail ? <><p>{detail.vendor.businessName} · {money(detail.price)}</p><ul className="ad-feature-list">{detail.inclusions.map((f, i) => <li key={i}><Check size={15} />{f}</li>)}</ul></> : <>
        <div className="ad-permission-list">{[["Vendor", detail.vendor?.owner], ["Vendor ID", detail.vendorId], ["Business", detail.vendor?.businessName], ["Category", detail.vendor?.category], ["Plan", planName(detail.planId)], ["Amount", money(detail.amount)], ["Purchase date", detail.purchaseDate], ["Start date", detail.startDate], ["Expiry date", detail.expiryDate || "No expiry"], ["Payment", detail.paymentStatus], ["Status", detail.currentStatus]].map(([k,v]) => <div key={k}><span>{k}</span><strong>{v || "—"}</strong></div>)}</div>
        <div className="ad-actions"><button className="ad-btn ad-btn-ghost" onClick={() => openAction(detail, "edit")}>Edit</button><button className="ad-btn ad-btn-ghost" onClick={() => openAction(detail, "renew")}>Renew</button><button className="ad-btn ad-btn-primary" disabled={!catalog.some((p, i) => p.active && i > catalog.findIndex((c) => c.id === detail.planId))} onClick={() => openAction(detail, "upgrade")}>Upgrade</button></div>
      </>}
    </div></div>}
    {draft && <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label="Subscription editor"><button className="vm-modal-backdrop" aria-label="Close" onClick={() => setDraft(null)} /><form className="vm-modal ad-workspace-form" onSubmit={saveDraft}>
      <div className="ad-dialog-heading"><h3>{draft.kind === "plan" ? "Plan details" : draft.kind === "pricing" ? "Category price" : `${draft.kind[0].toUpperCase()}${draft.kind.slice(1)} subscription`}</h3><button type="button" className="ad-icon-action" aria-label="Close" onClick={() => setDraft(null)}><X size={16} /></button></div>
      {draft.kind === "plan" ? <>
        <label>Name<input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
        <label>Price in INR<input required type="number" min="0" step=".01" disabled={draft.id === "Basic"} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
        <label>Billing period<select disabled={draft.id === "Basic"} value={draft.period} onChange={(e) => setDraft({ ...draft, period: e.target.value })}><option value="none">None</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label>
        <label>Features, one per line<textarea required rows={5} value={draft.featuresText} onChange={(e) => setDraft({ ...draft, featuresText: e.target.value })} /></label>
        <label className="ad-check-label"><input type="checkbox" disabled={draft.id === "Basic"} checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Available to vendors</label>
      </> : draft.kind === "pricing" ? <>
        <p>{draft.category} · {planName(draft.planId)}</p><label>Price in INR<input type="number" min="0" step=".01" placeholder="Use default price" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
      </> : draft.kind === "edit" ? <>
        <label>Purchase date<input required type="date" value={draft.purchaseDate} onChange={(e) => setDraft({ ...draft, purchaseDate: e.target.value })} /></label>
        <label>Amount in INR<input required type="number" min="0" step=".01" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} /></label>
        <label>Start date<input required type="date" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} /></label>
        <label>Expiry date<input type="date" value={draft.expiryDate} onChange={(e) => setDraft({ ...draft, expiryDate: e.target.value })} /></label>
        <label>Payment status<select value={draft.paymentStatus} onChange={(e) => setDraft({ ...draft, paymentStatus: e.target.value })}>{["Paid", "Pending", "Failed", "Not required"].map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Subscription status<select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}><option value="Active">Active</option><option value="Cancelled">Cancelled</option></select></label>
      </> : <>
        <p>{byVendor.get(draft.vendorId)?.businessName} · {planName(draft.planId)}</p>
        {draft.kind === "upgrade" && <label>New plan<select required value={draft.planId === records.find((r) => r.id === draft.id)?.planId ? "" : draft.planId} onChange={(e) => setDraft({ ...draft, planId: e.target.value })}><option value="">Select a plan</option>{catalog.filter((p, i) => p.active && i > catalog.findIndex((current) => current.id === records.find((r) => r.id === draft.id)?.planId)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
        <p>Amount: {money(planPrice(catalog.find((p) => p.id === draft.planId), draft.category, prices))}</p>
        <p className="ad-vendor-meta">Paid plans start with payment pending until payment is recorded.</p>
      </>}
      {notice && <p role="alert">{notice}</p>}
      <div className="ad-dialog-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setDraft(null)}>Cancel</button><button className="ad-btn ad-btn-primary">Save changes</button></div>
    </form></div>}
  </div>;
}