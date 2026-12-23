import { useCallback, useEffect, useMemo, useState } from "react";
import SearchableSelect from "./SearchableSelect";
import { searchIndianCities } from "../data/cities";

function dedupeCities(list) {
  const seen = new Set();

  return list.filter((item) => {
    const clean = String(item ?? "").trim();
    if (!clean) return false;

    const key = clean.toLowerCase();

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

export default function CitySearchSelect({
  value,
  onChange,
  placeholder = "Search city",
  searchPlaceholder = "Type at least 2 characters...",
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

    if (trimmed.length < 2) return undefined;

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const results = await searchIndianCities(trimmed, {
          limit: 15,
        });

        if (!cancelled) {
          setApiCities(Array.isArray(results) ? results : []);
        }
      } catch (error) {
        console.error("City search failed:", error);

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

    if (trimmed.length < 2) {
      return value ? [value] : [];
    }

    return dedupeCities(apiCities);
  }, [apiCities, query, value]);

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
