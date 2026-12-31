import { adminApiRequest } from "./api";

const BASE_URL = "/categories";

// Fetch all vendor categories and subcategories from MongoDB.
export const getAdminCategories = async () => {
  return adminApiRequest(`${BASE_URL}/admin/all`);
};

// Create a vendor category or subcategory.
export const createAdminCategory = async (payload) => {
  return adminApiRequest(BASE_URL, {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

// Update a vendor category or subcategory.
export const updateAdminCategory = async (id, payload) => {
  return adminApiRequest(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
};

// Delete a vendor category or subcategory.
export const deleteAdminCategory = async (id) => {
  return adminApiRequest(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
};

// Fetch all event categories, including inactive ones.
export const getAdminEventCategories = async () => {
  return adminApiRequest("/event-types/admin/all");
};

// Create an event category.
export const createAdminEventCategory = async (payload) => {
  return adminApiRequest("/event-types", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

// Update an event category.
export const updateAdminEventCategory = async (id, payload) => {
  return adminApiRequest(`/event-types/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
};

// Delete an event category.
export const deleteAdminEventCategory = async (id) => {
  return adminApiRequest(`/event-types/${id}`, {
    method: "DELETE",
  });
};