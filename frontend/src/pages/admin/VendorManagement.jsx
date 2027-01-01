import AdminDateFilter, { useAdminDateRange } from "./AdminDateFilter";
import AdminPagination from "./AdminPagination";
import {
  getCatalog,
  loadSubscriptions,
  subscriptionStatus,
} from "../../services/subscriptionWorkspace";
import { packagesForVendor } from "../../services/marketplaceDemoStore";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  Clipboard,
  ExternalLink,
  Eye,
  FileText,
  Image,
  MapPin,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  X,
  UserRound,
  Files,
  Images,
  History,
  ClipboardCheck,
} from "lucide-react";

import {
  approveVendorApplication,
  rejectVendorApplication,
  requestVendorApplicationChanges,
  reviewVendorApplicationDocument,
  reviewAdminProfileChange,
  getVendorDashboardStats,
  getVendorManagementActionQueue,
  getVendorCategorySummary,
  getVendorLocationStats,
  getAllRegisteredVendors, // New import
} from "../../services/adminVendorService";

import { adminApiRequestBlob } from "../../services/api";

const STAGE_LABELS = {
  pending: "Pending review",
  under_review: "Under review",
  request_changes: "Changes requested",
  resubmitted: "Resubmitted",
  approved: "Approved",
  rejected: "Rejected",
};

const DOC_LABELS = {
  pan: "PAN / ID proof",
  gst: "GST certificate",
  businessLicense: "Trade licence / MSME",
};

const DOC_COLORS = {
  pan: ["#621421", "#f8f2f2"],
  gst: ["#2c0b1e", "#f4f0f3"],
  businessLicense: ["#5f7268", "#f1f5f2"],
};

const fmtMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const fmtDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
const stamp = () =>
  new Date().toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const reference = (vendor) =>
  vendor?.publicVendorId || vendor?.applicationId || vendor?.vendorId || "—";

function makeDocumentPreview(name, title) {
  const safeTitle = String(title || "Document").replace(/[<&>]/g, "");
  const safeName = String(name || "uploaded file").replace(/[<&>]/g, "");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'>
  <rect width='100%' height='100%' fill='#f6f5f2'/>
  <rect x='70' y='70' width='1060' height='660' rx='26' fill='white' stroke='#d8d9d4'/>
  <rect x='70' y='70' width='1060' height='120' rx='26' fill='#2c0b1e'/>
  <text x='120' y='145' fill='white' font-size='42' font-family='Poppins, Arial, sans-serif' font-weight='700'>HarEvent Vendor Document</text>
  <text x='120' y='260' fill='#2c0b1e' font-size='30' font-family='Poppins, Arial, sans-serif' font-weight='700'>${safeTitle}</text>
  <text x='120' y='320' fill='#615555' font-size='24' font-family='Poppins, Arial, sans-serif'>File: ${safeName}</text>
  <text x='120' y='390' fill='#615555' font-size='22' font-family='Poppins, Arial, sans-serif'>This is a frontend demo preview for admin review.</text>
  <text x='120' y='430' fill='#615555' font-size='22' font-family='Poppins, Arial, sans-serif'>When backend is ready, this button can open the real uploaded file URL.</text>
  <rect x='120' y='500' width='420' height='58' rx='10' fill='#f3e7e8'/>
  <text x='150' y='538' fill='#621421' font-size='20' font-family='Poppins, Arial, sans-serif' font-weight='700'>Status: Uploaded for review</text>
</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function stageTone(stage) {
  if (stage === "approved" || stage === "verified") return "is-approved";
  if (stage === "rejected") return "is-rejected";
  return "is-pending";
}

function normalizeKycStatus(status) {
  const s = String(status || "")
    .trim()
    .toLowerCase();
  if (s === "verified" || s === "approved") return "Verified";
  if (
    s === "uploaded" ||
    s === "pending" ||
    s === "under_review" ||
    s === "submitted" ||
    s === "needs review"
  )
    return "Pending";
  if (s === "rejected") return "Rejected";
  // Keep labels uniform across admin (Verified/Pending/Rejected/Missing)
  if (s === "not_applicable" || s === "na" || s === "n/a") return "Missing";
  return "Missing";
}

function docTone(status) {
  const s = normalizeKycStatus(status);
  if (s === "Verified" || s === "N/A") return "is-approved";
  if (s === "Rejected" || s === "Missing") return "is-rejected";
  return "is-pending";
}

function docLabel(status) {
  return normalizeKycStatus(status);
}

function getCompletion(vendor) {
  const hasText = (value) =>
    typeof value === "string" &&
    value.trim() !== "" &&
    value.trim() !== "—" &&
    value.trim() !== "Unnamed business";
  const checks = [
    [
      "Business Information",
      Boolean(
        hasText(vendor.businessName) &&
        hasText(vendor.owner) &&
        hasText(vendor.category) &&
        hasText(vendor.description) &&
        vendor.description.trim().length >= 20 &&
        vendor.experienceYears !== "" &&
        vendor.experienceYears !== null &&
        vendor.experienceYears !== undefined &&
        vendor.startingPrice !== "" &&
        vendor.startingPrice !== null &&
        vendor.startingPrice !== undefined,
      ),
    ],
   [
  "Business Location & Service Areas",
  Boolean(
    vendor.addressLine?.trim() &&
    vendor.city?.trim() &&
    vendor.district?.trim() &&
    vendor.state?.trim() &&
    /^[1-9]\d{5}$/.test(
      String(vendor.pincode || "").replace(/\D/g, "")
    ) &&
    (vendor.serviceAreas || vendor.cities || []).length > 0
  ),
],
    [
      "Customer Contact Channels",
      Boolean(
        hasText(vendor.email) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vendor.email.trim()) &&
        hasText(vendor.phone) &&
        hasText(vendor.whatsapp),
      ),
    ],
    [
      "Customer-Facing Services",
      (vendor.services || []).filter((service) => service.showOnCustomerPage)
        .length >= 2,
    ],
  [
  "Service Packages & Pricing",
  Boolean(
    Number(vendor.packagesCount || 0) >= 1 ||
    (Array.isArray(vendor.packages) && vendor.packages.length >= 1)
  ),
],
    ["Portfolio Media Photos", Number(vendor.mediaCount || 0) >= 4],
    ["Digital Brochure / Rate Card", Number(vendor.brochureCount || 0) >= 1],
    ["Owner Identity Verification", Boolean(vendor.documents?.pan?.publicId)],
  ];

  const done = checks.filter(([, ok]) => ok).length;

  return {
    percent: Math.round((done / checks.length) * 100),
    done,
    total: checks.length,
    missing: checks.filter(([, ok]) => !ok).map(([label]) => label),
  };
}

function getBlockers(vendor) {
  const blockers = [];
  if (!vendor.owner || !vendor.phone || !vendor.email)
    blockers.push("Owner name, phone and email are required.");
  if (!vendor.businessName) blockers.push("Business name is missing.");
  if (!vendor.category) blockers.push("Primary category is missing.");
  if (!vendor.city || !vendor.state)
    blockers.push("City and state are required.");
  const panStatus = String(vendor.documents?.pan?.status || "").toLowerCase();

  if (!["verified", "approved"].includes(panStatus)) {
    blockers.push("PAN / ID proof must be verified by admin.");
  }
  return blockers;
}

function getWarnings(vendor) {
  const warnings = [];
  if (!vendor.addressLine || !vendor.pincode)
    warnings.push("Full address / PIN code is incomplete.");
  if (!vendor.profilePhoto) warnings.push("Profile photo is missing.");
  if ((vendor.services || []).filter(Boolean).length < 2)
    warnings.push("Fewer than 2 customer-facing services.");
  if (Number(vendor.mediaCount || 0) < 4)
    warnings.push("Fewer than 4 portfolio photos.");
  if (!vendor.brochureCount) warnings.push("No brochure / rate card uploaded.");
  if (vendor.documents?.gst?.status === "not_submitted")
    warnings.push("GST certificate not submitted.");
  if (vendor.documents?.businessLicense?.status === "not_submitted")
    warnings.push("Trade licence / MSME not submitted.");
  if (!packagesForVendor(vendor).some((pkg) => pkg.published))
    warnings.push("No published package.");
  return warnings;
}

function getChangeLabel(field) {
  const labels = {
    businessName: "Business name",
    ownerName: "Owner name",
    mobile: "Phone",
    email: "Email",
    whatsapp: "WhatsApp",
    addressLine: "Address line",
    addressCity: "City",
    district: "District",
    state: "State",
    pincode: "PIN code",
    startingPrice: "Starting price",
    experienceYears: "Experience",
    description: "About business",
    website: "Website",
    instagram: "Instagram",
    facebook: "Facebook",
    category: "Category",
    typicalResponseTime: "Response time",
    cities: "Service cities",
    profilePhoto: "Business profile photo",
  };
  return labels[field] || field;
}

function getCurrentValue(vendor, field) {
  const map = {
    businessName: vendor.businessName,
    ownerName: vendor.ownerName || vendor.owner,
    mobile: vendor.phone,
    email: vendor.email,
    whatsapp: vendor.whatsapp,
    addressLine: vendor.addressLine,
    addressCity: vendor.city,
    district: vendor.district,
    state: vendor.state,
    pincode: vendor.pincode,
    startingPrice: vendor.startingPrice,
    experienceYears: vendor.experienceYears,
    description: vendor.about,
    website: vendor.website,
    instagram: vendor.instagram,
    facebook: vendor.facebook,
    category: vendor.category,
    typicalResponseTime: vendor.typicalResponseTime,
    cities: (vendor.serviceAreas || []).join(", "),
  };
  return map[field] ?? "—";
}

