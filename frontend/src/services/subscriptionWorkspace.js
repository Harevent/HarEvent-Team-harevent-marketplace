import { defaultPlanCatalog } from "../data/membershipPlans";
import { readDemoSetting, writeDemoSetting, readMembership, writeMembership } from "./marketplaceDemoStore";

export const getCatalog = () => readDemoSetting("plan_catalog", defaultPlanCatalog());
export const getCategoryPrices = () => readDemoSetting("category_prices", {});
export const saveCategoryPrices = (prices) => writeDemoSetting("category_prices", prices);
const iso = (date) => date.toISOString().slice(0, 10);
export const today = () => iso(new Date());
export function addPeriod(date, period) {
  const d = new Date(`${date}T12:00:00Z`);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  if (period === "monthly") d.setUTCMonth(d.getUTCMonth() + 1);
  else d.setUTCFullYear(d.getUTCFullYear() + 1);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return iso(d);
}
export function planPrice(plan, category, prices = getCategoryPrices()) {
  if (!plan) return 0;
  return Number(prices[category]?.[plan.id] ?? plan.price ?? 0);
}
export function subscriptionStatus(record) {
  if (record.status === "Cancelled") return "Cancelled";
  if (record.paymentStatus === "Pending" || record.paymentStatus === "Failed") return "Pending";
  return record.expiryDate && record.expiryDate < today() ? "Expired" : "Active";
}
export function loadSubscriptions(vendors) {
  const saved = readDemoSetting("subscriptions", null);
  if (Array.isArray(saved)) return saved;
  const catalog = getCatalog();
  const now = new Date();
  return vendors.map((v, i) => {
    const planId = readMembership(v.vendorId, v.plan || "Basic");
    const plan = catalog.find((p) => p.id === planId) || catalog[0];
    const start = new Date(now);
    start.setUTCDate(start.getUTCDate() - (i % 4 === 0 ? 400 : 12 + i * 8));
    const startDate = iso(start);
    const amount = planPrice(plan, v.category);
    const expiryDate = plan.period === "none" ? "" : addPeriod(startDate, plan.period || "yearly");
    return {
      id: `sub-${v.vendorId}`, vendorId: v.vendorId, category: v.category, planId: plan.id,
      amount, purchaseDate: startDate, startDate, expiryDate, paymentStatus: amount ? "Paid" : "Not required",
      status: "Active", events: [{ type: "Purchase", date: startDate, amount, paymentStatus: amount ? "Paid" : "Not required" }],
    };
  });
}
export function saveSubscriptions(records) {
  writeDemoSetting("subscriptions", records);
  records.forEach((r) => writeMembership(r.vendorId, r.planId));
}
export function selectVendorMembership(vendorId, planId) {
  const saved = readDemoSetting("subscriptions", null);
  if (!Array.isArray(saved)) { writeMembership(vendorId, planId); return; }
  const normalize = (id) => String(id).replace(/[^a-z0-9]/gi, "").toUpperCase();
  const record = saved.find((r) => normalize(r.vendorId) === normalize(vendorId));
  if (!record) { writeMembership(vendorId, planId); return; }
  const plan = getCatalog().find((p) => p.id === planId && p.active);
  if (!plan || record.planId === planId) return;
  const date = today();
  const amount = planPrice(plan, record.category);
  const updated = { ...record, planId, amount, purchaseDate: date, startDate: date,
    expiryDate: plan.period === "none" ? "" : addPeriod(date, plan.period || "yearly"),
    paymentStatus: amount ? "Pending" : "Not required", status: "Active",
    events: [...record.events, { type: "Plan change", date, amount, paymentStatus: amount ? "Pending" : "Not required" }] };
  saveSubscriptions(saved.map((r) => r.id === record.id ? updated : r));
}
