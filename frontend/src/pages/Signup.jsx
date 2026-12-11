import { useState, useEffect, useRef } from "react";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
  Store,
  ChevronDown,
  Check,
  MapPin,
  Plus,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { hasErrors, validateSignupForm } from "../utils/validation";
import { getVendorCategories, getVendorSubcategories } from "../services/api";
import {
  registerWithEmail,
  sendSignupPhoneOtp,
  verifyAndLinkPhoneOtp,
  checkEmailVerification,
  resendEmailVerification,
  getFirebaseIdToken,
  logoutUser,
} from "../services/authService";

import { registerCustomer, registerVendorOnboarding } from "../services/api";
import toast from "react-hot-toast";
import {
  searchIndianSubdistricts,
  resolveIndianSubdistrict,
} from "../data/cities";

function Signup({ vendorMode: initialVendorMode = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedForm = searchParams.get("form");
  const [vendorMode, setVendorMode] = useState(initialVendorMode);

  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [vendorCategories, setVendorCategories] = useState([]);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryError, setCategoryError] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [serviceModalOpen, setServiceModalOpen] = useState(false);

  const categoryRef = useRef(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [verificationId, setVerificationId] = useState("");
  const [otp, setOtp] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const [signupData, setSignupData] = useState(null);
  const navigate = useNavigate();

  const formType = searchParams.get("form") || "customer";
  const registrationInProgress = useRef(false);
  const registrationCompleted = useRef(false);
  const emailToastShown = useRef(false);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [citySuggestionsOpen, setCitySuggestionsOpen] = useState(false);
  const [cityLoading, setCityLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [vendorCategoryList, setVendorCategoryList] = useState([]);
  const [vendorCategoryOptions, setVendorCategoryOptions] = useState([]);
  const [selectedServiceCategoryId, setSelectedServiceCategoryId] =
    useState("");
  const filteredCategoryNames = categorySearch.trim()
    ? vendorCategoryList.filter((category) =>
        category.name
          .toLowerCase()
          .includes(categorySearch.trim().toLowerCase()),
      )
    : vendorCategoryList;

  const eventCategory = serviceCategory;
  // Load primary categories from MongoDB
  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const response = await getVendorCategories();

        if (!cancelled) {
          setVendorCategoryList(response.data || []);
        }
      } catch (error) {
        console.error("Failed to load vendor categories:", error);
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);
  // Close category dropdown when clicking outside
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

  // AUTOMATIC EMAIL VERIFICATION CHECK
  useEffect(() => {
    if (stage !== "verify" || emailVerified || !signupData) return;

    const checkVerification = async () => {
      try {
        const verified = await checkEmailVerification();

        if (verified) {
          setEmailVerified(true);
          setMessage("Email verified successfully!");

          if (!emailToastShown.current) {
            toast.success("Email address verified successfully!");
            emailToastShown.current = true;
          }
          if (phoneVerified) {
            await registerBackendAccount();
          }
        }
      } catch (err) {
        console.error("Email verification check failed:", err);
      }
    };

    checkVerification();

    const interval = setInterval(checkVerification, 3000);

    return () => clearInterval(interval);
  }, [stage, emailVerified, phoneVerified, signupData]);

  useEffect(() => {
    if (requestedForm !== "customer" && requestedForm !== "vendor") {
      setSearchParams({ form: "customer" }, { replace: true });
      setVendorMode(false);
      return;
    }

    setVendorMode(requestedForm === "vendor");
  }, [requestedForm, setSearchParams]);

  useEffect(() => {
    const query = city.trim();

    if (query.length < 2) {
      setCitySuggestions([]);
      setCitySuggestionsOpen(false);
      setCityLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setCityLoading(true);

        const results = await searchIndianSubdistricts(query, {
          limit: 8,
        });

        if (!cancelled) {
          setCitySuggestions(results);
          setCitySuggestionsOpen(true);
        }
      } catch (err) {
        console.error("City search failed:", err);

        if (!cancelled) {
          setCitySuggestions([]);
          setCitySuggestionsOpen(false);
        }
      } finally {
        if (!cancelled) {
          setCityLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [city]);

  const fieldClass = vendorMode
    ? "flex h-9 w-full min-w-0 items-center gap-2.5 rounded-lg border bg-[#FFFAFC] px-3.5 focus-within:border-2"
    : "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-lg border bg-[#FFFAFC] px-3.5 focus-within:border-2";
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

  function switchMode(value) {
    const isVendor = value === "vendor";

    setVendorMode(isVendor);
    setSearchParams({ form: value }, { replace: true });

    setCategoryOpen(false);
    setCategoryError(false);
    setServiceCategory("");
    setError("");
    setMessage("");
  }
  function toggleVendorCategory(category) {
    setVendorCategories((current) =>
      current.some((item) => item._id === category._id)
        ? current.filter((item) => item._id !== category._id)
        : [...current, category],
    );
  }

  function getFirebaseError(err) {
    const messages = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Please choose a stronger password.",
      "auth/invalid-phone-number":
        "Enter a valid phone number in international format.",
      "auth/invalid-verification-code": "The OTP you entered is incorrect.",
      "auth/code-expired": "Your OTP has expired. Please request a new one.",
      "auth/credential-already-in-use": "Please use a different mobile number.",
      "auth/account-exists-with-different-credential":
        "Please use a different mobile number.",
      "auth/too-many-requests": "Too many attempts. Please try again later.",
    };

    return (
      messages[err.code] ||
      err.message ||
      "Something went wrong. Please try again."
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const nextErrors = validateSignupForm({
      fullName,
      email,
      phone,
      password,
      vendorMode,
      businessName,
      city,
      serviceCategory,
      acceptTerms,
    });
    if (fullName.trim().length > 18) {
      nextErrors.fullName = "Full name must not exceed 18 characters";
    }

    if (vendorMode && !serviceCategory) {
      nextErrors.serviceCategory = "Please select a service category.";
    }

    if (vendorMode && !city.trim()) {
      nextErrors.city = "City is required.";
    }

    // Validate vendor location selection
    if (vendorMode && !selectedLocation) {
      nextErrors.city = "Please select a city from the suggestions.";
    }

    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      return;
    }

    // Create signup data only once
    const data = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phoneNumber: `+91${phone.trim()}`,
      password,
      acceptTerms,
      role: vendorMode ? "vendor" : "customer",
      ...(vendorMode
        ? {
            businessName: businessName.trim(),
            city: selectedLocation?.city || "",
            cityCode: selectedLocation?.cityCode || "",
            district: selectedLocation?.district || "",
            districtCode: selectedLocation?.districtCode || "",
            state: selectedLocation?.state || "",
            stateCode: selectedLocation?.stateCode || "",
            serviceCategory: serviceCategory,
            serviceCategory: serviceCategory,
            primaryCategoryId: selectedServiceCategoryId,
            subcategoryIds: vendorCategories.map((item) => item._id),
          }
        : {}),
    };

    try {
      setLoading(true);
      setSignupData(data);

      await registerWithEmail({
        email: data.email,
        password: data.password,
      });

      setStage("verify");

      const id = await sendSignupPhoneOtp({
        phoneNumber: data.phoneNumber,
      });

      setVerificationId(id);
      setMessage("Verification email and phone OTP have been sent.");

      toast.success("Verification email and phone OTP sent successfully!");
    } catch (err) {
      toast.error(getFirebaseError(err));

      if (stage === "verify") {
        setMessage("You can retry sending the phone verification code.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (!signupData) return;

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const id = await sendSignupPhoneOtp({
        phoneNumber: signupData.phoneNumber,
      });

      setVerificationId(id);
      setOtp("");

      setMessage("A new phone verification code has been sent.");
      toast.success("A new OTP has been sent to your phone!");
    } catch (err) {
      const errorMessage = getFirebaseError(err);

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyPhone() {
    if (!verificationId) {
      const errorMessage = "Please request a phone verification code first.";

      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      const errorMessage = "Please enter the six-digit OTP.";

      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await verifyAndLinkPhoneOtp({
        verificationId,
        otp,
      });

      setPhoneVerified(true);
      setOtp("");

      toast.success("Phone number verified successfully!");

      await refreshEmailStatus(true);
    } catch (err) {
      const errorMessage = getFirebaseError(err);

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function registerBackendAccount() {
    if (!signupData) {
      setError("Signup details are missing. Please try again.");
      return;
    }

    if (registrationInProgress.current || registrationCompleted.current) {
      return;
    }

    registrationInProgress.current = true;

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await getFirebaseIdToken();

      if (signupData.role === "vendor") {
        await registerVendorOnboarding({
          fullName: signupData.fullName,
          businessName: signupData.businessName,
          city: signupData.city,
          cityCode: signupData.cityCode,
          district: signupData.district,
          districtCode: signupData.districtCode,
          state: signupData.state,
          stateCode: signupData.stateCode,
          serviceCategory: signupData.serviceCategory,
          primaryCategoryId: signupData.primaryCategoryId,
          subcategoryIds: signupData.subcategoryIds,
          password: signupData.password,
        });
      } else {
        await registerCustomer({
          fullName: signupData.fullName,
          email: signupData.email,
          password: signupData.password,
          phoneNumber: signupData.phoneNumber,
        });
      }
      registrationCompleted.current = true;
      setStage("complete");
      toast.success("Your HarEvent account has been registered successfully!");

      // Sign out after registration so the user can sign in normally.
      try {
        await logoutUser();
      } catch (logoutError) {
        console.error("Firebase logout failed:", logoutError);
      }

      // Wait 2 seconds before redirecting.
      setTimeout(() => {
        if (signupData.role === "vendor") {
          navigate("/?form=vendor", { replace: true });
        } else {
          navigate("/?form=customer", { replace: true });
        }
      }, 2000);
    } catch (err) {
      const errorMessage =
        err.message || "Account registration failed. Please try again.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      registrationInProgress.current = false;
      setLoading(false);
    }
  }

  async function refreshEmailStatus(phoneIsVerified = phoneVerified) {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const verified = await checkEmailVerification();

      setEmailVerified(verified);

      if (!verified) {
        const infoMessage =
          "Your phone is verified. Please open the email verification link, then check again.";

        setMessage(infoMessage);
        toast("Email verification is still pending.", {
          icon: "📧",
        });

        return;
      }

      if (!emailToastShown.current) {
        toast.success("Email address verified successfully!");
        emailToastShown.current = true;
      }

      if (phoneIsVerified) {
        await registerBackendAccount();
      } else {
        setMessage(
          "Your email is verified. Please complete phone verification.",
        );
      }
    } catch (err) {
      const errorMessage = getFirebaseError(err);

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function handleResendEmail() {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      await resendEmailVerification();

      setMessage("A new email verification link has been sent.");
      toast.success("Verification email sent successfully!");
    } catch (err) {
      const errorMessage = getFirebaseError(err);

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FFFAFC] p-3 font-poppins sm:p-4">
      <div className="flex w-full max-w-[760px] rounded-[22px] bg-white shadow-[0_24px_60px_rgba(55,25,40,0.16)]">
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

        <div className="flex w-full flex-col justify-center px-5 py-4 sm:px-8 lg:w-[66%] lg:px-10">
          <div className="mx-auto w-full max-w-[460px]">
            <div className="mb-2 flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => navigate(`/?form=${formType}`)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78646E] transition hover:text-[#D4145A] lg:hidden"
              >
                <ArrowLeft size={15} />
                Back
              </button>
            </div>

            {/* Signup Heading */}
            <div className="mb-2">
              <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[#D4145A]">
                {vendorMode ? "Vendor Portal" : "Customer Portal"}
              </p>

              <h1 className="mt-0.5 font-playfair text-lg font-bold tracking-tight text-[#30232B] sm:text-xl">
                {vendorMode ? "Join as a Vendor" : "Create an account"}
              </h1>
            </div>

            {/* Customer / Vendor Toggle */}
            {stage === "form" && (
              <div className="mb-2 grid grid-cols-2 rounded-xl bg-[#F3F5F9] p-1">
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
            )}

            {/* Signup Form */}
            {stage === "form" && (
              <>
                <p className="mb-2.5 text-xs leading-4 text-[#8A7580]">
                  {vendorMode
                    ? "Enter your business details to start receiving client leads."
                    : "It only takes a moment to get started with your planning."}
                </p>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="grid w-full grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2"
                >
                  {/* Full Name */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                      Full Name <span className="text-red-500">*</span>
                    </label>

                    <div
                      className={`${fieldClass} ${fieldBorder(errors.fullName)}`}
                    >
                      <UserRound
                        size={15}
                        className="shrink-0 text-[#D4145A]"
                      />

                      <input
                        name="fullName"
                        autoComplete="name"
                        value={fullName}
                        maxLength={18}
                        onChange={(event) => {
                          const value = event.target.value;

                          if (value.length > 18) {
                            setFullName(value.slice(0, 18));
                            setErrors((current) => ({
                              ...current,
                              fullName:
                                "Full name must not exceed 18 characters",
                            }));
                          } else {
                            setFullName(value);
                            setErrors((current) => ({
                              ...current,
                              fullName: "",
                            }));
                          }
                        }}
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
                              fullName:
                                "Full name must not exceed 18 characters",
                            }));
                          }
                        }}
                        onPaste={(event) => {
                          const pasted =
                            event.clipboardData?.getData("text") ?? "";

                          const selectionLength =
                            (event.currentTarget.selectionEnd ?? 0) -
                            (event.currentTarget.selectionStart ?? 0);

                          const projectedLength =
                            fullName.length - selectionLength + pasted.length;

                          if (projectedLength > 18) {
                            setErrors((current) => ({
                              ...current,
                              fullName:
                                "Full name must not exceed 18 characters",
                            }));
                          }
                        }}
                        placeholder="e.g. Priya Sharma"
                        className={inputClass}
                      />
                    </div>

                    {errors.fullName && (
                      <p className="mt-0.5 text-[10px] text-red-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                      Email Address<span className="text-red-500">*</span>
                    </label>
                    <div
                      className={`${fieldClass} ${fieldBorder(errors.email)}`}
                    >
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
                      <p className="mt-0.5 text-[10px] text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                      Phone Number<span className="text-red-500">*</span>
                    </label>

                    <div
                      className={`${fieldClass} ${fieldBorder(errors.phone)}`}
                    >
                      <Phone size={15} className="shrink-0 text-[#D4145A]" />

                      {/* Fixed Country Code */}
                      <span className="shrink-0 border-r border-[#EED5DF] pr-1.5 text-xs font-semibold text-[#493640]">
                        +91
                      </span>

                      <input
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        value={phone}
                        maxLength={10}
                        onChange={(event) => {
                          const value = event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10);

                          setPhone(value);
                          setErrors((current) => ({ ...current, phone: "" }));
                        }}
                        placeholder="Enter 10-digit number"
                        className={inputClass}
                      />
                    </div>

                    {errors.phone && (
                      <p className="mt-0.5 text-[10px] text-red-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                  {/* Password */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                      Password<span className="text-red-500">*</span>
                    </label>
                    <div
                      className={`${fieldClass} ${fieldBorder(errors.password)}`}
                    >
                      <LockKeyhole
                        size={15}
                        className="shrink-0 text-[#D4145A]"
                      />
                      <input
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setErrors((current) => ({
                            ...current,
                            password: "",
                          }));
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
                        {showPassword ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-0.5 text-[10px] text-red-600">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Vendor-only Fields */}
                  {vendorMode && (
                    <>
                      <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                            Business Name<span className="text-red-500">*</span>
                          </label>
                          <div
                            className={`${fieldClass} ${fieldBorder(errors.businessName)}`}
                          >
                            <Store
                              size={15}
                              className="shrink-0 text-[#D4145A]"
                            />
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
                            <p className="mt-0.5 text-[10px] text-red-600">
                              {errors.businessName}
                            </p>
                          )}
                        </div>

                        {/* Service Category */}
                        {/* City */}
                        <div className="relative z-[60]">
                          <label className="mb-1 block text-[11px] font-semibold text-[#493640]">
                            City <span className="text-red-500">*</span>
                          </label>

                          <div
                            className={`${fieldClass} ${fieldBorder(errors.city)}`}
                          >
                            <MapPin
                              size={15}
                              className="shrink-0 text-[#D4145A]"
                            />

                            <input
                              name="city"
                              autoComplete="address-level2"
                              value={city}
                              onChange={(event) => {
                                setCity(event.target.value);
                                setSelectedLocation(null);
                                setCitySuggestionsOpen(true);

                                setErrors((current) => ({
                                  ...current,
                                  city: "",
                                }));
                              }}
                              onFocus={() => {
                                if (city.trim().length >= 2) {
                                  setCitySuggestionsOpen(true);
                                }
                              }}
                              onBlur={() => {
                                // Allow suggestion clicks to register before closing.
                                setTimeout(
                                  () => setCitySuggestionsOpen(false),
                                  150,
                                );
                              }}
                              placeholder="Search your city"
                              className={inputClass}
                            />
                          </div>

                          {citySuggestionsOpen && city.trim().length >= 2 && (
                            <div
                              role="listbox"
                              aria-label="City suggestions"
                              className="signup-city-list absolute left-0 right-0 top-full z-[70] mt-1 max-h-48 overflow-y-auto rounded-lg border border-[#F1DDE5] bg-white py-1 shadow-[0_12px_30px_rgba(55,25,40,0.18)]"
                              style={{
                                scrollbarWidth: "none",
                                msOverflowStyle: "none",
                              }}
                            >
                              <style>
                                {`
          .signup-city-list::-webkit-scrollbar {
            display: none;
            width: 0;
            height: 0;
          }
        `}
                              </style>

                              {citySuggestions.length > 0
                                ? citySuggestions.map((suggestion) => (
                                    <button
                                      key={`${suggestion.code}-${suggestion.districtCode}`}
                                      type="button"
                                      role="option"
                                      aria-selected={
                                        selectedLocation?.cityCode ===
                                        suggestion.code
                                      }
                                      onMouseDown={(event) =>
                                        event.preventDefault()
                                      }
                                      onClick={async () => {
                                        try {
                                          setCityLoading(true);

                                          const location =
                                            await resolveIndianSubdistrict(
                                              suggestion,
                                            );

                                          setSelectedLocation(location);
                                          setCity(location.city);
                                          setCitySuggestionsOpen(false);
                                          setCitySuggestions([]);

                                          setErrors((current) => ({
                                            ...current,
                                            city: "",
                                          }));
                                        } catch (error) {
                                          toast.error(
                                            error.message ||
                                              "Unable to resolve location.",
                                          );
                                        } finally {
                                          setCityLoading(false);
                                        }
                                      }}
                                      className="flex min-h-8 w-full items-center px-3 py-1.5 text-left text-xs text-[#493640] transition-colors hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                                    >
                                      <div className="flex flex-col items-start">
                                        <span className="font-medium">
                                          {suggestion.name}
                                        </span>

                                        <span className="text-[10px] text-[#8A7580] group-hover:text-white">
                                          {suggestion.type === "district"
                                            ? "District"
                                            : `City • ${suggestion.district || ""}`}
                                        </span>
                                      </div>
                                    </button>
                                  ))
                                : !cityLoading && (
                                    <p className="px-3 py-2 text-xs text-[#8A7580]">
                                      No matching cities found.
                                    </p>
                                  )}
                            </div>
                          )}

                          {errors.city && (
                            <p className="mt-0.5 text-[10px] text-red-600">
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
                          Service Category{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <div
                          className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg border-2 bg-[#FFFAFC] px-3.5 transition ${
                            errors.serviceCategory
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
                            value={
                              categoryOpen ? categorySearch : eventCategory
                            }
                            placeholder="Search service category"
                            onChange={(event) => {
                              setCategorySearch(event.target.value);
                              if (!categoryOpen) setCategoryOpen(true);
                              setErrors((current) => ({
                                ...current,
                                serviceCategory: "",
                              }));
                            }}
                            onFocus={() => {
                              setCategorySearch("");
                              setCategoryOpen(true);
                              setErrors((current) => ({
                                ...current,
                                serviceCategory: "",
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

                        {errors.serviceCategory && (
                          <p className="mt-0.5 text-[10px] leading-3 text-red-600">
                            {errors.serviceCategory}
                          </p>
                        )}

                        {categoryOpen && (
                          <div
                            id="service-category-listbox"
                            role="listbox"
                            aria-label="Service Category"
                            className="dropdown-menu absolute left-0 right-0 top-full z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-[#F1DDE5] bg-white py-1 shadow-[0_12px_30px_rgba(55,25,40,0.18)]"
                          >
                            {filteredCategoryNames.length > 0 ? (
                              filteredCategoryNames.map((option) => {
                                const selected =
                                  selectedServiceCategoryId === option._id;

                                return (
                                  <button
                                    key={option}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    onClick={async () => {
                                      setServiceCategory(option.name);
                                      setSelectedServiceCategoryId(option._id);
                                      setVendorCategoryOptions([]);
                                      setVendorCategories([]);
                                      setCategoryOpen(false);

                                      setErrors((current) => ({
                                        ...current,
                                        serviceCategory: "",
                                      }));

                                      try {
                                        const response =
                                          await getVendorSubcategories(
                                            option._id,
                                          );
                                        const subcategories =
                                          response.data || [];

                                        setVendorCategoryOptions(subcategories);

                                        if (subcategories.length > 0) {
                                          setServiceModalOpen(true);
                                        }
                                      } catch (error) {
                                        console.error(
                                          "Failed to load subcategories:",
                                          error,
                                        );
                                        setError(
                                          "Unable to load services for this category. Please try again.",
                                        );
                                      }
                                    }}
                                    className={`flex min-h-8 w-full items-center justify-between px-3 py-1.5 text-left text-xs transition-colors ${
                                      selected
                                        ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] font-semibold text-white"
                                        : "text-[#493640] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white"
                                    }`}
                                  >
                                    <span>{option.name}</span>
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

                      {eventCategory && vendorCategoryOptions.length > 0 && (
                        <div className="sm:col-span-2">
                          <div className="mb-1 flex items-center justify-between">
                            <label className="block text-[11px] font-semibold text-[#493640]">
                              Your Services
                            </label>

                            <button
                              type="button"
                              aria-label="Add or edit services"
                              onClick={() => setServiceModalOpen(true)}
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D4145A] text-[#D4145A] transition hover:bg-[#D4145A] hover:text-white"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {vendorCategories.length > 0 ? (
                            <ul className="flex flex-wrap gap-1.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-2">
                              {vendorCategories.map((item) => (
                                <li
                                  key={item._id}
                                  className="rounded-full bg-[#FFF1F5] px-2.5 py-0.5 text-[10px] font-medium text-[#D4145A]"
                                >
                                  {item.name}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-[10px] text-[#8A7580]">
                              Tap + to choose your services.
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {/* Terms */}
                  <div className="sm:col-span-2">
                    <div className="flex items-start gap-2.5 text-[11px] leading-4 text-[#78646E]">
                      <input
                        id="acceptTerms"
                        name="acceptTerms"
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(event) => {
                          setAcceptTerms(event.target.checked);
                          setErrors((current) => ({
                            ...current,
                            acceptTerms: "",
                          }));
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
                        </Link>{" "}
                        &amp;{" "}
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
                    disabled={loading}
                    onClick={(event) => {
                      if (!acceptTerms) {
                        event.preventDefault();
                        setErrors((current) => ({
                          ...current,
                          acceptTerms:
                            "Please accept the terms and conditions.",
                        }));
                      }
                    }}
                    className="flex h-10 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105 sm:col-span-2"
                  >
                    {loading
                      ? "Please wait..."
                      : vendorMode
                        ? "Create Vendor Account"
                        : "Create Account"}
                  </button>
                </form>

                <p className="mt-3 text-center text-xs text-[#78646E]">
                  Already have an account?{" "}
                  <Link
                    to={vendorMode ? "/?form=vendor" : "/?form=customer"}
                    className="font-semibold text-[#D4145A] hover:text-[#A80F46] hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </>
            )}

            {serviceModalOpen && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2B1B22]/45 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(55,25,40,0.28)]">
                  <h3 className="font-playfair text-base font-bold text-[#30232B]">
                    Select Your Services
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#8A7580]">
                    {eventCategory}
                  </p>

                  <div className="dropdown-menu mt-3 max-h-64 overflow-y-auto rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-2.5">
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                      {vendorCategoryOptions.map((option) => (
                        <label
                          key={option._id}
                          className="flex cursor-pointer items-center gap-2 text-[11px] text-[#493640]"
                        >
                          <input
                            type="checkbox"
                            checked={vendorCategories.some(
                              (item) => item._id === option._id,
                            )}
                            onChange={() => toggleVendorCategory(option)}
                            className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#D4145A]"
                          />
                          <span className="truncate">{option.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setServiceModalOpen(false)}
                    className="mt-4 flex h-9 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-xs font-semibold text-white transition hover:brightness-105"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Verification Screen */}
            {stage === "verify" && (
              <div className="space-y-4">
                <p className="text-xs leading-5 text-[#8A7580]">
                  Complete both verification steps to continue with your
                  HarEvent signup.
                </p>

                {/* Email Verification */}
                <div className="rounded-xl border border-[#F1DDE5] bg-[#FFFAFC] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mail size={17} className="text-[#D4145A]" />
                      <span className="text-xs font-semibold text-[#493640]">
                        Email verification
                      </span>
                    </div>

                    {emailVerified && (
                      <span className="text-[10px] font-semibold text-green-700">
                        Verified ✓
                      </span>
                    )}
                  </div>

                  <p className="mt-2 break-all text-xs text-[#78646E]">
                    {signupData?.email}
                  </p>

                  <p className="mt-2 text-[11px] leading-5 text-[#8A7580]">
                    Open the verification link sent to your email address.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={loading || emailVerified}
                      className="rounded-full border border-[#D4145A] px-3 py-2 text-[10px] font-semibold text-[#D4145A] disabled:opacity-50"
                    >
                      Resend email
                    </button>
                  </div>
                </div>

                {/* Phone Verification */}
                <div className="rounded-xl border border-[#F1DDE5] bg-[#FFFAFC] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Phone size={17} className="text-[#D4145A]" />
                      <span className="text-xs font-semibold text-[#493640]">
                        Phone verification
                      </span>
                    </div>

                    {phoneVerified && (
                      <span className="text-[10px] font-semibold text-green-700">
                        Verified ✓
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-[#78646E]">
                    {signupData?.phoneNumber}
                  </p>

                  {!phoneVerified && (
                    <>
                      <input
                        value={otp}
                        onChange={(event) =>
                          setOtp(
                            event.target.value.replace(/\D/g, "").slice(0, 6),
                          )
                        }
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        className="mt-3 h-11 w-full rounded-lg border border-[#EED5DF] bg-white px-3 text-center text-sm tracking-[6px] outline-none focus:border-[#D4145A]"
                      />

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleVerifyPhone}
                          disabled={loading || !verificationId}
                          className="rounded-full bg-[#D4145A] px-4 py-2 text-[10px] font-semibold text-white disabled:opacity-50"
                        >
                          Verify phone
                        </button>

                        <button
                          type="button"
                          onClick={handleResendOtp}
                          disabled={loading}
                          className="rounded-full border border-[#D4145A] px-4 py-2 text-[10px] font-semibold text-[#D4145A] disabled:opacity-50"
                        >
                          Resend OTP
                        </button>
                      </div>
                    </>
                  )}
                </div>
                {/* Retry backend registration */}
                {emailVerified && phoneVerified && (
                  <button
                    type="button"
                    onClick={registerBackendAccount}
                    disabled={loading}
                    className="w-full rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-4 py-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {loading
                      ? "Registering account..."
                      : "Retry account registration"}
                  </button>
                )}
                {loading && (
                  <p className="text-center text-xs text-[#8A7580]">
                    Processing verification...
                  </p>
                )}
              </div>
            )}

            {/* Completion Screen */}
            {stage === "complete" && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <Check size={25} className="text-green-700" />
                </div>

                <h2 className="mt-3 text-sm font-bold text-green-800">
                  Email and phone verified!
                </h2>

                <p className="mt-2 text-xs leading-5 text-green-700">
                  {signupData?.role === "vendor"
                    ? "Your application has been submitted successfully. It will be reviewed before your vendor account is approved."
                    : "Your account has been created successfully. You can now sign in to HarEvent."}
                </p>
              </div>
            )}

            {/* Feedback */}
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-[11px] text-red-700"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="mt-4 rounded-lg bg-[#FFF0F5] px-3 py-2 text-center text-[11px] font-medium text-[#A80F46]"
              >
                {message}
              </p>
            )}

            {stage !== "form" && stage !== "complete" && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 w-full text-center text-[10px] text-[#8A7580] underline"
              >
                Cancel signup
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Signup;
