import { createContext, useContext } from "react";

export const VendorDashboardContext = createContext(null);

export function useVendorDashboard() {
  const context = useContext(VendorDashboardContext);

  if (!context) {
    throw new Error(
      "Vendor dashboard components must be rendered inside VendorDashboard.",
    );
  }

  return context;
}
