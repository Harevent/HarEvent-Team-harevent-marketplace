import {
  ANALYTICS_KPI_DATA,
  PROFILE_VISIBILITY_DATA,
} from "../../data/vendorDashboardData";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function AnalyticsSection() {
  const { account, visibleCustomerServices } = useVendorDashboard();
  return (
<div className="space-y-6">
              <div className="vd-kpi-grid">
                {[
                  ...ANALYTICS_KPI_DATA,
                  {
                    label: "Avg. Reply Time",
                    val: account.typicalResponseTime,
                    sub: "Profile response target",
                  },
                ].map((m) => (
                  <div key={m.label} className="vd-kpi-cell">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                      {m.label}
                    </p>
                    <p className="mt-1.5 text-[22px] font-bold tabular-nums text-[#0D1B2A]">
                      {m.val}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#415A77]">{m.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="vd-card p-6 xl:col-span-7">
                  <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                    Monthly Profile Visibility
                  </h3>
                  <p className="mt-0.5 text-[14px] text-[#778DA9]">
                    Baseline activity overview ready to connect to live
                    analytics.
                  </p>

                  <div className="mt-8 flex h-44 items-end justify-between gap-3 border-b border-[#E0E1DD] pb-3">
                    {PROFILE_VISIBILITY_DATA.map((bar) => (
                      <div
                        key={bar.m}
                        className="flex flex-1 flex-col items-center gap-2"
                      >
                        <div className="flex h-36 w-full max-w-[44px] items-end rounded-t-md bg-[#E0E1DD]/50">
                          <div
                            className="w-full rounded-t-md bg-[#415A77]"
                            style={{ height: `${bar.h}%` }}
                          />
                        </div>
                        <span className="text-[13px] font-medium text-[#415A77]">
                          {bar.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="vd-card p-6 xl:col-span-5">
                  <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                    Top Viewed Services
                  </h3>
                  <div className="mt-4 space-y-3.5">
                    {visibleCustomerServices.map((srv, idx) => (
                      <div key={srv.id} className="space-y-1.5">
                        <div className="flex justify-between text-[14px]">
                          <span className="font-medium text-[#0D1B2A]">
                            {srv.name}
                          </span>
                          <span className="tabular-nums text-[#415A77]">
                            {Math.max(85 - idx * 18, 22)}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#E0E1DD]">
                          <div
                            className="h-full rounded-full bg-[#1B263B]"
                            style={{
                              width: `${Math.max(85 - idx * 18, 22)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
  );
}