export default function VendorManagement({
  activeSub,
  onNavigate,
  vendors,
  setVendors,
  vendorApplications = [],
  setVendorApplications,
  applicationsLoading = false,
  applicationsError = "",
  profileChanges,
  setProfileChanges,
}) {
const dateRange = useAdminDateRange();

const filteredProfileChanges = useMemo(
  () =>
    (profileChanges || []).filter((change) =>
      dateRange.includes(change.submittedAt)
    ),
  [profileChanges, dateRange]
);

  const [query, setQuery] = useState("");
  const [queueFilter, setQueueFilter] = useState("All");
  const [queueStatus, setQueueStatus] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [kycFilter, setKycFilter] = useState("All");
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [selectedApplicationId, setSelectedApplicationId] = useState(null);
  const [selectedChangeId, setSelectedChangeId] = useState(null);
  const [drawerSection, setDrawerSection] = useState("decision");
  const [action, setAction] = useState(null);
  const [note, setNote] = useState("");
  const [requestedFields, setRequestedFields] = useState("");
  const [toast, setToast] = useState("");
  const [previewDoc, setPreviewDoc] = useState(null);

  const [dashboardStats, setDashboardStats] = useState(null);
const [actionQueue, setActionQueue] = useState(null);
const [categorySummary, setCategorySummary] = useState([]);
const [locationStats, setLocationStats] = useState(null);
const [dashboardLoading, setDashboardLoading] = useState(true);
const [dashboardError, setDashboardError] = useState("");

useEffect(() => {
  let cancelled = false;

  async function loadDashboardData() {
    setDashboardLoading(true);
    setDashboardError("");

    try {
      const [statsRes, queueRes, categoryRes, locationRes,] = await Promise.all([
        getVendorDashboardStats(),
        getVendorManagementActionQueue(),
        getVendorCategorySummary(),
          getVendorLocationStats(),
      ]);

      if (cancelled) return;

      setDashboardStats(statsRes?.data || null);
      setActionQueue(queueRes?.data || null);
      setLocationStats(locationRes?.data || null);
      setCategorySummary(categoryRes?.data || []);
    } catch (error) {
      if (!cancelled) {
        console.error("Failed to load vendor dashboard:", error);
        setDashboardError(
          error.message || "Unable to load vendor dashboard data.",
        );
      }
    } finally {
      if (!cancelled) setDashboardLoading(false);
    }
  }

  loadDashboardData();

  return () => {
    cancelled = true;
  };
}, []);

  const [documentRejection, setDocumentRejection] = useState({
    applicationId: "",
    documentType: "",
    reason: "",
  });

  const selectedVendor =
    vendors.find((vendor) => vendor.vendorId === selectedVendorId) || null;

  const selectedChange =
    profileChanges.find(
      (change) => String(change.id || change._id) === String(selectedChangeId),
    ) || null;

  const selectedApplication =
    vendorApplications.find(
      (application) => application._id === selectedApplicationId,
    ) || null;

  const applicationReviewVendor = selectedApplication
    ? {
        vendorId:
          selectedApplication.userId?.vendorId || selectedApplication._id,

        plan: selectedApplication.plan || "BASIC",
        businessName: selectedApplication.businessName || "Unnamed business",
        owner:
          selectedApplication.ownerName ||
          selectedApplication.userId?.fullName ||
          "—",

        phone:
          selectedApplication.contactPhone ||
          selectedApplication.phone ||
          selectedApplication.userId?.phoneNumber ||
          "",
        mobileVerified: Boolean(selectedApplication.userId?.isPhoneVerified),

        email:
          selectedApplication.contactEmail ||
          selectedApplication.email ||
          selectedApplication.userId?.email ||
          "",

        category:
          selectedApplication.primaryCategoryId?.name ||
          selectedApplication.serviceCategory ||
          "—",

        description:
          selectedApplication.description || selectedApplication.about || "",
        experienceYears: selectedApplication.experienceYears ?? "",
        startingPrice: selectedApplication.startingPrice ?? "",
        description:
          selectedApplication.description || selectedApplication.about || "",
        experienceYears: selectedApplication.experienceYears ?? "",
        startingPrice: selectedApplication.startingPrice ?? "",
        packagesCount: Number(selectedApplication.packagesCount || 0),
        addressLine: selectedApplication.addressLine || "",
        city: selectedApplication.city || "",
        cities: selectedApplication.serviceCities || [],
        district: selectedApplication.district || "",
        state: selectedApplication.state || "",
        pincode: selectedApplication.pincode || "",
        whatsapp: selectedApplication.whatsapp || "",
        services: selectedApplication.services || [],
        packages: selectedApplication.packages || [],
        brochures: (selectedApplication.brochures || []).map((item) => ({
          ...item,
          _id: String(item._id || item.id || ""),
        })),
        workflowStage: selectedApplication.status,
        status: selectedApplication.status,

        media: (selectedApplication.portfolioMedia || []).map((item) => ({
          name: item.originalName || "Portfolio media",
          file: item.originalName || "portfolio",
          url: item.secureUrl,
          uploadedAt: item.uploadedAt,
        })),

        mediaCount: (selectedApplication.portfolioMedia || []).length,

        profilePhoto: selectedApplication.profilePhoto?.secureUrl || "",
        profilePhotoUrl: selectedApplication.profilePhoto?.secureUrl || "",

        brochures: (selectedApplication.brochures || []).map((item) => ({
          ...item,
          _id: String(item._id || item.id || ""),
          name: item.title || item.originalName || "Brochure",
          file: item.originalName || item.title || "brochure.pdf",
          url: item.secureUrl || item.url || "",
        })),

        brochureCount: (selectedApplication.brochures || []).length,

        documents: selectedApplication.documents || {},
      }
    : null;

  const drawerOpen = Boolean(
    selectedVendor || selectedChange || selectedApplication,
  );

  const cities = useMemo(
    () => ["All", ...Array.from(new Set(vendors.map((vendor) => vendor.city)))],
    [vendors],
  );
  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(vendors.map((vendor) => vendor.category))),
    ],
    [vendors],
  );

  const counts = useMemo(
    () => ({
      total: vendors.length,

      newApplications: vendorApplications.filter(
        (application) => application.status === "pending",
      ).length,

      profileChanges: profileChanges.filter(
        (change) => change.status === "pending",
      ).length,

      changesRequested: profileChanges.filter(
        (change) => change.status === "request_changes",
      ).length,

      resubmitted: vendorApplications.filter(
        (application) => application.status === "resubmitted",
      ).length,
      approved: vendors.filter((vendor) => vendor.approvalStatus === "approved")
        .length,

      suspended: vendors.filter((vendor) => vendor.isSuspended === true).length,

      active: vendors.filter(
        (vendor) => String(vendor.status || "").toLowerCase() === "active",
      ).length,
    }),
    [vendors, profileChanges, vendorApplications],
  );

  const queue = useMemo(() => {
    const applicationCases = vendorApplications
    
.filter((application) =>
  [
    "pending",
    "under_review",
    "resubmitted",
    "changes_requested",
    "rejected",
  ].includes(application.status)
)
      
      .map((application) => ({
        key: `application-${application._id}`,
        type: "New application",
        reference: application.userId?.vendorId || application._id,
        application,
        businessName: application.businessName || "Unnamed business",
        owner: application.ownerName || application.userId?.fullName || "—",
        city: application.city || "—",
        category:
          application.primaryCategoryId?.name ||
          application.serviceCategory ||
          "—",
        submittedAt: application.submittedAt || application.createdAt,

 stage:
  application.status === "resubmitted"
    ? "Resubmitted"
    : application.status === "under_review"
      ? "Under review"
      : application.status === "changes_requested"
        ? "Request Changes"
        : application.status === "rejected"
          ? "Rejected"
          : "Pending review",
        kyc: application.documents?.pan?.status || "not_submitted",
        open: () => openApplication(application._id),
      }));

// ADD THE CONSOLE LOG HERE
  
    const changeCases = profileChanges
.filter((change) =>
  [
    "pending",
    "under_review",
    "request_changes",
    "resubmitted",
    "rejected",
  ].includes(change.status),
)
      .map((change) => {
        const changeId = String(change.id || change._id);
        const vendorId = change.vendorId || change.userId?.vendorId;

        const vendor = vendors.find(
  (item) =>
    String(item.publicVendorId) === String(vendorId) ||
    String(item.vendorId) === String(vendorId) ||
    String(item._id) === String(vendorId),
);
        const changes = change.changes || {};

        return {
          key: `change-${changeId}`,
          id: changeId,
          type: "Profile change",
          reference: vendorId || changeId,
          vendor,
          change,
          businessName:
            change.businessName ||
            changes.businessName ||
            vendor?.businessName ||
            "Unnamed business",
          owner:
            change.owner ||
            change.userId?.fullName ||
            changes.ownerName ||
            vendor?.owner ||
            "—",
          city:
            vendor?.city ||
            vendor?.location?.city ||
            changes.addressCity ||
            "—",
          category:
  vendor?.category?.name ||
  vendor?.category ||
  vendor?.primaryCategoryId?.name ||
  vendor?.serviceCategory ||
  changes?.category?.name ||
  changes?.category ||
  changes?.primaryCategoryId?.name ||
  changes?.serviceCategory ||
  "—",
          submittedAt: change.submittedAt || change.createdAt,
          stage: STAGE_LABELS[change.status] || change.status,
          kyc: vendor?.documents?.pan?.status || "not_submitted",
          open: () => openChange(changeId),
        };
      });
     
    return [...applicationCases, ...changeCases].sort(
      (a, b) =>
        new Date(b.submittedAt || 0).getTime() -
        new Date(a.submittedAt || 0).getTime(),
    );
  }, [vendorApplications, vendors, profileChanges]);
const samerChanges = profileChanges.filter(
  (change) => change.vendorId === "HEV-002"
);

const samerVendor = vendors.find(
  (vendor) => vendor.publicVendorId === "HEV-002"
);




