import { Check } from "lucide-react";
import VendorBadges from "../VendorBadges";
import { useVendorDashboard } from "./VendorDashboardContext";

const PLAN_CARD_CLASS = {
  Basic: "vd-plan-card--basic",
  Gold: "vd-plan-card--gold",
  Platinum: "vd-plan-card--platinum",
};

export default function PlansSection() {
  const { MEMBERSHIP_PLANS, selectedPlanId, setSelectedPlanId, setToast } =
    useVendorDashboard();

  return (
    <div className="space-y-5">
      <div className="vd-card p-5">
        <h2 className="text-[20px] font-bold text-[#0D1B2A]">
          Membership &amp; Plans
        </h2>
        <p className="mt-0.5 text-[14px] text-[#778DA9]">
          Compare Basic, Gold, and Platinum vendor packages on HarEvent.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {MEMBERSHIP_PLANS.map((plan) => {
          const isCurrent = selectedPlanId === plan.id;
          return (
            <div
              key={plan.id}
              className={`vd-plan-card ${PLAN_CARD_CLASS[plan.id] || ""} flex flex-col p-6`}
            >
              <VendorBadges plan={plan.id} size="lg" className="right-5" />
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
              <span className="vd-plan-badge self-start">
                {isCurrent ? "Active" : plan.badge}
              </span>

              <h3 className="vd-plan-name mt-3 text-[20px] font-bold">
                {plan.name}
              </h3>
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
              <p className="vd-plan-price mt-2">{plan.priceLabel}</p>
              {plan.priceNote && (
                <p className="vd-plan-price-note">{plan.priceNote}</p>
              )}

              <ul className="vd-plan-features mt-4 space-y-2.5 border-t pt-4 text-[13.5px] leading-relaxed">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      size={15}
                      className="vd-plan-check mt-0.5 shrink-0"
                    />
                    <span>{feat}</span>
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
                  className={`h-10 w-full ${
                    isCurrent ? "vd-plan-current" : "vd-btn-primary"
                  }`}
                >
                  {isCurrent ? "Current Plan" : `Choose ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
