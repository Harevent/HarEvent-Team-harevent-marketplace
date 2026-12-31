import {
  readDemoSetting,
  writeDemoSetting,
} from "../services/marketplaceDemoStore";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  FileCheck2,
  Layers,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  Store,
  Users,
  Wallet,
  X,
} from "lucide-react";
import VendorManagement from "./admin/VendorManagement";
import {
  getVendorApplications,
  getAdminProfileChangeRequests,
  getAllRegisteredVendors,
} from "../services/adminVendorService";
import CustomerManagement from "./admin/CustomerManagement";
import CategoryManagement from "./admin/CategoryManagement";
import LeadManagement from "./admin/LeadManagement";
import SubscriptionPackages from "./admin/SubscriptionPackages";
import PaymentFinance from "./admin/PaymentFinance";
import AdvertiseManagement from "./admin/AdvertiseManagement";
import NotificationManagement from "./admin/NotificationManagement";
import ReportsAnalytics from "./admin/ReportsAnalytics";
import AdminRoles, { DEFAULT_ROLES } from "./admin/AdminRoles";
import AdminPlaceholder from "./admin/AdminPlaceholder";
import {
  INITIAL_ADMIN_CUSTOMERS,
  INITIAL_EVENT_CATEGORIES,
  INITIAL_VENDOR_CATEGORIES,
  INITIAL_SUBCATEGORIES,
  INITIAL_LEADS,
  INITIAL_LEAD_ASSIGNMENTS,
} from "./admin/adminData";
import "./AdminDashboard.css";
import "./AdminConsole.css";
import { getAdminCustomers } from "../services/adminCustomerService";

const NAV = [
  {
    id: "vendors",
    label: "Vendor Management",
    icon: Store,
    items: ["Overview", "Approval Center", "All Vendors", "Location Wise Data"],
  },
  { id: "customers", label: "Customer Management", icon: Users, items: ["Overview", "Customers"] },
  {
    id: "categories",
    label: "Category Management",
    icon: Layers,
    items: ["Category Management"],
  },
  { id: "leads", label: "Lead Management", icon: FileCheck2, items: ["Overview", "All Leads", "Vendor Assignment", "Follow-ups", "Analytics"] },
  {
    id: "subscriptions",
    label: "Subscriptions & Packages",
    icon: BadgeCheck,
    items: ["Subscriptions & Packages"],
  },
   { id: "payments", label: "Payment & Finance", icon: Wallet, items: ["Finance Overview", "Transactions", "Subscription Payments", "Reports & Tax"] },
  {
    id: "advertise",
    label: "Advertise Management",
    icon: Megaphone,
    items: ["Advertise Management"],
  },
  {
    id: "notifications",
    label: "Notification Management",
    icon: Bell,
    items: [
      "New Registration Alerts",
      "Customer & Enquiry Alerts",
      "Payment & Finance Alerts",
      "Subscription Alerts",
      "Admin Notification Settings",
    ],
  },
  {
    id: "reports",
    label: "Reports & Analytics",
    icon: BarChart3,
    items: [
      "Vendor Reports",
      "Customer Reports",
      "Booking Reports",
      "Financial Reports",
    ],
  },
  { id: "roles", label: "Admin Roles", icon: Shield, items: ["Admin Roles"] },
];

const MODULE_PERMISSIONS = {
  vendors: "vendors.read",
  customers: "customers.read",
  categories: "categories.read",
  leads: "leads.read",
  subscriptions: "subscriptions.read",
  payments: "finance.read",
  advertise: "categories.manage",
  notifications: "leads.manage",
  reports: "audit.read",
  roles: "roles.manage",
};

function readConsoleUser() {
  try {
    return (
      JSON.parse(localStorage.getItem("harevent_admin_user")) || {
        roleId: "owner",
        name: "Admin",
      }
    );
  } catch {
    return { roleId: "owner", name: "Admin" };
  }
}

