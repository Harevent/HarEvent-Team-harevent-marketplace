import AdminPagination from "./AdminPagination";
import { useState } from "react";
import { Check, Pencil, Plus, Shield, Trash2, X } from "lucide-react";
import { hashDemoPassword } from "../../services/demoStaffAuth";
import { readDemoSetting, writeDemoSetting } from "../../services/marketplaceDemoStore";

const PERMISSIONS = [
  ["vendors.read", "View vendors"], ["vendors.review", "Review applications"],
  ["customers.read", "View customers"], ["customers.manage", "Manage customer accounts"],
  ["categories.read", "View categories"], ["categories.manage", "Manage categories"],
  ["leads.read", "View leads"], ["leads.manage", "Assign and manage leads"],
  ["subscriptions.read", "View subscriptions and packages"], ["subscriptions.manage", "Manage membership plans"],
  ["finance.read", "View financial reports"], ["finance.manage", "Manage payments"],
  ["roles.read", "View roles"], ["roles.manage", "Manage staff access"], ["audit.read", "View audit history"],
  ["advertising.manage", "Manage advertisements"], ["reports.read", "View reports and analytics"],
];
const all = PERMISSIONS.map(([id]) => id);
export const DEFAULT_ROLES = [
  { id: "owner", name: "Super Admin", description: "Platform owner with full access.", permissions: all, locked: true },
  { id: "reviewer", name: "Vendor Manager", description: "Manages vendor registrations, profiles, approvals, account status, KYC and documents.", permissions: ["vendors.read", "vendors.review"] },
  { id: "support", name: "Customer Manager", description: "Manages customer registrations, profiles and account status.", permissions: ["customers.read", "customers.manage"] },
  { id: "catalog", name: "Category Manager", description: "Manages event categories, vendor categories and subcategories.", permissions: ["categories.read", "categories.manage"] },
  { id: "operations", name: "Lead Manager", description: "Manages enquiries, vendor assignments and lead status.", permissions: ["leads.read", "leads.manage"] },
  { id: "subscriptions", name: "Subscription Manager", description: "Manages packages, subscriptions, renewals, upgrades and pricing.", permissions: ["subscriptions.read", "subscriptions.manage"] },
  { id: "finance", name: "Payment & Finance Manager", description: "Reviews transactions, received and pending payments, subscriptions and financial reports.", permissions: ["finance.read", "finance.manage", "subscriptions.read"] },
  { id: "advertising", name: "Advertisement Manager", description: "Manages website advertisements.", permissions: ["advertising.manage"] },
  { id: "auditor", name: "Reports & Analytics Manager", description: "Reviews vendor, customer, booking and financial reports.", permissions: ["reports.read", "finance.read", "audit.read"] },
];
export function loadRoles() {
  const saved = readDemoSetting("roles", null);
  if (!Array.isArray(saved)) return DEFAULT_ROLES;
  if (readDemoSetting("roles_version", 0) === 2) return saved;
  return [...DEFAULT_ROLES, ...saved.filter((r) => !DEFAULT_ROLES.some((d) => d.id === r.id))];
}
const DEFAULT_STAFF = [{ id: "owner-demo", name: "Workspace owner", email: "", roleId: "owner" }];

