import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  CheckCircle2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { searchIndianCities } from "../data/cities";

function Enquiry() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = location.state?.returnTo;
  const vendor = searchParams.get("vendor") || "Event Professional";
  const category = searchParams.get("category") || "Vendor";
  const eventName = searchParams.get("event");
  const [submitted, setSubmitted] = useState(false);
  const [city, setCity] = useState("");
  const [cityOptions, setCityOptions] = useState([]);
  const [citySearchError, setCitySearchError] = useState("");
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [budget, setBudget] = useState("");
  const [budgetDropdownOpen, setBudgetDropdownOpen] = useState(false);
  const [budgetError, setBudgetError] = useState("");
  const budgetOptions = [
    "Below ₹50,000",
    "₹50,000 – ₹1 Lakh",
    "₹1 Lakh – ₹3 Lakh",
    "₹3 Lakh – ₹5 Lakh",
    "₹5 Lakh – ₹10 Lakh",
    "Above ₹10 Lakh",
  ];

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
          setCitySearchError("City suggestions are unavailable. You can still enter your city.");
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
    <main className="flex min-h-screen items-center justify-center bg-[#FFF8FA] px-4 py-2 sm:px-6 sm:py-3">
      <div className="w-full max-w-[38rem]">
        <button
          type="button"
          onClick={closeInquiry}
          className="mb-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#78646E] hover:text-[#D4145A]"
        >
          <ArrowLeft size={16} /> Back to HarEvent
        </button>

        <div className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white shadow-[0_12px_32px_rgba(89,32,55,0.08)]">
          <header className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 pb-2 pt-3 sm:px-6 sm:pt-4">
            <div className="min-w-0 flex-1">
              <p className="truncate whitespace-nowrap text-[12px] font-bold uppercase tracking-[0.1em] text-white sm:text-[13px]">
                {eventName ? `${eventName} booking · ` : "Direct inquiry · "}
                {category}
              </p>
              <h1 className="mt-1 truncate whitespace-nowrap text-base font-semibold tracking-tight text-white sm:text-lg">
                {vendor}
              </h1>
              <p className="mt-1 text-[14px] leading-6 text-white/90">
                {eventName
                  ? `Share a few details so the ${vendor.toLowerCase()} can prepare a quote for your ${eventName.toLowerCase()}.`
                  : "Share a few details so the professional can understand your event."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeInquiry}
              aria-label="Close inquiry"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>
          </header>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-x-4 gap-y-2.5 px-5 pb-4 pt-3 sm:grid-cols-2 sm:px-6 sm:pb-5 sm:pt-4"
          >
            <label className="block text-[13px] font-semibold text-[#493640]">
              Your Full Name
              <span className="mt-1 flex h-9 items-center rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <input
                  required
                  autoComplete="name"
                  name="customerName"
                  placeholder="e.g. Priya Sharma"
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-[13px] placeholder:text-[#B3A3AA]"
                />
              </span>
            </label>

            <label className="block text-[13px] font-semibold text-[#493640]">
              Phone (WhatsApp)
              <span className="mt-1 flex h-9 items-center rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <input
                  required
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+91 98765 43210"
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-[13px] placeholder:text-[#B3A3AA]"
                />
              </span>
            </label>

            <label className="block text-[13px] font-semibold text-[#493640]">
              Email Address
              <span className="mt-1 flex h-9 items-center rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-[13px] placeholder:text-[#B3A3AA]"
                />
              </span>
            </label>

            <label className="block text-[13px] font-semibold text-[#493640]">
              Event Date
              <span className="mt-1 flex h-9 items-center rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <input
                  required
                  type="date"
                  name="eventDate"
                  min={new Date().toISOString().slice(0, 10)}
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-[#493640] outline-none accent-[#D4145A]"
                />
              </span>
            </label>

            <label className="relative block text-[13px] font-semibold text-[#493640]">
              City
              <span className="mt-1 flex h-9 items-center rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <input
                  required
                  name="city"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(event) => {
                    setCity(event.target.value);
                    setCityOptions([]);
                    setCitySearchError("");
                    setCityDropdownOpen(false);
                  }}
                  onFocus={() => setCityDropdownOpen(cityOptions.length > 0)}
                  onBlur={() => setCityDropdownOpen(false)}
                  placeholder="Search your city"
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-[13px] placeholder:text-[#B3A3AA]"
                />
              </span>
              {cityDropdownOpen && cityOptions.length > 0 && (
                <div
                  role="listbox"
                  aria-label="City suggestions"
                  className="absolute left-0 right-0 top-full z-30 mt-1 max-h-40 overflow-y-auto rounded-lg border border-[#F1DDE5] bg-white p-1 shadow-lg"
                >
                  {cityOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="option"
                      aria-selected={city === option}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setCity(option);
                        setCityDropdownOpen(false);
                      }}
                      className={`block w-full rounded-md px-3 py-1.5 text-left text-[13px] font-medium transition ${
                        city === option
                          ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white"
                          : "text-[#493640] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
              {city.trim().length >= 2 && citySearchError && (
                <span className="mt-1 block text-[11px] font-normal text-[#A34D61]">
                  {citySearchError}
                </span>
              )}
            </label>

            <label className="block text-[13px] font-semibold text-[#493640]">
              Number of Guests
              <span className="mt-1 flex h-9 items-center rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <input
                  required
                  type="number"
                  name="guestCount"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="e.g. 150"
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-[13px] placeholder:text-[#B3A3AA]"
                />
              </span>
            </label>

            <div
              className="relative sm:col-span-2"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setBudgetDropdownOpen(false);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setBudgetDropdownOpen(false);
              }}
            >
              <label
                htmlFor="enquiry-budget"
                className="block text-[13px] font-semibold text-[#493640]"
              >
              Budget Range
              </label>
              <input type="hidden" name="budget" value={budget} />
              <button
                id="enquiry-budget"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={budgetDropdownOpen}
                aria-controls="enquiry-budget-options"
                onClick={() => setBudgetDropdownOpen((open) => !open)}
                className="mt-1 flex h-9 w-full items-center justify-between rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 text-left text-[14px] font-normal text-[#493640] outline-none transition focus:border-[#D4145A]"
              >
                <span
                  className={
                    budget ? "" : "text-[13px] text-[#8A7580]"
                  }
                >
                  {budget || "Select your budget"}
                </span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${budgetDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              {budgetDropdownOpen && (
                <div
                  id="enquiry-budget-options"
                  role="listbox"
                  aria-label="Budget range"
                  className="absolute left-0 right-0 top-full z-30 mt-1 rounded-lg border border-[#F1DDE5] bg-white p-1 shadow-lg"
                >
                  {budgetOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="option"
                      aria-selected={budget === option}
                      onClick={() => {
                        setBudget(option);
                        setBudgetError("");
                        setBudgetDropdownOpen(false);
                      }}
                      className={`block w-full rounded-md px-3 py-1.5 text-left text-[13px] font-medium transition ${
                        budget === option
                          ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white"
                          : "text-[#493640] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
              {budgetError && (
                <span className="mt-1 block text-[11px] font-normal text-[#A34D61]">
                  {budgetError}
                </span>
              )}
            </div>

            <label className="block text-[13px] font-semibold text-[#493640] sm:col-span-2">
              Customer Requirements
              <textarea
                required
                name="requirements"
                rows={2}
                placeholder="Share event details, guest needs, and any specific requests..."
                className="mt-1 min-h-[60px] w-full resize-none rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-1.5 text-[13px] font-normal leading-5 outline-none placeholder:text-[13px] placeholder:text-[#B3A3AA] focus:border-[#D4145A]"
              />
            </label>

            <div className="flex items-start gap-2 rounded-lg border border-[#F8D7E2] bg-[#FFF0F5] px-3 py-1.5 text-[12px] leading-4 text-[#765865] sm:col-span-2">
              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-[#D4145A]"
              />
              <p>
                Your inquiry details will be ready to share with the selected
                event professional.
              </p>
            </div>

            <button
              type="submit"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 py-2 text-[14px] font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105 sm:col-span-2"
            >
              <Send size={15} /> Submit Inquiry
            </button>
            {submitted && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl bg-[#F0FAF3] px-4 py-3 text-[14px] leading-6 text-[#247A45] sm:col-span-2"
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
