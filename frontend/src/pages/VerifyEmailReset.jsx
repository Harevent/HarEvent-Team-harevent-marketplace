import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../firebase";
import { getFirebaseErrorMessage } from "../utils/firebaseErrors";

const VerifyEmailReset = () => {
  const navigate = useNavigate();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifyResetLink = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const actionCode = params.get("oobCode");

        if (!actionCode) {
          throw new Error("Invalid or expired password reset link.");
        }

        const email = await verifyPasswordResetCode(auth, actionCode);

        toast.success("Reset link verified. Set your new password.");

        navigate("/reset-password", {
          replace: true,
          state: {
            purpose: "reset",
            method: "email",
            oobCode: actionCode,
            email,
          },
        });
      } catch (error) {
        console.error("Password reset link verification failed:", error);

        toast.error(
          getFirebaseErrorMessage(
            error,
            "Invalid or expired password reset link.",
          ),
        );

        navigate("/forgot-password", { replace: true });
      } finally {
        setIsVerifying(false);
      }
    };

    verifyResetLink();
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>
        {isVerifying
          ? "Verifying your password reset link..."
          : "Verification complete."}
      </p>
    </div>
  );
};

export default VerifyEmailReset;