const filteredQueue = useMemo(() => {
  const text = query.trim().toLowerCase();

  return queue.filter((item) => {
    const matchesText =
      !text ||
      [
        item.businessName,
        item.owner,
        item.reference,
        item.city,
        item.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(text);

    const matchesType =
      queueFilter === "All" ||
      (queueFilter === "Resubmitted"
        ? item.application?.status === "resubmitted"
        : queueFilter === "Rejected"
          ? item.stage === "Rejected"
          : item.type === queueFilter);

    const matchesStatus =
      queueStatus === "All" ||
      (queueStatus === "Request Changes"
        ? item.application?.status === "changes_requested"
        : item.stage === queueStatus);

    // Date filter
    const matchesDate = dateRange.includes(
      item.submittedAt ||
      item.application?.submittedAt ||
      item.application?.createdAt
    );

    return (
      matchesText &&
      matchesType &&
      matchesStatus &&
      matchesDate
    );
  });
}, [queue, query, queueFilter, queueStatus, dateRange]);

 const filteredVendors = useMemo(() => {
  const text = query.trim().toLowerCase();

  return vendors.filter((vendor) => {
    const matchesText =
      !text ||
      [
        reference(vendor),
        vendor.businessName,
        vendor.owner,
        vendor.category,
        vendor.city,
        vendor.phone,
        vendor.email,
      ]
        .join(" ")
        .toLowerCase()
        .includes(text);

    const matchesStatus =
      statusFilter === "All" ||
      vendor.status === statusFilter ||
      (statusFilter === "Pending" &&
        ["pending", "resubmitted"].includes(vendor.workflowStage));

    const matchesCity = cityFilter === "All" || vendor.city === cityFilter;

    const matchesCategory =
      categoryFilter === "All" || vendor.category === categoryFilter;

  
const matchesKyc =
  kycFilter === "All" ||
  normalizeKycStatus(vendor.documents?.pan?.status) === kycFilter;


  const matchesDate = dateRange.includes(
  vendor.registrationDate || vendor.createdAt
);

    return (
      matchesText &&
      matchesStatus &&
      matchesCity &&
      matchesCategory &&
      matchesKyc &&
      matchesDate
    );
  });
}, [
  vendors,
  query,
  statusFilter,
  cityFilter,
  categoryFilter,
  kycFilter,
  dateRange,
]);

  function openVendor(vendorId, section = "decision") {
    setSelectedChangeId(null);
    setSelectedVendorId(vendorId);
    setDrawerSection(section);
    setAction(null);
    setNote("");
    setRequestedFields("");
    setToast("");
  }

  function openApplication(applicationId) {
    setSelectedVendorId(null);
    setSelectedChangeId(null);
    setSelectedApplicationId(applicationId);
    setDrawerSection("decision");
    setAction(null);
    setNote("");
    setRequestedFields("");
    setToast("");
  }

  function openChange(changeId) {
    setSelectedVendorId(null);
    setSelectedChangeId(changeId);
    setDrawerSection("changes");
    setAction(null);
    setNote("");
    setRequestedFields("");
    setToast("");
  }

  function closeDrawer() {
    setSelectedVendorId(null);
    setSelectedChangeId(null);
    setSelectedApplicationId(null);
    setAction(null);
    setNote("");
    setRequestedFields("");
    setToast("");
  }

  function patchVendor(vendorId, changes) {
    setVendors((previous) =>
      previous.map((vendor) =>
        vendor.vendorId === vendorId ? { ...vendor, ...changes } : vendor,
      ),
    );
  }

  function patchChange(changeId, changes) {
    setProfileChanges((previous) =>
      previous.map((change) =>
        change.id === changeId ? { ...change, ...changes } : change,
      ),
    );
  }

  // Vendor ID is read-only in the UI (no copy action).

  function viewDocument(vendor, key) {
    const doc = vendor.documents?.[key];
    if (!doc?.file || doc.status === "not_submitted") {
      setToast("No document uploaded yet.");
      return;
    }
  }

  async function applyApplicationDecision(type) {
    if (!selectedApplication) return;

    if (type !== "approve" && !note.trim()) {
      setToast("Please enter a reason before continuing.");
      return;
    }

    if (type === "request_changes" && !requestedFields.trim()) {
      setToast("Please specify the fields that need changes.");
      return;
    }

    try {
      setToast("");

      if (type === "approve") {
        await approveVendorApplication(selectedApplication._id);
      } else if (type === "reject") {
        await rejectVendorApplication(selectedApplication._id, note.trim());
      } else if (type === "request_changes") {
        const fields = requestedFields
          .split(",")
          .map((field) => field.trim())
          .filter(Boolean);

        if (!fields.length) {
          setToast("Please specify the fields that need changes.");
          return;
        }

        await requestVendorApplicationChanges(
          selectedApplication._id,
          note.trim(),
          fields,
        );
      } else {
        return;
      }

      setVendorApplications((current) =>
        current.map((application) =>
          application._id === selectedApplication._id
            ? {
                ...application,
             status:
  type === "approve"
    ? "approved"
    : type === "reject"
      ? "rejected"
      : "changes_requested",
                rejectionReason: type === "reject" ? note.trim() : "",
                requestChangesNote:
                  type === "request_changes" ? note.trim() : "",
                requestedFields:
                  type === "request_changes"
                    ? requestedFields
                        .split(",")
                        .map((field) => field.trim())
                        .filter(Boolean)
                    : [],
              }
            : application,
        ),
      );


      setToast(
        type === "approve"
          ? "Vendor application approved successfully."
          : type === "reject"
            ? "Vendor application rejected."
            : "Changes requested successfully.",
      );

      setAction(null);
      setNote("");
      setRequestedFields("");
    } catch (error) {
      setToast(error.message || "Failed to update vendor application.");
    }
  }

  function applyVendorDecision(type) {
    if (!selectedVendor) return;
    if (type !== "approve" && !note.trim()) {
      setToast("Please enter a reason before continuing.");
      return;
    }
    if (type === "approve" && getBlockers(selectedVendor).length) {
      setToast("Approve is blocked. Clear the hard checks first.");
      return;
    }
    const now = stamp();
    const timeline = [...(selectedVendor.timeline || [])];
    if (type === "approve") {
      timeline.push({
        label: "Vendor approved by Admin",
        at: now,
        tone: "sage",
      });
      patchVendor(selectedVendor.vendorId, {
        workflowStage: "approved",
        status: "Active",
        approval: "Approved",
        kycStatus: "Verified",
        isNew: false,
        rejectionReason: "",
        requestNotes: "",
        requestedFields: [],
        updatedAt: now,
        timeline,
      });
      setToast("Vendor approved successfully.");
    } else if (type === "reject") {
      timeline.push({
        label: `Application rejected — ${note.trim()}`,
        at: now,
        tone: "maroon",
      });
      patchVendor(selectedVendor.vendorId, {
        workflowStage: "rejected",
        status: "Rejected",
        approval: "Rejected",
        rejectionReason: note.trim(),
        isNew: false,
        updatedAt: now,
        timeline,
      });
      setToast("Vendor rejected.");
    } else {
      timeline.push({
        label: `Changes requested — ${note.trim()}`,
        at: now,
        tone: "maroon",
      });
      patchVendor(selectedVendor.vendorId, {
        workflowStage: "request_changes",
        status: "Changes Requested",
        approval: "Pending",
        requestNotes: note.trim(),
        requestedFields: requestedFields
          .split(",")
          .map((field) => field.trim())
          .filter(Boolean),
        updatedAt: now,
        timeline,
      });
      setToast("Change request sent to vendor.");
    }
    setAction(null);
    setNote("");
    setRequestedFields("");
  }

  async function applyChangeDecision(type) {
    if (!selectedChange) return;

    if (type !== "approve" && !note.trim()) {
      setToast("Please enter a reason before continuing.");
      return;
    }

    const changeId = selectedChange.id || selectedChange._id;

    if (!changeId) {
      setToast("Profile change request ID is missing.");
      return;
    }

    try {
      let payload = {};

      if (type === "reject") {
        payload = {
          reason: note.trim(),
        };
      } else if (type === "request_changes") {
        payload = {
          reason: note.trim(),
          requestedFields: requestedFields
            .split(",")
            .map((field) => field.trim())
            .filter(Boolean),
        };

        if (!payload.requestedFields.length) {
          setToast("Please enter the fields requiring changes.");
          return;
        }
      }

      const apiAction = type === "request_changes" ? "request-changes" : type;

      await reviewAdminProfileChange(changeId, apiAction, payload);

      const now = stamp();

      if (type === "approve") {
        patchChange(changeId, {
          status: "approved",
          reviewedAt: now,
          reviewNote: "Approved by Admin",
        });

        setToast("Profile changes approved successfully.");
      } else if (type === "reject") {
        patchChange(changeId, {
          status: "rejected",
          reviewedAt: now,
          rejectionReason: note.trim(),
        });

        setToast("Profile change request rejected.");
      } else {
        patchChange(changeId, {
          status: "request_changes",
          reviewedAt: now,
          reviewNote: note.trim(),
          requestedFields: payload.requestedFields,
        });

        setToast("Change request sent to vendor.");
      }

      setAction(null);
      setNote("");
      setRequestedFields("");
    } catch (error) {
      console.error("Profile change review failed:", error);
      setToast(error.message || "Failed to process profile change request.");
    }
  }

  function reviewDocument(key, status) {
    if (!selectedVendor) return;
    const now = stamp();
    const documents = {
      ...(selectedVendor.documents || {}),
      [key]: {
        ...(selectedVendor.documents?.[key] || {}),
        status,
        reviewedAt: now,
      },
    };
    const kycReady = ["pan", "gst", "businessLicense"].every((docKey) => {
      const s = normalizeKycStatus(documents[docKey]?.status);
      return s === "Verified" || s === "N/A";
    });
    patchVendor(selectedVendor.vendorId, {
      documents,
      kycStatus: kycReady ? "Verified" : "Pending",
      updatedAt: now,
      timeline: [
        ...(selectedVendor.timeline || []),
        {
          label: `${DOC_LABELS[key]} marked ${docLabel(status)}`,
          at: now,
          tone: normalizeKycStatus(status) === "Verified" ? "sage" : "maroon",
        },
      ],
    });
    setToast(`${DOC_LABELS[key]} updated.`);
  }

  function toggleAccountStatus(vendor) {
    const now = stamp();
    const suspending = vendor.status !== "Suspended";
    patchVendor(vendor.vendorId, {
      status: suspending ? "Suspended" : "Active",
      updatedAt: now,
      suspensionReason: suspending ? "Suspended by Admin" : "",
      timeline: [
        ...(vendor.timeline || []),
        {
          label: suspending
            ? "Account suspended by Admin"
            : "Account reactivated by Admin",
          at: now,
          tone: suspending ? "maroon" : "sage",
        },
      ],
    });
    setToast(suspending ? "Vendor suspended." : "Vendor reactivated.");
  }

  function exportVendors() {
    const header = [
      "Vendor ID",
      "Public Vendor ID",
      "Business Name",
      "Owner",
      "Category",
      "City",
      "Phone",
      "Email",
      "Approval",
      "Account Status",
      "KYC",
    ];
    const rows = filteredVendors.map((vendor) => [
      reference(vendor),
      vendor.publicVendorId || "Not assigned",
      vendor.businessName,
      vendor.owner,
      vendor.category,
      vendor.city,
      vendor.phone,
      vendor.email,
      STAGE_LABELS[vendor.workflowStage] || vendor.workflowStage,
      vendor.status,
      normalizeKycStatus(vendor.kycStatus),
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = "harevent-vendors.csv";
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  }

  function renderKpi() {
    const cards = [
      [
        "New applications",
        counts.newApplications,
        Store,
        "is-maroon",
        "Awaiting first review",
      ],
      [
        "Vendor updates",
        counts.profileChanges + counts.changesRequested,
        Clipboard,
        "is-plum",
        "Profile edits and requested corrections",
      ],
      [
        "Resubmitted",
        counts.resubmitted,
        RotateCcw,
        "is-sage",
        "Ready for re-review",
      ],
      [
        "Approved",
        counts.approved,
        BadgeCheck,
        "is-sage",
        "Live vendor records",
      ],
      [
        "Suspended",
        counts.suspended,
        Pause,
        "is-stone",
        "Account access blocked",
      ],
    ];
    return (
      <section className="ad-kpi-grid vm-kpi-row">
        {cards.map(([label, value, Icon, tone, note]) => (
          <article className="ad-kpi" key={label}>
            <div className="ad-kpi-top">
              <p className="ad-kpi-label">{label}</p>
              <span className={`ad-kpi-icon ${tone}`}>
                <Icon size={18} />
              </span>
            </div>
            <p className="ad-kpi-value">{value}</p>
            <p className="ad-kpi-note">{note}</p>
          </article>
        ))}
      </section>
    );
  }

  function renderQueueTable() {
    return (
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div>
            <h2 className="ad-panel-title">Approval Center</h2>
            <p className="ad-panel-sub">
              New vendor applications and profile change requests that need
              admin action.
            </p>
          </div>
          <div className="ad-search">
            <Search size={15} color="#828D85" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search vendor, owner, ID..."
              aria-label="Search approval center"
            />
          </div>
        </div>
        <div className="ad-panel-head vm-filter-bar">
          <div className="ad-filters">
          {["All", "New application", "Profile change", "Resubmitted"].map(
  (filter) => (
    <button
      key={filter}
      type="button"
      className={`ad-filter ${queueFilter === filter ? "is-active" : ""}`}
      onClick={() => {
        setQueueFilter(filter);
        setQueueStatus("All");
      }}
    >
      {filter}
    </button>
  ),
)}
          </div>
          <div className="ad-review-filters">
        <select
  className="ad-filter"
  aria-label="Filter review status"
  value={queueStatus}
  onChange={(e) => {
    setQueueStatus(e.target.value);
    setQueueFilter("All");
  }}
>
  {[
    "All",
    "Pending review",
    "Under review",
    "Request Changes",
    "Rejected",
  ].map((status) => (
    <option key={status} value={status}>
      {status === "All" ? "All statuses" : status}
    </option>
  ))}
</select>
<AdminDateFilter range={dateRange} label="Submission date" compact />
          </div>
        </div>
        <AdminPagination
          items={filteredQueue}
          resetKey={JSON.stringify([query, queueFilter, queueStatus])}
        >
         {(pageItems) => {
  

  return (
           <div
  className="ad-table-wrap"
  style={{
    width: "100%",
    overflowX: "hidden",
  }}
>
<table
  className="ad-table ad-mobile-cards"
  style={{
    width: "100%",
    minWidth: "100%",
    tableLayout: "fixed",
  }}
>
  <colgroup>
    <col style={{ width: "5%" }} />
    <col style={{ width: "18%" }} />
    <col style={{ width: "16%" }} />
    <col style={{ width: "15%" }} />
    <col style={{ width: "14%" }} />
    <col style={{ width: "12%" }} />
    <col style={{ width: "20%" }} />
  </colgroup>

                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Submission type</th>
                    <th>Category</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="ad-empty">
                          {applicationsLoading
                            ? "Loading applications..."
                            : applicationsError
                              ? "Applications could not be loaded."
                              : "Nothing waiting for review."}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((item) => (
                      <tr key={item.key}>
                        <td data-label="Vendor">
                          <div className="ad-person-cell">
                            <div>
                              <p className="ad-vendor-name">
                                {item.businessName}
                              </p>
                              <p className="ad-vendor-meta">
                                {item.vendor
                                  ? reference(item.vendor)
                                  : item.reference}{" "}
                                · {item.owner}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td data-label="Submission type">
                          <span
                            className={`ad-badge ${item.type === "Profile change" ? "is-pending" : "is-neutral"}`}
                          >
                            {item.type}
                          </span>
                        </td>
                        <td data-label="Category">
                          {item.category}
                          <p className="ad-vendor-meta">{item.city}</p>
                        </td>
                        <td data-label="Submitted">
                          {fmtDate(item.submittedAt)}
                        </td>
             <td data-label="Status">
  <span
    className={`ad-badge ${stageTone(
      item.stage === "Approved"
        ? "approved"
        : item.stage === "Rejected"
          ? "rejected"
          : "pending"
    )}`}
  >
    {item.stage}
  </span>
</td>

<td data-label="Action">
  <button
    type="button"
    className="ad-btn ad-btn-ghost"
    style={{ whiteSpace: "nowrap" }}
    onClick={item.open}
  >
    <Eye size={14} /> Review
  </button>
</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
       );
}}
        </AdminPagination>
      </section>
    );
  }

  function renderAllVendors() {
    return (
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div>
            <h2 className="ad-panel-title">All Vendors</h2>
            <p className="ad-panel-sub">
              Master directory. Vendor ID is always read-only.
            </p>
          </div>
          <div className="ad-header-tools">
            <div className="ad-search">
              <Search size={15} color="#828D85" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, ID, phone..."
                aria-label="Search all vendors"
              />
            </div>
            <button
              type="button"
              className="ad-btn ad-btn-ghost"
              onClick={exportVendors}
            >
              Export CSV
            </button>
          </div>
        </div>
        <div className="ad-panel-head vm-filter-bar">
          <div className="ad-filters">
            <select
              className="ad-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Active">Active</option>
              <option value="Changes Requested">Changes requested</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
              <option value="Inactive">Inactive</option>
            </select>
            <select
              className="ad-filter"
              value={cityFilter}
              onChange={(event) => setCityFilter(event.target.value)}
              aria-label="Filter by city"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city === "All" ? "All cities" : city}
                </option>
              ))}
            </select>
            <select
              className="ad-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All categories" : category}
                </option>
              ))}
            </select>
            <select
              className="ad-filter"
              value={kycFilter}
              onChange={(event) => setKycFilter(event.target.value)}
              aria-label="Filter by KYC"
            >
              <option value="All">All KYC</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
              <option value="Missing">Missing</option>
            </select>
          </div>
               <AdminDateFilter range={dateRange} label="Registered" />
        </div>
        <AdminPagination
          items={filteredVendors}
    resetKey={JSON.stringify([
  query,
  statusFilter,
  cityFilter,
  categoryFilter,
  kycFilter,
  dateRange.period,
  dateRange.from,
  dateRange.to,
])}
        >
          {(pageItems) => (
            <div className="ad-table-wrap">
            <table
  className="ad-table ad-mobile-cards"
  style={{
    width: "100%",
    tableLayout: "fixed",
  }}
>
 <colgroup>
  <col style={{ width: "5%" }} />  
  <col style={{ width: "20%" }} /> 
  <col style={{ width: "15%" }} />  
  <col style={{ width: "16%" }} /> 
  <col style={{ width: "17%" }} />  
  <col style={{ width: "12%" }} />  
  <col style={{ width: "15%" }} />  
</colgroup>
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Verification</th>
                    <th>Account</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="ad-empty">No vendors found.</div>
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((vendor) => (
                      <tr key={vendor.vendorId}>
                        <td data-label="Vendor">
                          <div className="ad-person-cell">
                            <div>
                              <p className="ad-vendor-name">
                                {vendor.businessName}
                              </p>
                              <p className="ad-vendor-meta">
                                {reference(vendor)} · {vendor.owner}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td data-label="Category">{vendor.category}</td>
                        <td data-label="Location">{vendor.city}</td>
                        <td data-label="Verification">
                          <span
                            className={`ad-badge ${docTone(vendor.documents?.pan?.status)}`}
                          >
                            {docLabel(vendor.documents?.pan?.status)}
                          </span>
                        </td>
                        <td data-label="Account">
                          <span
                            className={`ad-badge ${vendor.status === "Active" ? "is-approved" : vendor.status === "Suspended" || vendor.status === "Rejected" ? "is-rejected" : "is-pending"}`}
                          >
                            {vendor.status}
                          </span>
                        </td>
                        <td data-label="Action">
                          <button
                            type="button"
                            className="ad-btn ad-btn-ghost"
                            onClick={() => openVendor(vendor.vendorId)}
                          >
                            <Eye size={14} /> View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </AdminPagination>
      </section>
    );
  }

  function renderDecisionSection(vendor) {
    const isApplication = Boolean(selectedApplication);

    const application = selectedApplication;

    const reviewData = isApplication
      ? {
          ...vendor,
          owner: application.ownerName || application.userId?.fullName,
          phone: application.contactPhone || application.userId?.phoneNumber,
          email: application.contactEmail || application.userId?.email,
          category:
            application.primaryCategoryId?.name || application.serviceCategory,
          about: application.description,
          documents: {
            ...application.documents,
            pan: {
              ...application.documents?.pan,
              status:
                application.documents?.pan?.status === "approved"
                  ? "verified"
                  : application.documents?.pan?.status,
            },
          },
          profilePhoto: application.profilePhoto?.publicId,
          services: (application.services || []).filter(
            (service) => service.showOnCustomerPage,
          ),
          mediaCount: application.portfolioMedia?.length || 0,
          brochureCount: application.brochures?.length || 0,
       requestNotes:
  application.requestChangesNote || application.rejectionReason || "",
requestedFields: application.requestedFields || [],
        }
      : vendor;

    const blockers = getBlockers(reviewData);

    const warnings = isApplication
      ? [
          ...(!reviewData.addressLine || !reviewData.pincode
            ? ["Full address / PIN code is incomplete."]
            : []),
          ...(!reviewData.profilePhoto ? ["Profile photo is missing."] : []),
          ...(reviewData.services.length < 2
            ? ["Fewer than 2 customer-facing services."]
            : []),
          ...(reviewData.mediaCount < 4
            ? ["Fewer than 4 portfolio photos."]
            : []),
          ...(reviewData.brochureCount < 1
            ? ["No brochure / rate card uploaded."]
            : []),
          ...(application.documents?.gst?.status === "not_submitted"
            ? ["GST certificate not submitted."]
            : []),
          ...(application.documents?.businessLicense?.status === "not_submitted"
            ? ["Trade licence / MSME not submitted."]
            : []),
        ]
      : getWarnings(vendor);

    const completion = getCompletion(reviewData);


    return (
      <div className="vm-section vm-decision">
        <div className="vm-section-head">
          <div>
            <p className="vm-section-kicker">Profile completeness</p>
            <h3>Decision checklist</h3>
            <p>Complete the required checks before approving this vendor.</p>
          </div>
          <span className="vm-progress-value">{completion.percent}%</span>
        </div>

        <div
          className="vm-progress-track"
          role="progressbar"
          aria-label="Application completeness"
          aria-valuenow={completion.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${completion.percent}%` }} />
        </div>

        <div className="vm-check-grid">
          <div className="vm-check-card">
            <h4>
              <ShieldCheck size={16} /> Required checks
            </h4>
            {blockers.length === 0 ? (
              <p className="vm-check-ok">
                <Check size={14} /> All required checks passed.
              </p>
            ) : (
              blockers.map((item) => (
                <p className="vm-check-bad" key={item}>
                  <AlertTriangle size={14} /> {item}
                </p>
              ))
            )}
          </div>

          <div className="vm-check-card">
            <h4>
              <ClipboardCheck size={16} /> Quality checks
            </h4>
            {warnings.length === 0 ? (
              <p className="vm-check-ok">
                <Check size={14} /> No quality warnings.
              </p>
            ) : (
              warnings.map((item) => (
                <p className="vm-check-warn" key={item}>
                  <AlertTriangle size={14} /> {item}
                </p>
              ))
            )}
          </div>
        </div>

        <div className="vm-review-tip">
          <ShieldCheck size={18} />
          <div>
            <strong>Verify documents</strong>
            <p>Uploaded documents need verification before approval.</p>
          </div>
          <button
            type="button"
            className="ad-btn ad-btn-ghost"
            onClick={() => setDrawerSection("documents")}
          >
            Documents
          </button>
        </div>

        <div className="vm-review-tip vm-profile-tip">
          <Store size={18} />
          <div>
            <strong>Business profile</strong>
            <p>
              {reviewData.owner} · {reviewData.category} · {reviewData.city}
            </p>
          </div>
          <button
            type="button"
            className="ad-btn ad-btn-ghost"
            onClick={() => setDrawerSection("profile")}
          >
            View profile
          </button>
        </div>

        {reviewData.requestNotes && (
          <div className="vm-request-note">
            <MessageSquare size={16} />
            <div>
              <strong>
                {isApplication
                  ? "Previous rejection reason"
                  : "Last change request"}
              </strong>
              <p>{reviewData.requestNotes}</p>
              {!isApplication &&
                Boolean(reviewData.requestedFields?.length) && (
                  <p className="ad-vendor-meta">
                    Fields: {reviewData.requestedFields.join(", ")}
                  </p>
                )}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderKeyValue(title, rows) {
    return (
      <div className="vm-section">
        <div className="vm-section-head">
          <div>
            <h3>{title}</h3>
          </div>
        </div>
        <div className="vm-kv-grid">
          {rows.map(([label, value]) => (
            <div className="vm-kv" key={label}>
              <span>{label}</span>
              <strong>{value || "—"}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderProfileSection(vendor) {
    const application = selectedApplication;
    const isApplication = Boolean(application);
    const profile = application || vendor;

    const owner = isApplication
      ? application.ownerName || application.userId?.fullName
      : profile.owner;

    const phone = isApplication
      ? application.contactPhone || application.userId?.phoneNumber
      : profile.phone;

    const email = isApplication
      ? application.contactEmail || application.userId?.email
      : profile.email;

    const services = isApplication
      ? application.services || []
      : profile.services || [];



    return (
      <>
        {renderKeyValue("Registration & identity", [
          [
            "Vendor ID",
            isApplication
              ? application.userId?.vendorId || application._id
              : reference(profile),
          ],
          ["Owner", owner],
          ["Phone", phone ? `${isApplication ? "" : "+91 "}${phone}` : ""],
          ["Email", email],
          [
            "Mobile verified",
            isApplication
              ? application.userId?.isPhoneVerified
                ? "Yes"
                : "No"
              : profile.mobileVerified
                ? "Yes"
                : "No",
          ],
          [
            "Submitted",
            fmtDate(
              isApplication
                ? application.submittedAt || application.createdAt
                : profile.submittedAt,
            ),
          ],
          ["Last updated", fmtDate(profile.updatedAt)],
        ])}

        {renderKeyValue("Business profile", [
          ["Business name", profile.businessName],
          [
            "Primary category",
            isApplication
              ? profile.primaryCategoryId?.name || profile.serviceCategory
              : profile.category,
          ],
        
[
  "Service type",
  isApplication
    ? profile.serviceCategory || "—"
    : [
        ...(profile.selectedCategories || []).flatMap((selection) =>
          (selection.serviceIds || []).map((service) =>
            typeof service === "object"
              ? service?.name
              : ""
          )
        ),
      ]
        .filter(Boolean)
        .filter((name, index, array) => array.indexOf(name) === index)
        .join(", ") || "—",
],
          [
            "Experience",
            profile.experienceYears ? `${profile.experienceYears}` : "",
          ],
          ["Starting price", fmtMoney(profile.startingPrice)],
          ["Response time", profile.typicalResponseTime],
          [
            "Service areas",
            (isApplication
              ? profile.serviceCities || []
              : profile.serviceAreas || []
            ).join(", "),
          ],
        ])}

        <div className="vm-section">
          <div className="vm-section-head">
            <div>
              <h3>About business</h3>
            </div>
          </div>
          <p className="vm-copy">
            {(isApplication ? profile.description : profile.about) ||
              "Not provided."}
          </p>
        </div>

        {renderKeyValue("Contact & address", [
          ["Business phone", phone],
          ["WhatsApp", profile.whatsapp],
          ["Website", profile.website],
          ["Instagram", profile.instagram],
          ["Facebook", profile.facebook],
          ["Address", profile.addressLine],
          ["City", profile.city],
          ["District", profile.district],
          ["State", profile.state],
          ["PIN code", profile.pincode],
          [
            "Full address",
            [
              profile.addressLine,
              profile.city,
              profile.district,
              profile.state,
              profile.pincode,
            ]
              .filter(Boolean)
              .join(", "),
          ],
        ])}

        <div className="vm-section">
          <div className="vm-section-head">
            <div>
              <h3>Services</h3>
              <p>Customer-facing services submitted by the vendor.</p>
            </div>
          </div>
          <div className="vm-chip-list">
            {services
              .filter((service) => service.showOnCustomerPage === true)
              .map((service, index) => (
                <span
                  className="ad-badge is-pending"
                  key={`${service.name}-${index}`}
                >
                  {service.name}
                </span>
              ))}
            {!services.some(
              (service) => service.showOnCustomerPage === true,
            ) && <span className="vm-copy">No services submitted.</span>}
          </div>
        </div>
      </>
    );
  }

  function renderDocumentsSection(vendor) {
    const isApplication = Boolean(selectedApplication);

    const documents = vendor.documents || {};

    const panStatus = String(documents.pan?.status || "")
      .trim()
      .toLowerCase();

    const kycStatus = isApplication
      ? ["approved", "verified"].includes(panStatus)
        ? "Verified"
        : panStatus === "rejected"
          ? "Rejected"
          : documents.pan?.publicId ||
              documents.pan?.secureUrl ||
              documents.pan?.url ||
              ["uploaded", "pending", "submitted", "under_review"].includes(
                panStatus,
              )
            ? "Pending"
            : "Missing"
      : normalizeKycStatus(vendor.kycStatus);

    return (
      <div className="vm-section">
        <div className="vm-section-head">
          <div>
            <h3>KYC & documents</h3>
            <p>
              Review each document separately. Uploaded does not mean verified.
            </p>
          </div>
          <span
            className={`ad-badge ${
              kycStatus === "Verified"
                ? "is-approved"
                : kycStatus === "Missing" || kycStatus === "Rejected"
                  ? "is-rejected"
                  : "is-pending"
            }`}
          >
            {kycStatus}
          </span>
        </div>

        <div className="vm-doc-grid">
          {Object.keys(DOC_LABELS).map((key) => {
            const doc = documents[key] || {};
            const [ink, bg] = DOC_COLORS[key] || ["#621421", "#f8f2f2"];

            const fileName = isApplication ? doc.originalName : doc.file;

            const hasFile = isApplication
              ? Boolean(doc.publicId)
              : Boolean(doc.file);

            const displayStatus = isApplication
              ? doc.status === "approved"
                ? "verified"
                : doc.status || "not_submitted"
              : doc.status;

            return (
              <div className="vm-doc-card" key={key}>
                <div className="vm-doc-head">
                  <FileText size={18} />
                  <strong>{DOC_LABELS[key]}</strong>
                </div>

                <p className="ad-vendor-meta">
                  {key === "pan" ? "Mandatory" : "Optional"}
                </p>

                <span className={`ad-badge ${docTone(displayStatus)}`}>
                  {isApplication
                    ? doc.status === "approved"
                      ? "Approved"
                      : doc.status === "rejected"
                        ? "Rejected"
                        : doc.status === "pending"
                          ? "Pending review"
                          : "Not submitted"
                    : docLabel(doc.status)}
                </span>

                <p className="vm-doc-file">{fileName || "No file uploaded"}</p>

                {doc.uploadedAt && (
                  <p className="ad-vendor-meta">
                    Uploaded {fmtDate(doc.uploadedAt)}
                  </p>
                )}

                {isApplication && doc.rejectionReason && (
                  <p className="ad-vendor-meta">
                    Reason: {doc.rejectionReason}
                  </p>
                )}

                <div className="ad-actions vm-doc-actions">
                  <button
                    type="button"
                    className="ad-btn ad-btn-ghost"
                    onClick={() =>
                      isApplication
                        ? viewApplicationDocument(selectedApplication._id, key)
                        : viewDocument(vendor, key)
                    }
                    disabled={!hasFile}
                    style={
                      hasFile
                        ? {
                            background: bg,
                            color: ink,
                            borderColor: "transparent",
                          }
                        : undefined
                    }
                  >
                    <Eye size={13} /> View
                  </button>

                  <button
                    type="button"
                    className="ad-btn ad-btn-approve"
                    onClick={() =>
                      isApplication
                        ? reviewApplicationDocument(
                            selectedApplication._id,
                            key,
                            "approved",
                          )
                        : reviewDocument(key, "verified")
                    }
                    disabled={
                      !hasFile ||
                      (isApplication
                        ? doc.status === "approved"
                        : doc.status === "verified")
                    }
                  >
                    <Check size={13} /> Verify
                  </button>

                  <button
                    type="button"
                    className="ad-btn ad-btn-reject"
                    onClick={() =>
                      isApplication
                        ? reviewApplicationDocument(
                            selectedApplication._id,
                            key,
                            "rejected",
                          )
                        : reviewDocument(key, "rejected")
                    }
                    disabled={
                      !hasFile || (isApplication && doc.status === "rejected")
                    }
                  >
                    <X size={13} /> Reject
                  </button>

                  {!isApplication && (
                    <button
                      type="button"
                      className="ad-btn ad-btn-ghost"
                      onClick={() => reviewDocument(key, "not_applicable")}
                    >
                      N/A
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderMediaSection(vendor) {
   

    
    const mediaItems = (vendor.media || []).length
      ? vendor.media
      : Array.from({ length: Number(vendor.mediaCount || 0) }, (_, i) => ({
          name: `Portfolio ${i + 1}`,
          url: makeDocumentPreview(
            `portfolio-${i + 1}.jpg`,
            `${vendor.businessName} — Portfolio photo ${i + 1}`,
          ),
        }));
   
    const brochureItems = (vendor.brochures || []).map((item) => {
      if (typeof item === "string") {
        return { name: item, file: `${item}.pdf`, url: "", _id: "" };
      }

      return {
        ...item,
        _id: String(item._id || item.id || ""),
        name: item.title || item.originalName || item.name || "PDF brochure",
        file: item.originalName || item.file || "PDF brochure",
        url: item.secureUrl || item.url || "",
      };
    });
    const profilePhoto =
      vendor.profilePhotoUrl ||
      (vendor.profilePhoto
        ? makeDocumentPreview(
            "profile-photo.jpg",
            `${vendor.businessName} — Profile photo`,
          )
        : "");
    return (
      <>
        <div className="vm-section">
          <div className="vm-section-head">
            <div>
              <h3>Packages</h3>
            </div>
          </div>
          {packagesForVendor(vendor).length ? (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {packagesForVendor(vendor).map((pkg) => (
                    <tr key={pkg.name}>
                      <td>{pkg.name}</td>
                      <td>{fmtMoney(pkg.price)}</td>
                      <td>
                        <span
                          className={`ad-badge ${pkg.status === "Published" ? "is-approved" : "is-pending"}`}
                        >
                          {pkg.published ? "Published" : "Draft"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="vm-copy">No packages created.</p>
          )}
        </div>
        <div className="vm-section">
          <div className="vm-section-head">
            <div>
              <h3>Media & brochures</h3>
              <p>Review actual uploaded photos and files before approval.</p>
            </div>
          </div>
          <div className="vm-media-grid">
            <div>
              <Image size={18} />
              <strong>{mediaItems.length}</strong>
              <span>Portfolio items</span>
            </div>
            <div>
              <Image size={18} />
              <strong>{profilePhoto ? 1 : 0}</strong>
              <span>Profile photo</span>
            </div>
            <div>
              <FileText size={18} />
              <strong>
                {brochureItems.length || vendor.brochureCount || 0}
              </strong>
              <span>Brochures</span>
            </div>
          </div>
          {profilePhoto && (
            <div style={{ marginTop: 14 }}>
              <p
                className="ad-vendor-meta"
                style={{ margin: "0 0 8px", fontWeight: 600, color: "#2c0b1e" }}
              >
                Profile photo
              </p>
              <button
                type="button"
                className="vm-photo-card"
                style={{ width: 160 }}
                onClick={() =>
                  setPreviewDoc({
                    title: "Profile photo",
                    file: "profile-photo.jpg",
                    status: "uploaded",
                    uploadedAt: vendor.updatedAt,
                    vendor: vendor.businessName,
                    url: profilePhoto,
                  })
                }
              >
                <img
                  src={profilePhoto}
                  alt={`${vendor.businessName} profile`}
                  style={{ aspectRatio: "1 / 1" }}
                />
                <span>Profile photo</span>
              </button>
            </div>
          )}
          {mediaItems.length > 0 ? (
            <div className="vm-photo-grid">
              {mediaItems.map((item, index) => (
                <button
                  key={`${item.name}-${index}`}
                  type="button"
                  className="vm-photo-card"
                  onClick={() =>
                    setPreviewDoc({
                      title: item.name || `Portfolio ${index + 1}`,
                      file: item.file || `${item.name || "portfolio"}.jpg`,
                      status: "uploaded",
                      uploadedAt: item.uploadedAt || vendor.updatedAt,
                      vendor: vendor.businessName,
                      url:
                        item.url ||
                        makeDocumentPreview(
                          item.name,
                          `${vendor.businessName} — ${item.name}`,
                        ),
                    })
                  }
                >
                  {/\.(mp4|webm|ogg)(?:$|[?#])/i.test(
                    item.url || item.file || item.name || "",
                  ) ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      style={{
                        width: "100%",
                        aspectRatio: "4 / 3",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <img
                      src={
                        item.url ||
                        makeDocumentPreview(
                          item.name,
                          `${vendor.businessName} — ${item.name}`,
                        )
                      }
                      alt={item.name || `Portfolio ${index + 1}`}
                    />
                  )}
                  <span>{item.name || `Photo ${index + 1}`}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="vm-copy">No portfolio photos uploaded.</p>
          )}
          <div className="vm-chip-list" style={{ marginTop: 12 }}>
            {brochureItems.map((item, index) => (
              <div className="vm-doc-card" key={item._id || item.name || index}>
                <div className="vm-doc-head">
                  <FileText size={18} />
                  <strong>{item.name || item.file}</strong>
                </div>

                <p className="ad-vendor-meta">{item.file || "PDF brochure"}</p>

                <div className="ad-actions vm-doc-actions">
                  <button
                    type="button"
                    className="ad-btn ad-btn-ghost"
                    aria-label="View brochure"
                    title="View brochure"
                    disabled={!selectedApplication?._id || !item._id}
                    onClick={(event) => {
                      event.stopPropagation();
                      openBrochure(selectedApplication?._id, item._id);
                    }}
                  >
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            ))}

            {!brochureItems.length && (
              <span className="vm-copy">No brochures uploaded.</span>
            )}
          </div>
        </div>
      </>
    );
  }

function renderAuditSection(vendor) {
  const isApplication = Boolean(selectedApplication);
  const application = selectedApplication;

  const reviewData = isApplication
    ? {
        ...vendor,
        requestNotes:
          application.requestChangesNote ||
          application.rejectionReason ||
          "",
        requestedFields: application.requestedFields || [],
      }
    : vendor;

  return (
    <div className="vm-section">
      <div className="vm-section-head">
        <div>
          <h3>Audit trail</h3>
          <p>Latest review activity for this vendor.</p>
        </div>
      </div>

      <ul className="vm-timeline">
        {(vendor.timeline || []).map((entry, index) => (
          <li key={`${entry.at}-${index}`}>
            <span
              className={`ad-activity-dot ${
                entry.tone === "maroon"
                  ? "is-maroon"
                  : entry.tone === "plum"
                    ? "is-plum"
                    : ""
              }`}
            />
            <div>
              <p className="ad-activity-text">{entry.label}</p>
              <p className="ad-activity-time">{entry.at}</p>
            </div>
          </li>
        ))}

        {!vendor.timeline?.length && (
          <li>
            <span className="ad-activity-dot" />
            <div>
              <p className="ad-activity-text">
                No review activity recorded.
              </p>
            </div>
          </li>
        )}
      </ul>

      {reviewData.requestNotes && (
        <div className="vm-request-note">
          <MessageSquare size={16} />
          <div>
            <strong>
              {isApplication
                ? application.status === "resubmitted"
                  ? "Previous change request"
                  : application.status === "changes_requested"
                    ? "Change request"
                    : "Previous rejection reason"
                : "Last change request"}
            </strong>

            <p>{reviewData.requestNotes}</p>

            {Boolean(reviewData.requestedFields?.length) && (
              <p className="ad-vendor-meta">
                Requested fields: {reviewData.requestedFields.join(", ")}
              </p>
            )}
          </div>
        </div>
      )}

      {vendor.suspensionReason && (
        <div className="vm-request-note">
          <Pause size={16} />
          <div>
            <strong>Account note</strong>
            <p>{vendor.suspensionReason}</p>
          </div>
        </div>
      )}
    </div>
  );
}

  function renderLocationWise() {
const rows = (locationStats?.locations || []).map((location) => {
  const profileChangeRequests = (profileChanges || []).filter((change) => {
    if (change.status !== "pending") return false;

    const requestCity = String(
      change.currentAddressCity || "",
    ).trim().toLowerCase();

    const requestState = String(
      change.currentState || "",
    ).trim().toLowerCase();

    return (
      requestCity === String(location.city || "").trim().toLowerCase() &&
      requestState === String(location.state || "").trim().toLowerCase()
    );
  });

  return {
    city: location.city,
    state: location.state,
    total: location.totalRegisteredVendors,
    active: location.activeVendors,
    pending:
      Number(location.pendingApprovalVendors || 0) +
      profileChangeRequests.length,
    suspended: location.suspendedVendors,
    paid: location.paidVendors,
    free: location.freeVendors,
    expired: location.expiredSubscriptionVendors,
  };
});


    return (
      <>
        <section className="ad-kpi-grid">
          {[
            [
              "Cities covered",
              rows.length,
              MapPin,
              "is-plum",
              "Cities with registered vendors",
            ],
            [
              "Active vendors",
              rows.reduce((sum, row) => sum + row.active, 0),
              Store,
              "is-sage",
              "Live active vendor accounts",
            ],
            [
              "Pending vendors",
              rows.reduce((sum, row) => sum + row.pending, 0),
              Clipboard,
              "is-maroon",
              "Waiting for admin review",
            ],
          ].map(([label, value, Icon, tone, note]) => (
            <article className="ad-kpi" key={label}>
              <div className="ad-kpi-top">
                <p className="ad-kpi-label">{label}</p>
                <span className={`ad-kpi-icon ${tone}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p className="ad-kpi-value">{value}</p>
              <p className="ad-kpi-note">{note}</p>
            </article>
          ))}
        </section>
        <section className="ad-panel">
          <div className="ad-panel-head">
            <div>
              <h2 className="ad-panel-title">Location Wise Data</h2>
              <p className="ad-panel-sub">
                Vendor counts and account status by city.
              </p>
            </div>
          </div>
          <AdminPagination items={rows}>{(pageItems) => (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>City</th>
                  <th>Total Vendors</th>
                  <th>Active</th>
                  <th>Pending</th>
                  <th>Suspended</th>
                </tr>
              </thead>
              <tbody>
  {rows.length > 0 ? (
    pageItems.map((row) => (
      <tr key={`${row.city}-${row.state}`}>
        <td>{row.city}</td>
        <td>{row.total}</td>
        <td>{row.active}</td>
        <td>{row.pending}</td>
        <td>{row.suspended}</td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan={5} style={{ textAlign: "center" }}>
        No location data available.
      </td>
    </tr>
  )}
</tbody>
           
            </table>
          </div>
             )}</AdminPagination>
        </section>
      </>
    );
  }

function renderChangeDrawer(change) {
  const vendor = vendors.find(
    (item) => item.vendorId === change.vendorId
  );

  return (
    <>
      <div className="vm-drawer-head">
        <div className="vm-drawer-title">
          <div>
            <p className="ad-page-eyebrow">
              Profile change · {vendor?.vendorId || change.vendorId || "—"}
            </p>

            <h2>{change.businessName}</h2>

            <p>
              {change.owner} · Submitted {fmtDate(change.submittedAt)}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="ad-icon-btn"
          onClick={closeDrawer}
          aria-label="Close review panel"
        >
          <X size={18} />
        </button>
        </div>
        {toast && (
          <div className="vm-toast">
            <Check size={14} /> {toast}
            <button
              type="button"
              onClick={() => setToast("")}
              aria-label="Dismiss message"
            >
              <X size={13} />
            </button>
          </div>
        )}
        <div className="vm-drawer-body">
          <div className="vm-section">
            <div className="vm-section-head">
              <div>
                <h3>Approved value vs proposed value</h3>
                <p>Approve applies only the fields shown below.</p>
              </div>
              <span className={`ad-badge ${stageTone(change.status)}`}>
                {STAGE_LABELS[change.status] || change.status}
              </span>
            </div>
            <div className="ad-table-wrap">
              <table className="ad-table">
        
                <tbody>
                  {Object.entries(change.changes || {}).map(
                    ([field, value]) => (
                      <tr key={field}>
                        <td>
                          <strong>{getChangeLabel(field)}</strong>
                        </td>
                        <td>
                          {field === "brochures" ? (
                            Array.isArray(change?.currentBrochures) &&
                            change.currentBrochures.length > 0 ? (
                              change.currentBrochures.map((brochure, index) => (
                                <div
                                  key={brochure.publicId || index}
                                  style={{ marginBottom: "12px" }}
                                >
                                  <strong>
                                    {brochure.title || "Untitled brochure"}
                                  </strong>

                                  <p>
                                    {brochure.originalName || "PDF document"}
                                  </p>

                                  {brochure.secureUrl && (
                                    <a
                                      href={brochure.secureUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      View current PDF ↗
                                    </a>
                                  )}
                                </div>
                              ))
                            ) : (
                              <span>No brochures</span>
                            )
                          ) : field === "portfolioMedia" ? (
                            Array.isArray(change?.currentPortfolioMedia) &&
                            change.currentPortfolioMedia.length > 0 ? (
                              change.currentPortfolioMedia.map(
                                (media, index) => (
                                  <div
                                    key={media.publicId || index}
                                    style={{ marginBottom: "12px" }}
                                  >
                                    {media.resourceType === "video" ? (
                                      <video
                                        src={media.secureUrl}
                                        controls
                                        style={{
                                          width: "140px",
                                          maxHeight: "100px",
                                          borderRadius: "8px",
                                        }}
                                      />
                                    ) : (
                                      <img
                                        src={media.secureUrl}
                                        alt={
                                          media.originalName ||
                                          "Portfolio media"
                                        }
                                        style={{
                                          width: "120px",
                                          height: "90px",
                                          objectFit: "cover",
                                          borderRadius: "8px",
                                        }}
                                      />
                                    )}

                                    <p>
                                      {media.originalName || "Portfolio media"}
                                    </p>

                                    <a
                                      href={media.secureUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      View current media ↗
                                    </a>
                                  </div>
                                ),
                              )
                            ) : (
                              <span>No portfolio media</span>
                            )
                          ) : field === "profilePhoto" ? (
                            change?.currentProfilePhoto?.secureUrl ? (
                              <div style={{ marginBottom: "12px" }}>
                                <img
                                  src={change.currentProfilePhoto.secureUrl}
                                  alt="Current profile photo"
                                  style={{
                                    width: "100px",
                                    height: "100px",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                  }}
                                />
                                <p>Current profile photo</p>
                                <a
                                  href={change.currentProfilePhoto.secureUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  View current photo ↗
                                </a>
                              </div>
                            ) : (
                              <span>No profile photo</span>
                            )
                          ) : field === "businessName" ? (
                            change.currentBusinessName || "—"
                          ) : field === "ownerName" ? (
                            change.currentOwnerName || "—"
                          ) : field === "startingPrice" ? (
                            change.currentStartingPrice != null ? (
                              fmtMoney(change.currentStartingPrice)
                            ) : (
                              "—"
                            )
                          ) : field === "experienceYears" ? (
                            change.currentExperienceYears || "—"
                          ) : field === "addressLine" ? (
                            change.currentAddressLine || "—"
                          ) : field === "addressCity" ? (
                            change.currentAddressCity || "—"
                          ) : field === "district" ? (
                            change.currentDistrict || "—"
                          ) : field === "state" ? (
                            change.currentState || "—"
                          ) : field === "pincode" ? (
                            change.currentPincode || "—"
                          ) : field === "whatsapp" ? (
                            change.currentWhatsapp || "—"
                          ) : field === "cities" ? (
                            Array.isArray(change.currentCities) &&
                            change.currentCities.length > 0 ? (
                              change.currentCities.join(", ")
                            ) : (
                              "—"
                            )
                          ) : (
                            String(getCurrentValue(vendor || {}, field) ?? "—")
                          )}
                        </td>
                        <td>
                          {field === "brochures" ? (
                            (() => {
                              const current = change?.currentBrochures || [];
                              const proposed = Array.isArray(value)
                                ? value
                                : [];

                              const currentIds = current.map(
                                (item) => item.publicId,
                              );
                              const proposedIds = proposed.map(
                                (item) => item.publicId,
                              );

                              const uploaded = proposed.filter(
                                (item) => !currentIds.includes(item.publicId),
                              );

                              const deleted = current.filter(
                                (item) => !proposedIds.includes(item.publicId),
                              );

                              return (
                                <div>
                                  {uploaded.map((brochure, index) => (
                                    <div
                                      key={brochure.publicId || index}
                                      style={{ marginBottom: "14px" }}
                                    >
                                      <strong style={{ color: "#15803d" }}>
                                        Uploaded PDF
                                      </strong>
                                      <p>
                                        {brochure.title || "Untitled brochure"}
                                      </p>
                                      <p>
                                        {brochure.originalName ||
                                          "PDF document"}
                                      </p>

                                      {brochure.size > 0 && (
                                        <p>
                                          {(
                                            brochure.size /
                                            (1024 * 1024)
                                          ).toFixed(2)}{" "}
                                          MB
                                        </p>
                                      )}

                                      {brochure.secureUrl && (
                                        <a
                                          href={brochure.secureUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                        >
                                          View uploaded PDF ↗
                                        </a>
                                      )}
                                    </div>
                                  ))}

                                  {deleted.map((brochure, index) => (
                                    <div
                                      key={brochure.publicId || index}
                                      style={{ marginBottom: "14px" }}
                                    >
                                      <strong style={{ color: "#dc2626" }}>
                                        Deleted PDF
                                      </strong>
                                      <p>
                                        {brochure.title || "Untitled brochure"}
                                      </p>
                                      <p>
                                        {brochure.originalName ||
                                          "PDF document"}
                                      </p>
                                    </div>
                                  ))}

                                  {uploaded.length === 0 &&
                                    deleted.length === 0 && (
                                      <span>No brochure changes</span>
                                    )}
                                </div>
                              );
                            })()
                          ) : field === "portfolioMedia" ? (
                            (() => {
                              const current =
                                change?.currentPortfolioMedia || [];
                              const proposed = Array.isArray(value)
                                ? value
                                : [];

                              const currentIds = current.map(
                                (item) => item.publicId,
                              );
                              const proposedIds = proposed.map(
                                (item) => item.publicId,
                              );

                              const uploaded = proposed.filter(
                                (item) => !currentIds.includes(item.publicId),
                              );

                              const deleted = current.filter(
                                (item) => !proposedIds.includes(item.publicId),
                              );

                              const renderMedia = (media, index, status) => (
                                <div
                                  key={media.publicId || index}
                                  style={{
                                    marginBottom: "14px",
                                    padding: "10px",
                                    border: "1px solid #ddd",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <strong
                                    style={{
                                      color:
                                        status === "Uploaded"
                                          ? "#15803d"
                                          : "#dc2626",
                                    }}
                                  >
                                    {status}{" "}
                                    {media.resourceType === "video"
                                      ? "Video"
                                      : "Image"}
                                  </strong>

                                  <p>
                                    {media.originalName || "Portfolio media"}
                                  </p>

                                  {media.secureUrl && (
                                    <>
                                      {media.resourceType === "video" ? (
                                        <video
                                          src={media.secureUrl}
                                          controls
                                          style={{
                                            width: "180px",
                                            maxHeight: "120px",
                                          }}
                                        />
                                      ) : (
                                        <img
                                          src={media.secureUrl}
                                          alt={
                                            media.originalName ||
                                            "Portfolio media"
                                          }
                                          style={{
                                            width: "140px",
                                            height: "100px",
                                            objectFit: "cover",
                                          }}
                                        />
                                      )}

                                      <p>
                                        <a
                                          href={media.secureUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                        >
                                          View {status.toLowerCase()} media ↗
                                        </a>
                                      </p>
                                    </>
                                  )}
                                </div>
                              );

                              return (
                                <div>
                                  {uploaded.map((media, index) =>
                                    renderMedia(media, index, "Uploaded"),
                                  )}

                                  {deleted.map((media, index) =>
                                    renderMedia(media, index, "Deleted"),
                                  )}

                                  {uploaded.length === 0 &&
                                    deleted.length === 0 && (
                                      <span>No portfolio changes</span>
                                    )}
                                </div>
                              );
                            })()
                          ) : field === "profilePhoto" ? (
                            value?.secureUrl ? (
                              <div>
                                <img
                                  src={value.secureUrl}
                                  alt="Proposed business profile"
                                  style={{
                                    width: "90px",
                                    height: "90px",
                                    objectFit: "cover",
                                    borderRadius: "10px",
                                    border: "1px solid #ddd",
                                  }}
                                />
                                <p>
                                  <strong>New profile photo proposed</strong>
                                </p>
                              </div>
                            ) : (
                              <div>
                                {change?.currentProfilePhoto?.secureUrl && (
                                  <img
                                    src={change.currentProfilePhoto.secureUrl}
                                    alt="Photo requested for removal"
                                    style={{
                                      width: "90px",
                                      height: "90px",
                                      objectFit: "cover",
                                      borderRadius: "10px",
                                      border: "1px solid #ddd",
                                    }}
                                  />
                                )}
                                <p>
                                  <strong>Photo removal requested</strong>
                                </p>
                              </div>
                            )
                          ) : (
                            <strong style={{ color: "#621421" }}>
                              {field === "startingPrice"
                                ? fmtMoney(value)
                                : Array.isArray(value)
                                  ? value.join(", ")
                                  : String(value ?? "—")}
                            </strong>
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {vendor &&
            renderKeyValue("Linked vendor", [
              ["Vendor ID", reference(vendor)],
              ["Category", vendor.category],
              ["City", vendor.city],
              ["KYC", normalizeKycStatus(vendor.kycStatus)],
            ])}
          {change.rejectionReason && (
            <div className="vm-request-note">
              <AlertTriangle size={16} />
              <div>
                <strong>Last decision note</strong>
                <p>{change.rejectionReason}</p>
              </div>
            </div>
          )}
        </div>
        <div className="vm-drawer-foot">
          <button
            type="button"
            className="ad-btn ad-btn-approve"
            onClick={() => setAction("approve")}
          >
            <Check size={14} /> Approve changes
          </button>
          <button
            type="button"
            className="ad-btn ad-btn-reject"
            onClick={() => setAction("reject")}
          >
            <X size={14} /> Reject
          </button>
          <button
            type="button"
            className="ad-btn ad-btn-warning"
            onClick={() => setAction("request_changes")}
          >
            <MessageSquare size={14} /> Request Changes
          </button>
        </div>
      </>
    );
  }

  async function reviewApplicationDocument(
    applicationId,
    documentType,
    status,
  ) {
    try {
      await reviewVendorApplicationDocument(
        applicationId,
        documentType,
        status,
        "",
      );

      setVendorApplications((current) =>
        current.map((application) =>
          application._id === applicationId
            ? {
                ...application,
                documents: {
                  ...application.documents,
                  [documentType]: {
                    ...application.documents?.[documentType],
                    status,
                    rejectionReason: "",
                  },
                },
              }
            : application,
        ),
      );

      setToast(
        `${documentType.toUpperCase()} document ${status} successfully.`,
      );
    } catch (error) {
      setToast(error.message || "Document review failed.");
    }
  }
  async function viewApplicationDocument(applicationId, documentType) {
    const openedWindow = window.open("about:blank", "_blank");

    if (!openedWindow) {
      setToast("Please allow pop-ups to view this document.");
      return;
    }

    try {
      openedWindow.opener = null;
      setToast("");

      const endpoint = `/admin/vendors/${applicationId}/documents/${documentType}/view`;
      const blob = await adminApiRequestBlob(endpoint);
      const documentUrl = URL.createObjectURL(blob);

      openedWindow.location.href = documentUrl;

      openedWindow.addEventListener(
        "beforeunload",
        () => URL.revokeObjectURL(documentUrl),
        { once: true },
      );
    } catch (error) {
      openedWindow.close();
      setToast(error.message || "Unable to open document.");
    }
  }
  function renderApplicationDrawer(application) {

    const documents = [
      ["PAN Document", application.documents?.pan],
      ["GST Document", application.documents?.gst],
      ["Business License", application.documents?.businessLicense],
    ];

const statusLabel = {
  draft: "Draft",
  pending: "Pending review",
  under_review: "Under review",
  resubmitted: "Resubmitted",
  changes_requested: "Changes requested",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
};

    return (
      <div className="vm-drawer-wrap">
        <div
          className="vm-drawer-backdrop"
          onClick={closeDrawer}
          aria-hidden="true"
        />

        <aside
          className="vm-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Vendor application review"
        >
          <div className="vm-drawer-head">
            <div className="vm-drawer-title">
              <div>
                <p className="ad-page-eyebrow">
                  Vendor application ·{" "}
                  {application.userId?.vendorId || application._id}{" "}
                </p>
                <h2>{application.businessName}</h2>
                <p>
                  {application.ownerName || application.userId?.fullName || "—"}
                  {" · "}
                  {application.city || "—"}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="ad-icon-btn"
              onClick={closeDrawer}
              aria-label="Close review panel"
            >
              <X size={18} />
            </button>
          </div>
          {toast && (
            <div className="vm-toast" role="status">
              {toast}
            </div>
          )}
          <div className="vm-id-strip vm-review-strip">
            <div>
              <span>Application status</span>
              <span className="ad-badge is-pending">
                {statusLabel[application.status] || application.status}
              </span>
            </div>

            <div>
              <span>Category</span>
              <strong>
                {application.primaryCategoryId?.name ||
                  application.serviceCategory ||
                  "—"}
              </strong>
            </div>

            <div>
              <span>Submitted</span>
              <strong>{fmtDate(application.submittedAt)}</strong>
            </div>
          </div>

          {application.status === "resubmitted" && application.requestChangesNote && (
  <div className="vm-request-note">
    <MessageSquare size={16} />
    <div>
      <strong>Previous change request</strong>
      <p>{application.requestChangesNote}</p>

      {application.requestedFields?.length > 0 && (
        <p>
          Requested fields: {application.requestedFields.join(", ")}
        </p>
      )}
    </div>
  </div>
)}

          <div className="vm-drawer-body">
            <section className="ad-panel">
              <h3 className="ad-panel-title">Business Information</h3>

              <p>
                <strong>Business:</strong> {application.businessName || "—"}
              </p>
              <p>
                <strong>Owner:</strong> {application.ownerName || "—"}
              </p>
              <p>
                <strong>Service category:</strong>{" "}
                {application.serviceCategory || "—"}
              </p>
              <p>
                <strong>Phone:</strong>{" "}
                {application.contactPhone ||
                  application.userId?.phoneNumber ||
                  "—"}
              </p>
              <p>
                <strong>Email:</strong>{" "}
                {application.contactEmail || application.userId?.email || "—"}
              </p>
              <p>
                <strong>WhatsApp:</strong> {application.whatsapp || "—"}
              </p>
              <p>
                <strong>Website:</strong> {application.website || "—"}
              </p>
              <p>
                <strong>Address:</strong> {application.addressLine || "—"}
              </p>
              <p>
                <strong>City:</strong> {application.city || "—"}
              </p>
              <p>
                <strong>District:</strong> {application.district || "—"}
              </p>
              <p>
                <strong>State:</strong> {application.state || "—"}
              </p>
              <p>
                <strong>Pincode:</strong> {application.pincode || "—"}
              </p>
              <p>
                <strong>Starting price:</strong>{" "}
                {application.startingPrice ?? "—"}
              </p>
              <p>
                <strong>Experience:</strong>{" "}
                {application.experienceYears ?? "—"} years
              </p>
              <p>
                <strong>Description:</strong> {application.description || "—"}
              </p>
            </section>

            <section className="ad-panel">
              <h3 className="ad-panel-title">Documents</h3>

              {documents.map(([label, document]) => {
                const documentType =
                  label === "Business License"
                    ? "businessLicense"
                    : label.toLowerCase().split(" ")[0];

                return (
                  <div key={label} className="vm-id-strip">
                    <div>
                      <strong>{label}</strong>
                      <span>{document?.originalName || "Not uploaded"}</span>
                      {document?.rejectionReason && (
                        <p className="ad-vendor-meta">
                          Reason: {document.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="ad-filters">
                      {document?.publicId && (
                        <button
                          type="button"
                          className="ad-btn ad-btn-ghost"
                          onClick={() =>
                            viewApplicationDocument(
                              application._id,
                              documentType,
                            )
                          }
                        >
                          <Eye size={14} /> View
                        </button>
                      )}
                      <span
                        className={`ad-badge ${
                          document?.status === "approved"
                            ? "is-approved"
                            : document?.status === "rejected"
                              ? "is-rejected"
                              : "is-pending"
                        }`}
                      >
                        {document?.status || "Not submitted"}
                      </span>

                      {document?.publicId && document.status !== "approved" && (
                        <button
                          type="button"
                          className="ad-btn ad-btn-approve"
                          onClick={() =>
                            reviewApplicationDocument(
                              application._id,
                              documentType,
                              "approved",
                            )
                          }
                        >
                          Approve
                        </button>
                      )}

                      {document?.publicId && document.status !== "rejected" && (
                        <button
                          type="button"
                          className="ad-btn ad-btn-reject"
                          onClick={() =>
                            reviewApplicationDocument(
                              application._id,
                              documentType,
                              "rejected",
                            )
                          }
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="ad-panel">
              <h3 className="ad-panel-title">Services</h3>

              {application.services?.length ? (
                application.services.map((service, index) => (
                  <p key={service.id || index}>
                    {service.name || "Unnamed service"}
                  </p>
                ))
              ) : (
                <p>No services submitted.</p>
              )}
            </section>

            {application.rejectionReason && (
              <section className="ad-panel">
                <h3 className="ad-panel-title">Previous Rejection Reason</h3>
                <p>{application.rejectionReason}</p>
              </section>
            )}
          </div>

          <div className="vm-drawer-foot">
            <button
              type="button"
              className="ad-btn ad-btn-reject"
              onClick={() => setAction("reject")}
            >
              Reject Application
            </button>

            <button
              type="button"
              className="ad-btn ad-btn-approve"
              onClick={() => setAction("approve")}
            >
              Approve Application
            </button>
          </div>
        </aside>
      </div>
    );
  }
  async function openBrochure(applicationId, brochureId) {
    const openedWindow = window.open("about:blank", "_blank");

    if (!openedWindow) {
      setToast("Please allow pop-ups to view the brochure.");
      return;
    }

    try {
      openedWindow.opener = null;
      setToast("");

      const endpoint = `/admin/vendors/${applicationId}/brochures/${brochureId}/view`;
      const blob = await adminApiRequestBlob(endpoint);
      const documentUrl = URL.createObjectURL(blob);

      openedWindow.location.href = documentUrl;

      openedWindow.addEventListener(
        "beforeunload",
        () => URL.revokeObjectURL(documentUrl),
        { once: true },
      );
    } catch (error) {
      openedWindow.close();
      setToast(error.message || "Unable to open brochure.");
    }
  }
  function renderDrawer() {
    if (!drawerOpen) return null;

    const reviewVendor = selectedApplication
      ? applicationReviewVendor
      : selectedVendor;

    return (
      <div className="vm-drawer-wrap">
        <div
          className="vm-drawer-backdrop"
          onClick={closeDrawer}
          aria-hidden="true"
        />
        <aside
          className="vm-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Vendor review panel"
        >
          {selectedChange ? (
            renderChangeDrawer(selectedChange)
          ) : selectedVendor || selectedApplication ? (
            <>
              <div className="vm-drawer-head">
                <div className="vm-drawer-title">
                  <div>
                    <p className="ad-page-eyebrow">
                      Vendor review · {reference(reviewVendor)}
                    </p>
                    <h2>{reviewVendor.businessName}</h2>
                    <p>
                      {reviewVendor.owner} · {reviewVendor.category} ·{" "}
                      {reviewVendor.city}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ad-icon-btn"
                  onClick={closeDrawer}
                  aria-label="Close review panel"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="vm-id-strip vm-review-strip">
                <div>
                  <span>Approval</span>
                  <span
                    className={`ad-badge ${
                      selectedApplication
                        ? docTone(reviewVendor.status)
                        : stageTone(reviewVendor.workflowStage)
                    }`}
                  >
                    {selectedApplication
                      ? reviewVendor.status?.replace(/_/g, " ")
                      : STAGE_LABELS[reviewVendor.workflowStage] ||
                        reviewVendor.workflowStage}
                  </span>
                </div>

                <div>
                  <span>Account</span>
                  <span
                    className={`ad-badge ${
                      selectedApplication
                        ? "is-pending"
                        : reviewVendor.status === "Active"
                          ? "is-approved"
                          : reviewVendor.status === "Suspended"
                            ? "is-rejected"
                            : "is-pending"
                    }`}
                  >
                    {selectedApplication ? "Onboarding" : reviewVendor.status}
                  </span>
                </div>

                <div>
                  <span>Plan</span>
                  <strong>{reviewVendor.plan || "—"}</strong>
                </div>

                <div>
                  <span>KYC</span>
                  <span
                    className={`ad-badge ${docTone(reviewVendor.documents?.pan?.status)}`}
                  >
                    {docLabel(reviewVendor.documents?.pan?.status)}
                  </span>
                </div>
              </div>
              {toast && (
                <div className="vm-toast">
                  <Check size={14} /> {toast}
                  <button
                    type="button"
                    onClick={() => setToast("")}
                    aria-label="Dismiss message"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
              <div className="vm-tabs">
                {[
                  ["decision", "Decision", ClipboardCheck],
                  ["profile", "Profile", UserRound],
                  ["documents", "Documents", Files],
                  ["media", "Services & Media", Images],
                  ["audit", "Audit", History],
                ].map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    aria-current={drawerSection === id ? "page" : undefined}
                    className={drawerSection === id ? "is-active" : ""}
                    onClick={() => setDrawerSection(id)}
                  >
                    <Icon size={15} />
                    {label}
                    {id === "documents" && (
                      <span>
                        {
                          Object.keys(DOC_LABELS).filter((key) => {
                            const document = reviewVendor.documents?.[key];

                            return Boolean(
                              document?.publicId ||
                              document?.secureUrl ||
                              document?.url,
                            );
                          }).length
                        }
                        /3
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="vm-drawer-body">
                {drawerSection === "decision" &&
                  renderDecisionSection(reviewVendor)}
                {drawerSection === "profile" &&
                  renderProfileSection(reviewVendor)}
                {drawerSection === "documents" &&
                  renderDocumentsSection(reviewVendor)}
                {drawerSection === "media" && renderMediaSection(reviewVendor)}
                {drawerSection === "audit" && renderAuditSection(reviewVendor)}
              </div>
              <div className="vm-drawer-foot">
                <button
                  type="button"
                  className="ad-btn ad-btn-approve"
                  onClick={() => {
                    if (selectedApplication) {
                      applyApplicationDecision("approve");
                    } else {
                      setAction("approve");
                    }
                  }}
                  disabled={Boolean(getBlockers(reviewVendor).length)}
                  title={
                    getBlockers(reviewVendor).length
                      ? "Clear hard checks first"
                      : "Approve vendor"
                  }
                >
                  <Check size={14} /> Approve
                </button>
                <button
                  type="button"
                  className="ad-btn ad-btn-reject"
                  onClick={() => setAction("reject")}
                >
                  <X size={14} /> Reject
                </button>
                <button
                  type="button"
                  className="ad-btn ad-btn-warning"
                  onClick={() => setAction("request_changes")}
                >
                  <MessageSquare size={14} /> Request Changes
                </button>
                {!selectedApplication &&
                  selectedVendor?.workflowStage === "approved" && (
                    <button
                      type="button"
                      className={`ad-btn ${selectedVendor.status === "Suspended" ? "ad-btn-approve" : "ad-btn-reject"}`}
                      onClick={() => toggleAccountStatus(selectedVendor)}
                    >
                      {selectedVendor.status === "Suspended" ? (
                        <Play size={14} />
                      ) : (
                        <Pause size={14} />
                      )}
                      {selectedVendor.status === "Suspended"
                        ? "Activate"
                        : "Suspend"}
                    </button>
                  )}
              </div>
            </>
          ) : null}
        </aside>
      </div>
    );
  }

  function renderActionModal() {
    if (!action) return null;
    const isApprove = action === "approve";
    const title = isApprove
      ? "Approve vendor?"
      : action === "reject"
        ? "Reject vendor?"
        : "Request changes?";
    const subtitle = isApprove
      ? selectedApplication
        ? "Approving this application will create the vendor account and activate its subscription."
        : "The vendor will be marked approved and active."
      : action === "reject"
        ? "This decision needs a clear reason."
        : "Tell the vendor exactly what to fix and resubmit.";
    return (
      <div className="vm-modal-wrap">
        <div
          className="vm-modal-backdrop"
          onClick={() => setAction(null)}
          aria-hidden="true"
        />
        <div
          className="vm-modal"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className="vm-modal-head">
            <div>
              <h3>{title}</h3>
              <p>{subtitle}</p>
            </div>
            <button
              type="button"
              className="ad-icon-btn"
              onClick={() => setAction(null)}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          {!isApprove && (
            <label className="vm-field">
              <span>
                Reason / instructions <b>*</b>
              </span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={4}
                placeholder={
                  action === "reject"
                    ? "Write the rejection reason..."
                    : "Example: PAN is not clear. Upload a fresh copy and add one brochure."
                }
              />
            </label>
          )}
          {action === "request_changes" && (
            <label className="vm-field">
              <span>
                Affected fields <small>comma separated</small>
              </span>
              <input
                value={requestedFields}
                onChange={(event) => setRequestedFields(event.target.value)}
                placeholder="PAN, Address, Brochure"
              />
            </label>
          )}
          {selectedChange && isApprove && (
            <div className="vm-note">
              This will apply every proposed field shown in the diff.
            </div>
          )}
          <div className="vm-modal-actions">
            <button
              type="button"
              className="ad-btn ad-btn-ghost"
              onClick={() => setAction(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className={`ad-btn ${isApprove ? "ad-btn-approve" : action === "reject" ? "ad-btn-reject" : "ad-btn-warning"}`}
              onClick={() =>
                selectedChange
                  ? applyChangeDecision(action)
                  : selectedApplication
                    ? applyApplicationDecision(action)
                    : applyVendorDecision(action)
              }
            >
              {isApprove
                ? "Confirm Approve"
                : action === "reject"
                  ? "Confirm Reject"
                  : "Send Request"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderDocPreview() {
    if (!previewDoc) return null;
    return (
      <div className="vm-modal-wrap" style={{ zIndex: 100 }}>
        <div
          className="vm-modal-backdrop"
          onClick={() => setPreviewDoc(null)}
          aria-hidden="true"
        />
        <div
          className="vm-modal vm-doc-preview"
          role="dialog"
          aria-modal="true"
          aria-label="Document preview"
        >
          <div className="vm-modal-head">
            <div>
              <h3>{previewDoc.title}</h3>
              <p>
                {previewDoc.vendor} · {previewDoc.file} ·{" "}
                {docLabel(previewDoc.status)}
                {previewDoc.uploadedAt
                  ? ` · Uploaded ${fmtDate(previewDoc.uploadedAt)}`
                  : ""}
              </p>
            </div>
            <button
              type="button"
              className="ad-icon-btn"
              onClick={() => setPreviewDoc(null)}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>
          </div>
          <div className="vm-doc-preview-frame">
            {/\.(mp4|webm|ogg)(?:$|[?#])/i.test(previewDoc.url || "") ? (
              <video
                src={previewDoc.url}
                controls
                autoPlay
                playsInline
                preload="metadata"
                style={{
                  width: "100%",
                  maxHeight: "65vh",
                  background: "#000",
                }}
              />
            ) : /\.pdf(?:$|[?#])/i.test(previewDoc.url || "") ? (
              <iframe
                src={previewDoc.url}
                title={`${previewDoc.title} preview`}
                style={{
                  width: "100%",
                  height: "70vh",
                  border: "none",
                  background: "#fff",
                }}
              />
            ) : (
              <img
                src={previewDoc.url}
                alt={`${previewDoc.title} preview`}
                style={{
                  maxWidth: "100%",
                  maxHeight: "70vh",
                  objectFit: "contain",
                }}
              />
            )}
          </div>
          <div className="vm-modal-actions">
            <a
              className="ad-btn ad-btn-ghost"
              href={previewDoc.url}
              download={
                previewDoc.file.replace(/\.[^.]+$/, "") + "-preview.svg"
              }
            >
              <ExternalLink size={14} /> Download preview
            </a>
            <button
              type="button"
              className="ad-btn ad-btn-approve"
              onClick={() => setPreviewDoc(null)}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderOverview() {

if (dashboardError) {
  return <div className="ad-empty">{dashboardError}</div>;
}
    const catalog = getCatalog();
   const stats = dashboardStats || {};
const kyc = stats.kyc || {};

const freeCount = Number(stats.freeVendors || 0);
const paidCount = Number(stats.paidVendors || 0);

const reviewCount = Number(
  actionQueue?.totalActions ??
  ((actionQueue?.applicationActionCount || 0) +
    (actionQueue?.pendingProfileChanges || 0))
);

const kycPending = Number(kyc.panPending || 0);
const kycRows = [
  ["PAN verified", Number(kyc.panVerified || 0), "is-approved"],
  ["PAN to review", kycPending, "is-pending"],
  ["GST verified", Number(kyc.gstVerified || 0), "is-approved"],
  [
    "Business proof verified",
    Number(kyc.businessProofVerified || 0),
    "is-approved",
  ],
];
const needsAction = [
  ...(actionQueue?.applications || [])
    .filter((item) => item.actionRequired)
    .map((item) => ({
      id: String(item.applicationId),
      type: "application",
      applicationId: item.applicationId,
      vendorId: item.vendorId,
      businessName: item.businessName || "Unnamed business",
      ownerName: item.ownerName || "—",
      city: item.city || "—",
      category: item.category || "Uncategorized",
      missing: item.missing || [],
      pendingDocuments: item.pendingDocuments || [],
      reason:
        item.requestChangesNote ||
        (item.pendingDocuments?.length
          ? "Documents require admin review"
          : "Application requires admin review"),
      submittedAt: item.submittedAt,
    })),

 ...(actionQueue?.profileChanges || []).map((item) => {
  const vendor = (vendors || []).find(
    (v) =>
      String(v.publicVendorId) === String(item.vendorId) ||
      String(v.vendorId) === String(item.vendorId) ||
      String(v._id) === String(item.vendorId)
  );

  return {
    id: String(item.requestId),
    type: "profile_change",
    requestId: item.requestId,
    vendorId: item.vendorId,
    businessName:
      item.businessName ||
      vendor?.businessName ||
      vendor?.name ||
      "Unnamed business",
    ownerName: item.ownerName || vendor?.ownerName || vendor?.owner || "—",
    city: vendor?.city || "—",
    category: "Profile change",
    missing: item.requestedFields || [],
    pendingDocuments: [],
    reason: "Vendor profile change awaiting approval",
    submittedAt: item.submittedAt,
  };
})
].slice(0, 6);
const categoryRows = (categorySummary || [])
  .map((item) => ({
    category: item.category || item.name || "Other",
    total: Number(item.totalVendors || 0),
    active: Number(item.active || 0),
    pending: Number(item.pendingReview || 0),
  }))
  .sort((a, b) => b.total - a.total)




    return (
      <>
        <section className="ad-kpi-grid">
          {[
            [
              "Total vendors",
             Number(stats.totalVendors || 0),
              Store,
              "is-plum",
              "All vendor records",
            ],
            [
              "Needs review",
              reviewCount,
              Clipboard,
              "is-maroon",
              "Vendors with applications, profile edits or KYC to review",
            ],
            [
              "Active / live",
              Number(stats.activeVendors || 0),
              BadgeCheck,
              "is-sage",
              "Currently active accounts",
            ],
            [
              "Paid vendors",
              paidCount,
              ShieldCheck,
              "is-plum",
              "Active paid subscriptions",
            ],
            [
              "Free vendors",
              freeCount,
              Store,
              "is-stone",
              "Active free subscriptions",
            ],
          ].map(([label, value, Icon, tone, note]) => (
            <article className="ad-kpi" key={label}>
              <div className="ad-kpi-top">
                <p className="ad-kpi-label">{label}</p>
                <span className={`ad-kpi-icon ${tone}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p
                className="ad-kpi-value"
                style={
                  typeof value === "string" && value.startsWith("₹")
                    ? { fontSize: 28 }
                    : undefined
                }
              >
                {value}
              </p>
              <p className="ad-kpi-note">{note}</p>
            </article>
          ))}
        </section>

        <div className="ad-grid-2">
          <section className="ad-panel">
            <div className="ad-panel-head">
              <div>
                <h2 className="ad-panel-title">Needs admin action</h2>
                <p className="ad-panel-sub">
                  Vendors waiting for review or verification.
                </p>
              </div>
              <span className="ad-badge is-pending">
                {needsAction.length} items
              </span>
            </div>
            <div className="ad-review-list">
              {needsAction.length === 0 ? (
        <div className="ad-empty">No pending actions.</div>
) : (
  needsAction.map((item) => (
    <article className="ad-review-item" key={`${item.type}-${item.id}`}>
      <div className="ad-review-copy">
        <p className="ad-vendor-name">{item.businessName}</p>

        <p className="ad-vendor-meta">
          {item.type === "application"
            ? `Application · ${item.city}`
            : `Profile change · ${item.ownerName}`}
        </p>

        <p className="ad-review-reason">{item.reason}</p>

        {item.missing.length > 0 && (
          <p className="ad-vendor-meta">
            {item.type === "profile_change" ? "Requested changes: " : "Missing: "}
            {item.missing.join(", ")}
          </p>
        )}

        {item.pendingDocuments.length > 0 && (
          <p className="ad-vendor-meta">
            Documents: {item.pendingDocuments.join(", ")}
          </p>
        )}
      </div>

      <button
        type="button"
        className="ad-btn ad-btn-ghost"
        onClick={() => {
          if (item.type === "application") {
            setSelectedApplicationId(String(item.applicationId));
            setSelectedChangeId(null);
          } else {
            setSelectedChangeId(String(item.requestId));
            setSelectedApplicationId(null);
          }
        }}
      >
        Review
      </button>
    </article>
  ))
)}
            </div>
            <div className="ad-panel-footer">
              <button
                type="button"
                className="ad-text-btn"
                onClick={() => onNavigate("Approval Center")}
              >
                Open approval center <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>

          <section className="ad-panel">
            <div className="ad-panel-head">
              <div>
                <h2 className="ad-panel-title">KYC document status</h2>
                <p className="ad-panel-sub">
                  Document verification across vendors.
                </p>
              </div>
            </div>
            <div style={{ padding: "14px 20px", display: "grid", gap: 10 }}>
              {kycRows.map(([label, value, tone]) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "10px 0",
                    borderBottom: "1px solid #ececea",
                  }}
                >
                  <span style={{ fontSize: 13, color: "#3f3a39" }}>
                    {label}
                  </span>
                  <span className={`ad-badge ${tone}`}>{value}</span>
                </div>
              ))}
            </div>
            <div
              className="ad-panel-head"
              style={{
                borderTop: "1px solid #e6e6e2",
                borderBottom: 0,
                paddingTop: 14,
                paddingBottom: 14,
              }}
            >
              <div>
                <p className="ad-vendor-name" style={{ fontSize: 13 }}>
                  Profile changes pending
                </p>
                <p className="ad-panel-sub">
                  Vendor edits waiting for admin decision.
                </p>
              </div>
            <span
  className={`ad-badge ${
    Number(actionQueue?.pendingProfileChanges || 0)
      ? "is-pending"
      : "is-approved"
  }`}
>
  {Number(actionQueue?.pendingProfileChanges || 0)}
</span>
            </div>
          </section>
        </div>

    <section className="ad-panel">
  <div className="ad-panel-head">
    <div>
      <h2 className="ad-panel-title">Category-wise vendor summary</h2>
      <p className="ad-panel-sub">
        Where vendors are registered and how many are active/pending.
      </p>
    </div>
  </div>

  <div className="ad-table-wrap">
    <AdminPagination
      items={categoryRows}
      pageSize={10}
      resetKey={categoryRows.length}
    >
      {(paginatedRows) => (
       <table
  className="ad-table"
  style={{
    width: "100%",
    tableLayout: "fixed",
  }}
>
  <colgroup>
    <col style={{ width: "6%" }} />
    <col style={{ width: "27%" }} />
    <col style={{ width: "17%" }} />
    <col style={{ width: "17%" }} />
    <col style={{ width: "17%" }} />
    <col style={{ width: "16%" }} />
  </colgroup>
          <thead>
            <tr>
              <th>Category</th>
              <th>Total vendors</th>
              <th>Active</th>
              <th>Pending review</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {paginatedRows.map((row) => (
              <tr key={row.category}>
                <td style={{ fontWeight: 600, color: "#2c0b1e" }}>
                  {row.category}
                </td>
                <td>{row.total}</td>
                <td>
                  <span className="ad-badge is-approved">
                    {row.active}
                  </span>
                </td>
                <td>
                  <span
                    className={`ad-badge ${
                      row.pending ? "is-pending" : "is-approved"
                    }`}
                  >
                    {row.pending}
                  </span>
                </td>
                <td style={{ color: "#615555", fontSize: 13 }}>
                  {row.pending ? "Needs review" : "All clear"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminPagination>
  </div>
</section>
      </>
    );
  }

  return (
    <>
      {activeSub === "Overview" ? (
        renderOverview()
      ) : activeSub === "All Vendors" ? (
        renderAllVendors()
      ) : activeSub === "Location Wise Data" ? (
        renderLocationWise()
      ) : (
        <>
          {renderKpi()}
          {renderQueueTable()}
        </>
      )}
      {renderDrawer()}
      {renderActionModal()}
      {renderDocPreview()}
    </>
  );
}
