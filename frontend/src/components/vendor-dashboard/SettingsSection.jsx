import { KeyRound, LogOut, UserCheck } from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function SettingsSection() {
  const { account, handleLogout, handlePasswordUpdate, notifications, passwordErrors, passwordForm, privacy, setNotifications, setPasswordErrors, setPasswordForm, setPrivacy, setToast } = useVendorDashboard();
  return (
<div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-7">
                {/* Privacy Settings */}
                <div className="vd-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Privacy Settings
                      </h2>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Control which contact details customers can view on your
                        public HarEvent profile.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 divide-y divide-[#E0E1DD]">
                    {[
                      {
                        key: "showWhatsapp",
                        title: "WhatsApp Number",
                        value: account.whatsapp,
                        desc: "Allow customers to see your WhatsApp number and start direct chats.",
                      },
                      {
                        key: "showPhone",
                        title: "Phone / Contact Number",
                        value: account.mobile,
                        desc: "Show your 10-digit contact number on your public vendor page.",
                      },
                      {
                        key: "showEmail",
                        title: "Email Address",
                        value: account.email,
                        desc: "Display your business email ID for direct client enquiries.",
                      },
                      {
                        key: "showWebsite",
                        title: "Business Website",
                        value: account.website || "Not added",
                        desc: "Show your external business website link to customers.",
                      },
                    ].map((item) => {
                      const enabled = privacy[item.key];
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 py-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold text-[#0D1B2A]">
                                {item.title}
                              </p>
                              <span
                                className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                                  enabled
                                    ? "vd-badge-accepted"
                                    : "vd-badge-rejected"
                                }`}
                              >
                                {enabled ? "Visible" : "Hidden"}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[13px] font-medium text-[#415A77]">
                              {item.value}
                            </p>
                            <p className="text-[13px] text-[#778DA9]">
                              {item.desc}
                            </p>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={`Toggle ${item.title} visibility`}
                            onClick={() => {
                              setPrivacy((prev) => ({
                                ...prev,
                                [item.key]: !prev[item.key],
                              }));
                              setToast(
                                `${item.title} ${enabled ? "hidden from" : "enabled on"} your public profile.`,
                              );
                            }}
                            className={`vd-toggle ${enabled ? "is-on" : ""}`}
                          >
                            <span className="vd-toggle-thumb" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inbox Notification Preferences */}
                <div className="vd-card p-6">
                  <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                    Inbox &amp; Notification Preferences
                  </h2>
                  <p className="mt-0.5 text-[14px] text-[#778DA9]">
                    Choose which notifications appear in your vendor inbox and
                    alerts.
                  </p>

                  <div className="mt-5 divide-y divide-[#E0E1DD]">
                    {[
                      {
                        key: "newEnquiries",
                        title: "New Customer Enquiries",
                        desc: "Instant alert when a customer sends an enquiry or quote request.",
                      },
                      {
                        key: "bookingUpdates",
                        title: "Booking Confirmations & Reminders",
                        desc: "Alerts for confirmed booking dates and upcoming 3-month holds.",
                      },
                      {
                        key: "scheduleChanges",
                        title: "Date Blocks & Profile Change Updates",
                        desc: "Notifications when calendar dates or profile details are changed.",
                      },
                      {
                        key: "membershipAlerts",
                        title: "Membership & Plan Updates",
                        desc: "Plan renewals, quota alerts, and package status notices.",
                      },
                      {
                        key: "adAlerts",
                        title: "Ad Management Activity",
                        desc: "Campaign status updates and weekly impression summaries.",
                      },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center justify-between gap-4 py-4"
                      >
                        <div>
                          <p className="text-[15px] font-semibold text-[#0D1B2A]">
                            {item.title}
                          </p>
                          <p className="text-[13px] text-[#778DA9]">
                            {item.desc}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifications[item.key]}
                          onChange={() => {
                            setNotifications((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }));
                            setToast("Notification preference updated.");
                          }}
                          className="h-4 w-4 shrink-0 rounded accent-[#1B263B]"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6 xl:col-span-5">
                <form
                  onSubmit={handlePasswordUpdate}
                  className="vd-card space-y-3.5 p-6"
                  noValidate
                >
                  <div className="flex items-center gap-2">
                    <KeyRound size={17} className="text-[#415A77]" />
                    <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                      Change Password
                    </h3>
                  </div>

                  <div>
                    <input
                      type="password"
                      placeholder="Current password"
                      value={passwordForm.current}
                      onChange={(e) => {
                        setPasswordForm({
                          ...passwordForm,
                          current: e.target.value,
                        });
                        setPasswordErrors((err) => ({ ...err, current: "" }));
                      }}
                      className={`vd-input h-10 px-3 ${
                        passwordErrors.current ? "is-error" : ""
                      }`}
                    />
                    {passwordErrors.current && (
                      <p className="vd-error-text">{passwordErrors.current}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="password"
                      placeholder="New password (min 8 characters)"
                      value={passwordForm.next}
                      onChange={(e) => {
                        setPasswordForm({
                          ...passwordForm,
                          next: e.target.value,
                        });
                        setPasswordErrors((err) => ({ ...err, next: "" }));
                      }}
                      className={`vd-input h-10 px-3 ${
                        passwordErrors.next ? "is-error" : ""
                      }`}
                    />
                    {passwordErrors.next && (
                      <p className="vd-error-text">{passwordErrors.next}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={passwordForm.confirm}
                      onChange={(e) => {
                        setPasswordForm({
                          ...passwordForm,
                          confirm: e.target.value,
                        });
                        setPasswordErrors((err) => ({ ...err, confirm: "" }));
                      }}
                      className={`vd-input h-10 px-3 ${
                        passwordErrors.confirm ? "is-error" : ""
                      }`}
                    />
                    {passwordErrors.confirm && (
                      <p className="vd-error-text">{passwordErrors.confirm}</p>
                    )}
                  </div>

                  <button type="submit" className="vd-btn-primary h-10 w-full">
                    Update Password
                  </button>
                </form>

                <div className="vd-card p-6">
                  <div className="flex items-center gap-2">
                    <UserCheck size={17} className="text-[#415A77]" />
                    <h3 className="text-[18px] font-bold text-[#0D1B2A]">
                      Account Session
                    </h3>
                  </div>
                  <p className="mt-1 text-[14px] text-[#778DA9]">
                    Sign out of the HarEvent Vendor Panel on this browser.
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="vd-btn-slate mt-4 h-10 w-full"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              </div>
            </div>
  );
}
