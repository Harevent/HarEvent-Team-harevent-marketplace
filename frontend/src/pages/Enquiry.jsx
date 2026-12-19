import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { searchIndianCities } from "../data/cities";
import SearchableSelect from "../components/SearchableSelect";
import CitySearchSelect from "../components/CitySearchSelect";

const fieldClass =
  "h-10 w-full rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 text-[14px] font-normal text-[#493640] outline-none placeholder:text-[#B3A3AA] focus:border-[#D4145A]";

const labelClass =
  "mb-1 block text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#7D656F]";

function Enquiry() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = location.state?.returnTo;
  const vendorParam = searchParams.get("vendor")?.trim() || "";
  const categoryParam = searchParams.get("category")?.trim() || "";
  const packageParam = searchParams.get("package")?.trim() || "";
  const vendor =
    vendorParam || packageParam || categoryParam || "Event Professional";
  const [submitted, setSubmitted] = useState(false);
  const [guests, setGuests] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [phone, setPhone] = useState("");
  const guestOptions = [
    "Below 50",
    "50 - 100",
    "100 - 250",
    "250 - 500",
    "500 - 1000",
    "1000+",
  ];
  const budgetOptions = [
    "Below ₹50,000",
    "₹50,000 – ₹1 Lakh",
    "₹1 Lakh – ₹3 Lakh",
    "₹3 Lakh – ₹5 Lakh",
    "₹5 Lakh – ₹10 Lakh",
    "Above ₹10 Lakh",
  ];

  useEffect(() => {
    document.title = `Enquiry - ${vendor} | HarEvent`;
  }, [vendor]);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  function closeInquiry() {
    if (
      typeof returnTo === "string" &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//")
    ) {
      navigate(-1);
      return;
    }

    navigate("/vendor-categories", { replace: true });
  }

  useEffect(() => {
    const query = city.trim();

    if (query.length < 2) {
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const options = await searchIndianCities(query, { limit: 8 });
        if (!cancelled) {
          setCityOptions(options);
          setCityDropdownOpen(options.length > 0);
          setCitySearchError("");
        }
      } catch (error) {
        console.error("Enquiry city search failed:", error);
        if (!cancelled) {
          setCityOptions([]);
          setCityDropdownOpen(false);
          setCitySearchError(
            "City suggestions are unavailable. You can still enter your city.",
          );
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [city]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!budget) {
      setBudgetError("Please select a budget range.");
      return;
    }

    setSubmitted(true);
  }

  function closeInquiry() {
    if (
      typeof returnTo === "string" &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//")
    ) {
      navigate(-1);
      return;
    }

    navigate("/vendor-categories", { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF8FA] px-4 py-3 sm:px-6 sm:py-4">
      <div className="w-full max-w-2xl">
        <button
          type="button"
          onClick={closeInquiry}
          className="mb-2 inline-flex items-center gap-2 text-[14px] font-medium text-[#78646E] hover:text-[#D4145A]"
        >
          <ArrowLeft size={16} /> Back to HarEvent
        </button>

        <div className="rounded-2xl border border-[#F1DDE5] bg-white shadow-[0_12px_32px_rgba(89,32,55,0.08)]">
          <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-4 sm:px-7 sm:pt-5">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-[#30232B] sm:text-2xl">
                Enquiry Form
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[14px] font-medium text-[#78646E]">
                <span>For</span>
                <span className="font-semibold text-[#D4145A]">{vendor}</span>
                {vendorParam && categoryParam && (
                  <span className="rounded-full bg-[#FFF0F5] px-2.5 py-0.5 text-[12px] font-medium text-[#B41049]">
                    {categoryParam}
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={closeInquiry}
              aria-label="Close inquiry"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F1F4] text-[#8A7580] transition hover:bg-[#FCE8F0] hover:text-[#D4145A]"
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>
          </header>

          <form
            onSubmit={handleSubmit}
            className="space-y-2.5 px-5 pb-5 sm:px-7 sm:pb-6"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Full Name</span>
                <input
                  required
                  type="text"
                  autoComplete="name"
                  aria-label="Full name"
                  placeholder="Your name"
                  className={fieldClass}
                />
              </label>

              <label className="block">
                <span className={labelClass}>Mobile</span>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="tel"
                  aria-label="Mobile"
                  placeholder="10-digit number"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  className={fieldClass}
                />
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>Email</span>
              <input
                required
                type="email"
                autoComplete="email"
                aria-label="Email"
                placeholder="you@example.com"
                className={fieldClass}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Event Date</span>
                <input
                  required
                  type="date"
                  aria-label="Event date"
                  min={new Date().toISOString().split("T")[0]}
                  className={fieldClass}
                />
              </label>

              <div>
                <span className={labelClass}>Guests</span>
                <SearchableSelect
                  required
                  searchable={false}
                  showSearchIcon={false}
                  variant="compact"
                  value={guests}
                  onChange={setGuests}
                  options={guestOptions}
                  placeholder="Select guests"
                  ariaLabel="Guests"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <span className={labelClass}>City</span>
                <CitySearchSelect
                  required
                  variant="compact"
                  value={city}
                  onChange={setCity}
                  placeholder="Search or select city"
                  ariaLabel="City"
                />
              </div>

              <div>
                <span className={labelClass}>Budget</span>
                <SearchableSelect
                  searchable={false}
                  showSearchIcon={false}
                  variant="compact"
                  value={budget}
                  onChange={setBudget}
                  options={budgetOptions}
                  placeholder="Select budget"
                  ariaLabel="Budget"
                />
              </div>
            </div>

            <label className="block">
              <span className={labelClass}>Customer Requirements</span>
              <textarea
                required
                rows={2}
                aria-label="Customer requirements"
                placeholder="Share your event details, preferences, or special requests..."
                className="w-full resize-none rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-2 text-[14px] font-normal leading-5 text-[#493640] outline-none placeholder:text-[#B3A3AA] focus:border-[#D4145A]"
              />
            </label>

            <div className="flex items-center gap-2.5 rounded-lg border border-[#F8D7E2] bg-[#FFF0F5] px-3 py-2 text-[13.5px] leading-5 text-[#765865]">
              <ShieldCheck size={15} className="shrink-0 text-[#D4145A]" />
              <p>Shared only with {vendor}. No spam.</p>
            </div>

            <button
              type="submit"
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 text-[14px] font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105"
            >
              <Send size={15} /> Submit Inquiry
            </button>
            {submitted && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl bg-[#F0FAF3] px-4 py-2.5 text-[14px] leading-5 text-[#247A45]"
              >
                <CheckCircle2 size={16} className="shrink-0" />
                This is a UI preview. Inquiry submission is not connected yet.
              </p>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

export default Enquiry;
