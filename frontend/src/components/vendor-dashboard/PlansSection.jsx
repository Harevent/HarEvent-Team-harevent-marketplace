import { Check, CheckCircle2, Sparkles } from "lucide-react";
import VendorBadges from "../VendorBadges";
import { useVendorDashboard } from "./VendorDashboardContext";

const PLAN_CARD_CLASS = {
  Basic: "vd-plan-card--basic",
  Gold: "vd-plan-card--gold",
  Platinum: "vd-plan-card--platinum",
};

function renderFeatureText(feature) {
  const separatorIndex = feature.indexOf("–");
  if (separatorIndex === -1) return feature;

  const title = feature.slice(0, separatorIndex).trim();
  const detail = feature.slice(separatorIndex + 1).trim();

  return (
    <>
      <span className="vd-plan-feature-title font-semibold">{title}</span>
      {detail ? (
        <span className="vd-plan-feature-detail"> — {detail}</span>
      ) : null}
    </>
  );
}

export default function PlansSection() {
  const { MEMBERSHIP_PLANS, selectedPlanId, setSelectedPlanId, setToast } =
    useVendorDashboard();

  return (
    <div className="space-y-6">
      <div className="vd-card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F4F8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#415A77]">
            <Sparkles size={12} className="text-[#D4145A]" />
            Vendor Membership Tiers
          </span>
          <h2 className="mt-2 text-[22px] font-bold tracking-tight text-[#0D1B2A]">
            Membership &amp; Plans
          </h2>
          <p className="mt-0.5 text-[14px] text-[#778DA9]">
            Compare Basic, Gold, and Platinum vendor packages on HarEvent.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {MEMBERSHIP_PLANS.map((plan) => {
          const isCurrent = selectedPlanId === plan.id;
          return (
            <div
              key={plan.id}
              className={`vd-plan-card ${PLAN_CARD_CLASS[plan.id] || ""} flex flex-col overflow-hidden`}
            >
              <VendorBadges plan={plan.id} size="lg" className="left-5" />

              <div className="vd-plan-header px-6 pb-5 pt-6">
                <div className="flex min-h-[54px] items-start justify-end">
                  <div className="text-right">
                    <p className="vd-plan-price">{plan.priceLabel}</p>
                    {plan.priceNote && (
                      <p className="vd-plan-price-note">{plan.priceNote}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="vd-plan-badge">
                    {isCurrent ? "Active Plan" : plan.badge}
                  </span>
                  {plan.cadence && (
                    <span className="vd-plan-cadence text-[12px] font-medium">
                      {plan.cadence}
                    </span>
                  )}
                </div>

                <h3 className="vd-plan-name mt-3 text-[22px] font-bold tracking-tight">
                  {plan.name}
                </h3>

                {plan.summary && (
                  <p className="vd-plan-summary mt-1.5 text-[13px] leading-relaxed">
                    {plan.summary}
                  </p>
                )}
              </div>

              <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                <ul className="vd-plan-features space-y-3 text-[13px] leading-relaxed">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="vd-plan-check-wrap mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                        <Check
                          size={12}
                          strokeWidth={2.6}
                          className="vd-plan-check"
                        />
                      </span>
                      <span>{renderFeatureText(feat)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanId(plan.id);
                      setToast(`Switched preview to ${plan.name}.`);
                    }}
                    disabled={isCurrent}
                    className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-semibold transition ${
                      isCurrent ? "vd-plan-current" : "vd-plan-cta"
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <CheckCircle2 size={16} />
                        Current Plan
                      </>
                    ) : (
                      `Choose ${plan.name}`
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
