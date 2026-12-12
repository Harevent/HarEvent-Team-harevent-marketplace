import { Plus } from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function AdsSection() {
  const { adErrors, campaigns, digitsOnly, handleCreateAd, newAdForm, setAdErrors, setCampaigns, setNewAdForm } = useVendorDashboard();
  const activeCount = campaigns.filter(
                (c) => c.status === "Active",
              ).length;
const totalSpent = campaigns.reduce((sum, c) => sum + c.spent, 0);
const totalImpressions = campaigns.reduce(
                (sum, c) => sum + c.impressions,
                0,
              );
const totalClicks = campaigns.reduce(
                (sum, c) => sum + c.clicks,
                0,
              );
const overallCtr = totalImpressions
                ? ((totalClicks / totalImpressions) * 100).toFixed(2)
                : "0.00";

  return (
<div className="space-y-6">
                  <div className="vd-kpi-grid">
                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Active Campaigns
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        {activeCount}
                        <span className="ml-1 text-[14px] font-normal text-[#778DA9]">
                          / {campaigns.length}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        Currently running promotions
                      </p>
                    </div>

                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Total Spent
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        ₹{totalSpent.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        Across all campaigns
                      </p>
                    </div>

                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Click-Through Rate (CTR)
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        {overallCtr}%
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        {totalClicks.toLocaleString("en-IN")} total ad clicks
                      </p>
                    </div>

                    <div className="vd-kpi-cell">
                      <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Total Impressions
                      </p>
                      <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                        {totalImpressions.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#415A77]">
                        City &amp; category views
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleCreateAd}
                    className="vd-card space-y-2 p-5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Campaign title (e.g. Festive Decor Boost)"
                        value={newAdForm.name}
                        onChange={(e) => {
                          setNewAdForm({ ...newAdForm, name: e.target.value });
                          setAdErrors((err) => ({ ...err, name: "" }));
                        }}
                        className={`vd-input h-10 px-3 sm:col-span-2 xl:col-span-4 ${
                          adErrors.name ? "is-error" : ""
                        }`}
                      />
                      <select
                        value={newAdForm.placement}
                        onChange={(e) =>
                          setNewAdForm({
                            ...newAdForm,
                            placement: e.target.value,
                          })
                        }
                        className="vd-input h-10 px-3 xl:col-span-3"
                      >
                        <option>Category Top Slot</option>
                        <option>City Search Banner</option>
                        <option>Home Featured Vendor</option>
                      </select>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Budget ₹ (min 500)"
                        value={newAdForm.budget}
                        onChange={(e) => {
                          setNewAdForm({
                            ...newAdForm,
                            budget: digitsOnly(e.target.value),
                          });
                          setAdErrors((err) => ({ ...err, budget: "" }));
                        }}
                        className={`vd-input h-10 px-3 tabular-nums xl:col-span-2 ${
                          adErrors.budget ? "is-error" : ""
                        }`}
                      />
                      <select
                        value={newAdForm.days}
                        onChange={(e) =>
                          setNewAdForm({ ...newAdForm, days: e.target.value })
                        }
                        className="vd-input h-10 px-3 xl:col-span-1"
                      >
                        <option value="7">7d</option>
                        <option value="15">15d</option>
                        <option value="30">30d</option>
                      </select>
                      <button
                        type="submit"
                        className="vd-btn-primary h-10 px-4 xl:col-span-2"
                      >
                        <Plus size={15} /> Launch Ad
                      </button>
                    </div>
                    {(adErrors.name || adErrors.budget) && (
                      <p className="vd-error-text">
                        {adErrors.name || adErrors.budget}
                      </p>
                    )}
                  </form>

                  <div className="vd-card overflow-hidden">
                    <div className="border-b border-[#E0E1DD] px-5 py-4">
                      <h2 className="text-[18px] font-bold text-[#0D1B2A]">
                        Campaign Runnings
                      </h2>
                      <p className="text-[13px] text-[#778DA9]">
                        Live spend, impressions, clicks, and CTR for every ad
                        campaign.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {campaigns.map((ad) => {
                        const ctr = ad.impressions
                          ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                          : "0.00";
                        const spendPercent = Math.min(
                          Math.round((ad.spent / Math.max(ad.budget, 1)) * 100),
                          100,
                        );

                        return (
                          <div key={ad.id} className="space-y-4 p-5">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                              <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                                    {ad.name}
                                  </h3>
                                  <span
                                    className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${
                                      ad.status === "Active"
                                        ? "vd-badge-accepted"
                                        : "vd-badge-rejected"
                                    }`}
                                  >
                                    {ad.status}
                                  </span>
                                </div>
                                <p className="mt-1 text-[13px] text-[#415A77]">
                                  {ad.placement} · {ad.duration} ·{" "}
                                  <span className="font-medium text-[#0D1B2A]">
                                    {ad.daysRemaining} days left
                                  </span>
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  setCampaigns((prev) =>
                                    prev.map((c) =>
                                      c.id === ad.id
                                        ? {
                                            ...c,
                                            status:
                                              c.status === "Active"
                                                ? "Paused"
                                                : "Active",
                                          }
                                        : c,
                                    ),
                                  )
                                }
                                className="vd-btn-secondary h-9 shrink-0 px-3.5"
                              >
                                {ad.status === "Active"
                                  ? "Pause Campaign"
                                  : "Resume Campaign"}
                              </button>
                            </div>

                            <div className="vd-card-soft grid grid-cols-2 gap-4 p-4 md:grid-cols-3 xl:grid-cols-5">
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Budget
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  ₹{ad.budget.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Total Spent
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  ₹{ad.spent.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Impressions
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  {ad.impressions.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  Clicks
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#0D1B2A]">
                                  {ad.clicks.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[12px] font-bold uppercase text-[#778DA9]">
                                  CTR
                                </p>
                                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#415A77]">
                                  {ctr}%
                                </p>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-[13px] text-[#778DA9]">
                                <span>Budget utilization</span>
                                <span className="font-medium tabular-nums text-[#1B263B]">
                                  {spendPercent}% spent
                                </span>
                              </div>
                              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E0E1DD]">
                                <div
                                  className="h-full rounded-full bg-[#415A77]"
                                  style={{ width: `${spendPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
  );
}
