import { INITIAL_PACKAGES } from "../data/vendorPackages";

// Browser storage for the demo workspace. Production data belongs in the API.
const key = (id) =>
  String(id || "")
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase();
const packageKey = (id) => `harevent_demo_packages_${key(id)}`;
const membershipKey = (id) => `harevent_demo_membership_${key(id)}`;

function read(storageKey, fallback) {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function write(storageKey, value) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    /* Storage may be unavailable. */
  }
}
export function readVendorPackages(id, fallback = []) {
  const value = read(packageKey(id), fallback);
  return Array.isArray(value) ? value : fallback;
}
export function writeVendorPackages(id, packages) {
  write(packageKey(id), packages);
}
export function readMembership(id, fallback = "Basic") {
  const value = read(membershipKey(id), fallback);
  return typeof value === "string" && value ? value : fallback;
}
export function writeMembership(id, plan) {
  if (typeof plan === "string" && plan) write(membershipKey(id), plan);
}
export function packagesForVendor(vendor) {
  // Real onboarding applications use packages fetched from the backend.
  if (vendor.packages && vendor.packages.length > 0) {
    return vendor.packages.map((pkg, index) => ({
      ...pkg,
      id: pkg._id || pkg.id || `package-${index + 1}`,
      name: pkg.name || "Unnamed package",
      price: Number(pkg.price || 0),
      inclusions: pkg.inclusions || [],
      published: Boolean(pkg.published),
      status: pkg.published ? "Published" : "Draft",
    }));
  }

  // Preserve existing demo-vendor package behavior.
  const seed = key(vendor.vendorId) === "HEV02" ? INITIAL_PACKAGES : [];

  return readVendorPackages(
    vendor.vendorId,
    seed.map((pkg, index) => ({
      ...pkg,
      id: pkg.id || `seed-${index}`,
      inclusions: pkg.inclusions || [],
      published: pkg.published ?? pkg.status === "Published",
    })),
  );
}

export function readDemoSetting(name, fallback) {
  return read(`harevent_demo_${name}`, fallback);
}
export function writeDemoSetting(name, value) {
  write(`harevent_demo_${name}`, value);
}
