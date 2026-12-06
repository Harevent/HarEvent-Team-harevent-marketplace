const API_BASE_URL = "https://india-lgd-index-api.vercel.app/v1";

const cache = new Map();
const pendingRequests = new Map();

/**
 * Fetch JSON with caching, request deduplication,
 * and API response validation.
 */
async function fetchJson(url) {
  if (cache.has(url)) {
    return cache.get(url);
  }

  if (pendingRequests.has(url)) {
    return pendingRequests.get(url);
  }

  const request = (async () => {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    const result = await response.json();

    if (!response.ok || result?.success !== true) {
      throw new Error(
        result?.error?.message ||
          `Unable to fetch location data (${response.status}).`,
      );
    }

    if (!result.data) {
      throw new Error("Invalid location API response.");
    }

    cache.set(url, result.data);

    return result.data;
  })();

  pendingRequests.set(url, request);

  try {
    return await request;
  } finally {
    pendingRequests.delete(url);
  }
}

/**
 * Fetch all Indian states and union territories.
 *
 * Returns:
 * [{ code, name, ... }]
 */
export async function getAllIndianStates() {
  const data = await fetchJson(`${API_BASE_URL}/states`);

  if (!Array.isArray(data)) {
    throw new Error("Invalid states API response.");
  }

  return data
    .filter((state) => state?.code && state?.name)
    .map((state) => ({
      ...state,
      code: String(state.code),
      name: state.name.trim(),
    }));
}

/**
 * Fetch districts belonging to a state.
 *
 * Pass the state's LGD code, not its name or slug.
 */
export async function getDistrictsByState(stateCode) {
  if (!stateCode) return [];

  const data = await fetchJson(
    `${API_BASE_URL}/districts?state=${encodeURIComponent(stateCode)}`,
  );

  if (!Array.isArray(data)) {
    throw new Error("Invalid districts API response.");
  }

  return data
    .filter((district) => district?.code && district?.name)
    .map((district) => ({
      ...district,
      code: String(district.code),
      name: district.name.trim(),
    }));
}

/**
 * Fetch sub-districts belonging to a district.
 *
 * Pass the district's LGD code.
 */
export async function getSubDistrictsByDistrict(districtCode) {
  if (!districtCode) return [];

  const data = await fetchJson(
    `${API_BASE_URL}/subdistricts?district=${encodeURIComponent(districtCode)}`,
  );

  if (!Array.isArray(data)) {
    throw new Error("Invalid sub-district API response.");
  }

  return data
    .filter((item) => item?.code && item?.name)
    .map((item) => ({
      ...item,
      code: String(item.code),
      name: item.name.trim(),
    }));
}

/**
 * Fetch sub-districts belonging to a state.
 */
export async function getSubDistrictsByState(stateCode) {
  if (!stateCode) return [];

  const data = await fetchJson(
    `${API_BASE_URL}/subdistricts?state=${encodeURIComponent(stateCode)}`,
  );

  if (!Array.isArray(data)) {
    throw new Error("Invalid sub-district API response.");
  }

  return data
    .filter((item) => item?.code && item?.name)
    .map((item) => ({
      ...item,
      code: String(item.code),
      name: item.name.trim(),
    }));
}

/**
 * Fetch development blocks belonging to a district.
 */
export async function getBlocksByDistrict(districtCode) {
  if (!districtCode) return [];

  const data = await fetchJson(
    `${API_BASE_URL}/blocks?district=${encodeURIComponent(districtCode)}`,
  );

  if (!Array.isArray(data)) {
    throw new Error("Invalid blocks API response.");
  }

  return data
    .filter((item) => item?.code && item?.name)
    .map((item) => ({
      ...item,
      code: String(item.code),
      name: item.name.trim(),
    }));
}

/**
 * Search across states, districts, sub-districts and blocks.
 *
 * Requires at least 2 characters for Harevent autocomplete.
 *
 * Returns grouped results with LGD codes and parent codes.
 */
export async function searchIndianLocations(query) {
  const searchTerm = String(query ?? "").trim();

  if (searchTerm.length < 2) {
    return {
      states: [],
      districts: [],
      subdistricts: [],
      blocks: [],
    };
  }

  const data = await fetchJson(
    `${API_BASE_URL}/search?q=${encodeURIComponent(searchTerm)}`,
  );

  if (!data?.results) {
    throw new Error("Invalid location search response.");
  }

  return {
    states: data.results.states || [],
    districts: data.results.districts || [],
    subdistricts: data.results.subdistricts || [],
    blocks: data.results.blocks || [],
  };
}

/**
 * Backward-compatible search function.
 *
 * Existing autocomplete components that expect string[]
 * can continue using searchIndianCities(query).
 *
 * Results include states, districts and sub-districts.
 */
export async function searchIndianCities(query, { limit = 50 } = {}) {
  const searchTerm = String(query ?? "").trim();

  if (searchTerm.length < 2) {
    return [];
  }

  const cacheKey = `city-search-${searchTerm.toLowerCase()}-${limit}`;

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const locations = await searchIndianLocations(searchTerm);

  const results = [
    ...locations.states.map((item) => item.name),
    ...locations.districts.map((item) => item.name),
    ...locations.subdistricts.map((item) => item.name),
  ];

  const uniqueResults = [...new Set(results)]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .slice(0, limit);

  cache.set(cacheKey, uniqueResults);

  return uniqueResults;
}

/**
 * Search ONLY sub-districts across India.
 * Each result retains its LGD code and parent codes.
 */
export async function searchIndianSubdistricts(query, { limit = 8 } = {}) {
  const searchTerm = String(query ?? "").trim();

  if (searchTerm.length < 2) return [];

  const locations = await searchIndianLocations(searchTerm);

  return (locations.subdistricts || [])
    .filter(
      (item) =>
        item?.code && item?.name && item?.district_code && item?.state_code,
    )
    .slice(0, limit)
    .map((item) => ({
      code: String(item.code),
      name: item.name.trim(),
      districtCode: String(item.district_code),
      stateCode: String(item.state_code),
    }));
}

/**
 * Resolve a selected sub-district into its full hierarchy.
 */
export async function resolveIndianSubdistrict(subdistrict) {
  if (
    !subdistrict?.code ||
    !subdistrict?.districtCode ||
    !subdistrict?.stateCode
  ) {
    throw new Error("Invalid sub-district selection.");
  }

  const [states, districts] = await Promise.all([
    getAllIndianStates(),
    getDistrictsByState(subdistrict.stateCode),
  ]);

  const state = states.find((item) => item.code === subdistrict.stateCode);

  const district = districts.find(
    (item) => item.code === subdistrict.districtCode,
  );

  if (!state || !district) {
    throw new Error("Unable to resolve district and state.");
  }

  return {
    city: subdistrict.name,
    cityCode: subdistrict.code,
    district: district.name,
    districtCode: district.code,
    state: state.name,
    stateCode: state.code,
  };
}

/**
 * Clear cached location data.
 */
export function clearLocationCache() {
  cache.clear();
  pendingRequests.clear();
}
