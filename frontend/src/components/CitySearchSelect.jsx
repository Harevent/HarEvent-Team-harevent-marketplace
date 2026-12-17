import { useCallback, useEffect, useMemo, useState } from "react";
import SearchableSelect from "./SearchableSelect";
import { searchIndianCities } from "../data/cities";

const POPULAR_INDIAN_CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Jaipur",
  "Ahmedabad",
  "Surat",
  "Goa",
  "Udaipur",
  "Chandigarh",
  "Lucknow",
  "Indore",
  "Nagpur",
  "Kochi",
  "Bhopal",
  "Vadodara",
  "Coimbatore",
  "Visakhapatnam",
  "Patna",
  "Guwahati",
  "Varanasi",
  "Agra",
  "Amritsar",
  "Dehradun",
  "Mysuru",
  "Nashik",
  "Thane",
  "Navi Mumbai",
  "Gurugram",
  "Noida",
];

function dedupeCities(list) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const clean = String(item ?? "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

export default function CitySearchSelect({
  value,
  onChange,
  priorityCities = [],
  placeholder = "Search or select city",
  searchPlaceholder = "Type city name...",
  ariaLabel = "City",
  name,
  required = false,
  disabled = false,
  className = "",
  containerClassName = "",
  variant = "default",
}) {
  const [query, setQuery] = useState("");
  const [apiCities, setApiCities] = useState([]);
  const [loading, setLoading] = useState(false);

  const baseCities = useMemo(
    () => dedupeCities([...priorityCities, ...POPULAR_INDIAN_CITIES]),
    [priorityCities],
  );

  const handleQueryChange = useCallback((nextQuery) => {
    setQuery(nextQuery);
    if (nextQuery.trim().length < 2) {
      setApiCities([]);
      setLoading(false);
    } else {
      setLoading(true);
    }
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return undefined;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const results = await searchIndianCities(trimmed, { limit: 15 });
        if (!cancelled) {
          setApiCities(Array.isArray(results) ? results : []);
        }
      } catch {
        if (!cancelled) {
          setApiCities([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const options = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return dedupeCities(value ? [value, ...baseCities] : baseCities);
    }

    const q = trimmed.toLowerCase();
    const localMatches = baseCities.filter((city) =>
      city.toLowerCase().includes(q),
    );
    const merged = dedupeCities([...localMatches, ...apiCities]);

    if (
      trimmed.length >= 2 &&
      !merged.some((city) => city.toLowerCase() === q)
    ) {
      merged.push(trimmed);
    }

    return merged;
  }, [apiCities, baseCities, query, value]);

  return (
    <SearchableSelect
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      ariaLabel={ariaLabel}
      name={name}
      required={required}
      disabled={disabled}
      className={className}
      containerClassName={containerClassName}
      variant={variant}
      showSearchIcon
      searchable
      filterOptions={false}
      loading={loading}
      emptyText="No matching cities found"
      onQueryChange={handleQueryChange}
    />
  );
}
