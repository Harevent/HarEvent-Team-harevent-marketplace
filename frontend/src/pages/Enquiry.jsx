import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MessageCircle,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

function Enquiry() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = location.state?.returnTo;
  const vendor = searchParams.get("vendor") || "Event Professional";
  const category = searchParams.get("category") || "Vendor";
  const eventName = searchParams.get("event");
  const [submitted, setSubmitted] = useState(false);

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
        <button
          type="button"
          onClick={closeInquiry}
          className="mb-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#78646E] hover:text-[#D4145A]"
        >
          <ArrowLeft size={16} /> Back to HarEvent
        </button>

        <div className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white shadow-[0_12px_32px_rgba(89,32,55,0.08)]">
          <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
            <div>
              <p className="text-[14px] font-bold uppercase tracking-[0.1em] text-[#D4145A]">
                {eventName ? `${eventName} booking · ` : "Direct inquiry · "}
                {category}
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#30232B] sm:text-2xl">
                {vendor}
              </h1>
              <p className="mt-1 text-[14px] leading-6 text-[#8A7580]">
                {eventName
                  ? `Share a few details so the ${vendor.toLowerCase()} can prepare a quote for your ${eventName.toLowerCase()}.`
                  : "Share a few details so the professional can understand your event."}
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
            className="space-y-3 px-5 pb-5 sm:px-6 sm:pb-6"
          >
            <label className="block text-[14px] font-semibold text-[#493640]">
              Your Full Name
              <span className="mt-1.5 flex h-10 items-center gap-2.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <UserRound size={15} className="shrink-0 text-[#D4145A]" />
                <input
                  required
                  autoComplete="name"
                  placeholder="e.g. Priya Sharma"
                  className="min-w-0 flex-1 bg-transparent text-[14px] font-normal outline-none placeholder:text-[#B3A3AA]"
                />
              </span>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[14px] font-semibold text-[#493640]">
                Phone (WhatsApp)
                <span className="mt-1.5 flex h-10 items-center gap-2.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                  <MessageCircle
                    size={15}
                    className="shrink-0 text-[#D4145A]"
                  />
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    className="min-w-0 flex-1 bg-transparent text-[14px] font-normal outline-none placeholder:text-[#B3A3AA]"
                  />
                </span>
              </label>
              <label className="block text-[14px] font-semibold text-[#493640]">
                Event Date
                <span className="mt-1.5 flex h-10 items-center gap-2.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                  <CalendarDays size={15} className="shrink-0 text-[#D4145A]" />
                  <input
                    type="date"
                    className="min-w-0 flex-1 bg-transparent text-[14px] font-normal text-[#493640] outline-none"
                  />
                </span>
              </label>
            </div>

            <label className="block text-[14px] font-semibold text-[#493640]">
              Approx. Guest Count & Requirements
              <textarea
                required
                rows={3}
                placeholder="Tell the vendor about your event, guest size, and specific wishes..."
                className="mt-1.5 w-full resize-y rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-2.5 text-[14px] font-normal leading-6 outline-none placeholder:text-[#B3A3AA] focus:border-[#D4145A]"
              />
            </label>

            <div className="flex items-start gap-2.5 rounded-lg border border-[#F8D7E2] bg-[#FFF0F5] px-3 py-2.5 text-[14px] leading-5 text-[#765865]">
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
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 py-3 text-[14px] font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105"
            >
              <Send size={15} /> Submit Inquiry
            </button>
            {submitted && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl bg-[#F0FAF3] px-4 py-3 text-[14px] leading-6 text-[#247A45]"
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
