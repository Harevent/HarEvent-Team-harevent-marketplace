import { useState } from "react";
import { Download, Wallet, Clock3, CreditCard, Receipt } from "lucide-react";
import AdminPagination from "./AdminPagination";
import { getCatalog, loadSubscriptions, subscriptionStatus } from "../../services/subscriptionWorkspace";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const tone = (s) => s === "Paid" ? "is-approved" : s === "Failed" ? "is-rejected" : "is-pending";
const paymentState = (s) => s || "Unknown";

export default function PaymentFinance({ activeSub, vendors }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [plan, setPlan] = useState("All");
  const [month, setMonth] = useState("");
  const [detail, setDetail] = useState(null);
  const catalog = getCatalog();
  const subscriptions = loadSubscriptions(vendors);
  const vendorMap = new Map(vendors.map((v) => [v.vendorId, v]));
  const planName = (id) => catalog.find((p) => p.id === id)?.name || id;
  const transactions = subscriptions.flatMap((r) => (r.events || []).map((event, index) => ({
    id: `${r.id}-${index + 1}`, vendor: vendorMap.get(r.vendorId)?.businessName || r.vendorId,
    vendorId: r.vendorId, plan: planName(event.planId || r.planId), planId: event.planId || r.planId,
    date: event.date || r.purchaseDate, amount: Number(event.amount || 0),
    status: paymentState(event.paymentStatus), type: event.type, subscriptionId: r.id,
  }))).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const paid = transactions.filter((t) => t.status === "Paid");
  const sum = (list) => list.reduce((n, t) => n + t.amount, 0);
  const filtered = transactions.filter((t) =>
    (status === "All" || t.status === status) && (plan === "All" || t.planId === plan) &&
    (!month || t.date?.startsWith(month)) &&
    [t.id, t.vendor, t.vendorId, t.plan, t.type].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const monthly = Object.entries(paid.reduce((acc, t) => {
    const key = t.date?.slice(0, 7) || "Unknown";
    acc[key] = (acc[key] || 0) + t.amount; return acc;
  }, {})).sort(([a], [b]) => b.localeCompare(a));
  function exportCsv() {
    const escape = (v) => {
      const s = String(v ?? "");
      return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"';
    };
    const csv = [["Reference", "Vendor", "Plan", "Date", "Type", "Amount INR", "Status"],
      ...filtered.map((t) => [t.id, t.vendor, t.plan, t.date, t.type, t.amount, t.status])]
      .map((r) => r.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "finance-transactions.csv"; a.click();
    URL.revokeObjectURL(url);
  }
  function table(list) {
    return <AdminPagination items={list} resetKey={JSON.stringify([query, status, plan, month])}>{(items) =>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Reference</th><th>Vendor</th><th>Plan</th><th>Date</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{items.length ? items.map((t) => <tr key={t.id}><td>{t.id}</td><td>{t.vendor}</td><td>{t.plan}</td><td>{t.date || "—"}</td><td>{money(t.amount)}</td><td><span className={`ad-badge ${tone(t.status)}`}>{t.status}</span></td><td><button className="ad-btn ad-btn-ghost" onClick={() => setDetail(t)}>View</button></td></tr>)
        : <tr><td colSpan={7}><div className="ad-empty">No matching transactions.</div></td></tr>}</tbody></table></div>
    }</AdminPagination>;
  }
  return <div className="ad-section-stack">
    <div className="ad-workspace-intro"><span className="ad-workspace-icon"><Wallet size={21} /></span><div><h2>Payment & Finance</h2><p>Review subscription payment records and financial summaries.</p></div></div>
    <p className="ad-demo-note">Demo payment records from the subscription workspace. Payment verification and tax invoices are not connected.</p>
    {activeSub === "Finance Overview" && <>
      <section className="ad-kpi-grid">{[
        ["Recorded paid amount", money(sum(paid)), Wallet], ["Pending amount", money(sum(transactions.filter((t) => t.status === "Pending"))), Clock3],
        ["Paid transactions", paid.length, CreditCard], ["Failed transactions", transactions.filter((t) => t.status === "Failed").length, Receipt],
      ].map(([label, value, Icon]) => <article className="ad-kpi" key={label}><div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className="ad-kpi-icon is-sage"><Icon size={18} /></span></div><p className="ad-kpi-value">{value}</p><p className="ad-kpi-note">Subscription records</p></article>)}</section>
      <section className="ad-panel"><div className="ad-panel-head"><div><h3 className="ad-panel-title">Recent transactions</h3><p className="ad-panel-sub">Latest recorded subscription activity.</p></div></div>{table(transactions.slice(0, 6))}</section>
    </>}
    {activeSub === "Transactions" && <section className="ad-panel">
      <div className="ad-panel-head"><div><h3 className="ad-panel-title">{activeSub}</h3><p className="ad-panel-sub">Purchase, renewal and plan change records.</p></div><button className="ad-btn ad-btn-ghost" onClick={exportCsv}><Download size={15} /> Export CSV</button></div>
      <div className="ad-toolbar"><div className="ad-search"><input aria-label="Search transactions" placeholder="Search vendor or reference..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <select className="ad-filter" aria-label="Payment status" value={status} onChange={(e) => setStatus(e.target.value)}>{["All", "Paid", "Pending", "Failed", "Not required"].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="ad-filter" aria-label="Plan" value={plan} onChange={(e) => setPlan(e.target.value)}><option value="All">All plans</option>{catalog.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <input className="ad-filter" type="month" aria-label="Transaction month" value={month} onChange={(e) => setMonth(e.target.value)} />
        <span className="ad-vendor-meta">{filtered.length} records</span></div>
      {table(filtered)}
    </section>}
    {activeSub === "Subscription Payments" && <section className="ad-panel">
      <div className="ad-panel-head"><div><h3 className="ad-panel-title">Subscription Payments</h3><p className="ad-panel-sub">Current payment position for each vendor subscription.</p></div></div>
      <div className="ad-toolbar"><div className="ad-search"><input aria-label="Search subscription payments" placeholder="Search vendor or plan..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <select className="ad-filter" aria-label="Subscription payment status" value={status} onChange={(e) => setStatus(e.target.value)}>{["All", "Paid", "Pending", "Failed", "Not required"].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="ad-filter" aria-label="Subscription plan" value={plan} onChange={(e) => setPlan(e.target.value)}><option value="All">All plans</option>{catalog.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </div>
      {(() => {
        const list = subscriptions.filter((r) => (status === "All" || r.paymentStatus === status) &&
          (plan === "All" || r.planId === plan) &&
          [r.vendorId, vendorMap.get(r.vendorId)?.businessName, planName(r.planId)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
        return <AdminPagination items={list} resetKey={JSON.stringify([query, status, plan])}>{(items) =>
          <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Vendor</th><th>Plan</th><th>Amount</th><th>Expiry</th><th>Subscription</th><th>Payment</th><th>History</th></tr></thead>
            <tbody>{items.length ? items.map((r) => <tr key={r.id}><td>{vendorMap.get(r.vendorId)?.businessName || r.vendorId}</td><td>{planName(r.planId)}</td><td>{money(r.amount)}</td><td>{r.expiryDate || "No expiry"}</td><td>{subscriptionStatus(r)}</td><td><span className={`ad-badge ${tone(r.paymentStatus)}`}>{r.paymentStatus}</span></td>
              <td><button className="ad-btn ad-btn-ghost" onClick={() => setDetail({ id: r.id, vendor: vendorMap.get(r.vendorId)?.businessName || r.vendorId, plan: planName(r.planId), date: r.purchaseDate, type: "Subscription", amount: r.amount, status: r.paymentStatus, events: r.events || [] })}>View</button></td></tr>)
              : <tr><td colSpan={7}>No matching subscriptions.</td></tr>}</tbody></table></div>
        }</AdminPagination>;
      })()}
    </section>}
    {activeSub === "Reports & Tax" && <>
      <section className="ad-panel"><div className="ad-panel-head"><div><h3 className="ad-panel-title">Monthly recorded revenue</h3><p className="ad-panel-sub">Paid subscription events only.</p></div></div>
        <div className="ad-permission-list">{monthly.length ? monthly.map(([m, n]) => <div key={m}><span>{m}</span><strong>{money(n)}</strong></div>) : <p className="ad-empty">No paid records.</p>}</div></section>
      <section className="ad-panel"><div className="ad-panel-head"><h3 className="ad-panel-title">Revenue by plan</h3></div><div className="ad-permission-list">{catalog.map((p) => <div key={p.id}><span>{p.name}</span><strong>{money(sum(paid.filter((t) => t.planId === p.id)))}</strong></div>)}</div></section>
      <p className="ad-demo-note">Tax reporting requires invoice and tax records. No tax amounts are available in this workspace.</p>
      <button className="ad-btn ad-btn-ghost" onClick={exportCsv}><Download size={15} /> Export transaction report</button>
    </>}
    {detail && <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label="Transaction details"><button className="vm-modal-backdrop" aria-label="Close" onClick={() => setDetail(null)} /><div className="vm-modal ad-workspace-form"><h3>Transaction details</h3><div className="ad-permission-list">
      {[["Reference", detail.id], ["Vendor", detail.vendor], ["Plan", detail.plan], ["Date", detail.date], ["Type", detail.type], ["Amount", money(detail.amount)], ["Status", detail.status]].map(([k,v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>
      {detail.events?.map((event, i) => <p key={i} className="ad-vendor-meta">{event.date} · {event.type} · {money(event.amount)} · {event.paymentStatus}</p>)}
      <button className="ad-btn ad-btn-ghost" onClick={() => setDetail(null)}>Close</button></div></div>}
  </div>;
}