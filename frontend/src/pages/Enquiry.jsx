import { useState } from "react";
import { ArrowLeft, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

const eventTypes = [
  "Wedding",
  "Reception",
  "Pre-Wedding",
  "Birthday",
  "Corporate",
  "Other",
];

const fieldClass =
  "h-10 w-full rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 text-[14px] font-normal text-[#493640] outline-none placeholder:text-[#B3A3AA] focus:border-[#D4145A]";

function Enquiry() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = location.state?.returnTo;
  const vendor = searchParams.get("vendor") || "Event Professional";
  const [submitted, setSubmitted] = useState(false);
  const [eventType, setEventType] = useState("Wedding");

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

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF8FA] px-4 py-4 sm:px-6 sm:py-6">
      <div className="w-full max-w-lg">
        <button type="button" onClick={closeInquiry} className="mb-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#78646E] hover:text-[#D4145A]">
          <ArrowLeft size={16} /> Back to HarEvent
        </button>

        <div className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white shadow-[0_12px_32px_rgba(89,32,55,0.08)]">
          <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
            <h1 className="text-xl font-semibold tracking-tight text-[#30232B] sm:text-2xl">
              Enquiry Form
            </h1>
            <button type="button" onClick={closeInquiry} aria-label="Close inquiry" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F1F4] text-[#8A7580] transition hover:bg-[#FCE8F0] hover:text-[#D4145A]">
              <span aria-hidden="true" className="text-xl leading-none">×</span>
            </button>
          </header>

          <form onSubmit={handleSubmit} className="space-y-3 px-5 pb-5 sm:px-6 sm:pb-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                type="date"
                aria-label="Event date"
                min={new Date().toISOString().split("T")[0]}
                className={fieldClass}
              />
              <select required defaultValue="" aria-label="Guests" className={fieldClass}>
                <option value="">Select guests</option>
                <option>Below 50</option>
                <option>50 - 100</option>
                <option>100 - 250</option>
                <option>250 - 500</option>
                <option>500 - 1000</option>
                <option>1000+</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {eventTypes.map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setEventType(type)}
                  aria-pressed={eventType === type}
                  className={`rounded-lg border px-3.5 py-2 text-[14px] font-semibold transition ${
                    eventType === type
                      ? "border-transparent bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white"
                      : "border-[#EED5DF] bg-[#FFFAFC] text-[#493640] hover:border-[#D4145A]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <select defaultValue="" aria-label="Budget" className={fieldClass}>
              <option value="">Select budget</option>
              <option>Below ₹50,000</option>
              <option>₹50,000 - ₹1 Lakh</option>
              <option>₹1 Lakh - ₹3 Lakh</option>
              <option>₹3 Lakh - ₹5 Lakh</option>
              <option>Above ₹5 Lakh</option>
            </select>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                type="text"
                autoComplete="name"
                aria-label="Full name"
                placeholder="Your name"
                className={fieldClass}
              />
              <input
                required
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel"
                aria-label="Mobile"
                placeholder="10-digit number"
                className={fieldClass}
              />
            </div>

            <input
              required
              type="email"
              autoComplete="email"
              aria-label="Email"
              placeholder="you@example.com"
              className={fieldClass}
            />

            <textarea
              required
              rows={3}
              aria-label="Customer requirements"
              placeholder="Share your event details, preferences, or special requests..."
              className="w-full resize-y rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-2.5 text-[14px] font-normal leading-6 text-[#493640] outline-none placeholder:text-[#B3A3AA] focus:border-[#D4145A]"
            />

            <div className="flex items-start gap-2.5 rounded-lg border border-[#F8D7E2] bg-[#FFF0F5] px-3 py-2.5 text-[14px] leading-5 text-[#765865]">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#D4145A]" />
              <p>Shared only with {vendor}. No spam.</p>
            </div>

            <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 py-3 text-[14px] font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105">
              <Send size={15} /> Submit Inquiry
            </button>
            {submitted && (
              <p role="status" className="flex items-center gap-2 rounded-xl bg-[#F0FAF3] px-4 py-3 text-[14px] leading-6 text-[#247A45]">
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
