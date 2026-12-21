import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import CitySearchSelect from "../components/CitySearchSelect";

import {
  getPublicVendors,
  getCurrentAccount,
  createEnquiry,
} from "../services/api";

import { toast } from "react-hot-toast";

const fieldClass =
  "h-10 w-full rounded-lg border border-[#E9D9E1] bg-[#FFFCFD] px-3.5 text-[14px] font-normal text-[#493640] outline-none transition placeholder:text-[#B29FA8] hover:border-[#D4145A] focus:border-[#D4145A] focus:bg-white";

const labelClass =
  "mb-2 block text-[14px] font-semibold tracking-tight text-[#374151]";

function Enquiry() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = location.state?.returnTo;
  const paramsRef = useRef(null);
  if (!paramsRef.current) {
    paramsRef.current = {
      vendor: searchParams.get("vendor")?.trim() || "",
      category: searchParams.get("category")?.trim() || "",
      package: searchParams.get("package")?.trim() || "",
    };
  }

  const vendorParam = searchParams.get("vendor")?.trim() || "";
  const categoryParam = searchParams.get("category")?.trim() || "";
  const packageParam = searchParams.get("package")?.trim() || "";
  const vendor =
    vendorParam || packageParam || categoryParam || "Event Professional";
  useEffect(() => {
    if (searchParams.toString()) {
      navigate(location.pathname, { replace: true, state: location.state });
    }
  }, [searchParams, navigate, location.pathname, location.state]);

  const [customerDetails, setCustomerDetails] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
  });

  const [customerLoading, setCustomerLoading] = useState(true);

  const [eventDate, setEventDate] = useState("");
  const [guests, setGuests] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [requirements, setRequirements] = useState("");

  const [backendVendor, setBackendVendor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setCustomerLoading(true);

        const response = await getCurrentAccount();

        if (response?.success && response?.user) {
          const account = response.user;

          setCustomerDetails({
            fullName: account.fullName || "",
            phoneNumber: account.phoneNumber || "",
            email: account.email || "",
          });
        }
      } catch (error) {
        toast.error("Failed to load customer:", error);
      } finally {
        setCustomerLoading(false);
      }
    };

    loadCustomer();
  }, []);

  useEffect(() => {
    document.title = `Enquiry - ${vendor} | HarEvent`;
  }, [vendor]);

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

  async function handleSubmit(event) {
    event.preventDefault();

    if (!backendVendor?._id) {
      toast.error("Vendor information is unavailable.");
      return;
    }

    const guestCountNumber = Number(guests);
    const budgetNumber = Number(budget);

    if (
      !eventDate ||
      !guests ||
      !city.trim() ||
      !budget ||
      !requirements.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!Number.isInteger(guestCountNumber) || guestCountNumber < 1) {
      toast.error("Enter a valid number of guests.");
      return;
    }

    if (!Number.isFinite(budgetNumber) || budgetNumber < 0) {
      toast.error("Enter a valid budget.");
      return;
    }

    const payload = {
      vendorId: backendVendor._id,
      eventDate,
      eventLocation: city.trim(),
      guestCount: guestCountNumber,
      budget: budgetNumber,
      message: requirements.trim(),
    };

    try {
      setSubmitting(true);

      console.log("ENQUIRY PAYLOAD:", payload);

      const response = await createEnquiry(payload);

      console.log("ENQUIRY RESPONSE:", response);

      if (response?.success) {
        toast.success(response.message || "Enquiry submitted successfully!");

        setEventDate("");
        setGuests("");
        setCity("");
        setBudget("");
        setRequirements("");
      } else {
        toast.error(response?.message || "Enquiry submission failed.");
      }
    } catch (error) {
      console.error("ENQUIRY SUBMISSION ERROR:", error);
      toast.error(error.message || "Unable to submit enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    const loadVendor = async () => {
      try {
        const response = await getPublicVendors();
        console.table(
          response.data.map((item) => ({
            businessName: item.businessName,
            publicVendorId: item.publicVendorId,
            mongoId: item._id,
            eventTypes: item.eventTypeIds
              ?.map((event) => event.name)
              .join(", "),
          })),
        );

        const vendors = Array.isArray(response)
          ? response
          : response?.data || response?.vendors || [];

        const matchedVendor = vendors.find(
          (item) =>
            item.businessName?.trim().toLowerCase() ===
            vendorParam.toLowerCase(),
        );

        setBackendVendor(matchedVendor || null);
        console.log("MATCHED VENDOR:", matchedVendor);
      } catch (error) {
        console.error("Failed to load vendor:", error);
      }
    };

    if (vendorParam) {
      loadVendor();
    }
  }, [vendorParam]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-6 sm:px-6">
      <div className="w-full max-w-xl">
        <button
          type="button"
          onClick={closeInquiry}
          className="mb-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#4B5563] transition hover:text-[#1B263B]"
        >
          <ArrowLeft size={16} /> Back to HarEvent
        </button>

        <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <header className="flex items-center justify-between gap-4 px-5 pb-4 pt-4">
            <h1 className="bg-gradient-to-r from-[#D4145A] to-[#FF7628] bg-clip-text text-[26px] font-bold tracking-tight text-transparent">
              Enquiry Form
            </h1>

            <button
              type="button"
              onClick={closeInquiry}
              aria-label="Close inquiry"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#6B7280] transition hover:bg-[#E5E7EB] hover:text-[#111827]"
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>
          </header>

          <form onSubmit={handleSubmit} className="space-y-3.5 px-5 pb-5 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Full Name</span>
                <input
                  required
                  type="text"
                  autoComplete="name"
                  aria-label="Full name"
                  placeholder="Your name"
                  value={
                    customerLoading ? "Loading..." : customerDetails.fullName
                  }
                  readOnly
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
                  value={
                    customerLoading ? "Loading..." : customerDetails.phoneNumber
                  }
                  readOnly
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
                value={customerLoading ? "Loading..." : customerDetails.email}
                readOnly
                className={fieldClass}
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Event Date</span>
                <input
                  required
                  type="date"
                  aria-label="Event date"
                  min={new Date().toISOString().split("T")[0]}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Number of Guests</span>
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="e.g. 150"
                  className={fieldClass}
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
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

              <label className="block">
                <span className={labelClass}>Budget (₹)</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 200000"
                  className={fieldClass}
                />
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>Customer Requirements</span>
              <textarea
                required
                rows={2}
                aria-label="Customer requirements"
                placeholder="Share your event details, preferences, or special requests..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full resize-none rounded-lg border border-[#E9D9E1] bg-[#FFFCFD] px-3.5 py-2.5 text-[14px] font-normal leading-6 text-[#493640] outline-none transition placeholder:text-[#B29FA8] hover:border-[#D4145A] focus:border-[#D4145A] focus:bg-white"
              />
            </label>

            <button
              type="submit"
              disabled={submitting || customerLoading || !backendVendor}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 text-[14px] font-semibold text-white transition hover:brightness-105"
            >
              <Send size={15} />
              {submitting ? "Submitting..." : "Submit Inquiry"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default Enquiry;
