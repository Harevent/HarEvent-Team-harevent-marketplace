import {
  Check,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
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
import hotToast from "react-hot-toast";
import { useState } from "react";

export default function AccountSection() {
  const {
    ACCOUNT_SUB_ITEMS,
    account,
    accountErrors,
    accountTab,
    availableDistricts,
    availableStates,
    availableSubdistricts,
    brochureError,
    brochurePdfInputRef,
    brochureUploading,
    brochures,
    businessVideo,
    categoriesLoading,
    cityDraft,
    cityError,
    completionPercent,
    customServiceName,
    digitsOnly,
    documents,
    editingPackageId,
    handleAddCity,
    handleAddCustomService,
    handleCancelEditPackage,
    handleDeletePackage,
    handleEditPackage,
    handleRemoveCustomService,
    handleSaveAccountDetails,
    handleSavePackage,
    handleDeleteDocument,
    handleSelectBrochurePdf,
    handleDeleteBrochure,
<<<<<<< HEAD
=======
    isVendorApproved,
>>>>>>> origin/deployment
    getVendorDocumentView,
    getMyBrochurePdf,
    handleTogglePublishPackage,
    handleToggleService,
    handleUploadMediaPhotos,
    handleUploadMediaVideo,
<<<<<<< HEAD
=======
    handleDeletePortfolioMedia,
>>>>>>> origin/deployment
    kycVerified,
    mediaItems,
    packageErrors,
    packageForm,
    packages,
    profileChangeStatus,
    publishedPackages,
    resolveIndianSubdistrict,
    selectedPlanId,
    serviceError,
    services,
    setAccount: setAccountState,
    setIsAccountDetailsSaved,
    setAccountErrors,
    goToSection,
    setAvailableDistricts,
    setAvailableSubdistricts,
    setBrochures,
    setBusinessVideo,
    setCityDraft,
    setCityError,
    setCustomServiceName,
    setDocuments,
    setMediaItems,
    setPackageErrors,
    setPackageForm,
    setServiceError,
    setShowDistrictSuggestions,
    setShowStateSuggestions,
    setToast,
    setUploadingDocument,
    showDistrictSuggestions,
    showStateSuggestions,
    toast,
    uploadVendorDocument,
    uploadVendorProfilePhoto,
    deleteVendorProfilePhoto,
    uploadingDocument,
    vendorCategories,
    visibleCustomerServices,
    brochureTitle,
    handleAddBrochure,
    setBrochureTitle,
    showCitySuggestions,
    setShowCitySuggestions,
    handleSubmitForVerification,
    isAccountDetailsSaved,
    isOnboarding,
    isVerificationSubmitted,
<<<<<<< HEAD
=======
    getVendorProfileChangeStatus,
    setProfileChangeStatus,
>>>>>>> origin/deployment
  } = useVendorDashboard();

  const setAccount = (updater) => {
    setIsAccountDetailsSaved(false);
    setAccountState(updater);
  };
  const isApplicationLocked = isOnboarding && isVerificationSubmitted;
  const [profilePhotoUploading, setProfilePhotoUploading] = useState(false);
<<<<<<< HEAD
=======
  const isPermanentlyLocked = isApplicationLocked || isVendorApproved;
>>>>>>> origin/deployment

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
              onClick={() => goToSection("account", tab.id)}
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
<<<<<<< HEAD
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

              {/* Next Account Details section continues here */}
              <span
                className={`rounded-full px-3 py-1 text-[13px] font-semibold ${
                  completionPercent === 100
                    ? "vd-badge-accepted"
                    : "bg-[#1B263B] text-white"
                }`}
              >
                {kycVerified ? "KYC PAN Verified" : "PAN Document Mandatory"}
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
              <div
                className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

=======
          {/* PROFILE CHANGE REVIEW STATUS */}
          {isVendorApproved && profileChangeStatus && (
            <div
              className={`rounded-xl border p-5 ${
                profileChangeStatus.status === "pending"
                  ? "border-amber-200 bg-amber-50"
                  : "border-blue-200 bg-blue-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <Clock
                  size={21}
                  className={
                    profileChangeStatus.status === "pending"
                      ? "text-amber-600"
                      : "text-blue-600"
                  }
                />

                <div className="flex-1">
                  <h3 className="font-bold text-[#0D1B2A]">
                    {profileChangeStatus.status === "pending"
                      ? "Profile Changes Under Review"
                      : "Admin Requested Changes"}
                  </h3>

                  <p className="mt-1 text-sm text-[#415A77]">
                    {profileChangeStatus.status === "pending"
                      ? "Your updated business details have been submitted and are awaiting admin approval. Your existing profile remains active."
                      : profileChangeStatus.reviewNote ||
                        profileChangeStatus.rejectionReason ||
                        "Please review the requested changes and resubmit."}
                  </p>

                  {profileChangeStatus.status === "request_changes" &&
                    profileChangeStatus.requestedFields?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-semibold text-[#0D1B2A]">
                          Fields requiring attention:
                        </p>

                        <ul className="mt-1 list-inside list-disc text-sm text-[#415A77]">
                          {profileChangeStatus.requestedFields.map((field) => (
                            <li key={field}>{field}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}
          {/* Profile Completion Bar - Hide permanently after initial vendor approval */}
          {!isVendorApproved && (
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

                <span
                  className={`rounded-full px-3 py-1 text-[13px] font-semibold ${
                    completionPercent === 100
                      ? "vd-badge-accepted"
                      : "bg-[#1B263B] text-white"
                  }`}
                >
                  {kycVerified ? "KYC PAN Verified" : "PAN Document Mandatory"}
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
                <div
                  className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Keep the remaining Account Details sections below unchanged */}
>>>>>>> origin/deployment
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
              {isOnboarding && isVerificationSubmitted ? (
                <button
                  type="button"
                  disabled
                  className="vd-btn-primary h-10 px-5 opacity-60 cursor-not-allowed"
                >
                  <Check size={15} /> Submitted for Verification
                </button>
              ) : isOnboarding && isAccountDetailsSaved ? (
                <button
                  type="button"
                  onClick={handleSubmitForVerification}
                  className="vd-btn-primary h-10 px-5"
                >
                  <Check size={15} /> Submit for Verification
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveAccountDetails}
                  className="vd-btn-primary h-10 px-5"
                >
                  <Check size={15} /> Save All Details
                </button>
              )}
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
                    Shown as your primary cover across customer listings.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label
                  className={`vd-btn-primary h-9.5 px-3.5 ${
                    isApplicationLocked || profilePhotoUploading
                      ? "pointer-events-none cursor-not-allowed opacity-60"
                      : "cursor-pointer"
                  }`}
                >
                  {profilePhotoUploading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Upload size={14} />
                  )}

                  <span>
                    {profilePhotoUploading ? "Uploading..." : "Upload Photo"}
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={isApplicationLocked || profilePhotoUploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];

                      // Allow selecting the same file again later.
                      e.target.value = "";

                      if (!file) return;

                      if (!file.type.startsWith("image/")) {
                        hotToast.error("Please select a valid image.");
                        return;
                      }

                      if (file.size > 5 * 1024 * 1024) {
                        hotToast.error(
                          "Profile photo must be smaller than 5 MB.",
                        );
                        return;
                      }

                      try {
                        setProfilePhotoUploading(true);

                        const response = await uploadVendorProfilePhoto(file);
<<<<<<< HEAD
                        const uploadedPhoto = response?.data?.profilePhoto;

                        if (!uploadedPhoto?.secureUrl) {
                          throw new Error(
                            "Upload succeeded but no photo URL was returned.",
                          );
                        }

                        setAccount((prev) => ({
                          ...prev,
                          profilePhoto: uploadedPhoto.secureUrl,
                        }));

                        hotToast.success(
                          "Profile photo uploaded successfully.",
                        );
                      } catch (error) {
                        hotToast.error(
                          error.message || "Failed to upload profile photo.",
=======

                        if (!response?.success) {
                          throw new Error("Failed to submit profile photo.");
                        }

                        const statusResponse =
                          await getVendorProfileChangeStatus();
                        setProfileChangeStatus(statusResponse?.data || null);

                        hotToast.success(
                          "Profile photo submitted for admin approval.",
                        );
                      } catch (error) {
                        hotToast.error(
                          error.message || "Failed to submit profile photo.",
>>>>>>> origin/deployment
                        );
                      } finally {
                        setProfilePhotoUploading(false);
                      }
                    }}
                  />
                </label>

                {account.profilePhoto && (
                  <button
                    type="button"
                    disabled={isApplicationLocked || profilePhotoUploading}
                    onClick={async () => {
                      try {
                        setProfilePhotoUploading(true);

<<<<<<< HEAD
                        await deleteVendorProfilePhoto();

                        setAccount((prev) => ({
                          ...prev,
                          profilePhoto: "",
                        }));

                        hotToast.success("Profile photo removed successfully.");
                      } catch (error) {
                        hotToast.error(
                          error.message || "Failed to remove profile photo.",
=======
                        const response = await deleteVendorProfilePhoto();

                        if (!response?.success) {
                          throw new Error(
                            "Failed to submit profile photo removal.",
                          );
                        }

                        const statusResponse =
                          await getVendorProfileChangeStatus();
                        setProfileChangeStatus(statusResponse?.data || null);

                        hotToast.success(
                          "Profile photo removal submitted for admin approval.",
                        );
                      } catch (error) {
                        hotToast.error(
                          error.message ||
                            "Failed to submit profile photo removal.",
>>>>>>> origin/deployment
                        );
                      } finally {
                        setProfilePhotoUploading(false);
                      }
                    }}
                    className="vd-btn-danger h-9.5 px-3.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Basic Business Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                  Business Name *
=======
                  Business Name <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                </span>
                <input
                  type="text"
                  maxLength={60}
                  value={account.businessName}
                  disabled={isApplicationLocked}
                  onChange={(e) => {
                    setAccount({
                      ...account,
                      businessName: e.target.value.slice(0, 60),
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
                  <p className="vd-error-text">{accountErrors.businessName}</p>
                )}
              </label>

              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                  Owner / Contact Name *
=======
                  Owner / Contact Name <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                </span>
                <input
                  type="text"
                  maxLength={18}
                  value={account.ownerName}
                  disabled={isApplicationLocked}
                  onChange={(e) => {
                    setAccount({
                      ...account,
                      ownerName: e.target.value
                        .replace(/[^a-zA-Z .'-]/g, "")
                        .slice(0, 18),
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
                  <p className="vd-error-text">{accountErrors.ownerName}</p>
                )}
              </label>
              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                  Years of Experience *
=======
                  Years of Experience <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                </span>
                <input
                  type="text"
                  value={account.experienceYears}
                  disabled={isApplicationLocked}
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

              {/* Typical Response Time — clean flex wrapper prevents clock icon overlap */}
              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
                  Typical Response Time
                </span>
                <div className="vd-input-group mt-1.5">
                  <Clock size={15} className="shrink-0 text-[#778DA9]" />
                  <select
                    value={account.typicalResponseTime}
                    disabled={isApplicationLocked}
                    onChange={(e) =>
                      setAccount({
                        ...account,
                        typicalResponseTime: e.target.value,
                      })
                    }
                  >
                    <option value="" disabled>
                      Select response time
                    </option>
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
<<<<<<< HEAD
                  Starting Price (₹) *
=======
                  Starting Price (₹) <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={account.startingPrice}
                  disabled={isApplicationLocked}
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
                  <p className="vd-error-text">{accountErrors.startingPrice}</p>
                )}
              </label>
              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
                  Primary Vendor Category
                </span>

                <div className="vd-input mt-1.5 flex h-10 items-center bg-[#F4F5F3] px-3 text-[#415A77]">
                  {account.category || "Not specified"}
                </div>
              </label>
            </div>

            {/* Subcategories */}
            <div className="mt-5">
              <span className="text-[13px] font-semibold text-[#415A77]">
                Subcategories
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {(account.subcategories || []).map((subcategory) => (
                  <span
                    key={subcategory}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D8D4] bg-white px-3 py-1 text-[13px] font-medium text-[#0D1B2A]"
                  >
                    <Layers size={13} className="text-[#415A77]" />
                    {subcategory}
                  </span>
                ))}
              </div>
            </div>

            {/* Structured Business Address: Street, City, District, State, PIN Code */}
            <div className="mt-6 border-t border-[#E0E1DD] pt-5">
              <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                Business Address
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {/* State */}
                <label className="block">
<<<<<<< HEAD
                  <span>State *</span>
=======
                  <span>
                    State <span className="text-red-500">*</span>
                  </span>
>>>>>>> origin/deployment
                  <div className="relative">
                    <input
                      type="text"
                      value={account.state}
                      placeholder="Select State"
                      disabled={isApplicationLocked}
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

                    {!isApplicationLocked &&
                      showStateSuggestions &&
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
                                disabled={isApplicationLocked}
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
                    <p className="vd-error-text">{accountErrors.state}</p>
                  )}
                </label>

                {/* District */}
                <label className="block">
<<<<<<< HEAD
                  <span>District *</span>
=======
                  <span>
                    District <span className="text-red-500">*</span>
                  </span>
>>>>>>> origin/deployment
                  <div className="relative">
                    <input
                      type="text"
                      value={account.district}
                      placeholder="Select District"
                      disabled={isApplicationLocked || !account.state}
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

                    {!isApplicationLocked &&
                      showDistrictSuggestions &&
                      account.state &&
                      !account.addressCity?.trim() && (
                        <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
                          {availableDistricts
                            .filter((item) =>
                              item.name
                                .toLowerCase()
                                .includes(account.district.toLowerCase()),
                            )
                            .map((item) => (
                              <button
                                key={item.code}
                                type="button"
                                disabled={isApplicationLocked}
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
                    <p className="vd-error-text">{accountErrors.district}</p>
                  )}
                </label>

                {/* City / Town */}
                <label className="block">
                  <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                    City / Town *
=======
                    City / Town <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                  </span>

                  <div className="relative">
                    <input
                      type="text"
                      value={account.addressCity}
                      disabled={isApplicationLocked || !account.district}
                      placeholder="Enter City / Town"
                      onClick={() => setShowCitySuggestions(true)}
                      onFocus={() => setShowCitySuggestions(true)}
                      onChange={(e) => {
                        setAccount((prev) => ({
                          ...prev,
                          addressCity: e.target.value,
                        }));
                        setShowCitySuggestions(true);

                        setAccountErrors((err) => ({
                          ...err,
                          addressCity: "",
                        }));
                      }}
                      className={`vd-input mt-1.5 h-10 px-3 ${
                        accountErrors.addressCity ? "is-error" : ""
                      }`}
                    />

                    {!isApplicationLocked &&
                      showCitySuggestions &&
                      availableSubdistricts.length > 0 && (
                        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                          {availableSubdistricts.map((item) => (
                            <button
                              key={item.code}
                              type="button"
                              disabled={isApplicationLocked}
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
                                  setShowCitySuggestions(false);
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
                    <p className="vd-error-text">{accountErrors.addressCity}</p>
                  )}
                </label>

                {/* Street / Area / Landmark */}

                <label className="block sm:col-span-2">
                  <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                    Street / Area / Landmark *
=======
                    Street / Area / Landmark{" "}
                    <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                  </span>
                  <input
                    type="text"
                    value={account.addressLine}
                    disabled={isApplicationLocked}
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
                    <p className="vd-error-text">{accountErrors.addressLine}</p>
                  )}
                </label>

                <label className="block">
                  <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                    PIN Code *
=======
                    PIN Code <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit PIN"
                    value={account.pincode}
                    disabled={isApplicationLocked}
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
                    <p className="vd-error-text">{accountErrors.pincode}</p>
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
                        disabled={isApplicationLocked}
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
                    disabled={isApplicationLocked}
                    onChange={(e) => {
                      setCityDraft(e.target.value);
                      setCityError("");
                    }}
                    placeholder="+ Add city"
                    className="vd-input h-8.5 w-32 px-2.5 text-[13px]"
                  />
                  <button
                    type="submit"
                    disabled={isApplicationLocked}
                    className="vd-btn-secondary h-8.5 px-3 text-[13px]"
                  >
                    Add
                  </button>
                </form>
              </div>
              {cityError && <p className="vd-error-text">{cityError}</p>}
            </div>

            {/* About Our Business */}
            <label className="mt-5 block">
              <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                About Our Business *
=======
                About Our Business <span className="text-red-500">*</span>
>>>>>>> origin/deployment
              </span>
              <textarea
                rows={3}
                placeholder="Describe your specialty, team experience, and event style..."
                value={account.description}
                disabled={isApplicationLocked}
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
                <p className="vd-error-text">{accountErrors.description}</p>
              )}
            </label>
          </div>

          {/* BUSINESS CONTACT DETAILS (All strictly validated) */}
          <div className="vd-card p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
              <div>
                <h3 className="text-[19px] font-bold text-[#0D1B2A]">
                  Business Contact Details
                </h3>
                <p className="mt-0.5 text-[14px] text-[#778DA9]">
                  10-digit Indian phone numbers, valid email ID, and verified
                  social/web links.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveAccountDetails}
                disabled={isApplicationLocked}
                className="vd-btn-secondary h-9.5 px-4"
              >
                Validate &amp; Save
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                  Contact Email *
=======
                  Contact Email <span className="text-red-500">*</span>
>>>>>>> origin/deployment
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
<<<<<<< HEAD
                    disabled={isApplicationLocked}
=======
                    disabled={isPermanentlyLocked}
>>>>>>> origin/deployment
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
<<<<<<< HEAD
                  Contact Number *
=======
                  Contact Number <span className="text-red-500">*</span>
>>>>>>> origin/deployment
                </span>
                <div
                  className={`vd-input-group mt-1.5 ${
                    accountErrors.mobile ? "is-error" : ""
                  }`}
                >
                  <Phone size={15} className="shrink-0 text-[#778DA9]" />

                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    value={account.mobile}
<<<<<<< HEAD
                    disabled={isApplicationLocked}
=======
                    disabled={isPermanentlyLocked}
>>>>>>> origin/deployment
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
                  <p className="vd-error-text">{accountErrors.mobile}</p>
                )}
              </label>

              <label className="block">
                <span className="text-[13px] font-semibold text-[#415A77]">
<<<<<<< HEAD
                  WhatsApp Number *
=======
                  WhatsApp Number <span className="text-red-500">*</span>
>>>>>>> origin/deployment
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
                    disabled={isApplicationLocked}
                    onChange={(e) => {
                      setAccount({
                        ...account,
                        whatsapp: digitsOnly(e.target.value).slice(0, 10),
                      });
                      setAccountErrors((err) => ({
                        ...err,
                        whatsapp: "",
                      }));
                    }}
                  />
                </div>
                {accountErrors.whatsapp && (
                  <p className="vd-error-text">{accountErrors.whatsapp}</p>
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
                  <Globe size={15} className="shrink-0 text-[#778DA9]" />
                  <input
                    type="url"
                    placeholder="https://yourbusiness.in"
                    value={account.website}
                    disabled={isApplicationLocked}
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
                  <p className="vd-error-text">{accountErrors.website}</p>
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
                  disabled={isApplicationLocked}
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
                  <p className="vd-error-text">{accountErrors.instagram}</p>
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
                  disabled={isApplicationLocked}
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
                  <p className="vd-error-text">{accountErrors.facebook}</p>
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
                Owner PAN / Identity Proof is mandatory for KYC approval. Other
                business certificates are optional.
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
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <p className="break-words text-[13px] text-[#778DA9]">
                          {doc.fileName || doc.requiredNote}
                        </p>
                        {doc.fileName && (
                          <span className="text-[12px] font-semibold text-[#188B4B]">
                            Uploaded
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
<<<<<<< HEAD
                    <label
                      className={`vd-btn-secondary h-9 px-3.5 ${
                        isApplicationLocked
                          ? "pointer-events-none opacity-50 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                    >
                      <Upload size={14} />
                      <span>
                        {uploadingDocument === doc.documentType
                          ? "Uploading..."
                          : doc.fileName
                            ? "Replace"
                            : "Upload"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        disabled={
                          isApplicationLocked ||
                          uploadingDocument === doc.documentType
                        }
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          if (file.type !== "application/pdf") {
                            hotToast.error("Documents must be PDF files.", {
                              duration: 5000,
                            });
                            e.target.value = "";
                            return;
                          }

                          if (file.size > 10 * 1024 * 1024) {
                            hotToast.error("File size must not exceed 10 MB.", {
                              duration: 5000,
                            });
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
                                response?.message || "Document upload failed.",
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

                            hotToast.success(
                              "Business document uploaded successfully!",
                              {
                                duration: 5000,
                              },
                            );
                          } catch (error) {
                            hotToast.error(
                              error?.response?.data?.message ||
                                error?.data?.message ||
                                "Document upload failed. Please try again.",
                              { duration: 5000 },
                            );
                          } finally {
                            setUploadingDocument(null);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
=======
                    {!isVendorApproved && (
                      <label
                        className={`vd-btn-secondary h-9 px-3.5 ${
                          isApplicationLocked
                            ? "pointer-events-none opacity-50 cursor-not-allowed"
                            : "cursor-pointer"
                        }`}
                      >
                        <Upload size={14} />
                        <span>
                          {uploadingDocument === doc.documentType
                            ? "Uploading..."
                            : doc.fileName
                              ? "Replace"
                              : "Upload"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          disabled={
                            isPermanentlyLocked ||
                            uploadingDocument === doc.documentType
                          }
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            if (file.type !== "application/pdf") {
                              hotToast.error("Documents must be PDF files.", {
                                duration: 5000,
                              });
                              e.target.value = "";
                              return;
                            }

                            if (file.size > 10 * 1024 * 1024) {
                              hotToast.error(
                                "File size must not exceed 10 MB.",
                                {
                                  duration: 5000,
                                },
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

                              hotToast.success(
                                "Business document uploaded successfully!",
                                {
                                  duration: 5000,
                                },
                              );
                            } catch (error) {
                              hotToast.error(
                                error?.response?.data?.message ||
                                  error?.data?.message ||
                                  "Document upload failed. Please try again.",
                                { duration: 5000 },
                              );
                            } finally {
                              setUploadingDocument(null);
                              e.target.value = "";
                            }
                          }}
                        />
                      </label>
                    )}
>>>>>>> origin/deployment

                    {doc.fileName && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const url = await getVendorDocumentView(
                              doc.documentType,
                            );
                            const newTab = window.open(url, "_blank");

                            if (!newTab) {
                              URL.revokeObjectURL(url);
                              hotToast.error(
                                "Please allow pop-ups to view the document.",
                              );
                              return;
                            }

                            newTab.opener = null;
                          } catch (error) {
                            hotToast.error(
                              error?.response?.data?.message ||
                                error?.data?.message ||
                                "Unable to open document. Please try again.",
                            );
                          }
                        }}
                        title="View document"
                        className="vd-btn-secondary h-9 px-3"
                      >
                        <Eye size={14} />
                        <span>View</span>
                      </button>
                    )}

<<<<<<< HEAD
                    {doc.fileName && (
=======
                    {doc.fileName && !isVendorApproved && (
>>>>>>> origin/deployment
                      <button
                        type="button"
                        onClick={() => handleDeleteDocument(doc)}
                        title="Delete document"
                        disabled={isApplicationLocked}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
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
                Select the services that appear on customer pages, or add any
                other service by name.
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
                      disabled={isApplicationLocked}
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
                      {srv.showOnCustomerPage ? "Shown to Customers" : "Hidden"}
                    </span>
                    {srv.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomService(srv.id)}
                        disabled={isApplicationLocked}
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
                  disabled={isApplicationLocked}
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
                  disabled={isApplicationLocked}
                  className="vd-btn-primary h-10 shrink-0 px-4 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={15} /> Add Service
                </button>
              </div>
              {serviceError && <p className="vd-error-text">{serviceError}</p>}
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
<<<<<<< HEAD
                Package Name *
=======
                Package Name <span className="text-red-500">*</span>
>>>>>>> origin/deployment
              </span>
              <input
                type="text"
                placeholder="e.g. Royal Floral Mandap Package"
                value={packageForm.name}
                disabled={isApplicationLocked}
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
<<<<<<< HEAD
                Price (₹ INR) *
=======
                Price (₹ INR) <span className="text-red-500">*</span>
>>>>>>> origin/deployment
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
                  disabled={isApplicationLocked}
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
<<<<<<< HEAD
                Package Inclusions (one item per line or comma separated) *
=======
                Package Inclusions (one item per line or comma separated){" "}
                <span className="text-red-500">*</span>
>>>>>>> origin/deployment
              </span>
              <textarea
                rows={5}
                placeholder={
                  "Fresh marigold & rose floral mandap canopy\nAisle floral pillars & entrance arch\nOn-site setup & lighting coordination"
                }
                value={packageForm.inclusions}
                disabled={isApplicationLocked}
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
                <p className="vd-error-text">{packageErrors.inclusions}</p>
              )}
            </label>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isApplicationLocked}
                className="vd-btn-primary h-10 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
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
                  disabled={isApplicationLocked}
                  onClick={handleCancelEditPackage}
                  className="vd-btn-secondary h-10 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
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
                  Publish packages to display them on your customer profile, or
                  edit and manage inclusions anytime.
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
                          disabled={isApplicationLocked}
                          onClick={() => handleTogglePublishPackage(pkg.id)}
                          className={`${
                            pkg.published
                              ? "vd-btn-secondary h-8.5 px-3 text-[13px]"
                              : "vd-btn-primary h-8.5 px-3 text-[13px]"
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {pkg.published ? "Unpublish" : "Publish"}
                        </button>

                        <button
                          type="button"
                          disabled={isApplicationLocked}
                          onClick={() => handleEditPackage(pkg)}
                          className="vd-btn-secondary h-8.5 px-3 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Pencil size={13} /> Edit
                        </button>

                        <button
                          type="button"
                          disabled={isApplicationLocked}
                          onClick={() => handleDeletePackage(pkg.id)}
                          className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-[13px] font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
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
                Upload event photos and your highlight video directly from your
                device.
              </p>
            </div>
            <label
              className={`vd-btn-primary h-10 px-4 ${
                isApplicationLocked
                  ? "pointer-events-none opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
            >
              <Upload size={15} />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={isApplicationLocked}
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
                  {item.type === "Video" ? (
                    <video
                      src={item.url}
                      controls
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    disabled={isApplicationLocked}
<<<<<<< HEAD
                    onClick={() =>
                      setMediaItems((prev) =>
                        prev.filter((m) => m.id !== item.id),
                      )
                    }
=======
                    onClick={() => handleDeletePortfolioMedia(item.id)}
>>>>>>> origin/deployment
                    className="absolute right-2 top-2 rounded-md bg-white/95 p-1.5 text-[#0D1B2A] shadow-xs transition hover:text-red-600
                    disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`Remove ${item.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="p-3">
                  <p className="truncate text-[14px] font-semibold text-[#0D1B2A]">
                    {item.title}
                  </p>
                  <p className="text-[12px] text-[#778DA9]">{item.type}</p>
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
                <label
                  className={`vd-btn-secondary h-9.5 px-4 ${
                    isApplicationLocked
                      ? "pointer-events-none opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  <Upload size={14} />
                  <span>
                    {businessVideo ? "Replace Video" : "Upload Video"}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    disabled={isApplicationLocked}
                    onChange={handleUploadMediaVideo}
                  />
                </label>
                {businessVideo && (
                  <button
                    type="button"
                    onClick={() => setBusinessVideo(null)}
                    disabled={isApplicationLocked}
                    className="vd-btn-secondary h-9.5 px-3 disabled:cursor-not-allowed disabled:opacity-50"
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
          </div>

          <div className="vd-card-soft mb-5 p-4">
            <label
              className={`flex min-h-[72px] w-full items-center justify-center gap-3 rounded-xl border border-dashed border-[#778DA9] bg-[#F4F5F3] px-4 py-4 text-[#1B263B] transition hover:border-[#1B263B] hover:bg-[#EEF2F6] ${
                isApplicationLocked
                  ? "pointer-events-none opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
            >
              <Upload size={20} className="shrink-0" />
              <span className="text-center">
                <span className="block text-[15px] font-semibold">
                  Upload PDF
                </span>
                <span className="block text-[13px] text-[#778DA9]">
                  Choose a brochure or rate card
                </span>
              </span>
              <input
                ref={brochurePdfInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                disabled={isApplicationLocked}
                onChange={handleSelectBrochurePdf}
              />
            </label>
            {brochureError && <p className="vd-error-text">{brochureError}</p>}
          </div>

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
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const pdfUrl = await getMyBrochurePdf(doc.id);
                        const newTab = window.open(pdfUrl, "_blank");

                        if (!newTab) {
                          URL.revokeObjectURL(pdfUrl);
                          hotToast.error(
                            "Please allow pop-ups to view the PDF.",
                          );
                          return;
                        }

                        newTab.opener = null;
                      } catch (error) {
                        hotToast.error(
                          error?.response?.data?.message ||
                            error?.data?.message ||
                            "Unable to open brochure PDF. Please try again.",
                        );
                      }
                    }}
                    title="View brochure"
                    className="vd-btn-secondary h-9 px-3"
                  >
                    <Eye size={14} />
                    <span>View</span>
                  </button>
                  <span className="vd-badge-accepted rounded px-2.5 py-0.5 text-[12px] font-medium">
                    Published
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteBrochure(doc.id)}
                    className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A] disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`Remove ${doc.title}`}
                    disabled={isApplicationLocked}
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
