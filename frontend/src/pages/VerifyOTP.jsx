import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { validateOtp } from "../utils/validation";
import {
  verifyLoginOtpWithBackend,
  signInWithBackendToken,
  registerCustomer,
  registerVendorOnboarding,
  getVendorCategories,
  getVendorSubcategories,
} from "../services/api";
import {
  verifyLoginPhoneOtp,
  sendLoginPhoneOtp,
  verifyPasswordResetPhoneOtp,
  verifyAndLinkPhoneOtp,
  checkEmailVerification,
  sendSignupPhoneOtp,
  sendEmailOtp,
  verifyEmailOtp,
  isPhoneOtpBillingError,
} from "../services/authService";
import { getFirebaseErrorMessage } from "../utils/firebaseErrors";

function VerifyOTP() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const inputRefs = useRef([]);
  const location = useLocation();
  const navigate = useNavigate();

  const phone = location.state?.phone || "+91 XXXXX XXXXX";
  const purpose = location.state?.purpose || "login";
  const role = location.state?.role === "vendor" ? "vendor" : "customer";
  const challengeId = location.state?.challengeId;
  const signupData = location.state || {};

  const isSignup = purpose === "signup";
  const [otpChannel,setOtpChannel]=useState(location.state?.otpChannel||"phone");
  const isEmailOtp=isSignup&&otpChannel==="email";
  const [emailVerified, setEmailVerified] = useState(isEmailOtp);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

  const [verificationId, setVerificationId] = useState(
    location.state?.verificationId || "",
  );

  const loginPath = `/?form=${role}`;

  const fieldClass =
    "h-12 w-11 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] text-center text-lg font-semibold text-[#493640] outline-none transition focus:border-2 focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/10";

  function handleChange(value, index) {
    if (!/^[0-9]?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);
    setOtpError("");
    setSuccessMessage("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  const handleCheckEmailVerification = async () => {
    try {
      setIsCheckingEmail(true);
      setOtpError("");

      const isVerified = await checkEmailVerification();

      if (!isVerified) {
        toast.error(
          "Please verify your email using the link sent to your inbox.",
        );
        return;
      }

      setEmailVerified(true);
      toast.success(
        "Email verified successfully. Now verify your phone number.",
      );
    } catch (error) {
      console.error("Email verification check failed:", error);
      toast.error("Unable to check email verification. Please try again.");
    } finally {
      setIsCheckingEmail(false);
    }
  };

  useEffect(() => {
    if (!isSignup || emailVerified) return;

    const checkVerification = async () => {
      try {
        const verified = await checkEmailVerification();

        if (verified) {
          setEmailVerified(true);
          toast.success("Email verified! Now verify your phone number.");
        }
      } catch (error) {
        console.error("Automatic email verification check:", error);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkVerification();
      }
    };

    window.addEventListener("focus", checkVerification);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", checkVerification);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isSignup, emailVerified]);

  function handleKeyDown(event, index) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    event.preventDefault();

    const updatedOtp = Array.from(
      { length: 6 },
      (_, index) => pasted[index] || "",
    );

    setOtp(updatedOtp);
    setOtpError("");
    setSuccessMessage("");

    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const error = validateOtp(otp);
    setOtpError(error);

    if (error) return;

    if (purpose === "login" && (!challengeId || !verificationId)) {
      const message = "Your login session has expired. Please log in again.";
      setOtpError(message);
      toast.error(message);
      return;
    }

    try {
      setIsVerifying(true);
      setOtpError("");

      // SIGNUP: verify email, phone and create vendor onboarding.
      if (purpose === "signup") {
        // Email must be verified before backend registration.
        let verifiedUser;if(isEmailOtp){await verifyEmailOtp({email:signupData.email,otp:otp.join(""),purpose:"verify-email"});verifiedUser={phoneNumber:phone};}else{
        const emailVerified = await checkEmailVerification();

        if (!emailVerified) {
          throw new Error(
            "Please verify your email using the verification link sent to your inbox, then enter your phone OTP again.",
          );
        }

        // Verify and link the phone number to the Firebase signup account.
        verifiedUser = await verifyAndLinkPhoneOtp({
          verificationId,
          otp: otp.join(""),
          phoneNumber: phone,
        });}

        // CUSTOMER REGISTRATION
        // Customers do not need vendor categories or onboarding.
        if (role === "customer") {
          const result = await registerCustomer({
            fullName: signupData.fullName,
            email: signupData.email,
            password: signupData.password,
            phoneNumber: verifiedUser.phoneNumber,

            city: signupData.city,
            cityCode: signupData.cityCode,
            district: signupData.district,
            districtCode: signupData.districtCode,
            state: signupData.state,
            stateCode: signupData.stateCode,
          });

          toast.success(
            result?.message || "Customer account created successfully!",
          );

          setSuccessMessage(
            "Customer registration successful! Redirecting to login...",
          );

          window.setTimeout(() => {
            navigate("/login?form=customer", {
              replace: true,
            });
          }, 1500);

          return;
        }

        // Get active database categories.
        const categoryResponse = await getVendorCategories();
        const categories = categoryResponse?.data || [];

        const primaryCategory = categories.find(
          (category) =>
            category.name.trim().toLowerCase() ===
            signupData.eventCategory.trim().toLowerCase(),
        );

        if (!primaryCategory) {
          throw new Error(
            "The selected vendor category is not available. Please contact support.",
          );
        }

        // Get actual database subcategory IDs.
        const subcategoryResponse = await getVendorSubcategories(
          primaryCategory._id,
        );

        const availableSubcategories = subcategoryResponse?.data || [];

        const selectedSubcategories = signupData.vendorCategories || [];

        const subcategoryIds = selectedSubcategories
          .map((name) => {
            const match = availableSubcategories.find(
              (subcategory) =>
                subcategory.name.trim().toLowerCase() ===
                name.trim().toLowerCase(),
            );

            return match?._id;
          })
          .filter(Boolean);

        if (
          subcategoryIds.length !== selectedSubcategories.length ||
          subcategoryIds.length === 0
        ) {
          throw new Error(
            "Some selected vendor services could not be verified. Please restart registration.",
          );
        }

        // Create the vendor account in the backend.
        const result = await registerVendorOnboarding({
          fullName: signupData.fullName,
          businessName: signupData.businessName,

          city: signupData.city,
          cityCode: signupData.cityCode,
          district: signupData.district,
          districtCode: signupData.districtCode,
          state: signupData.state,
          stateCode: signupData.stateCode,

          serviceCategory: signupData.eventCategory,
          primaryCategoryId: primaryCategory._id,
          subcategoryIds,

          password: signupData.password,
        });

        toast.success(
          result?.message || "Vendor account created successfully!",
        );

        setSuccessMessage(
          `${role === "vendor" ? "Vendor" : "Customer"} registration successful! Redirecting to login...`,
        );

        window.setTimeout(() => {
          navigate(`/login?form=${role}`, {
            replace: true,
          });
        }, 1500);

        return;
      }

      // Password reset: verify Firebase phone OTP directly.
      if (purpose === "reset") {
        await verifyPasswordResetPhoneOtp({
          otp: otp.join(""),
        });

        toast.success("Phone verified successfully!");

        navigate("/reset-password", {
          replace: true,
          state: {
            purpose: "reset",
            role,
          },
        });

        return;
      }

      // Normal login: keep the existing login verification flow.
      const { idToken } = await verifyLoginPhoneOtp({
        verificationId,
        otp: otp.join(""),
      });

      const result = await verifyLoginOtpWithBackend({
        challengeId,
        idToken,
      });

      if (!result?.sessionCustomToken) {
        throw new Error("The server did not return a valid login session.");
      }

      await signInWithBackendToken(result.sessionCustomToken);

      if (!result.user || !result.user.role) {
        throw new Error(
          "Verified user information was not returned by the server.",
        );
      }

      const authenticatedUser = {
        ...result.user,
        isLoggedIn: true,
        phone: result.user.phoneNumber,
      };

      const authenticatedRole = result.user.role;

      localStorage.setItem("harevent_user", JSON.stringify(authenticatedUser));

      window.dispatchEvent(new Event("harevent_auth_change"));

      setSuccessMessage(
        "Login successful! Welcome to HarEvent. Redirecting...",
      );

      toast.success("Login successful! Welcome to HarEvent!");

      window.setTimeout(() => {
        navigate(authenticatedRole === "vendor" ? "/vendor-dashboard" : "/", {
          replace: true,
        });
      }, 2000);
    } catch (error) {
      console.error("OTP verification error:", error);

      const errorMessage =
        error?.data?.message ||
        error?.response?.data?.message ||
        getFirebaseErrorMessage(
          error,
          "OTP verification failed. Please try again.",
        );

      setOtpError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsVerifying(false);
    }
  }

  // IMPORTANT: This function is outside handleSubmit.

  async function handleResendOtp() {
    if (purpose === "reset") {
      const message =
        "Please restart the password reset process to request another OTP.";

      setOtpError(message);
      toast.error(message);
      return;
    }

    try {
      setIsResending(true);
      setOtpError("");
      setSuccessMessage("");

      let newVerificationId;

      if (purpose === "signup") {
        if(isEmailOtp){await sendEmailOtp({email:signupData.email,purpose:"verify-email"});}else{try{
        newVerificationId = await sendSignupPhoneOtp({
          phoneNumber: phone,
        });
        }catch(error){if(!isPhoneOtpBillingError(error))throw error;await sendEmailOtp({email:signupData.email,purpose:"verify-email"});setOtpChannel("email");setEmailVerified(true);}}
      } else {
        const result = await sendLoginPhoneOtp();
        newVerificationId = result.verificationId;
      }

      setVerificationId(newVerificationId);

      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();

      setSuccessMessage("A new verification code has been sent.");
      toast.success("OTP sent successfully!");
    } catch (error) {
      console.error("Resend OTP error:", error);

      const message =
        error?.data?.message ||
        error?.response?.data?.message ||
        getFirebaseErrorMessage(
          error,
          "Unable to resend OTP. Please try again.",
        );

      setOtpError(message);
      toast.error(message);
    } finally {
      setIsResending(false);
    }
  }

  // IMPORTANT: Component JSX return must be outside both functions.
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FFFAFC] p-4 font-poppins sm:p-6">
      <div className="flex w-full max-w-[900px] overflow-hidden rounded-[24px] bg-white shadow-[0_24px_60px_rgba(55,25,40,0.16)]">
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#D4145A] to-[#FF7628] lg:block lg:w-[34%]">
          <div className="absolute inset-0 bg-black/5" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-7 text-center text-white">
            <img
              src="/logoForm.jpeg"
              alt="HarEvent"
              className="mb-7 h-24 w-24 rounded-2xl bg-white/95 object-contain p-2 shadow-lg"
            />
            <h2 className="font-playfair text-3xl font-bold leading-tight">
              Almost There!
            </h2>
            <p className="mt-4 max-w-[240px] text-sm leading-6 text-white/90">
              One quick verification step to keep your HarEvent account safe and
              secure.
            </p>
            <div className="mt-8 h-1 w-16 rounded-full bg-white/80" />
          </div>
        </div>

        <div className="flex w-full flex-col justify-center px-5 py-7 sm:px-9 lg:w-[66%] lg:px-10">
          <div className="mx-auto w-full max-w-[520px]">
            <div className="relative mb-5 flex min-h-[64px] items-center justify-center">
              <Link
                to={purpose === "reset" ? "/forgot-password" : loginPath}
                className="absolute left-0 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 text-sm font-medium text-[#78646E] transition hover:text-[#D4145A]"
              >
                <ArrowLeft size={16} />
                Back
              </Link>

              <Link to="/" aria-label="HarEvent Home">
                <img
                  src="/logoForm.jpeg"
                  alt="HarEvent"
                  className="h-16 w-16 object-contain"
                />
              </Link>
            </div>

            {isSignup && !emailVerified ? (
              <>
                <div className="mb-2">
                  <p className="text-[14px] font-bold uppercase tracking-[1.5px] text-[#D4145A]">
                    Account Verification
                  </p>
                  <h1 className="mt-1 font-playfair text-2xl font-bold tracking-tight text-[#30232B]">
                    Verify Your Email
                  </h1>
                </div>

                <p className="mb-6 text-base leading-7 text-[#8A7580]">
                  We've sent a verification link to{" "}
                  <span className="font-semibold text-[#493640]">
                    {signupData.email}
                  </span>
                  . Please verify your email and return here.
                </p>

                <div className="mb-5 rounded-xl border border-[#F5DCE6] bg-[#FFF8FA] p-4">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6 shrink-0 text-[#D4145A]" />
                    <p className="text-sm leading-6 text-[#78646E]">
                      Check your inbox or spam folder and click the verification
                      link.
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-center text-sm text-[#A8959D]">
                  After email verification, you'll receive the phone OTP screen.
                </p>
              </>
            ) : (
              <>
                <div className="mb-2">
                  <p className="text-[14px] font-bold uppercase tracking-[1.5px] text-[#D4145A]">
                    Account Verification
                  </p>
                  <h1 className="mt-1 font-playfair text-2xl font-bold tracking-tight text-[#30232B]">
                    Verify Your OTP
                  </h1>
                </div>

                <p className="mb-6 text-base leading-7 text-[#8A7580]">
                  We've sent a 6-digit verification code to{" "}
<span className="font-semibold text-[#493640]">{isEmailOtp?signupData.email:phone}</span>.
                  Enter the code below to continue.
                </p>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-5">
                    <label className="mb-3 block text-sm font-semibold text-[#493640]">
                      Enter 6-digit OTP
                    </label>

                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start sm:gap-3">
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={(element) =>
                            (inputRefs.current[index] = element)
                          }
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={1}
                          value={digit}
                          disabled={isVerifying}
                          onChange={(event) =>
                            handleChange(event.target.value, index)
                          }
                          onKeyDown={(event) => handleKeyDown(event, index)}
                          onPaste={handlePaste}
                          className={fieldClass}
                        />
                      ))}
                    </div>

                    {otpError && (
                      <p className="mt-2 text-center text-xs text-red-600 sm:text-left">
                        {otpError}
                      </p>
                    )}

                    {successMessage && (
                      <div
                        role="status"
                        className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-3 text-center text-sm font-medium text-green-700"
                      >
                        <ShieldCheck size={18} className="shrink-0" />
                        <span>{successMessage}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isVerifying || !!successMessage}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ShieldCheck size={17} />
                    {isVerifying ? "Verifying..." : "Verify & Continue"}
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <p className="text-sm text-[#78646E]">
                    Didn't receive the code?{" "}
                    <button
                      type="button"
                      disabled={isResending || isVerifying || !!successMessage}
                      onClick={handleResendOtp}
                      className="font-semibold text-[#D4145A] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isResending ? "Sending..." : "Resend OTP"}
                    </button>
                  </p>

                  <p className="mt-3 text-sm text-[#A8959D]">
                    OTP is valid for a limited time.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default VerifyOTP;
