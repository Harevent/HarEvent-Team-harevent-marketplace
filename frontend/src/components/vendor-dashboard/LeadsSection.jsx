import { useVendorDashboard } from "./VendorDashboardContext";
import LeadsInquiryTab from "./LeadsInquiryTab.jsx";
import ViewCountTab from "./ViewCountTab.jsx";

export default function LeadsSection() {
  const { LEAD_SUB_ITEMS, leadTab, goToSection } = useVendorDashboard();

  return (
    <div className="space-y-4">
      {/* Sub-tab Strip: Leads & Inquiry | Profile View */}
      <div className="flex flex-wrap gap-2">
        {(LEAD_SUB_ITEMS || []).map((tab) => {
          const Icon = tab.icon;
          const active = leadTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
<<<<<<< HEAD
              onClick={() => goToSection("leads", tab.id)}
=======
              onClick={() => goToSection(tab.id)}
>>>>>>> origin/deployment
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

      {leadTab === "views" ? <ViewCountTab /> : <LeadsInquiryTab />}
    </div>
  );
}
