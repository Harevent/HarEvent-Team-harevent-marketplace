import {
  Check,
  Clock,
  FileCheck2,
  FileText,
  Globe,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { useVendorDashboard } from "./VendorDashboardContext";

export default function AccountSection() {
  const { ACCOUNT_SUB_ITEMS, account, accountErrors, accountTab, availableDistricts, availableStates, availableSubdistricts, brochureError, brochureFile, brochurePdfInputRef, brochureTitle, brochures, businessVideo, categoriesLoading, cityDraft, cityError, completionPercent, customServiceName, digitsOnly, documents, editingPackageId, handleAddBrochure, handleAddCity, handleAddCustomService, handleCancelEditPackage, handleDeletePackage, handleEditPackage, handleRemoveCustomService, handleSaveAccountDetails, handleSavePackage, handleSelectBrochurePdf, handleTogglePublishPackage, handleToggleService, handleUploadMediaPhotos, handleUploadMediaVideo, kycVerified, mediaItems, packageErrors, packageForm, packages, profileChangeStatus, publishedPackages, resolveIndianSubdistrict, selectedPlanId, serviceError, services, setAccount, setAccountErrors, setAccountTab, setAvailableDistricts, setAvailableSubdistricts, setBrochureError, setBrochureTitle, setBrochures, setBusinessVideo, setCityDraft, setCityError, setCustomServiceName, setDocuments, setMediaItems, setPackageErrors, setPackageForm, setServiceError, setShowDistrictSuggestions, setShowStateSuggestions, setToast, setUploadingDocument, showDistrictSuggestions, showStateSuggestions, toast, uploadVendorDocument, uploadingDocument, vendorCategories, visibleCustomerServices } = useVendorDashboard();
  return (
<div className="space-y-5">
              {/* Sub-tab Strip */}
              <div className="flex flex-wrap gap-2 border-b border-[#E0E1DD] pb-3">
                {ACCOUNT_SUB_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const active = accountTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAccountTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-medium transition ${
                        active
                          ? "bg-[#1B263B] text-white"
                          : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9] hover:text-[#0D1B2A]"
                      }`}
                    >
                      <Icon size={15} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* SUB-TAB A: ACCOUNT DETAILS */}
              {accountTab === "details" && (
                <div className="space-y-6">
                  {/* Profile Completion Bar */}
                  <div className="vd-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Profile Completion
                        </p>
                        <h2 className="mt-0.5 text-[19px] font-bold text-[#0D1B2A]">
                          {completionPercent}% Complete
                        </h2>
                      </div>
                      {profileChangeStatus?.status === "pending" && (
                        <div className="profile-change-pending">
                          <strong>Profile changes pending approval</strong>
                          <p>
                            Your submitted changes are awaiting admin review.
                            Your current approved profile remains unchanged
                            until approval.
                          </p>
                        </div>
                      )}
                      {/* Next Account Details section continues here */}
                      <span className="rounded-full border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[13px] font-semibold text-[#1B263B]">
                        {kycVerified
                          ? "KYC PAN Verified"
                          : "PAN Document Mandatory"}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
                      <div
                        className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Core Details + Profile Photo + Structured Address + Typical Response Time + About Our Business */}
                  <div className="vd-card p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                          Account &amp; Business Details
                        </h2>
                        <p className="text-[14px] text-[#778DA9]">
                          All fields validate automatically before saving.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveAccountDetails}
                        className="vd-btn-primary h-10 px-5"
                      >
                        <Check size={15} /> Save All Details
                      </button>
                    </div>

                    {/* Profile Photo Row */}
                    <div className="vd-card-soft mb-6 flex flex-col items-start justify-between gap-4 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#778DA9]/40 bg-[#1B263B]">
                          {account.profilePhoto ? (
                            <img
                              src={account.profilePhoto}
                              alt={account.businessName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-white">
                              <ImageIcon size={22} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[15px] font-semibold text-[#0D1B2A]">
                            Business Profile Photo
                          </p>
                          <p className="text-[13px] text-[#778DA9]">
                            Shown as your primary cover across customer
                            listings.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="vd-btn-secondary h-9.5 cursor-pointer px-3.5">
                          <Upload size={14} />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setAccount((prev) => ({
                                ...prev,
                                profilePhoto: URL.createObjectURL(file),
                              }));
                              setToast(`Profile photo updated: ${file.name}`);
                            }}
                          />
                        </label>
                        {account.profilePhoto && (
                          <button
                            type="button"
                            onClick={() =>
                              setAccount((prev) => ({
                                ...prev,
                                profilePhoto: "",
                              }))
                            }
                            className="vd-btn-secondary h-9.5 px-3.5"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Basic Business Row */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Business Name *
                        </span>
                        <input
                          type="text"
                          value={account.businessName}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              businessName: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              businessName: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.businessName ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.businessName && (
                          <p className="vd-error-text">
                            {accountErrors.businessName}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Owner / Contact Name *
                        </span>
                        <input
                          type="text"
                          value={account.ownerName}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              ownerName: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              ownerName: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.ownerName ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.ownerName && (
                          <p className="vd-error-text">
                            {accountErrors.ownerName}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Primary Vendor Category
                        </span>
                        <select
                          value={account.category}
                          onChange={(e) =>
                            setAccount((prev) => ({
                              ...prev,
                              category: e.target.value,
                            }))
                          }
                          disabled={categoriesLoading}
                          className="vd-input mt-1.5 h-10 px-3"
                        >
                          <option value="">
                            {categoriesLoading
                              ? "Loading categories..."
                              : "Select Primary Vendor Category"}
                          </option>

                          {vendorCategories.map((category) => (
                            <option key={category._id} value={category.name}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      {/* Typical Response Time — clean flex wrapper prevents clock icon overlap */}
                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Typical Response Time
                        </span>
                        <div className="vd-input-group mt-1.5">
                          <Clock
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />
                          <select
                            value={account.typicalResponseTime}
                            onChange={(e) =>
                              setAccount({
                                ...account,
                                typicalResponseTime: e.target.value,
                              })
                            }
                          >
                            <option>Within 1 hour</option>
                            <option>Within 3 hours</option>
                            <option>Within 6 hours</option>
                            <option>Within 12 hours</option>
                            <option>Within 24 hours</option>
                            <option>Within 48 hours</option>
                          </select>
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Starting Price (₹) *
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={account.startingPrice}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              startingPrice: digitsOnly(e.target.value),
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              startingPrice: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 tabular-nums ${
                            accountErrors.startingPrice ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.startingPrice && (
                          <p className="vd-error-text">
                            {accountErrors.startingPrice}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Years of Experience *
                        </span>

                        <input
                          type="text"
                          value={account.experienceYears}
                          placeholder="e.g. 1 month, 2 years, 2 years 4 months"
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              experienceYears: e.target.value,
                            });

                            setAccountErrors((err) => ({
                              ...err,
                              experienceYears: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.experienceYears ? "is-error" : ""
                          }`}
                        />

                        {accountErrors.experienceYears && (
                          <p className="vd-error-text">
                            {accountErrors.experienceYears}
                          </p>
                        )}
                      </label>
                    </div>

                    {/* Structured Business Address: Street, City, District, State, PIN Code */}
                    <div className="mt-6 border-t border-[#E0E1DD] pt-5">
                      <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                        Business Address
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <label className="block sm:col-span-2">
                          <span className="text-[13px] font-semibold text-[#415A77]">
                            Street / Area / Landmark *
                          </span>
                          <input
                            type="text"
                            value={account.addressLine}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                addressLine: e.target.value,
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                addressLine: "",
                              }));
                            }}
                            className={`vd-input mt-1.5 h-10 px-3 ${
                              accountErrors.addressLine ? "is-error" : ""
                            }`}
                          />
                          {accountErrors.addressLine && (
                            <p className="vd-error-text">
                              {accountErrors.addressLine}
                            </p>
                          )}
                        </label>

                        <label className="block">
                          <span className="text-[13px] font-semibold text-[#415A77]">
                            City / Town *
                          </span>

                          <div className="relative">
                            <input
                              type="text"
                              value={account.addressCity}
                              disabled={!account.district}
                              placeholder="Enter City / Town"
                              onChange={(e) => {
                                setAccount((prev) => ({
                                  ...prev,
                                  addressCity: e.target.value,
                                }));

                                setAccountErrors((err) => ({
                                  ...err,
                                  addressCity: "",
                                }));
                              }}
                              className={`vd-input mt-1.5 h-10 px-3 ${
                                accountErrors.addressCity ? "is-error" : ""
                              }`}
                            />

                            {availableSubdistricts.length > 0 && (
                              <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                                {availableSubdistricts.map((item) => (
                                  <button
                                    key={item.code}
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        const location =
                                          await resolveIndianSubdistrict(item);

                                        setAccount((prev) => ({
                                          ...prev,
                                          addressCity: location.city,
                                          district: location.district,
                                          state: location.state,
                                        }));

                                        setAvailableSubdistricts([]);
                                        setAccountErrors((err) => ({
                                          ...err,
                                          addressCity: "",
                                        }));
                                      } catch (error) {
                                        console.error(
                                          "Unable to resolve location:",
                                          error,
                                        );
                                        toast.error(
                                          "Unable to select this location.",
                                        );
                                      }
                                    }}
                                    className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                                  >
                                    <span className="block text-sm font-medium text-[#415A77]">
                                      {item.name}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      Sub-district · {item.district}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {accountErrors.addressCity && (
                            <p className="vd-error-text">
                              {accountErrors.addressCity}
                            </p>
                          )}
                        </label>

                        {/* District */}
                        <label className="block">
                          <span>District *</span>
                          <div className="relative">
                            <input
                              type="text"
                              value={account.district}
                              placeholder="Select District"
                              disabled={
                                !account.state ||
                                Boolean(account.addressCity?.trim())
                              }
                              onFocus={() => setShowDistrictSuggestions(true)}
                              onChange={(e) => {
                                setAccount((prev) => ({
                                  ...prev,
                                  district: e.target.value,
                                  addressCity: "",
                                }));
                                setAvailableSubdistricts([]);
                                setAccountErrors((err) => ({
                                  ...err,
                                  district: "",
                                }));
                                setShowDistrictSuggestions(true);
                              }}
                              className={`vd-input mt-1.5 h-10 px-3 ${
                                accountErrors.district ? "is-error" : ""
                              }`}
                            />

                            {showDistrictSuggestions &&
                              account.state &&
                              !account.addressCity?.trim() && (
                                <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
                                  {availableDistricts
                                    .filter((item) =>
                                      item.name
                                        .toLowerCase()
                                        .includes(
                                          account.district.toLowerCase(),
                                        ),
                                    )
                                    .map((item) => (
                                      <button
                                        key={item.code}
                                        type="button"
                                        className="block w-full px-3 py-2 text-left hover:bg-gray-100"
                                        onClick={() => {
                                          setAccount((prev) => ({
                                            ...prev,
                                            district: item.name,
                                            addressCity: "",
                                          }));
                                          setAvailableSubdistricts([]);
                                          setShowDistrictSuggestions(false);
                                        }}
                                      >
                                        {item.name}
                                      </button>
                                    ))}
                                </div>
                              )}
                          </div>
                          {accountErrors.district && (
                            <p className="vd-error-text">
                              {accountErrors.district}
                            </p>
                          )}
                        </label>

                        {/* State */}
                        <label className="block">
                          <span>State *</span>
                          <div className="relative">
                            <input
                              type="text"
                              value={account.state}
                              placeholder="Select State"
                              disabled={Boolean(account.addressCity?.trim())}
                              onFocus={() => setShowStateSuggestions(true)}
                              onChange={(e) => {
                                setAccount((prev) => ({
                                  ...prev,
                                  state: e.target.value,
                                  district: "",
                                  addressCity: "",
                                }));
                                setAvailableDistricts([]);
                                setAvailableSubdistricts([]);
                                setAccountErrors((err) => ({
                                  ...err,
                                  state: "",
                                }));
                                setShowStateSuggestions(true);
                              }}
                              className={`vd-input mt-1.5 h-10 px-3 ${
                                accountErrors.state ? "is-error" : ""
                              }`}
                            />

                            {showStateSuggestions &&
                              !account.addressCity?.trim() && (
                                <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
                                  {availableStates
                                    .filter((item) =>
                                      item.name
                                        .toLowerCase()
                                        .includes(account.state.toLowerCase()),
                                    )
                                    .map((item) => (
                                      <button
                                        key={item.code}
                                        type="button"
                                        className="block w-full px-3 py-2 text-left hover:bg-gray-100"
                                        onClick={() => {
                                          setAccount((prev) => ({
                                            ...prev,
                                            state: item.name,
                                            district: "",
                                            addressCity: "",
                                          }));
                                          setAvailableDistricts([]);
                                          setAvailableSubdistricts([]);
                                          setShowStateSuggestions(false);
                                        }}
                                      >
                                        {item.name}
                                      </button>
                                    ))}
                                </div>
                              )}
                          </div>
                          {accountErrors.state && (
                            <p className="vd-error-text">
                              {accountErrors.state}
                            </p>
                          )}
                        </label>

                        <label className="block">
                          <span className="text-[13px] font-semibold text-[#415A77]">
                            PIN Code *
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="6-digit PIN"
                            value={account.pincode}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                pincode: digitsOnly(e.target.value).slice(0, 6),
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                pincode: "",
                              }));
                            }}
                            className={`vd-input mt-1.5 h-10 px-3 tabular-nums ${
                              accountErrors.pincode ? "is-error" : ""
                            }`}
                          />
                          {accountErrors.pincode && (
                            <p className="vd-error-text">
                              {accountErrors.pincode}
                            </p>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Service Cities */}
                    <div className="mt-5">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Service Cities
                      </span>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {account.cities.map((c) => (
                          <span
                            key={c}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[13px] font-medium text-[#0D1B2A]"
                          >
                            <MapPin size={13} className="text-[#415A77]" />
                            {c}
                            {account.cities.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setAccount((prev) => ({
                                    ...prev,
                                    cities: prev.cities.filter((x) => x !== c),
                                  }))
                                }
                                className="text-[#778DA9] hover:text-[#0D1B2A]"
                              >
                                <X size={13} />
                              </button>
                            )}
                          </span>
                        ))}
                        <form onSubmit={handleAddCity} className="flex gap-1.5">
                          <input
                            type="text"
                            value={cityDraft}
                            onChange={(e) => {
                              setCityDraft(e.target.value);
                              setCityError("");
                            }}
                            placeholder="+ Add city"
                            className="vd-input h-8.5 w-32 px-2.5 text-[13px]"
                          />
                          <button
                            type="submit"
                            className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                          >
                            Add
                          </button>
                        </form>
                      </div>
                      {cityError && (
                        <p className="vd-error-text">{cityError}</p>
                      )}
                    </div>

                    {/* About Our Business */}
                    <label className="mt-5 block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        About Our Business *
                      </span>
                      <textarea
                        rows={3}
                        placeholder="Describe your specialty, team experience, and event style..."
                        value={account.description}
                        onChange={(e) => {
                          setAccount({
                            ...account,
                            description: e.target.value,
                          });
                          setAccountErrors((err) => ({
                            ...err,
                            description: "",
                          }));
                        }}
                        className={`vd-input mt-1.5 p-3 leading-relaxed ${
                          accountErrors.description ? "is-error" : ""
                        }`}
                      />
                      {accountErrors.description && (
                        <p className="vd-error-text">
                          {accountErrors.description}
                        </p>
                      )}
                    </label>
                  </div>

                  {/* CUSTOMER CONTACT CHANNELS (All strictly validated) */}
                  <div className="vd-card p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h3 className="text-[19px] font-bold text-[#0D1B2A]">
                          Customer Contact Channels
                        </h3>
                        <p className="mt-0.5 text-[14px] text-[#778DA9]">
                          10-digit Indian phone numbers, valid email ID, and
                          verified social/web links.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveAccountDetails}
                        className="vd-btn-secondary h-9.5 px-4"
                      >
                        Validate &amp; Save
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Contact Email *
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.email ? "is-error" : ""
                          }`}
                        >
                          <Mail size={15} className="shrink-0 text-[#778DA9]" />
                          <input
                            type="email"
                            value={account.email}
                            onChange={(e) => {
                              setAccount({ ...account, email: e.target.value });
                              setAccountErrors((err) => ({
                                ...err,
                                email: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.email && (
                          <p className="vd-error-text">{accountErrors.email}</p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Contact Number *
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.mobile ? "is-error" : ""
                          }`}
                        >
                          <Phone
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />

                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="10-digit mobile"
                            value={account.mobile}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                mobile: digitsOnly(e.target.value).slice(0, 10),
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                mobile: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.mobile && (
                          <p className="vd-error-text">
                            {accountErrors.mobile}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          WhatsApp Number *
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.whatsapp ? "is-error" : ""
                          }`}
                        >
                          <MessageSquare
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />

                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="10-digit WhatsApp"
                            value={account.whatsapp}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                whatsapp: digitsOnly(e.target.value).slice(
                                  0,
                                  10,
                                ),
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                whatsapp: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.whatsapp && (
                          <p className="vd-error-text">
                            {accountErrors.whatsapp}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Business Website
                        </span>
                        <div
                          className={`vd-input-group mt-1.5 ${
                            accountErrors.website ? "is-error" : ""
                          }`}
                        >
                          <Globe
                            size={15}
                            className="shrink-0 text-[#778DA9]"
                          />
                          <input
                            type="url"
                            placeholder="https://yourbusiness.in"
                            value={account.website}
                            onChange={(e) => {
                              setAccount({
                                ...account,
                                website: e.target.value,
                              });
                              setAccountErrors((err) => ({
                                ...err,
                                website: "",
                              }));
                            }}
                          />
                        </div>
                        {accountErrors.website && (
                          <p className="vd-error-text">
                            {accountErrors.website}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Instagram Profile Link
                        </span>
                        <input
                          type="url"
                          placeholder="https://instagram.com/yourhandle"
                          value={account.instagram}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              instagram: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              instagram: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.instagram ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.instagram && (
                          <p className="vd-error-text">
                            {accountErrors.instagram}
                          </p>
                        )}
                      </label>

                      <label className="block">
                        <span className="text-[13px] font-semibold text-[#415A77]">
                          Facebook Profile Link
                        </span>
                        <input
                          type="url"
                          placeholder="https://facebook.com/yourpage"
                          value={account.facebook}
                          onChange={(e) => {
                            setAccount({
                              ...account,
                              facebook: e.target.value,
                            });
                            setAccountErrors((err) => ({
                              ...err,
                              facebook: "",
                            }));
                          }}
                          className={`vd-input mt-1.5 h-10 px-3 ${
                            accountErrors.facebook ? "is-error" : ""
                          }`}
                        />
                        {accountErrors.facebook && (
                          <p className="vd-error-text">
                            {accountErrors.facebook}
                          </p>
                        )}
                      </label>
                    </div>
                  </div>

                  {/* BUSINESS DOCUMENTS (GST input removed; Owner PAN is Mandatory, other 2 Optional) */}
                  <div className="vd-card p-6">
                    <div className="mb-5 border-b border-[#E0E1DD] pb-4">
                      <h3 className="text-[19px] font-bold text-[#0D1B2A]">
                        Business Documents
                      </h3>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Owner PAN / Identity Proof is mandatory for KYC
                        approval. Other business certificates are optional.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                              <FileCheck2 size={17} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[15px] font-semibold text-[#0D1B2A]">
                                  {doc.label}
                                </p>
                                <span
                                  className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                                    doc.mandatory
                                      ? "bg-[#1B263B] text-[#E0E1DD]"
                                      : "bg-[#F4F5F3] text-[#415A77]"
                                  }`}
                                >
                                  {doc.mandatory ? "Mandatory" : "Optional"}
                                </span>
                              </div>
                              <p className="mt-0.5 break-words text-[13px] text-[#778DA9]">
                                {doc.fileName
                                  ? `Uploaded file: ${doc.fileName}`
                                  : doc.requiredNote}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${
                                doc.status === "Uploaded"
                                  ? "vd-badge-accepted"
                                  : "vd-badge-pending"
                              }`}
                            >
                              {doc.status}
                            </span>

                            <label className="vd-btn-secondary h-9 cursor-pointer px-3.5">
                              <Upload size={14} />
                              <span>
                                {uploadingDocument === doc.documentType
                                  ? "Uploading..."
                                  : doc.status === "Uploaded"
                                    ? "Replace"
                                    : "Upload"}
                              </span>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                className="hidden"
                                disabled={
                                  uploadingDocument === doc.documentType
                                }
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;

                                  const allowedTypes = [
                                    "application/pdf",
                                    "image/jpeg",
                                    "image/png",
                                  ];

                                  if (!allowedTypes.includes(file.type)) {
                                    setToast(
                                      "Please select a PDF, JPG, or PNG file.",
                                    );
                                    e.target.value = "";
                                    return;
                                  }

                                  if (file.size > 10 * 1024 * 1024) {
                                    setToast(
                                      "File size must not exceed 10 MB.",
                                    );
                                    e.target.value = "";
                                    return;
                                  }

                                  try {
                                    setUploadingDocument(doc.documentType);

                                    const response = await uploadVendorDocument(
                                      doc.documentType,
                                      file,
                                    );

                                    if (!response?.success) {
                                      throw new Error(
                                        response?.message ||
                                          "Document upload failed.",
                                      );
                                    }

                                    setDocuments((prev) =>
                                      prev.map((item) =>
                                        item.id === doc.id
                                          ? {
                                              ...item,
                                              fileName:
                                                response.data?.originalName ||
                                                file.name,
                                              status: "Uploaded",
                                            }
                                          : item,
                                      ),
                                    );

                                    setToast(`Uploaded ${file.name}`);
                                  } catch (error) {
                                    setToast(
                                      error.message ||
                                        "Document upload failed.",
                                    );
                                  } finally {
                                    setUploadingDocument(null);
                                    e.target.value = "";
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB B: SERVICES (SERVICE NAMES ONLY — NO PRICE, NO MAIN SERVICE TAG) */}
              {accountTab === "services" && (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="vd-card p-6 xl:col-span-8">
                    <div className="mb-4 border-b border-[#E0E1DD] pb-4">
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Services Shown to Customers
                      </h2>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Select the services that appear on customer pages, or
                        add any other service by name.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {services.map((srv) => (
                        <div
                          key={srv.id}
                          className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                        >
                          <label className="flex cursor-pointer items-center gap-3">
                            <input
                              type="checkbox"
                              checked={srv.showOnCustomerPage}
                              onChange={() => handleToggleService(srv.id)}
                              className="h-4 w-4 rounded accent-[#1B263B]"
                            />
                            <span className="text-[15px] font-semibold text-[#0D1B2A]">
                              {srv.name}
                            </span>
                          </label>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[12px] font-semibold ${
                                srv.showOnCustomerPage
                                  ? "vd-badge-accepted"
                                  : "vd-badge-rejected"
                              }`}
                            >
                              {srv.showOnCustomerPage
                                ? "Shown to Customers"
                                : "Hidden"}
                            </span>
                            {srv.isCustom && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveCustomService(srv.id)
                                }
                                className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                                aria-label={`Remove ${srv.name}`}
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={handleAddCustomService}
                      className="vd-card-soft mt-5 p-4"
                    >
                      <p className="text-[14px] font-semibold text-[#0D1B2A]">
                        Add Another Service
                      </p>
                      <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
                        <input
                          type="text"
                          placeholder="Service name (e.g. Floral Chadar & Varmala)"
                          value={customServiceName}
                          onChange={(e) => {
                            setCustomServiceName(e.target.value);
                            setServiceError("");
                          }}
                          className={`vd-input h-10 flex-1 px-3 ${
                            serviceError ? "is-error" : ""
                          }`}
                        />
                        <button
                          type="submit"
                          className="vd-btn-primary h-10 shrink-0 px-4"
                        >
                          <Plus size={15} /> Add Service
                        </button>
                      </div>
                      {serviceError && (
                        <p className="vd-error-text">{serviceError}</p>
                      )}
                    </form>
                  </div>

                  <div className="vd-card h-fit p-5 xl:col-span-4">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#415A77]">
                      Customer Page Preview
                    </p>
                    <h3 className="mt-1 text-[17px] font-bold text-[#0D1B2A]">
                      Selected Services ({visibleCustomerServices.length})
                    </h3>
                    <p className="mt-1 text-[13px] text-[#778DA9]">
                      These services appear on your public vendor profile.
                    </p>

                    <ul className="mt-4 space-y-2">
                      {visibleCustomerServices.map((srv) => (
                        <li
                          key={srv.id}
                          className="rounded-lg border border-[#E0E1DD] bg-[#F8F9F8] px-3.5 py-2.5 text-[14px] font-medium text-[#0D1B2A]"
                        >
                          {srv.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* SUB-TAB B2: PACKAGES (CREATE, EDIT, DELETE & PUBLISH PACKAGES) */}
              {accountTab === "packages" && (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <form
                    onSubmit={handleSavePackage}
                    className="vd-card h-fit space-y-4 p-6 xl:col-span-5"
                    noValidate
                  >
                    <div className="border-b border-[#E0E1DD] pb-3.5">
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        {editingPackageId ? "Edit Package" : "Add New Package"}
                      </h2>
                      <p className="mt-0.5 text-[14px] text-[#778DA9]">
                        Create event packages with pricing and clear customer
                        inclusions.
                      </p>
                    </div>

                    <label className="block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Package Name *
                      </span>
                      <input
                        type="text"
                        placeholder="e.g. Royal Floral Mandap Package"
                        value={packageForm.name}
                        onChange={(e) => {
                          setPackageForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }));
                          setPackageErrors((prev) => ({ ...prev, name: "" }));
                        }}
                        className={`vd-input mt-1.5 h-10 px-3 ${
                          packageErrors.name ? "is-error" : ""
                        }`}
                      />
                      {packageErrors.name && (
                        <p className="vd-error-text">{packageErrors.name}</p>
                      )}
                    </label>

                    <label className="block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Price (₹ INR) *
                      </span>
                      <div
                        className={`vd-input-group mt-1.5 ${
                          packageErrors.price ? "is-error" : ""
                        }`}
                      >
                        <span className="shrink-0 border-r border-[#E0E1DD] pr-2.5 text-[13px] font-semibold text-[#415A77]">
                          ₹
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="e.g. 125000"
                          value={packageForm.price}
                          onChange={(e) => {
                            setPackageForm((prev) => ({
                              ...prev,
                              price: digitsOnly(e.target.value),
                            }));
                            setPackageErrors((prev) => ({
                              ...prev,
                              price: "",
                            }));
                          }}
                          className="w-full bg-transparent text-[14px] text-[#0D1B2A] outline-none"
                        />
                      </div>
                      {packageErrors.price && (
                        <p className="vd-error-text">{packageErrors.price}</p>
                      )}
                    </label>

                    <label className="block">
                      <span className="text-[13px] font-semibold text-[#415A77]">
                        Package Inclusions (one item per line or comma
                        separated) *
                      </span>
                      <textarea
                        rows={5}
                        placeholder={
                          "Fresh marigold & rose floral mandap canopy\nAisle floral pillars & entrance arch\nOn-site setup & lighting coordination"
                        }
                        value={packageForm.inclusions}
                        onChange={(e) => {
                          setPackageForm((prev) => ({
                            ...prev,
                            inclusions: e.target.value,
                          }));
                          setPackageErrors((prev) => ({
                            ...prev,
                            inclusions: "",
                          }));
                        }}
                        className={`vd-input mt-1.5 p-3 leading-relaxed ${
                          packageErrors.inclusions ? "is-error" : ""
                        }`}
                      />
                      {packageErrors.inclusions && (
                        <p className="vd-error-text">
                          {packageErrors.inclusions}
                        </p>
                      )}
                    </label>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="submit"
                        className="vd-btn-primary h-10 px-4"
                      >
                        {editingPackageId ? (
                          <>
                            <Check size={15} /> Update Package
                          </>
                        ) : (
                          <>
                            <Plus size={15} /> Add Package
                          </>
                        )}
                      </button>
                      {editingPackageId && (
                        <button
                          type="button"
                          onClick={handleCancelEditPackage}
                          className="vd-btn-secondary h-10 px-4"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="vd-card p-6 xl:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                          Saved Packages ({packages.length})
                        </h2>
                        <p className="mt-0.5 text-[14px] text-[#778DA9]">
                          Publish packages to display them on your customer
                          profile, or edit and manage inclusions anytime.
                        </p>
                      </div>
                      <span className="rounded-full border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[13px] font-semibold text-[#1B263B]">
                        {publishedPackages.length} Published
                      </span>
                    </div>

                    {packages.length === 0 ? (
                      <div className="vd-card-soft mt-5 p-8 text-center">
                        <Package size={24} className="mx-auto text-[#778DA9]" />
                        <p className="mt-2 text-[15px] font-semibold text-[#0D1B2A]">
                          No packages added yet
                        </p>
                        <p className="mt-1 text-[13px] text-[#778DA9]">
                          Create your first package on the left with pricing and
                          inclusions.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-4">
                        {packages.map((pkg) => (
                          <div
                            key={pkg.id}
                            className={`rounded-xl border p-4 transition ${
                              editingPackageId === pkg.id
                                ? "border-[#1B263B] bg-[#F4F5F3]"
                                : "border-[#E0E1DD] bg-[#F8F9F8]"
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                                    {pkg.name}
                                  </h3>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                                      pkg.published
                                        ? "vd-badge-accepted"
                                        : "border border-[#E0E1DD] bg-white text-[#778DA9]"
                                    }`}
                                  >
                                    {pkg.published ? "Published" : "Draft"}
                                  </span>
                                </div>
                                <p className="mt-1 text-[18px] font-bold text-[#1B263B]">
                                  ₹{Number(pkg.price).toLocaleString("en-IN")}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleTogglePublishPackage(pkg.id)
                                  }
                                  className={
                                    pkg.published
                                      ? "vd-btn-secondary h-8.5 px-3 text-[13px]"
                                      : "vd-btn-primary h-8.5 px-3 text-[13px]"
                                  }
                                >
                                  {pkg.published ? "Unpublish" : "Publish"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEditPackage(pkg)}
                                  className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                                >
                                  <Pencil size={13} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePackage(pkg.id)}
                                  className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-[13px] font-medium text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 size={13} /> Delete
                                </button>
                              </div>
                            </div>

                            <div className="mt-3 border-t border-[#E0E1DD] pt-3">
                              <p className="text-[12px] font-bold uppercase tracking-wider text-[#778DA9]">
                                Package Inclusions
                              </p>
                              <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {pkg.inclusions.map((inc, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2 text-[14px] text-[#415A77]"
                                  >
                                    <Check
                                      size={14}
                                      className="mt-0.5 shrink-0 text-[#415A77]"
                                    />
                                    <span>{inc}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUB-TAB C: MEDIA (REAL FILE PICKER UPLOAD FOR PHOTOS & VIDEO) */}
              {accountTab === "media" && (
                <div className="vd-card p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                    <div>
                      <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                        Portfolio Media &amp; Video
                      </h2>
                      <p className="text-[14px] text-[#778DA9]">
                        Upload event photos and your highlight video directly
                        from your device.
                      </p>
                    </div>
                    <label className="vd-btn-primary h-10 cursor-pointer px-4">
                      <Upload size={15} />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleUploadMediaPhotos}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {mediaItems.map((item) => (
                      <div
                        key={item.id}
                        className="group overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#F8F9F8]"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#E0E1DD]">
                          <img
                            src={item.url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setMediaItems((prev) =>
                                prev.filter((m) => m.id !== item.id),
                              )
                            }
                            className="absolute right-2 top-2 rounded-md bg-white/95 p-1.5 text-[#0D1B2A] shadow-xs transition hover:text-red-600"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="p-3">
                          <p className="truncate text-[14px] font-semibold text-[#0D1B2A]">
                            {item.title}
                          </p>
                          <p className="text-[12px] text-[#778DA9]">
                            {item.type}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Business Video Upload Section */}
                  <div className="vd-card-soft mt-6 p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3">
                        <Video size={20} className="text-[#415A77]" />
                        <div>
                          <p className="text-[15px] font-semibold text-[#0D1B2A]">
                            Business Showcase Video
                          </p>
                          <p className="text-[13px] text-[#778DA9]">
                            {businessVideo
                              ? `Uploaded: ${businessVideo.name} (${businessVideo.size})`
                              : "Upload 1 MP4/MOV business highlight video"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="vd-btn-secondary h-9.5 cursor-pointer px-4">
                          <Upload size={14} />
                          <span>
                            {businessVideo ? "Replace Video" : "Upload Video"}
                          </span>
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={handleUploadMediaVideo}
                          />
                        </label>
                        {businessVideo && (
                          <button
                            type="button"
                            onClick={() => setBusinessVideo(null)}
                            className="vd-btn-secondary h-9.5 px-3"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {businessVideo?.url && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#0D1B2A]">
                        <video
                          src={businessVideo.url}
                          controls
                          className="max-h-64 w-full"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUB-TAB D: BROCHURES (REAL PDF UPLOAD) */}
              {accountTab === "brochures" && (
                <div className="vd-card p-6">
                  <div className="mb-5 border-b border-[#E0E1DD] pb-4">
                    <h2 className="text-[19px] font-bold text-[#0D1B2A]">
                      Digital Brochures &amp; Price Lists
                    </h2>
                    <p className="text-[14px] text-[#778DA9]">
                      Upload PDF brochures and rate cards for prospective
                      clients ({brochures.length} /{" "}
                      {selectedPlanId === "Basic" ? "0 (Gold/Platinum)" : "5"}{" "}
                      uploaded).
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddBrochure}
                    className="vd-card-soft mb-5 space-y-3 p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Brochure title (e.g. Destination Wedding Packages 2027)"
                        value={brochureTitle}
                        onChange={(e) => {
                          setBrochureTitle(e.target.value);
                          setBrochureError("");
                        }}
                        className={`vd-input h-10 px-3 md:col-span-6 ${
                          brochureError ? "is-error" : ""
                        }`}
                      />

                      <label className="vd-btn-secondary h-10 cursor-pointer px-3 md:col-span-3">
                        <Upload size={14} className="shrink-0" />
                        <span className="truncate">
                          {brochureFile ? brochureFile.name : "Choose PDF"}
                        </span>
                        <input
                          ref={brochurePdfInputRef}
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={handleSelectBrochurePdf}
                        />
                      </label>

                      <button
                        type="submit"
                        className="vd-btn-primary h-10 px-4 md:col-span-3"
                      >
                        <Upload size={14} className="shrink-0" /> Upload PDF
                      </button>
                    </div>
                    {brochureFile && (
                      <p className="text-[13px] font-medium text-[#1B263B]">
                        Selected file: {brochureFile.name} ({brochureFile.size})
                      </p>
                    )}
                    {brochureError && (
                      <p className="vd-error-text">{brochureError}</p>
                    )}
                  </form>

                  <div className="divide-y divide-[#E0E1DD]">
                    {brochures.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                            <FileText size={17} />
                          </span>
                          <div>
                            <p className="text-[15px] font-semibold text-[#0D1B2A]">
                              {doc.title}
                            </p>
                            <p className="text-[13px] text-[#778DA9]">
                              {doc.fileName} · {doc.size}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {doc.fileUrl && (
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                            >
                              View PDF
                            </a>
                          )}
                          <span className="vd-badge-accepted rounded px-2.5 py-0.5 text-[12px] font-medium">
                            Published
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setBrochures((prev) =>
                                prev.filter((b) => b.id !== doc.id),
                              )
                            }
                            className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                            aria-label={`Remove ${doc.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
  );
}
