
import { useState } from "react";
import { Check } from "lucide-react";
import VendorBadges from "../VendorBadges";
import { useVendorDashboard } from "./VendorDashboardContext";
import {
  createMyVendorSubscriptionOrder,
  verifyMyVendorSubscriptionPayment,
} from "../../services/api";
import { loadRazorpay } from "../../utils/loadRazorpay";

const PLAN_CARD_CLASS = {
  Basic: "vd-plan-card--basic",
  Gold: "vd-plan-card--gold",
  Platinum: "vd-plan-card--platinum",
};

export default function PlansSection() {
  const {
    MEMBERSHIP_PLANS,
    selectedPlanId,
    setSelectedPlanId,
    setToast,
    subscriptionPricing,
    pricingLoading,
    pricingError,
    activePlan,
    currentSubscription,
    subscriptionLoading,
    subscriptionError,
  } = useVendorDashboard();

  const [checkoutLoadingPlan, setCheckoutLoadingPlan] = useState("");
  const [checkoutError, setCheckoutError] = useState("");

  // Match frontend plan IDs with MongoDB plan names.
  const getBackendPlan = (frontendPlanId) => {
    return subscriptionPricing?.plans?.find(
      (plan) =>
        plan.name?.toUpperCase() === frontendPlanId.toUpperCase(),
    );
  };

  // Display prices from the backend, never hardcoded frontend prices.
  const getPlanPrice = (planId) => {
    if (pricingLoading) return "Loading price...";

    if (pricingError || !subscriptionPricing?.plans) {
      return "Price unavailable";
    }

    const backendPlan = getBackendPlan(planId);

    if (!backendPlan || backendPlan.amount == null) {
      return "Price unavailable";
    }

    const amount = Number(backendPlan.amount);

    if (!Number.isFinite(amount)) {
      return "Price unavailable";
    }

    if (amount === 0) return "FREE";

    const currency = backendPlan.currency || "INR";

    return `${currency === "INR" ? "₹" : `${currency} `}${amount.toLocaleString("en-IN")}`;
  };

  // Open Razorpay and verify payment with the backend.
  const handleCheckout = async (plan) => {
    if (checkoutLoadingPlan) return;

    setCheckoutError("");
    setCheckoutLoadingPlan(plan.id);
    setSelectedPlanId(plan.id);

    try {
      if (pricingLoading || !subscriptionPricing?.category?.id) {
        throw new Error(
          "Your vendor category or membership pricing is not available.",
        );
      }

      if (pricingError) {
        throw new Error(pricingError);
      }

      const backendPlan = getBackendPlan(plan.id);

      if (!backendPlan?._id) {
        throw new Error("The selected membership plan was not found.");
      }

      if (!["GOLD", "PLATINUM"].includes(backendPlan.name)) {
        throw new Error("This plan does not support paid checkout.");
      }

      // Load Razorpay Checkout.
      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error(
          "Unable to load Razorpay Checkout. Please check your internet connection.",
        );
      }

      // Create an order. The backend calculates the actual price.
      const orderResponse = await createMyVendorSubscriptionOrder({
        planId: backendPlan._id,
        selectedCategoryIds: [subscriptionPricing.category.id],
      });

      if (!orderResponse?.success || !orderResponse?.data?.orderId) {
        throw new Error(
          orderResponse?.message || "Unable to create payment order.",
        );
      }

      const order = orderResponse.data;

      if (!order.keyId) {
        throw new Error("Razorpay public key is missing from the server response.");
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "HarEvent",
        description: order.description,
        order_id: order.orderId,

        notes: {
          subscriptionId: order.subscriptionId,
        },

        theme: {
          color: "#0D1B2A",
        },

        handler: async (paymentResponse) => {
          try {
            const verificationResponse =
              await verifyMyVendorSubscriptionPayment({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              });

            if (!verificationResponse?.success) {
              throw new Error(
                verificationResponse?.message ||
                  "Payment verification failed.",
              );
            }

            setToast(
              verificationResponse.message ||
                "Payment verified successfully.",
            );

            // Reload dashboard data so the actual subscription is displayed.
            window.location.reload();
          } catch (error) {
            setCheckoutError(
              error?.message ||
                "Payment was received, but verification could not be completed. Please contact support.",
            );

            setCheckoutLoadingPlan("");
          }
        },

        modal: {
          ondismiss: () => {
            setCheckoutLoadingPlan("");
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", (response) => {
        setCheckoutError(
          response?.error?.description ||
            "Payment failed. Please try again.",
        );

        setCheckoutLoadingPlan("");
      });

      razorpayInstance.open();
    } catch (error) {
      setCheckoutError(
        error?.message || "Unable to start membership checkout.",
      );

      setCheckoutLoadingPlan("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="vd-card p-5">
        <h2 className="text-[20px] font-bold text-[#0D1B2A]">
          Membership &amp; Plans
        </h2>

        <p className="mt-0.5 text-[14px] text-[#778DA9]">
          Compare Basic, Gold, and Platinum vendor packages on HarEvent.
        </p>

        {subscriptionPricing?.category?.name && (
          <p className="mt-2 text-[12px] font-medium text-[#778DA9]">
            Pricing category: {subscriptionPricing.category.name}
          </p>
        )}

        {pricingError && (
          <p className="mt-2 text-[12px] text-red-600">
            {pricingError}
          </p>
        )}

        {subscriptionError && (
          <p className="mt-2 text-[12px] text-red-600">
            {subscriptionError}
          </p>
        )}

        {subscriptionLoading && (
          <p className="mt-2 text-[12px] text-[#778DA9]">
            Checking your current membership...
          </p>
        )}

        {checkoutError && (
          <p className="mt-3 text-[13px] text-red-600">
            {checkoutError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {MEMBERSHIP_PLANS.map((plan) => {
          const backendPlan = getBackendPlan(plan.id);

          const isCurrent =
            !subscriptionLoading &&
            !subscriptionError &&
            (
              currentSubscription?.status === "active"
                ? activePlan?.id?.toUpperCase() ===
                  plan.id.toUpperCase()
                : !currentSubscription &&
                  plan.id.toUpperCase() === "BASIC"
            );

          const isSelected = selectedPlanId === plan.id;
          const isCheckingOut = checkoutLoadingPlan === plan.id;
          const priceLabel = getPlanPrice(plan.id);

          const isPaidPlan =
            plan.id.toUpperCase() === "GOLD" ||
            plan.id.toUpperCase() === "PLATINUM";

          const isDisabled =
            isCurrent ||
            subscriptionLoading ||
            checkoutLoadingPlan !== "" ||
            (isPaidPlan && (pricingLoading || !!pricingError || !backendPlan?._id));

          return (
            <div
              key={plan.id}
              className={`vd-plan-card ${
                PLAN_CARD_CLASS[plan.id] || ""
              } flex flex-col p-6`}
            >
              <VendorBadges
                plan={plan.id}
                size="lg"
                className="right-5"
              />

              <span className="vd-plan-badge self-start">
                {isCurrent
                  ? "Current Plan"
                  : isSelected
                    ? "Selected"
                    : plan.badge}
              </span>

              <h3 className="vd-plan-name mt-3 text-[20px] font-bold">
                {plan.name}
              </h3>

              <p className="vd-plan-price mt-2">
                {priceLabel}
              </p>

              <p className="vd-plan-price-note">
                {subscriptionPricing?.category?.name
                  ? `Based on ${subscriptionPricing.category.name} category`
                  : "Based on your registered vendor category"}
              </p>

              <ul className="vd-plan-features mt-4 space-y-2.5 border-t pt-4 text-[13.5px] leading-relaxed">
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2"
                  >
                    <Check
                      size={15}
                      className="vd-plan-check mt-0.5 shrink-0"
                    />

                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    if (isCurrent || checkoutLoadingPlan) return;

                    if (plan.id.toUpperCase() === "BASIC") {
                      setSelectedPlanId(plan.id);
                      setToast(
                        "Basic is your free membership plan.",
                      );
                      return;
                    }

                    handleCheckout(plan);
                  }}
                  className={`h-10 w-full ${
                    isCurrent || isSelected
                      ? "vd-plan-current"
                      : "vd-btn-primary"
                  }`}
                >
                  {isCurrent
                    ? "Current Plan"
                    : isCheckingOut
                      ? "Processing..."
                      : isSelected
                        ? "Selected"
                        : plan.id.toUpperCase() === "BASIC"
                          ? "Choose Basic"
                          : `Choose ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
