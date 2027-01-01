import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Store,
  ChevronDown,
  Check,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { digitsOnly, hasErrors, validateSignupForm } from "../utils/validation";
import {
  searchIndianSubdistricts,
  resolveIndianSubdistrict,
} from "../data/cities";
import { registerWithEmail, sendSignupPhoneOtp, sendEmailOtp } from "../services/authService";
import toast from "react-hot-toast";
import {
  getVendorCategories,
  getVendorSubcategories,
} from "../services/api";
import { getFirebaseErrorMessage } from "../utils/firebaseErrors";

function Signup() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedForm = searchParams.get("form");
  const vendorMode = requestedForm === "vendor";

  useEffect(() => {
    if (requestedForm !== "customer" && requestedForm !== "vendor") {
      setSearchParams({ form: "customer" }, { replace: true });
    }
  }, [requestedForm, setSearchParams]);

  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("");
  const [selectedCity, setSelectedCity] = useState(null);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [cityResolving, setCityResolving] = useState(false);
const [eventCategory, setEventCategory] = useState("");
const [vendorCategories, setVendorCategories] = useState([]);

const [databaseCategories, setDatabaseCategories] = useState([]);
const [databaseSubcategories, setDatabaseSubcategories] = useState([]);

const [categoriesLoading, setCategoriesLoading] = useState(false);
const [subcategoriesLoading, setSubcategoriesLoading] = useState(false);
const [categoryLoadError, setCategoryLoadError] = useState("");
const [subcategoryLoadError, setSubcategoryLoadError] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [subCategoryOpen, setSubCategoryOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const categoryRef = useRef(null);
  const subCategoryRef = useRef(null);

const vendorCategoryNames = databaseCategories.map(
  (category) => category.name,
);

const vendorCategoryOptions = databaseSubcategories;

const filteredCategoryNames = categorySearch.trim()
  ? vendorCategoryNames.filter((name) =>
      name.toLowerCase().includes(categorySearch.trim().toLowerCase()),
    )
  : vendorCategoryNames;
useEffect(() => {
  if (!vendorMode) return;

  let active = true;

  async function loadCategories() {
    try {
      setCategoriesLoading(true);
      setCategoryLoadError("");

      const response = await getVendorCategories();

      if (!active) return;

      setDatabaseCategories(response?.data || []);
    } catch (error) {
      console.error("Vendor category loading error:", error);

    
    } finally {
      if (active) {
        setCategoriesLoading(false);
      }
    }
  }

  loadCategories();

  return () => {
    active = false;
  };
}, [vendorMode]);

useEffect(() => {
  let active = true;

  async function loadSubcategories() {
    if (!vendorMode || !eventCategory) {
      setDatabaseSubcategories([]);
      setSubcategoriesLoading(false);
      setSubcategoryLoadError("");
      return;
    }

    const selectedParent = databaseCategories.find(
      (category) =>
        category.name.trim().toLowerCase() ===
        eventCategory.trim().toLowerCase(),
    );

    if (!selectedParent?._id) {
      setDatabaseSubcategories([]);
      setSubcategoriesLoading(false);
      setSubcategoryLoadError("");
      return;
    }

    try {
      setSubcategoriesLoading(true);
      setSubcategoryLoadError("");
      setDatabaseSubcategories([]);

      const response = await getVendorSubcategories(selectedParent._id);

      if (active) {
        setDatabaseSubcategories(response?.data || []);
      }
    } catch (error) {
      console.error("Vendor subcategory loading error:", error);

      
    } finally {
      if (active) {
        setSubcategoriesLoading(false);
      }
    }
  }

  loadSubcategories();

  return () => {
    active = false;
  };
}, [vendorMode, eventCategory, databaseCategories]);

  useEffect(() => {
    if (!categoryOpen) return undefined;

    function handleClickOutside(event) {
      if (categoryRef.current && !categoryRef.current.contains(event.target)) {
        setCategoryOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [categoryOpen]);

  useEffect(() => {
    if (!subCategoryOpen) return undefined;

    function handleClickOutside(event) {
      if (
        subCategoryRef.current &&
        !subCategoryRef.current.contains(event.target)
      ) {
        setSubCategoryOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [subCategoryOpen]);

  const fieldClass = `flex ${
    vendorMode ? "h-9" : "h-10"
  } w-full min-w-0 items-center gap-2.5 rounded-lg border bg-[#FFFAFC] px-3.5 focus-within:border-2`;
  const inputClass =
    "w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-[#B3A3AA]";

  function fieldBorder(hasError) {
    return hasError
      ? "border-red-500 focus-within:border-red-500"
      : "border-[#EED5DF] focus-within:border-[#D4145A]";
  }

  function handleBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  }

  useEffect(() => {
    if (city.trim().length < 2) {
      setCitySuggestions([]);
      setCityDropdownOpen(false);
      return;
    }

    if (
      selectedCity &&
      (selectedCity.name === city.trim() || selectedCity.city === city.trim())
    ) {
      setCitySuggestions([]);
      setCityDropdownOpen(false);
      return;
    }

    let isActive = true;

    const timer = setTimeout(async () => {
      try {
        setCityLoading(true);

        const results = await searchIndianSubdistricts(city.trim(), {
          limit: 8,
        });

        if (isActive) {
          setCitySuggestions(results);
          setCityDropdownOpen(true);
        }
      } catch (error) {
        console.error("City search error:", error);

        if (isActive) {
          setCitySuggestions([]);
        }
      } finally {
        if (isActive) {
          setCityLoading(false);
        }
      }
    }, 350);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [city, selectedCity]);

  function switchMode(nextMode) {
    setSearchParams({ form: nextMode }, { replace: true });
    setCategoryOpen(false);
    setSubCategoryOpen(false);
    setErrors({});
  }

  function toggleVendorCategory(category) {
    setVendorCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validateSignupForm({
      fullName,
      email,
      phone,
      password,
      vendorMode,
      businessName,
      eventCategory,
      acceptTerms,
    });

    // Require a verified location for both customer and vendor registration.
    if (!selectedCity) {
      nextErrors.city = "Please select a city from the suggestions.";
    }

    if (
      selectedCity &&
      (!selectedCity.cityCode ||
        !selectedCity.districtCode ||
        !selectedCity.stateCode)
    ) {
      nextErrors.city = "Please select a valid city.";
    }

    setErrors(nextErrors);

    if (hasErrors(nextErrors)) return;

    try {
      setIsSubmitting(true);

      // Firebase Phone Authentication requires E.164 format.
      const phoneNumber = `+91${digitsOnly(phone)}`;

      // 1. Create Firebase email/password account.
      await registerWithEmail({
        email: email.trim().toLowerCase(),
        password,
      });

      // 2. Send phone verification OTP.
      let verificationId,otpChannel="phone";try{
        verificationId = await sendSignupPhoneOtp({
        phoneNumber,
      });

      if (otpChannel==="phone"&&!verificationId) {
        throw new Error("Unable to send verification OTP.");
      }
      }catch(error){console.warn("Phone OTP failed; sending email OTP instead.", error);await sendEmailOtp({email:email.trim().toLowerCase(),purpose:"verify-email"});otpChannel="email";}
if (otpChannel === "email")       toast.success("Verification email sent! Please check your inbox.", {
        duration: 5000,
      });

      // 3. Navigate to OTP verification.
      navigate("/verify-otp", {
        state: {
          purpose: "signup",
          otpChannel,email:email.trim().toLowerCase(),
          role: vendorMode ? "vendor" : "customer",

          verificationId,
          phone: phoneNumber,

          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,

          businessName: vendorMode ? businessName.trim() : "",

          city: selectedCity?.city || "",
          cityCode: selectedCity?.cityCode || "",
          district: selectedCity?.district || "",
          districtCode: selectedCity?.districtCode || "",
          state: selectedCity?.state || "",
          stateCode: selectedCity?.stateCode || "",
          locationType: selectedCity?.locationType || "",

          eventCategory: vendorMode ? eventCategory : "",
          vendorCategories: vendorMode ? vendorCategories : [],
        },
      });
    } catch (error) {
      console.error("Signup error:", error);

      setErrors((current) => ({
        ...current,
        submit: getFirebaseErrorMessage(
          error,
          "Unable to start registration. Please try again.",
        ),
      }));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FFFAFC] p-3 font-poppins sm:p-4">
      <div className="flex w-full max-w-[830px] rounded-[22px] bg-white shadow-[0_24px_60px_rgba(55,25,40,0.16)]">
        <div
          className={`relative hidden overflow-hidden transition-colors duration-500 lg:block lg:w-[34%] lg:rounded-l-[22px] ${
            vendorMode
              ? "bg-gradient-to-br from-[#A80F46] to-[#FF7628]"
              : "bg-gradient-to-br from-[#D4145A] to-[#FF7628]"
          }`}
        >
          <div className="absolute inset-0 bg-black/5" />

          <button
            type="button"
            onClick={handleBack}
            className="absolute left-5 top-5 z-10 inline-flex items-center gap-1.5 text-xs font-medium text-white/90 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center text-white">
            <img
              src="/logoForm.jpeg"
              alt="HarEvent"
              className="mb-5 h-24 w-24 rounded-2xl bg-white/95 object-contain p-2 shadow-lg"
            />

            <h2 className="font-playfair text-xl font-bold leading-tight">
              {vendorMode
                ? "Grow Your Event Business"
                : "Every Celebration Starts Here"}
            </h2>

            <p className="mt-2.5 max-w-[205px] text-xs leading-5 text-white/90">
              {vendorMode
                ? "Connect with customers and showcase your services with HarEvent."
                : "Discover trusted professionals and bring your special occasions to life."}
            </p>

            <div className="mt-5 h-1 w-14 rounded-full bg-white/80" />
          </div>
        </div>

        <div
          className={`flex w-full flex-col justify-center px-6 sm:px-9 lg:w-[66%] lg:px-11 ${
            vendorMode ? "py-4" : "py-6"
          }`}
        >
          <div className="mx-auto w-full max-w-[500px]">
            <div className="mb-2 flex items-center lg:hidden">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78646E] transition hover:text-[#D4145A] lg:hidden"
              >
                <ArrowLeft size={15} />
                Back
              </button>
            </div>

            <div className={vendorMode ? "mb-1.5" : "mb-2"}>
              <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[#D4145A]">
                {vendorMode ? "Vendor Portal" : "Customer Portal"}
              </p>

              <h1 className="mt-0.5 font-playfair text-lg font-bold tracking-tight text-[#30232B] sm:text-xl">
                {vendorMode ? "Join as a Vendor" : "Create an account"}
              </h1>
            </div>

            <div
              className={`grid grid-cols-2 rounded-xl bg-[#F3F5F9] p-1 ${
                vendorMode ? "mb-1.5" : "mb-2"
              }`}
            >
              {[
                { value: "customer", label: "Customer", icon: UserRound },
                { value: "vendor", label: "Vendor", icon: Store },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={(value === "vendor") === vendorMode}
                  onClick={() => switchMode(value)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    (value === "vendor") === vendorMode
                      ? "bg-white text-[#D4145A] shadow-sm"
                      : "text-[#718096] hover:text-[#493640]"
                  }`}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>

            <p
              className={`text-xs leading-4 text-[#8A7580] ${
                vendorMode ? "mb-1.5" : "mb-2.5"
              }`}
            >
              {vendorMode
                ? "Enter your business details to start receiving client leads."
                : "It only takes a moment to get started with your planning."}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className={`grid w-full grid-cols-1 gap-x-4 ${
                vendorMode ? "gap-y-2" : "gap-y-3.5"
              } ${vendorMode ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}
            >
              <div className={!vendorMode ? "sm:col-span-2" : ""}>
                <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div
                  className={`${fieldClass} ${fieldBorder(errors.fullName)}`}
                >
                  <UserRound size={15} className="shrink-0 text-[#D4145A]" />
                  <input
                    name="fullName"
                    autoComplete="name"
                    maxLength={18}
                    value={fullName}
                    onKeyDown={(event) => {
                      const selectionLength =
                        (event.currentTarget.selectionEnd ?? 0) -
                        (event.currentTarget.selectionStart ?? 0);
                      if (
                        fullName.length >= 18 &&
                        selectionLength === 0 &&
                        event.key.length === 1 &&
                        !event.ctrlKey &&
                        !event.metaKey &&
                        !event.altKey
                      ) {
                        setErrors((current) => ({
                          ...current,
                          fullName: "Full name must not exceed 18 characters",
                        }));
                      }
                    }}
                    onPaste={(event) => {
                      const pasted = event.clipboardData?.getData("text") ?? "";
                      const selectionLength =
                        (event.currentTarget.selectionEnd ?? 0) -
                        (event.currentTarget.selectionStart ?? 0);
                      const projectedLength =
                        fullName.length - selectionLength + pasted.length;
                      if (projectedLength > 18) {
                        setErrors((current) => ({
                          ...current,
                          fullName: "Full name must not exceed 18 characters",
                        }));
                      }
                    }}
                    onChange={(event) => {
                      const rawValue = event.target.value;
                      if (rawValue.length > 18) {
                        setFullName(rawValue.slice(0, 18));
                        setErrors((current) => ({
                          ...current,
                          fullName: "Full name must not exceed 18 characters",
                        }));
                      } else {
                        setFullName(rawValue);
                        setErrors((current) => ({ ...current, fullName: "" }));
                      }
                    }}
                    placeholder="e.g. Priya Sharma"
                    className={inputClass}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className={`${fieldClass} ${fieldBorder(errors.email)}`}>
                  <Mail size={15} className="shrink-0 text-[#D4145A]" />
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setErrors((current) => ({ ...current, email: "" }));
                    }}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
                {errors.email && (
                  <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                    {errors.email}
                  </p>
                )}
              </div>

              <div
                className={!vendorMode ? "sm:col-start-2 sm:row-start-2" : ""}
              >
                <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className={`${fieldClass} ${fieldBorder(errors.phone)}`}>
                  <Phone size={15} className="shrink-0 text-[#D4145A]" />
                  <span className="shrink-0 border-r border-[#EED5DF] pr-1.5 text-xs font-semibold text-[#493640]">
                    +91
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={phone}
                    onChange={(event) => {
                      setPhone(digitsOnly(event.target.value).slice(0, 10));
                      setErrors((current) => ({ ...current, phone: "" }));
                    }}
                    placeholder="9876543210"
                    className={inputClass}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div
                className={!vendorMode ? "sm:col-start-1 sm:row-start-3" : ""}
              >
                <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                  Password <span className="text-red-500">*</span>
                </label>
                <div
                  className={`${fieldClass} ${fieldBorder(errors.password)}`}
                >
                  <LockKeyhole size={15} className="shrink-0 text-[#D4145A]" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrors((current) => ({ ...current, password: "" }));
                    }}
                    placeholder="At least 8 characters"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="shrink-0 text-[#8A7580] transition hover:text-[#D4145A]"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                    {errors.password}
                  </p>
                )}
              </div>
              {!vendorMode && (
                <div className="relative z-[60] sm:col-start-2 sm:row-start-3">
                  <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                    City <span className="text-red-500">*</span>
                  </label>

                  <div className={`${fieldClass} ${fieldBorder(errors.city)}`}>
                    <MapPin size={15} className="shrink-0 text-[#D4145A]" />

                    <input
                      name="city"
                      type="text"
                      role="combobox"
                      aria-expanded={cityDropdownOpen}
                      aria-controls="customer-city-listbox"
                      aria-autocomplete="list"
                      autoComplete="off"
                      value={city}
                      onChange={(event) => {
                        setCity(event.target.value);
                        setSelectedCity(null);
                        setCityDropdownOpen(true);
                        setErrors((current) => ({ ...current, city: "" }));
                      }}
                      onFocus={() => {
                        if (city.trim().length >= 2) {
                          setCityDropdownOpen(true);
                        }
                      }}
                      placeholder="Search your city"
                      className={inputClass}
                    />
                  </div>

                  {cityDropdownOpen && city.trim().length >= 2 && (
                    <div
                      id="customer-city-listbox"
                      role="listbox"
                      className="absolute left-0 right-0 top-full z-[70] mt-1 max-h-56 overflow-y-auto rounded-lg border border-[#EED5DF] bg-white shadow-xl"
                    >
                      {citySuggestions.map((item) => (
                        <button
                          key={`${item.type}-${item.code}`}
                          type="button"
                          role="option"
                          aria-selected={selectedCity?.code === item.code}
                          onClick={async () => {
                            try {
                              setCityResolving(true);

                              const resolvedLocation =
                                await resolveIndianSubdistrict(item);

                              setSelectedCity(resolvedLocation);
                              setCity(resolvedLocation.city);
                              setCityDropdownOpen(false);
                              setCitySuggestions([]);

                              setErrors((current) => ({
                                ...current,
                                city: "",
                              }));
                            } catch (error) {
                              console.error(
                                "Location resolution error:",
                                error,
                              );
                              setErrors((current) => ({
                                ...current,
                                city: "Unable to verify this location. Please try again.",
                              }));
                            } finally {
                              setCityResolving(false);
                            }
                          }}
                          className="flex w-full items-start justify-between gap-3 border-b border-[#F7EAF0] px-3 py-2.5 text-left last:border-b-0 hover:bg-[#FFF2F6]"
                        >
                          <span>
                            <span className="block text-xs font-semibold text-[#493640]">
                              {item.name}
                            </span>
                            <span className="mt-0.5 block text-[10px] text-[#8B7780]">
                              {item.district || item.name}
                              {item.type === "district"
                                ? " · District"
                                : " · Sub-district"}
                            </span>
                          </span>
                          <MapPin
                            size={14}
                            className="mt-1 shrink-0 text-[#D4145A]"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {errors.city && (
                    <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                      {errors.city}
                    </p>
                  )}
                </div>
              )}

              {vendorMode && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                        Business Name <span className="text-red-500">*</span>
                      </label>
                      <div
                        className={`${fieldClass} ${fieldBorder(errors.businessName)}`}
                      >
                        <Store size={15} className="shrink-0 text-[#D4145A]" />
                        <input
                          name="businessName"
                          autoComplete="organization"
                          value={businessName}
                          onChange={(event) => {
                            setBusinessName(event.target.value);
                            setErrors((current) => ({
                              ...current,
                              businessName: "",
                            }));
                          }}
                          placeholder="Your business name"
                          className={inputClass}
                        />
                      </div>
                      {errors.businessName && (
                        <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                          {errors.businessName}
                        </p>
                      )}
                    </div>

                    <div className="relative z-[60]">
                      <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                        City <span className="text-red-500">*</span>
                      </label>

                      <div
                        className={`${fieldClass} ${fieldBorder(errors.city)}`}
                      >
                        <MapPin size={15} className="shrink-0 text-[#D4145A]" />

                        <input
                          name="city"
                          type="text"
                          role="combobox"
                          aria-expanded={cityDropdownOpen}
                          aria-controls="vendor-city-listbox"
                          aria-autocomplete="list"
                          autoComplete="off"
                          value={city}
                          onChange={(event) => {
                            setCity(event.target.value);
                            setSelectedCity(null);
                            setCityDropdownOpen(true);
                            setErrors((current) => ({
                              ...current,
                              city: "",
                            }));
                          }}
                          onFocus={() => {
                            if (city.trim().length >= 2) {
                              setCityDropdownOpen(true);
                            }
                          }}
                          placeholder="Search your city"
                          className={inputClass}
                        />
                      </div>

                      {cityDropdownOpen && city.trim().length >= 2 && (
                        <div
                          id="vendor-city-listbox"
                          role="listbox"
                          style={{
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                          }}
                          className="absolute left-0 right-0 top-full z-[70] mt-1 max-h-56 overflow-y-auto rounded-lg border border-[#EED5DF] bg-white shadow-xl [&::-webkit-scrollbar]:!hidden"
                        >
                          {citySuggestions.length > 0
                            ? citySuggestions.map((item) => (
                                <button
                                  key={`${item.type}-${item.code}`}
                                  type="button"
                                  role="option"
                                  aria-selected={
                                    selectedCity?.code === item.code
                                  }
                                  onClick={async () => {
                                    try {
                                      setCityResolving(true);

                                      const resolvedLocation =
                                        await resolveIndianSubdistrict(item);

                                      setSelectedCity(resolvedLocation);
                                      setCity(resolvedLocation.city);

                                      setCityDropdownOpen(false);
                                      setCitySuggestions([]);

                                      setErrors((current) => ({
                                        ...current,
                                        city: "",
                                      }));
                                    } catch (error) {
                                      console.error(
                                        "Location resolution error:",
                                        error,
                                      );

                                      setErrors((current) => ({
                                        ...current,
                                        city: "Unable to verify this location. Please try again.",
                                      }));
                                    } finally {
                                      setCityResolving(false);
                                    }
                                  }}
                                  className="flex w-full items-start justify-between gap-3 border-b border-[#F7EAF0] px-3 py-2.5 text-left transition last:border-b-0 hover:bg-[#FFF2F6]"
                                >
                                  <span className="min-w-0">
                                    <span className="block text-xs font-semibold text-[#493640]">
                                      {item.name}
                                    </span>

                                    <span className="mt-0.5 block text-[10px] text-[#8B7780]">
                                      {item.district || item.name}
                                      {item.type === "district"
                                        ? " · District"
                                        : " · Sub-district"}
                                    </span>
                                  </span>

                                  <MapPin
                                    size={14}
                                    className="mt-1 shrink-0 text-[#D4145A]"
                                  />
                                </button>
                              ))
                            : null}
                        </div>
                      )}

                      {errors.city && (
                        <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                          {errors.city}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    ref={categoryRef}
                    className="relative z-50 sm:col-span-2"
                  >
                    <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                      Service Category <span className="text-red-500">*</span>
                    </label>

                    <div
                      className={`flex ${
                        vendorMode ? "h-9" : "h-10"
                      } w-full items-center justify-between gap-2 rounded-lg border-2 bg-[#FFFAFC] px-3.5 transition ${
                        errors.eventCategory
                          ? "border-red-500"
                          : "border-[#D4145A] focus-within:ring-2 focus-within:ring-[#D4145A]/20"
                      }`}
                    >
                      <input
                        type="text"
                        role="combobox"
                        aria-expanded={categoryOpen}
                        aria-controls="service-category-listbox"
                        aria-label="Search service category"
                        autoComplete="off"
                        value={categoryOpen ? categorySearch : eventCategory}
                        placeholder="Search service category"
                        onChange={(event) => {
                          setCategorySearch(event.target.value);
                          if (!categoryOpen) setCategoryOpen(true);
                          setErrors((current) => ({
                            ...current,
                            eventCategory: "",
                          }));
                        }}
                        onFocus={() => {
                          setCategorySearch("");
                          setCategoryOpen(true);
                          setErrors((current) => ({
                            ...current,
                            eventCategory: "",
                          }));
                        }}
                        className="w-full min-w-0 bg-transparent text-xs text-[#493640] outline-none placeholder:text-[#B3A3AA]"
                      />
                      <button
                        type="button"
                        aria-label="Toggle service category list"
                        onClick={() => setCategoryOpen((open) => !open)}
                        className="shrink-0 text-[#D4145A]"
                      >
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${
                            categoryOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {errors.eventCategory && (
                      <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                        {errors.eventCategory}
                      </p>
                    )}
                    {categoryLoadError && (
  <p className="mt-1 text-[10px] text-red-600">
    {categoryLoadError}
  </p>
)}

                    {categoryOpen && (
                      <div
                        id="service-category-listbox"
                        role="listbox"
                        aria-label="Service Category"
                        className="dropdown-menu absolute left-0 right-0 top-full z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-[#F1DDE5] bg-white py-1 shadow-[0_12px_30px_rgba(55,25,40,0.18)]"
                      >
                        {categoriesLoading ? (
  <p className="px-3 py-2 text-xs text-[#8A7580]">
    Loading categories...
  </p>
) : categoryLoadError ? (
  <p className="px-3 py-2 text-xs text-red-600">
    {categoryLoadError}
  </p>
) : filteredCategoryNames.length > 0 ? (
                          filteredCategoryNames.map((option) => {
                            const selected = eventCategory === option;

                            return (
                              <button
                                key={option}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                  setEventCategory(option);
                                  setVendorCategories([]);
                                  setSubCategoryOpen(false);
                                  setCategorySearch("");
                                  setCategoryOpen(false);
                                  setErrors((current) => ({
                                    ...current,
                                    eventCategory: "",
                                  }));
                                }}
                                className={`flex min-h-8 w-full items-center justify-between px-3 py-1.5 text-left text-xs transition-colors ${
                                  selected
                                    ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] font-semibold text-white"
                                    : "text-[#493640] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                                }`}
                              >
                                <span>{option}</span>
                                {selected && <Check size={14} />}
                              </button>
                            );
                          })
                        ) : (
                          <p className="px-3 py-2 text-xs text-[#8A7580]">
                            No categories found.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                 {eventCategory && (
                    <div
                      ref={subCategoryRef}
                      className="relative z-40 sm:col-span-2"
                    >
                      <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                        Subcategory
                      </label>

                     <button
  type="button"
  disabled={subcategoriesLoading || databaseCategories.length === 0}
  aria-expanded={subCategoryOpen}
                        aria-controls="subcategory-listbox"
                        onClick={() => setSubCategoryOpen((open) => !open)}
                        className={`flex ${
                          vendorMode ? "h-9" : "h-10"
                        } w-full items-center justify-between gap-2 rounded-lg border bg-[#FFFAFC] px-3.5 text-xs transition ${
                          subCategoryOpen
                            ? "border-2 border-[#D4145A]"
                            : "border-[#EED5DF] hover:border-[#D4145A]"
                        }`}
                      >
                        <span
                          className={
                            vendorCategories.length > 0
                              ? "text-[#493640]"
                              : "text-[#B3A3AA]"
                          }
                        >
                         {subcategoriesLoading
  ? "Loading services..."
  : vendorCategories.length > 0
    ? `${vendorCategories.length} selected`
    : "Select subcategories"}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 text-[#D4145A] transition-transform ${
                            subCategoryOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {subCategoryOpen && (
                        <div
                          id="subcategory-listbox"
                          role="listbox"
                          aria-multiselectable="true"
                          aria-label="Subcategory"
                          className="dropdown-menu absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-lg border border-[#F1DDE5] bg-white py-1 shadow-[0_12px_30px_rgba(55,25,40,0.18)]"
                        >
                     {subcategoriesLoading ? (
  <p className="px-3 py-2 text-xs text-[#8A7580]">
    Loading services...
  </p>
) : subcategoryLoadError ? (
  <p className="px-3 py-2 text-xs text-red-600">
    {subcategoryLoadError}
  </p>
) : vendorCategoryOptions.length > 0 ? (
  vendorCategoryOptions.map((option) => {
    const selected = vendorCategories.includes(option.name);

    return (
      <button
        key={option._id}
        type="button"
        role="option"
        aria-selected={selected}
        onClick={() => toggleVendorCategory(option.name)}
        className={`flex w-full items-center justify-between gap-2.5 px-3 py-1.5 text-left text-xs transition-colors ${
          selected
            ? "bg-[#FFF1F5] text-[#D4145A] font-semibold"
            : "text-[#493640] hover:bg-[#FFF1F5]"
        }`}
      >
        <span className="truncate">{option.name}</span>
        {selected && <Check size={14} />}
      </button>
    );
  })
) : (
  <p className="px-3 py-2 text-xs text-[#8A7580]">
    No services available under this category.
  </p>
)}

                        </div>
                      )}
                            {subcategoryLoadError && (
  <p className="mt-1 text-[10px] text-red-600">
    {subcategoryLoadError}
  </p>
)}
                    </div>
                  )}
                </>
              )}

              <div className="sm:col-span-2">
                <div className="flex items-start gap-2.5 text-[11px] leading-4 text-[#78646E]">
                  <input
                    id="acceptTerms"
                    name="acceptTerms"
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(event) => {
                      setAcceptTerms(event.target.checked);
                      setErrors((current) => ({ ...current, acceptTerms: "" }));
                    }}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#D4145A]"
                  />
                  <span>
                    <label htmlFor="acceptTerms" className="cursor-pointer">
                      I agree to the{" "}
                    </label>
                <Link
  to="/terms-and-conditions"
  className="font-medium text-[#D4145A] underline hover:text-[#A80F46]"
>
  Terms
</Link>
                    <label htmlFor="acceptTerms" className="cursor-pointer">
                      &amp;{" "}
                    </label>
                    <Link
                      to="/privacy-policy"
                      className="font-medium text-[#D4145A] underline hover:text-[#A80F46]"
                    >
                      Privacy Policy
                    </Link>
                    <label htmlFor="acceptTerms" className="cursor-pointer">
                      . <span className="text-red-500">*</span>
                    </label>
                  </span>
                </div>
                {errors.acceptTerms && (
                  <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                    {errors.acceptTerms}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex ${
                  vendorMode ? "h-9" : "h-10"
                } w-full items-center justify-center rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2`}
              >
                {isSubmitting
                  ? "Sending OTP..."
                  : vendorMode
                    ? "Create Vendor Account"
                    : "Create Account"}
              </button>
            </form>

            <p
              className={`text-center text-xs text-[#78646E] ${
                vendorMode ? "mt-2" : "mt-3"
              }`}
            >
              Already have an account?{" "}
              <Link
                to={vendorMode ? "/?form=vendor" : "/?form=customer"}
                className="font-semibold text-[#D4145A] hover:text-[#A80F46] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Signup;
