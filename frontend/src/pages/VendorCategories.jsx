import { useEffect, useRef, useState } from "react";
import {
  ArrowDownWideNarrow,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import EventVendorChecklistModal from "../components/EventVendorChecklistModal";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { VendorCard } from "../components/Card";
import {
  eventCategories,
  getEventCategorySlug,
  resolveEventCategorySlug,
} from "../data/eventCategories";
import {
  buildVendorDirectoryPath,
  getVendorCategoriesForEvent,
  parseVendorDirectoryCategories,
} from "../data/eventVendorCategories";
import { vendorCategoryNames } from "../data/vendorCategories";
import { vendorListings } from "../data/vendorListings";
import { vendorSubcategories } from "../data/vendorSubcategories";
import {
  getAllIndianStates,
  getDistrictsByState,
  getSubDistrictsByDistrict,
} from "../data/cities";

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const availableCategories = vendorCategoryNames;
const vendorsPerPage = 12;

function getTokens(value) {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function stemToken(value) {
  let token = normalize(value);

  if (token === "djs") return "dj";

  if (token.endsWith("ies") && token.length > 4) {
    token = `${token.slice(0, -3)}y`;
  } else if (token.endsWith("s") && token.length > 3) {
    token = token.slice(0, -1);
  }

  if (token.endsWith("ers") && token.length > 5) {
    return token.slice(0, -3);
  }
  if (token.endsWith("er") && token.length > 4) {
    return token.slice(0, -2);
  }
  if (token.endsWith("ing") && token.length > 5) {
    return token.slice(0, -3);
  }
  if (token.endsWith("y") && token.length > 3) {
    return token.slice(0, -1);
  }
  return token;
}

function vendorMatchesCategory(vendor, category) {
  const categoryTokens = getTokens(category).map(stemToken);

  return [vendor.serviceType, vendor.filterCategory, vendor.category]
    .filter(Boolean)
    .some((value) => {
      const vendorTokens = getTokens(value).map(stemToken);
      return categoryTokens.every((token) => vendorTokens.includes(token));
    });
}

function vendorMatchesSubcategory(vendor, subcategory) {
  const requestedTokens = getTokens(subcategory).map(stemToken);

  const vendorTokens = [
    vendor.serviceType,
    vendor.category,
    vendor.description,
    ...(vendor.subcategories || []),
    ...(vendor.services || []),
    ...(vendor.eventSlugs || []).map((eventSlug) =>
      eventSlug.replace(/-/g, " "),
    ),
  ]
    .filter(Boolean)
    .flatMap(getTokens)
    .map(stemToken);

  return requestedTokens.every((token) => vendorTokens.includes(token));
}

function VendorDirectory({
  event,
  eventSlug,
  categoryOptions,
  selectedCategories,
  onChecklistVisibilityChange,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const returnTo = `${location.pathname}${location.search}${location.hash}`;

  const categoryMenuRef = useRef(null);
  const sortMenuRef = useRef(null);
  const serviceNavRef = useRef(null);

  const activeCategory =
    selectedCategories.length === 1 ? selectedCategories[0] : "All";

  const [activeSubcategories, setActiveSubcategories] = useState(() =>
    new URLSearchParams(location.search).getAll("subcategory"),
  );

  // Location dropdown state
  const initialLocationParams = new URLSearchParams(location.search);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [subDistricts, setSubDistricts] = useState([]);
  const [stateSearch, setStateSearch] = useState("");
  const [districtSearch, setDistrictSearch] = useState("");
  const [subDistrictSearch, setSubDistrictSearch] = useState("");

  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);
  const [districtDropdownOpen, setDistrictDropdownOpen] = useState(false);
  const [subDistrictDropdownOpen, setSubDistrictDropdownOpen] = useState(false);

  const [selectedStateCode, setSelectedStateCode] = useState(
    initialLocationParams.get("state") || "",
  );

  const [selectedDistrictCode, setSelectedDistrictCode] = useState(
    initialLocationParams.get("district") || "",
  );

  const [selectedSubDistrictCode, setSelectedSubDistrictCode] = useState(
    initialLocationParams.get("subdistrict") || "",
  );

  const [locationLoading, setLocationLoading] = useState({
    states: false,
    districts: false,
    subDistricts: false,
  });

  const [locationError, setLocationError] = useState("");

  const selectedSubDistrict = subDistricts.find(
    (item) => item.code === selectedSubDistrictCode,
  );

  const selectedDistrict = districts.find(
    (item) => item.code === selectedDistrictCode,
  );

  const selectedState = states.find((item) => item.code === selectedStateCode);

  // Use the most specific selected location.
  const city =
    selectedSubDistrict?.name ||
    selectedDistrict?.name ||
    selectedState?.name ||
    "";

  const [search, setSearch] = useState(
    () => new URLSearchParams(location.search).get("search") || "",
  );

  const [minimumPrice, setMinimumPrice] = useState("");
  const [maximumPrice, setMaximumPrice] = useState("");
  const [sortOrder, setSortOrder] = useState("recommended");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);

  const [canScrollServiceBackward, setCanScrollServiceBackward] =
    useState(false);

  const [canScrollServiceForward, setCanScrollServiceForward] = useState(false);

  const [modalOpener, setModalOpener] = useState(null);

  const selectedCategorySet = new Set(selectedCategories);
  const selectedCategoryKey = selectedCategories.join("\u001F");

  // Load states when the vendor directory opens.
  useEffect(() => {
    let cancelled = false;

    setLocationLoading((current) => ({
      ...current,
      states: true,
    }));

    getAllIndianStates()
      .then((items) => {
        if (!cancelled) {
          setStates(items);
        }
      })
      .catch((error) => {
        console.error("Vendor state loading failed:", error);

        if (!cancelled) {
          setLocationError("Unable to load states. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLocationLoading((current) => ({
            ...current,
            states: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedState) {
      setStateSearch(selectedState.name);
    }
  }, [selectedState]);

  useEffect(() => {
    if (selectedDistrict) {
      setDistrictSearch(selectedDistrict.name);
    }
  }, [selectedDistrict]);

  useEffect(() => {
    if (selectedSubDistrict) {
      setSubDistrictSearch(selectedSubDistrict.name);
    }
  }, [selectedSubDistrict]);

  // Fetch districts whenever the selected state changes.
  useEffect(() => {
    if (!selectedStateCode) {
      setDistricts([]);
      return undefined;
    }

    let cancelled = false;

    setLocationLoading((current) => ({
      ...current,
      districts: true,
    }));

    setLocationError("");

    getDistrictsByState(selectedStateCode)
      .then((items) => {
        if (!cancelled) {
          setDistricts(items);
        }
      })
      .catch((error) => {
        console.error("Vendor district loading failed:", error);

        if (!cancelled) {
          setLocationError("Unable to load districts. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLocationLoading((current) => ({
            ...current,
            districts: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedStateCode]);

  // Fetch sub-districts whenever the selected district changes.
  useEffect(() => {
    if (!selectedDistrictCode) {
      setSubDistricts([]);
      return undefined;
    }

    let cancelled = false;

    setLocationLoading((current) => ({
      ...current,
      subDistricts: true,
    }));

    setLocationError("");

    getSubDistrictsByDistrict(selectedDistrictCode)
      .then((items) => {
        if (!cancelled) {
          setSubDistricts(items);
        }
      })
      .catch((error) => {
        console.error("Vendor sub-district loading failed:", error);

        if (!cancelled) {
          setLocationError("Unable to load sub-districts. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLocationLoading((current) => ({
            ...current,
            subDistricts: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDistrictCode]);

  // Close category and sort dropdowns when clicking outside.
  useEffect(() => {
    const closeMenus = (event) => {
      if (!categoryMenuRef.current?.contains(event.target)) {
        if (categoryMenuRef.current) {
          categoryMenuRef.current.open = false;
        }
      }
      if (!sortMenuRef.current?.contains(event.target)) {
        if (sortMenuRef.current) {
          sortMenuRef.current.open = false;
        }
      }
    };

    document.addEventListener("pointerdown", closeMenus);

    return () => {
      document.removeEventListener("pointerdown", closeMenus);
    };
  }, []);

  // Service category horizontal navigation.
  useEffect(() => {
    const nav = serviceNavRef.current;
    if (!nav) return;

    const updateScrollButtons = () => {
      setCanScrollServiceBackward(nav.scrollLeft > 0);

      setCanScrollServiceForward(
        nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1,
      );
    };

    updateScrollButtons();

    nav.addEventListener("scroll", updateScrollButtons, {
      passive: true,
    });

    window.addEventListener("resize", updateScrollButtons);

    return () => {
      nav.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, []);

  // Reset pagination when filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeSubcategories,
    selectedStateCode,
    selectedDistrictCode,
    selectedSubDistrictCode,
    maximumPrice,
    minimumPrice,
    search,
    selectedCategoryKey,
    sortOrder,
  ]);

  const minPrice = minimumPrice === "" ? null : Number(minimumPrice);
  const maxPrice = maximumPrice === "" ? null : Number(maximumPrice);

  const searchTerms = search
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  const eventVendors = event
    ? vendorListings.filter((vendor) => vendor.eventSlugs?.includes(eventSlug))
    : vendorListings;

  const hasEventVendors = eventVendors.length > 0;

  const includeUnlistedCategoriesInSearch =
    !event &&
    eventSlug === "all" &&
    selectedCategories.length === categoryOptions.length &&
    searchTerms.length > 0;

  const activeSubcategorySet = new Set(activeSubcategories.map(normalize));

  const filteredVendors = eventVendors.filter((vendor) => {
    if (
      !selectedCategories.some((category) =>
        vendorMatchesCategory(vendor, category),
      ) &&
      !includeUnlistedCategoriesInSearch
    ) {
      return false;
    }

    if (
      activeCategory !== "All" &&
      !vendorMatchesCategory(vendor, activeCategory)
    ) {
      return false;
    }

    if (
      activeSubcategorySet.size > 0 &&
      !activeSubcategories.some((subcategory) =>
        vendorMatchesSubcategory(vendor, subcategory),
      )
    ) {
      return false;
    }

    // Location filter uses the most specific selected location name.
    if (
      city &&
      !(vendor.cities || []).some(
        (vendorCity) => normalize(vendorCity) === normalize(city),
      )
    ) {
      return false;
    }

    if (minPrice !== null && vendor.priceValue < minPrice) {
      return false;
    }

    if (maxPrice !== null && vendor.priceValue > maxPrice) {
      return false;
    }

    const searchableTokens = [
      vendor.businessName,
      vendor.category,
      vendor.serviceType,
      vendor.description,
      ...(vendor.services || []),
      ...(vendor.subcategories || []),
      ...(vendor.eventSlugs || []).map((eventSlug) =>
        eventSlug.replace(/-/g, " "),
      ),
    ]
      .join(" ")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);

    return searchTerms.every((term) => {
      const singular = term.replace(/s$/, "");

      return searchableTokens.some(
        (token) =>
          token === term || token === singular || token === `${singular}s`,
      );
    });
  });

  const visibleVendors =
    sortOrder === "price-low"
      ? [...filteredVendors].sort(
          (first, second) => first.priceValue - second.priceValue,
        )
      : sortOrder === "price-high"
        ? [...filteredVendors].sort(
            (first, second) => second.priceValue - first.priceValue,
          )
        : filteredVendors;

  const totalPages = Math.ceil(visibleVendors.length / vendorsPerPage);

  const displayedPage = Math.min(currentPage, Math.max(totalPages, 1));

  const pageVendors = visibleVendors.slice(
    (displayedPage - 1) * vendorsPerPage,
    displayedPage * vendorsPerPage,
  );

  const paginationStart = Math.max(
    1,
    Math.min(displayedPage - 2, totalPages - 4),
  );

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => paginationStart + index,
  );

  const subcategories = vendorSubcategories[activeCategory] || [];

  const enquiryCategory = selectedCategories.join(", ") || "Vendor";

  const enquiryParams = new URLSearchParams({
    category: enquiryCategory,
  });

  if (event?.name) {
    enquiryParams.set("event", event.name);
  }

  function navigateToCategories(categories) {
    const path = buildVendorDirectoryPath(
      eventSlug,
      categories,
      categoryOptions,
    );

    const searchParams = new URLSearchParams();

    if (selectedStateCode) {
      searchParams.set("state", selectedStateCode);
    }

    if (selectedDistrictCode) {
      searchParams.set("district", selectedDistrictCode);
    }

    if (selectedSubDistrictCode) {
      searchParams.set("subdistrict", selectedSubDistrictCode);
    }

    if (search.trim()) {
      searchParams.set("search", search.trim());
    }

    const query = searchParams.toString();

    navigate(query ? `${path}?${query}` : path, {
      replace: true,
    });
  }

  function toggleCategory(category) {
    const next = new Set(selectedCategories);

    if (next.has(category)) {
      next.delete(category);
    } else {
      next.add(category);
    }

    setActiveSubcategories([]);
    navigateToCategories([...next]);
  }

  function chooseCategory(category) {
    setActiveSubcategories([]);

    const next = category === "All" ? categoryOptions : [category];

    navigateToCategories(next);
  }

  function clearFilters() {
    navigate(
      buildVendorDirectoryPath(eventSlug, categoryOptions, categoryOptions),
      { replace: true },
    );

    setActiveSubcategories([]);
    setSelectedStateCode("");
    setSelectedDistrictCode("");
    setSelectedSubDistrictCode("");
    setSearch("");
    setMinimumPrice("");
    setMaximumPrice("");
    setSortOrder("recommended");
    setStateSearch("");
    setDistrictSearch("");
    setSubDistrictSearch("");

    setStateDropdownOpen(false);
    setDistrictDropdownOpen(false);
    setSubDistrictDropdownOpen(false);
  }

  function openChecklist(opener) {
    setModalOpener(opener);
    setIsChecklistOpen(true);
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white font-poppins text-[#30232B]">
        <div className="mx-auto max-w-[1480px] px-4 pb-14 pt-3 sm:px-7 sm:pt-4 lg:px-10 lg:pt-4">
          <header className="flex flex-col gap-5 border-b border-[#F1E7EB] pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-[#30232B] sm:text-[34px]">
                {event?.name || "Explore Vendors"}
              </h1>

              <p className="mt-1 text-sm text-[#81717A]">
                {visibleVendors.length}{" "}
                {visibleVendors.length === 1 ? "vendor" : "vendors"} match your
                checklist and filters
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:w-[625px] lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
              {event ? (
                <button
                  type="button"
                  onClick={(clickEvent) =>
                    openChecklist(clickEvent.currentTarget)
                  }
                  aria-haspopup="dialog"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#F0C9D7] bg-[#FFF7FA] px-4 text-sm font-semibold text-[#B41049] shadow-sm transition hover:border-[#D4145A] hover:bg-[#FFF0F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
                >
                  <ListChecks size={17} />
                  Choose an event
                </button>
              ) : (
                <Link
                  to="/event-categories"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#F0C9D7] bg-[#FFF7FA] px-4 text-sm font-semibold text-[#B41049] shadow-sm transition hover:border-[#D4145A] hover:bg-[#FFF0F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
                >
                  <ListChecks size={17} />
                  Choose an event
                </Link>
              )}

              {/* State → District → Subdistrict autocomplete inputs */}
              <div className="contents">
                {/* State */}
                <div className="relative min-w-0">
                  <input
                    type="text"
                    value={stateSearch}
                    placeholder="State"
                    autoComplete="off"
                    onChange={(event) => {
                      setStateSearch(event.target.value);
                      setSelectedStateCode("");
                      setSelectedDistrictCode("");
                      setSelectedSubDistrictCode("");
                      setDistrictSearch("");
                      setSubDistrictSearch("");
                      setDistricts([]);
                      setSubDistricts([]);
                    }}
                    onFocus={() => setStateDropdownOpen(true)}
                    onBlur={() =>
                      setTimeout(() => setStateDropdownOpen(false), 150)
                    }
                    className="h-11 w-full rounded-lg border border-[#E8DDE2] bg-white px-3 text-sm text-[#493740] outline-none focus:border-[#D4145A] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
                  />

                  {stateDropdownOpen && stateSearch.trim().length >= 2 && (
                    <div
                      role="listbox"
                      aria-label="State suggestions"
                      className="dropdown-menu absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[220px] overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg border border-[#E8DDE2] bg-white text-left shadow-xl"
                    >
                      {states.filter((item) =>
                        item.name
                          .toLowerCase()
                          .includes(stateSearch.trim().toLowerCase()),
                      ).length > 0 ? (
                        states
                          .filter((item) =>
                            item.name
                              .toLowerCase()
                              .includes(stateSearch.trim().toLowerCase()),
                          )
                          .slice(0, 10)
                          .map((item) => (
                            <button
                              key={item.code}
                              type="button"
                              role="option"
                              aria-selected={selectedStateCode === item.code}
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setStateSearch(item.name);
                                setSelectedStateCode(item.code);
                                setSelectedDistrictCode("");
                                setSelectedSubDistrictCode("");
                                setDistrictSearch("");
                                setSubDistrictSearch("");
                                setDistricts([]);
                                setSubDistricts([]);
                                setStateDropdownOpen(false);
                              }}
                              className={`w-full rounded-none px-3.5 py-2.5 text-left text-sm font-medium transition ${
                                selectedStateCode === item.code
                                  ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white"
                                  : "text-[#493740] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                              }`}
                            >
                              {item.name}
                            </button>
                          ))
                      ) : (
                        <p className="rounded-lg px-3 py-2.5 text-sm text-[#81717A]">
                          No states found
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* District */}
                <div className="relative min-w-0">
                  <input
                    type="text"
                    value={districtSearch}
                    placeholder={selectedStateCode ? "District" : "District"}
                    disabled={!selectedStateCode}
                    autoComplete="off"
                    onChange={(event) => {
                      setDistrictSearch(event.target.value);
                      setSelectedDistrictCode("");
                      setSelectedSubDistrictCode("");
                      setSubDistrictSearch("");
                      setSubDistricts([]);
                    }}
                    onFocus={() => setDistrictDropdownOpen(true)}
                    onBlur={() =>
                      setTimeout(() => setDistrictDropdownOpen(false), 150)
                    }
                    className="h-11 w-full rounded-lg border border-[#E8DDE2] bg-white px-3 text-sm text-[#493740] outline-none focus:border-[#D4145A] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
                  />

                  {districtDropdownOpen &&
                    selectedStateCode &&
                    districtSearch.trim().length >= 2 && (
                      <div
                        role="listbox"
                        aria-label="District suggestions"
                        className="dropdown-menu absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[220px] overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg border border-[#E8DDE2] bg-white text-left shadow-xl"
                      >
                        {districts.filter((item) =>
                          item.name
                            .toLowerCase()
                            .includes(districtSearch.trim().toLowerCase()),
                        ).length > 0 ? (
                          districts
                            .filter((item) =>
                              item.name
                                .toLowerCase()
                                .includes(districtSearch.trim().toLowerCase()),
                            )
                            .slice(0, 10)
                            .map((item) => (
                              <button
                                key={item.code}
                                type="button"
                                role="option"
                                aria-selected={
                                  selectedDistrictCode === item.code
                                }
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => {
                                  setDistrictSearch(item.name);
                                  setSelectedDistrictCode(item.code);
                                  setSelectedSubDistrictCode("");
                                  setSubDistrictSearch("");
                                  setSubDistricts([]);
                                  setDistrictDropdownOpen(false);
                                }}
                                className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                                  selectedDistrictCode === item.code
                                    ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white"
                                    : "text-[#493740] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                                }`}
                              >
                                {item.name}
                              </button>
                            ))
                        ) : (
                          <p className="px-3 py-2.5 text-[12px] text-black/70 sm:text-[13px]">
                            No districts found
                          </p>
                        )}
                      </div>
                    )}
                </div>

                {/* Subdistrict */}
                <div className="relative min-w-0">
                  <input
                    type="text"
                    value={subDistrictSearch}
                    placeholder={selectedDistrictCode ? "City" : "City"}
                    disabled={!selectedDistrictCode}
                    autoComplete="off"
                    onChange={(event) => {
                      setSubDistrictSearch(event.target.value);
                      setSelectedSubDistrictCode("");
                    }}
                    onFocus={() => setSubDistrictDropdownOpen(true)}
                    onBlur={() =>
                      setTimeout(() => setSubDistrictDropdownOpen(false), 150)
                    }
                    className="h-11 w-full rounded-lg border border-[#E8DDE2] bg-white px-3 text-sm text-[#493740] outline-none focus:border-[#D4145A] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
                  />

                  {subDistrictDropdownOpen &&
                    selectedDistrictCode &&
                    subDistrictSearch.trim().length >= 2 && (
                      <div
                        role="listbox"
                        aria-label="Subdistrict suggestions"
                        className="dropdown-menu absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[220px] overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg border border-[#E8DDE2] bg-white text-left shadow-xl"
                      >
                        {subDistricts.filter((item) =>
                          item.name
                            .toLowerCase()
                            .includes(subDistrictSearch.trim().toLowerCase()),
                        ).length > 0 ? (
                          subDistricts
                            .filter((item) =>
                              item.name
                                .toLowerCase()
                                .includes(
                                  subDistrictSearch.trim().toLowerCase(),
                                ),
                            )
                            .slice(0, 10)
                            .map((item) => (
                              <button
                                key={item.code}
                                type="button"
                                role="option"
                                aria-selected={
                                  selectedSubDistrictCode === item.code
                                }
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => {
                                  setSubDistrictSearch(item.name);
                                  setSelectedSubDistrictCode(item.code);
                                  setSubDistrictDropdownOpen(false);
                                }}
                                className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                                  selectedSubDistrictCode === item.code
                                    ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white"
                                    : "text-[#493740] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                                }`}
                              >
                                {item.name}
                              </button>
                            ))
                        ) : (
                          <p className="px-3 py-2.5 text-[12px] text-black/70 sm:text-[13px]">
                            No city found
                          </p>
                        )}
                      </div>
                    )}
                </div>

                {locationError && (
                  <p
                    role="alert"
                    className="text-xs text-[#B41049] sm:col-span-3"
                  >
                    {locationError}
                  </p>
                )}
              </div>
            </div>
          </header>

          {/* Service category navigation */}
          <div className="mt-5 flex min-w-0 items-center gap-2">
            {canScrollServiceBackward && (
              <button
                type="button"
                aria-label="Scroll service categories backward"
                onClick={() =>
                  serviceNavRef.current?.scrollBy({
                    left: -240,
                    behavior: "smooth",
                  })
                }
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#F0DDE4] bg-white text-[#61515A] shadow-sm transition hover:border-[#D4145A] hover:text-[#B41049] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
              >
                <ChevronLeft size={17} />
              </button>
            )}

            <nav
              ref={serviceNavRef}
              aria-label="Vendor service categories"
              className="hide-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto pb-2"
            >
              {["All", ...categoryOptions].map((category) => {
                const isActive = activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => chooseCategory(category)}
                    className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold shadow-sm transition ${
                      isActive
                        ? "border-[#D4145A] bg-[#FFF0F5] text-[#B41049]"
                        : "border-[#F0DDE4] bg-white text-[#61515A] hover:border-[#E59AB5] hover:text-[#B41049]"
                    }`}
                  >
                    {category === "All" && <SlidersHorizontal size={15} />}
                    {category === "All" ? "All vendor" : category}
                  </button>
                );
              })}
            </nav>

            {canScrollServiceForward && (
              <button
                type="button"
                aria-label="Scroll service categories forward"
                onClick={() =>
                  serviceNavRef.current?.scrollBy({
                    left: 240,
                    behavior: "smooth",
                  })
                }
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#F0DDE4] bg-white text-[#61515A] shadow-sm transition hover:border-[#D4145A] hover:text-[#B41049] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
              >
                <ChevronRight size={17} />
              </button>
            )}
          </div>

          {/* Mobile filter toggle */}
          <div className="mt-5 flex items-center justify-between lg:hidden">
            <p className="text-sm font-semibold text-[#30232B]">
              Refine results
            </p>

            <button
              type="button"
              onClick={() => setShowFilters((isOpen) => !isOpen)}
              aria-expanded={showFilters}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E8DDE2] bg-white px-3 text-sm font-semibold text-[#61515A]"
            >
              <SlidersHorizontal size={16} />
              Filters
              {showFilters ? <X size={15} /> : null}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-6">
            {/* Sidebar filters */}
            <aside
              aria-label="Vendor filters"
              className={`${
                showFilters ? "block" : "hidden"
              } rounded-2xl border border-[#F1E7EB] bg-white p-4 shadow-[0_4px_16px_rgba(48,35,43,0.04)] lg:block lg:p-5`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#30232B]">Filters</h2>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm font-medium text-[#81717A] underline decoration-[#D8C8CE] underline-offset-2 hover:text-[#D4145A]"
                >
                  Clear all
                </button>
              </div>

              <label className="mt-4 flex h-10 items-center gap-2 rounded-lg border border-[#E8DDE2] px-3 focus-within:border-[#D4145A]">
                <Search size={16} className="shrink-0 text-[#81717A]" />

                <span className="sr-only">Search vendors</span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search vendors"
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#A3929A]"
                />
              </label>

              <div className="mt-5 border-t border-[#F1E7EB] pt-4">
                <h3 className="text-sm font-semibold text-[#493740]">Budget</h3>

                <p className="mt-1 text-xs text-[#978891]">Price range in ₹</p>

                <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <label className="min-w-0">
                    <span className="sr-only">Minimum price</span>

                    <input
                      type="number"
                      min="0"
                      value={minimumPrice}
                      onChange={(event) => setMinimumPrice(event.target.value)}
                      placeholder="Min"
                      className="h-10 w-full rounded-lg border border-[#E8DDE2] px-2.5 text-sm outline-none focus:border-[#D4145A]"
                    />
                  </label>

                  <span className="text-xs text-[#978891]">to</span>

                  <label className="min-w-0">
                    <span className="sr-only">Maximum price</span>

                    <input
                      type="number"
                      min="0"
                      value={maximumPrice}
                      onChange={(event) => setMaximumPrice(event.target.value)}
                      placeholder="Max"
                      className="h-10 w-full rounded-lg border border-[#E8DDE2] px-2.5 text-sm outline-none focus:border-[#D4145A]"
                    />
                  </label>
                </div>
              </div>

              <fieldset className="mt-5 border-t border-[#F1E7EB] pt-4">
                <legend className="text-sm font-semibold text-[#493740]">
                  Services
                </legend>

                <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pl-2 pr-1">
                  {categoryOptions.map((category) => (
                    <label
                      key={category}
                      className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-[#61515A]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategorySet.has(category)}
                        onChange={() => toggleCategory(category)}
                        className="mt-0.5 h-4 w-4 accent-[#D4145A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
                      />

                      <span>{category}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </aside>

            {/* Vendor results */}
            <section aria-label="Vendor results" className="min-w-0">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#30232B]">
                    {activeCategory === "All"
                      ? "Matching vendors"
                      : activeCategory}
                  </h2>

                  <p aria-live="polite" className="mt-1 text-sm text-[#81717A]">
                    {visibleVendors.length} results found
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <details
                    ref={sortMenuRef}
                    onKeyDown={(keyboardEvent) => {
                      if (
                        keyboardEvent.key === "Escape" &&
                        sortMenuRef.current?.open
                      ) {
                        sortMenuRef.current.open = false;
                        keyboardEvent.preventDefault();
                        sortMenuRef.current.querySelector("summary")?.focus();
                      }
                    }}
                    className="group relative"
                  >
                    <summary
                      aria-label="Sort vendor results"
                      className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-[#E8DDE2] bg-white px-3 text-sm font-medium text-[#61515A] shadow-sm transition hover:border-[#D4145A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A] [&::-webkit-details-marker]:hidden"
                    >
                      <ArrowDownWideNarrow size={16} className="shrink-0 text-[#D4145A]" />
                      <span>
                        {sortOrder === "price-low"
                          ? "Price: low to high"
                          : sortOrder === "price-high"
                            ? "Price: high to low"
                            : "Recommended"}
                      </span>
                      <ChevronDown
                        size={16}
                        className="shrink-0 text-[#81717A] transition-transform group-open:rotate-180"
                      />
                    </summary>

                    <div
                      role="listbox"
                      aria-label="Sort options"
                      className="absolute right-0 top-full z-40 mt-2 w-[210px] overflow-hidden rounded-xl border border-[#F1DDE5] bg-white py-1 shadow-[0_12px_30px_rgba(48,35,43,0.16)]"
                    >
                      {[
                        { value: "recommended", label: "Recommended" },
                        { value: "price-low", label: "Price: low to high" },
                        { value: "price-high", label: "Price: high to low" },
                      ].map((option) => {
                        const isSelected = sortOrder === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSortOrder(option.value);
                              if (sortMenuRef.current) {
                                sortMenuRef.current.open = false;
                              }
                            }}
                            className={`flex w-full items-center rounded-none px-3.5 py-2 text-left text-sm transition ${
                              isSelected
                                ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] font-semibold text-white"
                                : "font-medium text-[#493740] hover:bg-gradient-to-r hover:from-[#D4145A]/10 hover:to-[#FF7628]/10 hover:text-[#D4145A]"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </details>

                  {subcategories.length > 0 && (
                    <details
                      ref={categoryMenuRef}
                      onKeyDown={(keyboardEvent) => {
                        if (
                          keyboardEvent.key === "Escape" &&
                          categoryMenuRef.current?.open
                        ) {
                          categoryMenuRef.current.open = false;
                          keyboardEvent.preventDefault();

                          categoryMenuRef.current
                            .querySelector("summary")
                            ?.focus();
                        }
                      }}
                      className="group relative"
                    >
                      <summary
                        aria-label="View categories"
                        className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-[#E8DDE2] bg-white px-3 text-sm font-medium text-[#61515A] shadow-sm transition hover:border-[#D4145A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A] [&::-webkit-details-marker]:hidden"
                      >
                        View Category
                        <ChevronDown
                          size={16}
                          className="shrink-0 text-[#81717A] transition-transform group-open:rotate-180"
                        />
                      </summary>

                      <div
                        role="group"
                        aria-label={`${activeCategory} categories`}
                        className="hide-scrollbar absolute right-0 top-full z-40 mt-2 max-h-[min(60vh,360px)] w-[min(280px,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[#F1DDE5] bg-white p-1.5 shadow-[0_12px_30px_rgba(48,35,43,0.16)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                      >
                        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#493740] transition hover:bg-[#FFF4F7]">
                          <input
                            type="checkbox"
                            checked={activeSubcategories.length === 0}
                            onChange={() => setActiveSubcategories([])}
                            className="h-4 w-4 accent-[#D4145A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
                          />

                          <span>All categories</span>
                        </label>

                        {subcategories.map((subcategory) => {
                          const isActive = activeSubcategorySet.has(
                            normalize(subcategory),
                          );

                          return (
                            <label
                              key={subcategory}
                              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#493740] transition hover:bg-[#FFF4F7]"
                            >
                              <input
                                type="checkbox"
                                checked={isActive}
                                onChange={() =>
                                  setActiveSubcategories((current) =>
                                    isActive
                                      ? current.filter(
                                          (currentSubcategory) =>
                                            normalize(currentSubcategory) !==
                                            normalize(subcategory),
                                        )
                                      : [...current, subcategory],
                                  )
                                }
                                className="h-4 w-4 accent-[#D4145A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
                              />

                              <span>{subcategory}</span>
                            </label>
                          );
                        })}
                      </div>
                    </details>
                  )}
                </div>
              </div>

              {visibleVendors.length > 0 ? (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {pageVendors.map((vendor, index) => (
                      <VendorCard
                        key={vendor.id}
                        vendor={vendor}
                        index={index}
                        showCategory={false}
                        locationBelowName
                        locationLabel={city || undefined}
                      />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#F1E7EB] pt-5 sm:flex-row">
                      <p className="text-sm text-[#81717A]">
                        Showing {(displayedPage - 1) * vendorsPerPage + 1}–
                        {Math.min(
                          displayedPage * vendorsPerPage,
                          visibleVendors.length,
                        )}{" "}
                        of {visibleVendors.length} vendors
                      </p>

                      <nav
                        aria-label="Vendor result pages"
                        className="flex items-center gap-1.5"
                      >
                        <button
                          type="button"
                          aria-label="Previous page"
                          disabled={displayedPage === 1}
                          onClick={() =>
                            setCurrentPage(Math.max(1, displayedPage - 1))
                          }
                          className="grid h-9 w-9 place-items-center rounded-lg border border-[#F0DDE4] text-[#61515A] transition hover:border-[#D4145A] hover:text-[#B41049] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft size={17} />
                        </button>

                        {pageNumbers.map((page) => (
                          <button
                            key={page}
                            type="button"
                            aria-label={`Page ${page}`}
                            aria-current={
                              displayedPage === page ? "page" : undefined
                            }
                            onClick={() => setCurrentPage(page)}
                            className={`grid h-9 min-w-9 place-items-center rounded-lg px-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A] ${
                              displayedPage === page
                                ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-sm"
                                : "border border-[#F0DDE4] text-[#61515A] hover:border-[#D4145A] hover:text-[#B41049]"
                            }`}
                          >
                            {page}
                          </button>
                        ))}

                        <button
                          type="button"
                          aria-label="Next page"
                          disabled={displayedPage === totalPages}
                          onClick={() =>
                            setCurrentPage(
                              Math.min(totalPages, displayedPage + 1),
                            )
                          }
                          className="grid h-9 w-9 place-items-center rounded-lg border border-[#F0DDE4] text-[#61515A] transition hover:border-[#D4145A] hover:text-[#B41049] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronRight size={17} />
                        </button>
                      </nav>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8DDE2] bg-white px-6 py-10 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#FFF0F5] text-[#D4145A]">
                    <Search size={21} />
                  </span>

                  <h3 className="mt-4 text-lg font-bold text-[#30232B]">
                    {hasEventVendors
                      ? activeSubcategories.length > 0
                        ? "No vendors available for the selected category"
                        : "No vendors match these filters"
                      : `No ${event?.name || "event"} vendors yet`}
                  </h3>

                  <p className="mt-1 max-w-md text-sm leading-6 text-[#81717A]">
                    {hasEventVendors
                      ? activeSubcategories.length > 0
                        ? `There are no vendors listed for ${activeSubcategories.join(", ")} yet.`
                        : "Try another city, widen your budget, or clear a service filter. Vendor availability can vary by location."
                      : `There are no ${event?.name || "event"} listings yet. Wedding vendors are kept in the Wedding category and will not appear here.`}
                  </p>

                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E8DDE2] bg-white px-4 text-sm font-semibold text-[#61515A] transition hover:border-[#D4145A] hover:text-[#B41049]"
                    >
                      Clear filters
                    </button>

                    <Link
                      to={`/enquiry?${enquiryParams.toString()}`}
                      state={{ returnTo }}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-4 text-sm font-semibold text-white transition hover:brightness-95"
                    >
                      Send an enquiry
                    </Link>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />

      {event && isChecklistOpen && (
        <EventVendorChecklistModal
          event={event}
          initialCategories={selectedCategories}
          opener={modalOpener}
          onClose={() => setIsChecklistOpen(false)}
          onVisibilityChange={onChecklistVisibilityChange}
        />
      )}
    </>
  );
}

const VendorCategories = ({ onChecklistVisibilityChange }) => {
  const { eventSlug, categorySlug } = useParams();

  const { search } = useLocation();
  const navigate = useNavigate();

  const legacySearchParams = new URLSearchParams(search);

  const legacyEventName = legacySearchParams.get("event");
  const legacyCategories = legacySearchParams.get("categories");

  const resolvedEventSlug = resolveEventCategorySlug(eventSlug);

  const event = eventCategories.find(
    (category) => getEventCategorySlug(category.name) === resolvedEventSlug,
  );

  const categoryOptions = event
    ? getVendorCategoriesForEvent(resolvedEventSlug)
    : availableCategories;

  const selectedCategories = categorySlug
    ? parseVendorDirectoryCategories(categorySlug, categoryOptions)
    : categoryOptions;

  useEffect(() => {
    if (eventSlug && resolvedEventSlug !== eventSlug) {
      navigate(
        `/vendor-categories/${resolvedEventSlug}/${categorySlug || "all"}${search}`,
        { replace: true },
      );

      return;
    }

    if (eventSlug || !legacyEventName) return;

    const legacyEvent = eventCategories.find(
      (category) =>
        category.name.toLowerCase() === legacyEventName.toLowerCase(),
    );

    if (!legacyEvent) return;

    const legacyEventSlug = getEventCategorySlug(legacyEvent.name);

    const legacyCategoryOptions = getVendorCategoriesForEvent(legacyEventSlug);

    const requestedCategories = legacyCategories
      ? legacyCategories.split(",").map((category) => category.trim())
      : legacyCategoryOptions;

    const categories = legacyCategoryOptions.filter((category) =>
      requestedCategories.includes(category),
    );

    navigate(
      buildVendorDirectoryPath(
        legacyEventSlug,
        categories,
        legacyCategoryOptions,
      ),
      { replace: true },
    );
  }, [
    eventSlug,
    resolvedEventSlug,
    categorySlug,
    search,
    legacyCategories,
    legacyEventName,
    navigate,
  ]);

  return (
    <VendorDirectory
      event={event}
      eventSlug={resolvedEventSlug || "all"}
      categoryOptions={categoryOptions}
      selectedCategories={selectedCategories}
      onChecklistVisibilityChange={onChecklistVisibilityChange}
    />
  );
};

export default VendorCategories;