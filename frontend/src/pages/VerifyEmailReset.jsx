import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { auth } from "../firebase";

const VerifyEmailReset = () => {
  const navigate = useNavigate();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifyEmailLink = async () => {
      try {
        // Wait until Firebase finishes restoring the authentication session.
        await auth.authStateReady();

        if (!isSignInWithEmailLink(auth, window.location.href)) {
          throw new Error("Invalid or expired verification link.");
        }

        let email = window.localStorage.getItem("passwordResetEmail");

        if (!email) {
          email = window.prompt("Please enter your email address");
        }

        if (!email) {
          throw new Error("Email address is required.");
        }

        await signInWithEmailLink(auth, email, window.location.href);

        window.localStorage.removeItem("passwordResetEmail");

        toast.success("Email verified successfully!");

        navigate("/reset-password", {
          replace: true,
          state: { purpose: "reset", method: "email" },
        });
      } catch (error) {
        console.error("Email verification failed:", error);
        toast.error(error.message || "Email verification failed.");
        navigate("/forgot-password", { replace: true });
      } finally {
        setIsVerifying(false);
      }
    };

    verifyEmailLink();
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>
        {isVerifying ? "Verifying your email..." : "Verification complete."}
      </p>
    </div>
  );
};

export default VerifyEmailReset;
