import { Crown, Gem } from "lucide-react";

// Ribbon ka niche wala V-cut (bookmark jaisa).
const RIBBON_CLIP = {
  clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 66%, 0 100%)",
};

const SIZE_STYLES = {
  sm: { ribbon: "h-[46px] w-[28px]", icon: 16 },
  lg: { ribbon: "h-[60px] w-[34px]", icon: 21 },
};

/**
 * Vendor ka membership package nikalta hai.
 * Local listings (plan), dashboard payload (membershipPlan) aur
 * public API subscription (subscription.plan.name) - teeno support karta hai.
 */
export function getVendorPlan(vendor) {
  const raw =
    vendor?.plan ||
    vendor?.membershipPlan ||
    vendor?.subscription?.plan?.name ||
    vendor?.subscription?.planId?.name ||
    "";

  return String(raw).trim().toUpperCase();
}

/**
 * Vendor package ke hisaab se ribbon badges:
 * Platinum => Crown + Verified, Gold => Verified only, Basic => koi badge nahi.
 * `plan` prop seedha bhi diya ja sakta hai (jaise vendor dashboard ke plan cards me).
 */
export default function VendorBadges({
  vendor,
  plan: planProp,
  size = "sm",
  className = "left-3",
}) {
  const plan = planProp ? String(planProp).trim().toUpperCase() : getVendorPlan(vendor);

  const isPlatinum = plan === "PLATINUM" || plan === "PREMIUM";
  const isGold = plan === "GOLD" || plan === "ENHANCED";

  if (!isPlatinum && !isGold) return null;

  const { ribbon, icon } = SIZE_STYLES[size] || SIZE_STYLES.sm;

  const ribbonBase = `flex shrink-0 items-center justify-center pb-1.5 text-white drop-shadow-[0_3px_6px_rgba(48,35,43,0.32)] ${ribbon}`;

  return (
    <span
      className={`pointer-events-none absolute top-0 z-20 flex gap-1.5 ${className}`}
    >
      {isPlatinum && (
        <span
          title="Platinum Package"
          style={RIBBON_CLIP}
          className={`${ribbonBase} bg-gradient-to-b from-[#D4145A] to-[#FF7628]`}
        >
          <Crown size={icon} strokeWidth={2.2} />
        </span>
      )}

      <span
        title="HarEvent Verified"
        style={RIBBON_CLIP}
        className={`${ribbonBase} bg-gradient-to-b from-[#C01454] to-[#8A0B3A]`}
      >
        <Gem size={icon} strokeWidth={2.2} />
      </span>
    </span>
  );
}
