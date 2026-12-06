import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { validateOtp } from "../utils/validation";
import {
  verifyLoginOtpWithBackend,
  signInWithBackendToken,
} from "../services/api";
import {
  verifyLoginPhoneOtp,
  sendLoginPhoneOtp,
  verifyPasswordResetPhoneOtp,
} from "../services/authService";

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

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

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

    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const error = validateOtp(otp);
    setOtpError(error);

    if (error) return;

    if (purpose !== "reset" && (!challengeId || !verificationId)) {
      const message = "Your login session has expired. Please log in again.";
      setOtpError(message);
      toast.error(message);
      return;
    }

    try {
      setIsVerifying(true);
      setOtpError("");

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

      let errorMessage = "OTP verification failed. Please try again.";

      if (error?.code === "auth/invalid-verification-code") {
        errorMessage = "Invalid OTP. Please enter the correct OTP.";
      } else if (
        error?.code === "auth/code-expired" ||
        error?.code === "auth/session-expired"
      ) {
        errorMessage = "OTP has expired. Please request a new OTP.";
      } else {
        errorMessage =
          error?.data?.message ||
          error?.response?.data?.message ||
          error?.message ||
          errorMessage;
      }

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

      const result = await sendLoginPhoneOtp();

      setVerificationId(result.verificationId);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();

      setSuccessMessage("A new verification code has been sent.");
      toast.success("OTP sent successfully!");
    } catch (error) {
      console.error("Resend OTP error:", error);

      const message =
        error?.message || "Unable to resend OTP. Please try again.";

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
              <span className="font-semibold text-[#493640]">{phone}</span>.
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
                      ref={(element) => (inputRefs.current[index] = element)}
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
          </div>
        </div>
      </div>
    </main>
  );
}

export default VerifyOTP;
