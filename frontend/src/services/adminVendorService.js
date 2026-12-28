import { adminApiRequest } from "./api";

const BASE_URL = "/admin/vendors";

export const getVendorApplications = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return adminApiRequest(`${BASE_URL}${query ? `?${query}` : ""}`);
};

export const getVendorApplicationById = (id) =>
  adminApiRequest(`${BASE_URL}/${id}`);

export const approveVendorApplication = (id) =>
  adminApiRequest(`${BASE_URL}/${id}/approve`, {
    method: "PATCH",
  });

export const rejectVendorApplication = (id, rejectionReason) =>
  adminApiRequest(`${BASE_URL}/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason: rejectionReason }),
  });

export const requestVendorApplicationChanges = (id, note, requestedFields) =>
  adminApiRequest(`${BASE_URL}/${id}/request-changes`, {
    method: "PATCH",
    body: JSON.stringify({ note, requestedFields }),
  });

export const reviewVendorApplicationDocument = (
  id,
  documentType,
  status,
  rejectionReason = "",
) =>
  adminApiRequest(`${BASE_URL}/${id}/documents/${documentType}/review`, {
    method: "PATCH",
    body: JSON.stringify({ status, rejectionReason }),
  });

export const getVendorApplicationDocumentUrl = (id, documentType) =>
  `${BASE_URL}/${id}/documents/${documentType}/view`;

// Profile Change Request Management

export const getAdminProfileChangeRequests = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return adminApiRequest(
    `${BASE_URL}/profile-changes${query ? `?${query}` : ""}`,
  );
};

export const reviewAdminProfileChange = (id, action, payload = {}) =>
  adminApiRequest(
    `${BASE_URL}/profile-changes/${encodeURIComponent(id)}/${action}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );

  // Admin Vendor Dashboard

export const getVendorDashboardStats = () =>
  adminApiRequest(`${BASE_URL}/dashboard/stats`);

export const getVendorManagementActionQueue = () =>
  adminApiRequest(`${BASE_URL}/dashboard/action-queue`);

export const getVendorCategorySummary = () =>
  adminApiRequest(`${BASE_URL}/dashboard/category-summary`);

export const getVendorLocationStats = () =>
  adminApiRequest(`${BASE_URL}/location-stats`);
export const getAllRegisteredVendors = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return adminApiRequest(
    `${BASE_URL}/registered${query ? `?${query}` : ""}`
  );
};