export default function AdminRoles() {
  const [roles, setRoles] = useState(loadRoles);
  const [staff, setStaff] = useState(() => readDemoSetting("staff", DEFAULT_STAFF));
  const [view, setView] = useState("Roles");
  const [selected, setSelected] = useState("owner");
  const [roleDraft, setRoleDraft] = useState(null);
  const [staffDraft, setStaffDraft] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const current = roles.find((r) => r.id === selected) || roles[0];

  function saveRoles(next) { setRoles(next); writeDemoSetting("roles", next); writeDemoSetting("roles_version", 2); }
  function saveStaff(next) { setStaff(next); writeDemoSetting("staff", next); }
  function openRole(role) {
    setError("");
    setRoleDraft(role ? { ...role, permissions: [...role.permissions] } : { id: `role-${Date.now()}`, name: "", description: "", permissions: [] });
  }
  function saveRole(e) {
    e.preventDefault();
    const name = roleDraft.name.trim();
    if (!name || roles.some((r) => r.id !== roleDraft.id && r.name.toLowerCase() === name.toLowerCase())) { setError("Enter a unique role name."); return; }
    const exists = roles.some((r) => r.id === roleDraft.id);
    saveRoles(exists ? roles.map((r) => r.id === roleDraft.id ? { ...roleDraft, name } : r) : [...roles, { ...roleDraft, name }]);
    setSelected(roleDraft.id); setRoleDraft(null); setNotice("Role saved.");
  }
  function removeRole(role) {
    if (role.locked || staff.some((s) => s.roleId === role.id)) { setNotice("Reassign staff before removing this role."); return; }
    if (!window.confirm(`Delete ${role.name}?`)) return;
    saveRoles(roles.filter((r) => r.id !== role.id)); setSelected("owner"); setNotice("Role deleted.");
  }
  async function saveAssignment(e) {
    e.preventDefault();
    const email = staffDraft.email.trim().toLowerCase();
    if (!staffDraft.name.trim() || !roles.some((r) => r.id === staffDraft.roleId)) return;
    if (staff.some((s) => s.id !== staffDraft.id && s.email?.toLowerCase() === email)) { setError("This email already has a staff assignment."); return; }
    const existing = staff.find((s) => s.id === staffDraft.id);
    if ((!existing?.credential || staffDraft.password) && (staffDraft.password || "").length < 12) { setError("Use a password with at least 12 characters."); return; }
    setSaving(true);
    try {
      const credential = staffDraft.password ? await hashDemoPassword(staffDraft.password) : existing.credential;
      const assignment = { id: staffDraft.id, name: staffDraft.name.trim(), email, roleId: staffDraft.roleId, credential, createdAt: existing?.createdAt || new Date().toISOString() };
      const next = existing ? staff.map((s) => s.id === assignment.id ? assignment : s) : [...staff, assignment];
      if (!next.some((s) => s.roleId === "owner")) { setError("Keep at least one Super Admin assignment."); return; }
      saveStaff(next); setStaffDraft(null); setNotice("Staff assignment saved.");
    } catch {
      setError("Unable to save credentials in this browser.");
    } finally { setSaving(false); }
  }
  function removeStaff(person) {
    const next = staff.filter((s) => s.id !== person.id);
    if (!next.some((s) => s.roleId === "owner")) { setNotice("Keep at least one Super Admin assignment."); return; }
    if (window.confirm(`Remove the assignment for ${person.name}?`)) { saveStaff(next); setNotice("Assignment removed."); }
  }

  return <div className="ad-section-stack">
    <div className="ad-workspace-intro"><div className="ad-workspace-icon"><Shield size={21} /></div><div><h2>Admin Roles</h2><p>Define staff responsibilities and review their permissions.</p></div></div>
    <div className="ad-workspace-tabs" role="tablist" aria-label="Role management views">{["Roles", "Staff assignments"].map((v) => <button key={v} type="button" role="tab" aria-selected={v === view} className={v === view ? "is-active" : ""} onClick={() => { setView(v); setNotice(""); }}>{v}</button>)}</div>
    <p className="ad-demo-note">Workspace preview. Role definitions and assignments are stored in this browser. Server authorization is required for live access control.</p>
    {notice && <p className="ad-inline-notice" role="status">{notice}</p>}
    {view === "Roles" ? <div className="ad-role-layout">
      <section className="ad-panel">
        <div className="ad-panel-head"><h3 className="ad-panel-title">Roles</h3><button className="ad-btn ad-btn-primary" onClick={() => openRole(null)}><Plus size={15} /> Add role</button></div>
        <div className="ad-role-list">{roles.map((r) => <button type="button" key={r.id} className={current.id === r.id ? "is-active" : ""} onClick={() => setSelected(r.id)}><span>{r.name}</span><small>{staff.filter((s) => s.roleId === r.id).length} staff</small></button>)}</div>
      </section>
      <section className="ad-panel">
        <div className="ad-panel-head"><div><h3 className="ad-panel-title">{current.name}</h3><p className="ad-panel-sub">{current.description}</p></div>
          {!current.locked && <div className="ad-actions"><button className="ad-btn ad-btn-ghost" onClick={() => openRole(current)}><Pencil size={14} /> Edit</button><button className="ad-icon-action" aria-label="Delete role" onClick={() => removeRole(current)}><Trash2 size={15} /></button></div>}
        </div>
        <div className="ad-permission-list">{PERMISSIONS.map(([id, label]) => <div key={id}><span>{label}</span>{current.permissions.includes(id) ? <span className="ad-badge is-approved"><Check size={13} /> Allowed</span> : <span className="ad-badge is-neutral">No access</span>}</div>)}</div>
      </section>
    </div> : <section className="ad-panel">
      <div className="ad-panel-head"><div><h3 className="ad-panel-title">Staff assignments</h3><p className="ad-panel-sub">Assign one role to each staff member.</p></div><button className="ad-btn ad-btn-primary" onClick={() => { setError(""); setStaffDraft({ id: `staff-${Date.now()}`, name: "", email: "", password: "", roleId: "support" }); }}><Plus size={15} /> Add staff</button></div>
      <AdminPagination items={staff}>{(pageItems) => pageItems.map((s) => <article className="ad-review-item" key={s.id}><span className="ad-initials">{s.name[0]}</span><div className="ad-review-copy"><p className="ad-vendor-name">{s.name}</p><p className="ad-vendor-meta">{s.email || "Demo owner"} · {roles.find((r) => r.id === s.roleId)?.name}</p></div><button className="ad-btn ad-btn-ghost" onClick={() => { setError(""); setStaffDraft({ id: s.id, name: s.name, email: s.email || "", roleId: s.roleId, password: "" }); }}><Pencil size={14} /> Edit</button><button className="ad-icon-action" aria-label={`Remove ${s.name}`} onClick={() => removeStaff(s)}><Trash2 size={15} /></button></article>)}</AdminPagination>
    </section>}
    {(roleDraft || staffDraft) && <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label={roleDraft ? "Edit role" : "Staff assignment"}>
      <button className="vm-modal-backdrop" aria-label="Close" onClick={() => { setRoleDraft(null); setStaffDraft(null); }} />
      <form className="vm-modal ad-workspace-form" onSubmit={roleDraft ? saveRole : saveAssignment}>
        <div className="ad-dialog-heading"><h3>{roleDraft ? "Role details" : "Staff assignment"}</h3><button type="button" className="ad-icon-action" aria-label="Close" onClick={() => { setRoleDraft(null); setStaffDraft(null); }}><X size={16} /></button></div>
        {roleDraft ? <>
          <label>Role name<input required value={roleDraft.name} onChange={(e) => setRoleDraft({ ...roleDraft, name: e.target.value })} /></label>
          <label>Description<textarea value={roleDraft.description} onChange={(e) => setRoleDraft({ ...roleDraft, description: e.target.value })} /></label>
          <fieldset><legend>Permissions</legend><div className="ad-permission-checks">{PERMISSIONS.map(([id, label]) => <label className="ad-check-label" key={id}><input type="checkbox" checked={roleDraft.permissions.includes(id)} onChange={(e) => setRoleDraft({ ...roleDraft, permissions: e.target.checked ? [...roleDraft.permissions, id] : roleDraft.permissions.filter((p) => p !== id) })} />{label}</label>)}</div></fieldset>
        </> : <>
          <label>Staff name<input required value={staffDraft.name} onChange={(e) => setStaffDraft({ ...staffDraft, name: e.target.value })} /></label>
          <label>Email address<input required type="email" autoComplete="off" value={staffDraft.email} onChange={(e) => setStaffDraft({ ...staffDraft, email: e.target.value })} /></label>
          <label>{staff.some((s) => s.id === staffDraft.id && s.credential) ? "New password" : "Password"}<input type="password" autoComplete="new-password" minLength={12} required={!staff.some((s) => s.id === staffDraft.id && s.credential)} value={staffDraft.password || ""} onChange={(e) => setStaffDraft({ ...staffDraft, password: e.target.value })} /></label>
          <p className="ad-vendor-meta">{staff.some((s) => s.id === staffDraft.id && s.credential) ? "Leave password blank to keep the current one." : "Use at least 12 characters."}</p>
          <label>Role<select value={staffDraft.roleId} onChange={(e) => setStaffDraft({ ...staffDraft, roleId: e.target.value })}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        </>}
        {error && <p role="alert" className="ad-login-error">{error}</p>}
        <div className="ad-dialog-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => { setRoleDraft(null); setStaffDraft(null); }}>Cancel</button><button className="ad-btn ad-btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></div>
      </form>
    </div>}
  </div>;
}