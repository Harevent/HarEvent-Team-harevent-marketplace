import { Check } from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function PlansSection() {
  const { MEMBERSHIP_PLANS, selectedPlanId, setSelectedPlanId, setToast } = useVendorDashboard();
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
                      className={`vd-card flex flex-col justify-between p-6 ${
                        isCurrent ? "ring-2 ring-[#1B263B]" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-bold uppercase tracking-wider text-[#415A77]">
                            {plan.id} Tier
                          </span>
                          <span
                            className={`rounded px-2.5 py-0.5 text-[11.5px] font-bold uppercase ${
                              isCurrent
                                ? "bg-[#0D1B2A] text-[#E0E1DD]"
                                : "bg-[#E0E1DD]/70 text-[#415A77]"
                            }`}
                          >
                            {isCurrent ? "Active" : plan.badge}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[20px] font-bold text-[#0D1B2A]">
                          {plan.name}
                        </h3>
                        <p className="mt-1 text-[17px] font-bold text-[#415A77]">
                          {plan.price}
                        </p>
                        <p className="mt-0.5 text-[13px] text-[#778DA9]">
                          {plan.cadence}
                        </p>
                        <p className="mt-3 text-[14px] text-[#415A77]">
                          {plan.summary}
                        </p>

                        <ul className="mt-4 space-y-2.5 border-t border-[#E0E1DD] pt-4 text-[13.5px] leading-relaxed text-[#1B263B]">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <Check
                                size={15}
                                className="mt-0.5 shrink-0 text-[#415A77]"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setToast(`Switched preview to ${plan.name}.`);
                        }}
                        disabled={isCurrent}
                        className={`mt-6 h-10 w-full ${
                          isCurrent
                            ? "rounded-lg border border-[#E0E1DD] bg-[#F4F5F3] text-[14px] font-medium text-[#778DA9]"
                            : "vd-btn-primary"
                        }`}
                      >
                        {isCurrent ? "Current Plan" : `Choose ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
  );
}
