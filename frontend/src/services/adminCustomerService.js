
import { adminApiRequest } from "./api";

const BASE_URL = "/admin/customers";

// Get real customers from MongoDB
export const getAdminCustomers = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return adminApiRequest(
    `${BASE_URL}${query ? `?${query}` : ""}`
  );
};

// Customer dashboard statistics
export const getAdminCustomerStats = () =>
  adminApiRequest(`${BASE_URL}/stats`);

// Customer city statistics
export const getAdminCustomerCityStats = () =>
  adminApiRequest(`${BASE_URL}/stats/cities`);

// Get individual customer profile
export const getAdminCustomerById = (id) =>
  adminApiRequest(`${BASE_URL}/${encodeURIComponent(id)}`);

// Update customer profile
export const updateAdminCustomer = (id, payload) =>
  adminApiRequest(`${BASE_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

// Update customer account status
export const updateAdminCustomerStatus = (id, action) =>
  adminApiRequest(
    `${BASE_URL}/${encodeURIComponent(id)}/${action}`,
    {
      method: "PATCH",
    }
  );

// Export customers
export const exportAdminCustomers = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return adminApiRequest(
    `${BASE_URL}/export${query ? `?${query}` : ""}`
  );
};

// Convert MongoDB customer records into the format
// expected by the existing Customer Management UI.
export const mapAdminCustomer = (customer) => {
  const user = customer.userId || {};

  const accountStatusMap = {
    active: "Active",
    suspended: "Inactive",
    disabled: "Blocked",
  };

  return {
    _id: customer._id,
    customerId: customer.publicCustomerId || customer._id,
    name: user.fullName || "—",
    phone: user.phoneNumber || "",
    email: user.email || "",
    city: customer.city || "",
    district: customer.district || "",
    state: customer.state || "",
    registrationDate: user.createdAt || customer.createdAt,
    lastLoginAt: user.lastLoginAt || null,
    accountStatus:
      accountStatusMap[user.accountStatus] || "Inactive",
    mobileVerified: Boolean(user.mobileVerified),
    enquiries: customer.totalEnquiries || 0,
  };
};