function formatDate(date) {
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [consoleUser] = useState(readConsoleUser);
  const [visibleNav] = useState(() => {
    if (["super_admin", "owner"].includes(consoleUser.role)) {
      return NAV;
    }

    const role = readDemoSetting("roles", DEFAULT_ROLES).find(
      (r) => r.id === consoleUser.roleId,
    );

    return NAV.filter((group) =>
      role?.permissions.includes(MODULE_PERMISSIONS[group.id]),
    );
  });
  const firstModule = visibleNav[0] || { id: "", items: ["No access"] };
  const [activeModule, setActiveModule] = useState(firstModule.id);
  const [activeSub, setActiveSub] = useState(firstModule.items[0]);
  const [openModules, setOpenModules] = useState(
    () => new Set([firstModule.id]),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

 const [vendors, setVendors] = useState([]);
  const [vendorApplications, setVendorApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationsError, setApplicationsError] = useState("");
  const [profileChanges, setProfileChanges] = useState([]);
  const [customers, setCustomers] = useState([]);
const [customersLoading, setCustomersLoading] = useState(false);
const [customersError, setCustomersError] = useState("");
  const [eventCategories, setEventCategories] = useState(() =>
    readDemoSetting("admin_event_categories", INITIAL_EVENT_CATEGORIES),
  );
  const [vendorCategories, setVendorCategories] = useState(() =>
    readDemoSetting("admin_vendor_categories", INITIAL_VENDOR_CATEGORIES),
  );
  const [subcategories, setSubcategories] = useState(() =>
    readDemoSetting("admin_subcategories", INITIAL_SUBCATEGORIES),
  );
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [leadAssignments, setLeadAssignments] = useState(
    INITIAL_LEAD_ASSIGNMENTS,
  );

  // Check authentication on mount

  useEffect(() => {
    const authed = localStorage.getItem("harevent_admin_auth") === "1";
    if (!authed) navigate("/admin/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    const fetchAdminData = async () => {
      setApplicationsLoading(true);
      setApplicationsError("");

      try {
        const [applicationsResponse, profileChangesResponse] =
          await Promise.all([
            getVendorApplications(),
            getAdminProfileChangeRequests({ status: "all" }),
          ]);
          



        if (cancelled) return;

        setVendorApplications(
          Array.isArray(applicationsResponse.data)
            ? applicationsResponse.data
            : [],
        );

        setProfileChanges(
          Array.isArray(profileChangesResponse.data)
            ? profileChangesResponse.data
            : [],
        );
      } catch (error) {
        if (!cancelled) {
          setApplicationsError(
            error.message || "Failed to load admin vendor data.",
          );
        }
      } finally {
        if (!cancelled) {
          setApplicationsLoading(false);
        }
      }
    };

    if (localStorage.getItem("harevent_admin_auth") === "1") {
      fetchAdminData();
    }

    return () => {
      cancelled = true;
    };
  }, []);

  //vendor list loading effect
  useEffect(() => {
  let cancelled = false;

  const fetchRegisteredVendors = async () => {
    try {
      const response = await getAllRegisteredVendors({
        page: 1,
        limit: 100,
        status: "all",
      });

      if (cancelled) return;

      const registeredVendors = Array.isArray(response.data)
        ? response.data
        : [];

      const normalizedVendors = registeredVendors.map((vendor) => {
        const status = vendor.isSuspended
          ? "Suspended"
          : vendor.approvalStatus === "rejected"
            ? "Rejected"
            : vendor.approvalStatus === "pending"
              ? "Pending"
              : vendor.isActive
                ? "Active"
                : "Inactive";

        const category = Array.isArray(vendor.categoryIds)
          ? vendor.categoryIds
              .map((item) =>
                typeof item === "object" ? item.name : "",
              )
              .filter(Boolean)
              .join(", ")
          : "";

        return {
          ...vendor,

          // IDs
          vendorId: String(vendor._id),
          publicVendorId: vendor.publicVendorId,

          // Business information
          businessName: vendor.businessName || "",
          
          owner: vendor.userId?.fullName || "",
          phone: vendor.contactPhone || vendor.userId?.phoneNumber || "",
          email: vendor.contactEmail || vendor.userId?.email || "",
          category: category || "Uncategorized",
          serviceType:
  vendor.selectedCategories
    ?.flatMap((item) =>
      (item.serviceIds || []).map((service) =>
        typeof service === "object" ? service.name : ""
      )
    )
    .filter(Boolean)
    .join(", ") ||
  vendor.serviceCategory ||
  "",

          // Location
          addressLine: vendor.location?.address || "",
          city: vendor.location?.city || "",
          state: vendor.location?.state || "",
          country: vendor.location?.country || "",
          district: vendor.district || "",
          pincode: vendor.pincode || "",

          // Account status
          status,
          workflowStage: vendor.approvalStatus,
          approvalStatus: vendor.approvalStatus,
          isActive: Boolean(vendor.isActive),
          isSuspended: Boolean(vendor.isSuspended),

          // Documents
          documents: vendor.documents || {},
          kycStatus: vendor.documents?.pan?.status || "not_submitted",

          // Profile
          about: vendor.description || "",
          experienceYears: vendor.experienceYears || "",
          startingPrice: vendor.startingPrice || 0,
          typicalResponseTime: vendor.typicalResponseTime || "",
          serviceAreas: vendor.serviceAreas || [],
          mobileVerified: Boolean(vendor.userId?.isPhoneVerified),

          // Actual uploaded media
          profilePhoto: vendor.profilePhoto || {},
          profilePhotoUrl: vendor.profilePhoto?.secureUrl || "",
          media: (vendor.portfolioMedia || []).map((item) => ({
            ...item,
            name: item.originalName || "Portfolio media",
            file: item.originalName || "",
            url: item.secureUrl || "",
          })),
          mediaCount: vendor.portfolioMedia?.length || 0,

          brochures: (vendor.brochures || []).map((item) => ({
            ...item,
            name: item.title || item.originalName || "Brochure",
            file: item.originalName || "",
            url: item.secureUrl || "",
          })),
          brochureCount: vendor.brochures?.length || 0,

services: [
  ...(Array.isArray(vendor.selectedVendorServiceIds)
    ? vendor.selectedVendorServiceIds
        .filter((service) => service && typeof service === "object")
        .map((service) => ({
          ...service,
          id: String(service._id || service.id || ""),
          name: service.name || "",
          isCustom: false,
          showOnCustomerPage: true,
        }))
    : []),

  ...(Array.isArray(vendor.customServices)
    ? vendor.customServices.map((service, index) => ({
        ...service,
        id: String(service._id || service.id || `custom-${index}`),
        name: service.name || service.serviceName || "",
        isCustom: true,
        showOnCustomerPage: service.showOnCustomerPage !== false,
      }))
    : []),
],

          submittedAt: vendor.createdAt,
          updatedAt: vendor.updatedAt,
        };
      });

  

setVendors(normalizedVendors);
    } catch (error) {
      console.error("Registered vendor loading failed:", error);
    }
  };

  if (localStorage.getItem("harevent_admin_auth") === "1") {
    fetchRegisteredVendors();
  }

  return () => {
    cancelled = true;
  };
}, []);

//customer list loading effect
useEffect(() => {
  let cancelled = false;

  const fetchCustomers = async () => {
    setCustomersLoading(true);
    setCustomersError("");

    try {
      const response = await getAdminCustomers({
        page: 1,
        limit: 50,
      });

      if (cancelled) return;

      const realCustomers = Array.isArray(response.data)
        ? response.data
        : [];

      const normalizedCustomers = realCustomers.map((customer) => {
        const user = customer.userId || {};

        const accountStatus =
          user.accountStatus === "active"
            ? "Active"
            : user.accountStatus === "suspended"
              ? "Blocked"
              : "Inactive";

        return {
          ...customer,

          // Real MongoDB customer ID
          customerId: String(customer._id),

          // Customer profile
          name: user.fullName || "",
          email: user.email || "",
          phone: user.phoneNumber || "",
          city: customer.city || "",
          district: customer.district || "",
          state: customer.state || "",

          // Account data
          accountStatus,
          mobileVerified: Boolean(user.isPhoneVerified),
          registrationDate: user.createdAt || customer.createdAt,
          lastLoginAt: user.lastLoginAt || null,

          // Counts will be connected to actual enquiry data separately
          enquiries: 0,
        };
      });

      setCustomers(normalizedCustomers);
    } catch (error) {
      if (!cancelled) {
        setCustomersError(
          error.message || "Failed to load customer records."
        );
      }
    } finally {
      if (!cancelled) {
        setCustomersLoading(false);
      }
    }
  };

  if (localStorage.getItem("harevent_admin_auth") === "1") {
    fetchCustomers();
  }

  return () => {
    cancelled = true;
  };
}, []);


  useEffect(() => {
    writeDemoSetting("admin_event_categories", eventCategories);
    writeDemoSetting("admin_vendor_categories", vendorCategories);
    writeDemoSetting("admin_subcategories", subcategories);
  }, [eventCategories, vendorCategories, subcategories]);

 const pendingCount = useMemo(
  () =>
    vendorApplications.filter((application) =>
      ["pending", "under_review", "resubmitted"].includes(application.status),
    ).length +
    vendors.filter((v) =>
      ["pending", "under_review", "request_changes", "resubmitted"].includes(
        v.workflowStage,
      ),
    ).length +
    profileChanges.filter((change) => change.status === "pending").length,
  [vendorApplications, vendors, profileChanges],
);
  const activeModuleLabel = NAV.find((n) => n.id === activeModule)?.label || "";

  function toggleModule(id) {
    setOpenModules((prev) => (prev.has(id) ? new Set() : new Set([id])));
  }
  function openSub(moduleId, sub) {
    setActiveModule(moduleId);
    setActiveSub(sub);
    setOpenModules(new Set([moduleId]));
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderContent() {
    
    if (!activeModule)
      return (
        <div className="ad-empty">
          Your role has no available workspace sections.
        </div>
      );
    const key = `${activeModule}-${activeSub}`;
    if (activeModule === "vendors")
      return (
        <VendorManagement
          key={key}
          activeSub={activeSub}
          onNavigate={(sub) => openSub("vendors", sub)}
          vendors={vendors}
          vendorApplications={vendorApplications}
          setVendorApplications={setVendorApplications}
          setVendors={setVendors}
          applicationsLoading={applicationsLoading}
          applicationsError={applicationsError}
          profileChanges={profileChanges}
          setProfileChanges={setProfileChanges}
        />
      );
    if (activeModule === "customers")
      return (
        <CustomerManagement
          key={key}
          activeSub={activeSub}
          onNavigate={(sub) => openSub("customers", sub)}
          customers={customers}
          setCustomers={setCustomers}
          leads={leads}
          customersLoading={customersLoading}
customersError={customersError}
        />
      );
    if (activeModule === "categories")
      return (
        <CategoryManagement
          key={key}
          activeSub={activeSub}
          eventCategories={eventCategories}
          setEventCategories={setEventCategories}
          vendorCategories={vendorCategories}
          setVendorCategories={setVendorCategories}
          subcategories={subcategories}
          setSubcategories={setSubcategories}
          vendors={vendors}
        />
      );
    if (activeModule === "leads")
      return (
        <LeadManagement
          key={key}
          activeSub={activeSub}
          leads={leads}
          setLeads={setLeads}
          vendors={vendors}
          assignments={leadAssignments}
          setAssignments={setLeadAssignments}
        />
      );
    if (activeModule === "subscriptions")
      return (
        <SubscriptionPackages
          key={key}
          vendors={vendors}
          categories={vendorCategories}
        />
      );
    if (activeModule === "payments")
      return (
        <PaymentFinance
          key={key}
          activeSub={activeSub}
          moduleLabel={activeModuleLabel}
        />
      );
    if (activeModule === "advertise")
      return (
        <AdvertiseManagement
          key={key}
          activeSub={activeSub}
          moduleLabel={activeModuleLabel}
        />
      );
    if (activeModule === "notifications")
      return (
        <NotificationManagement
          key={key}
          activeSub={activeSub}
          moduleLabel={activeModuleLabel}
        />
      );
    if (activeModule === "reports")
      return (
        <ReportsAnalytics
          key={key}
          activeSub={activeSub}
          moduleLabel={activeModuleLabel}
        />
      );
    if (activeModule === "roles")
      return (
        <AdminRoles
          key={key}
          activeSub={activeSub}
          moduleLabel={activeModuleLabel}
        />
      );
    return (
      <AdminPlaceholder
        key={key}
        title={activeSub}
        moduleLabel={activeModuleLabel}
      />
    );
  }

  return (
    <div className={`ad-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {mobileMenuOpen && (
        <div
          className="ad-overlay ad-mobile-only"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`ad-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="ad-sidebar-head">
          <Link
            to="/"
            className="ad-brand-mark"
            aria-label="HarEvent home"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="ad-brand-icon">H</span>
            <span className="ad-brand-copy">
              <span className="ad-brand-name">HarEvent</span>
              <span className="ad-brand-sub">Admin Console</span>
            </span>
          </Link>
          <div className="ad-sidebar-head-actions">
            <button
              type="button"
              className="ad-icon-btn ad-desktop-only"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </button>
            <button
              type="button"
              className="ad-icon-btn ad-mobile-only"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <nav className="ad-nav" aria-label="Admin navigation">
          <p className="ad-nav-label">Main Navigation</p>
          {visibleNav.map((group) => {
            const Icon = group.icon;
            const isOpen = openModules.has(group.id);
            const isActiveModule = activeModule === group.id;
            const badge = group.id === "vendors" ? pendingCount : 0;
            return (
              <div key={group.id} className="ad-nav-group">
                <button
                  type="button"
                  className={`ad-nav-item ${isActiveModule ? "is-active" : ""}`}
                  onClick={() => {
                    if (sidebarCollapsed) setSidebarCollapsed(false);
                    if (group.items.length === 1) {
                      openSub(group.id, group.items[0]);
                    } else {
                      toggleModule(group.id);
                      if (!isActiveModule) openSub(group.id, group.items[0]);
                    }
                  }}
                  title={sidebarCollapsed ? group.label : undefined}
                >
                  <Icon size={18} className="ad-nav-icon" />
                  <span className="ad-nav-text">{group.label}</span>
                  {badge > 0 && <span className="ad-nav-count">{badge}</span>}
                  {group.items.length > 1 && (
                    <ChevronDown
                      size={15}
                      className={`ad-nav-caret ${isOpen ? "is-open" : ""}`}
                    />
                  )}
                </button>
                {isOpen && group.items.length > 1 && (
                  <div className="ad-subnav">
                    {group.items.map((sub) => {
                      const active =
                        activeModule === group.id && activeSub === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          className={`ad-subnav-item ${active ? "is-active" : ""}`}
                          onClick={() => openSub(group.id, sub)}
                        >
                          {sub}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="ad-sidebar-foot">
          <div className="ad-admin-card">
            <div className="ad-admin-avatar">
              {(consoleUser.name || "Admin")
                .trim()
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <p className="ad-admin-name">{consoleUser.name || "Admin"}</p>
              <p className="ad-admin-role">
                {["super_admin", "owner"].includes(consoleUser.role)
                  ? "Super Admin"
                  : "Staff"}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ad-logout-btn"
            onClick={() => {
              localStorage.removeItem("harevent_admin_auth");
              localStorage.removeItem("harevent_admin_user");
              navigate("/admin/login", { replace: true });
            }}
          >
            Logout
          </button>
        </div>
      </aside>
      <div className="ad-main">
        <header className="ad-topbar">
          <div className="ad-topbar-left">
            <button
              type="button"
              className="ad-menu-btn ad-mobile-only"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="ad-topbar-titles">
              <p className="ad-page-eyebrow">Workspace / {activeModuleLabel}</p>
              <h1 className="ad-page-title">
                {activeSub === "Overview"
                  ? `${activeModule === "vendors" ? "Vendor" : "Customer"} overview`
                  : activeSub}
              </h1>
            </div>
          </div>
          <div className="ad-topbar-right">
            <span className="ad-date-pill">
              <Calendar size={15} />
              {formatDate(new Date())}
            </span>
          </div>
        </header>
        <main className="ad-content">{renderContent()}</main>
      </div>
    </div>
  );
}
