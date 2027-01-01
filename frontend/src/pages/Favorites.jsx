import { useEffect, useState } from "react";
import { Heart, MapPin, Search, ArrowRight, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getVendorById } from "../data/vendors";

const Favorites = () => {
  const [savedVendors, setSavedVendors] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadSavedVendors = () => {
      try {
        const savedIds = JSON.parse(
          window.localStorage.getItem("harevent-saved-vendors") || "[]",
        );
        setSavedVendors(
          [...new Set(savedIds.map(String))]
            .map((id) => getVendorById(id))
            .filter(Boolean),
        );
      } catch {
        setSavedVendors([]);
      }
    };

    loadSavedVendors();
    window.addEventListener("storage", loadSavedVendors);
    return () => window.removeEventListener("storage", loadSavedVendors);
  }, []);

  const removeFavorite = (vendorId) => {
    try {
      const savedIds = JSON.parse(
        window.localStorage.getItem("harevent-saved-vendors") || "[]",
      );
      const nextIds = savedIds.filter((id) => String(id) !== String(vendorId));
      window.localStorage.setItem(
        "harevent-saved-vendors",
        JSON.stringify(nextIds),
      );
      setSavedVendors((current) =>
        current.filter((vendor) => String(vendor.id) !== String(vendorId)),
      );
    } catch {
      setSavedVendors((current) =>
        current.filter((vendor) => String(vendor.id) !== String(vendorId)),
      );
    }
  };

  const filteredVendors = savedVendors.filter((vendor) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return [vendor.businessName, vendor.fullName, vendor.category, vendor.location]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFFDFE] font-poppins text-[#30232B]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1280px] px-4 pb-16 pt-7 sm:px-6 lg:px-8 lg:pt-9">
        <header className="mb-6 flex justify-end">
          {savedVendors.length > 0 && (
            <div className="relative w-full sm:w-[280px]">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A18C95]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search favorites"
                className="h-11 w-full rounded-full border border-[#E8D7DE] bg-white pl-11 pr-4 text-[14px] text-[#30232B] outline-none transition placeholder:text-[#A5949C] focus:border-[#D4145A] focus:ring-4 focus:ring-[#D4145A]/10"
              />
            </div>
          )}
        </header>

        {savedVendors.length === 0 ? (
          <section className="relative min-h-[440px] overflow-hidden rounded-[28px] border border-[#EDE0E5] bg-white px-5 py-14 text-center shadow-[0_14px_40px_rgba(67,38,52,0.055)] sm:px-10">
            <div aria-hidden="true" className="absolute left-1/2 top-14 h-52 w-52 -translate-x-1/2 rounded-full bg-[#FFF2F6] blur-3xl" />
            <div className="relative mx-auto max-w-[560px]">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#F1D7E1] bg-[linear-gradient(145deg,#FFF8FA,#FFF0F5)] shadow-[0_14px_32px_rgba(212,20,90,0.10)]">
                <Heart size={42} strokeWidth={1.6} className="text-[#D4145A]" />
              </div>
              <h2 className="mt-7 text-[24px] font-bold tracking-[-0.02em] text-[#30232B]">
                No favorites yet
              </h2>
              <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-6 text-[#806D76]">
                Save the vendors you love while browsing. They will appear here for quick comparison and follow-up.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/vendor-categories"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[linear-gradient(90deg,#D4145A,#FF7628)] px-6 text-[14px] font-bold text-white shadow-[0_9px_20px_rgba(212,20,90,0.18)] transition hover:-translate-y-0.5"
                >
                  Explore vendors <ArrowRight size={16} />
                </Link>
                <Link
                  to="/event-planners"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-[#E8D2DB] bg-white px-6 text-[14px] font-semibold text-[#5B4851] transition hover:border-[#D4145A]/40 hover:text-[#C91453]"
                >
                  Browse event planners
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <>
            {filteredVendors.length === 0 ? (
              <section className="rounded-[24px] border border-[#EDE0E5] bg-white px-5 py-16 text-center">
                <h2 className="text-[20px] font-bold text-[#30232B]">No matching favorites</h2>
                <p className="mt-2 text-[14px] text-[#927E87]">Try a different vendor, city or category name.</p>
              </section>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredVendors.map((vendor) => (
                  <article
                    key={vendor.id}
                    className="group overflow-hidden rounded-[22px] border border-[#EDE0E5] bg-white shadow-[0_10px_28px_rgba(67,38,52,0.055)] transition hover:-translate-y-1 hover:border-[#E9C5D3] hover:shadow-[0_18px_36px_rgba(212,20,90,0.12)]"
                  >
                    <div className="relative h-[210px] overflow-hidden bg-[#FFF3F7]">
                      <img
                        src={vendor.portfolioImage}
                        alt={vendor.imageAlt || vendor.fullName}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={() => removeFavorite(vendor.id)}
                        aria-label={`Remove ${vendor.fullName} from favorites`}
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/95 text-[#D4145A] shadow-[0_8px_18px_rgba(67,38,52,0.12)] transition hover:bg-[#FFF0F5]"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                    <div className="p-5">
                      <p className="mb-1 text-[12px] font-bold uppercase tracking-[0.08em] text-[#D4145A]">
                        {vendor.category}
                      </p>
                      <h2 className="truncate text-[17px] font-bold text-[#30232B]">
                        {vendor.fullName || vendor.businessName}
                      </h2>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[#806D76]">
                        <MapPin size={14} className="text-[#D4145A]" />
                        {vendor.location}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-[#F2E7EC] pt-4">
                        <span className="text-[14px] font-bold text-[#C91453]">
                          {vendor.priceFrom}
                        </span>
                        <Link
                          to={`/vendors/${vendor.id}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8D1DC] px-4 text-[13px] font-bold text-[#51434B] transition hover:border-[#D4145A] hover:text-[#C91453]"
                        >
                          View profile <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Favorites;
