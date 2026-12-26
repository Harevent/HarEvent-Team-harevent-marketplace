import { useCallback, useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
  useLocation,
  useParams,
} from "react-router-dom";
import MainAnimation, { PageTransition } from "./components/MainAnimation";
import NiDiChatbot from "./services/NiDiChatbot";
import About from "./pages/About";
import Blogs from "./pages/Blogs";
import Contact from "./pages/Contact";
import Enquiry from "./pages/Enquiry";
import EventCategories from "./pages/EventCategories";
import EventPlanners from "./pages/EventPlanners";
import Favorites from "./pages/Favorites";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import Search from "./pages/Search";
import VendorCategoryLanding from "./pages/VendorCategoryLanding";
import VendorCategories from "./pages/VendorCategories";
import VendorProfile from "./pages/VendorProfile";
import VerifyOTP from "./pages/VerifyOTP";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import MyProfile from "./pages/MyProfile";
import VendorDashboard from "./pages/VendorDashboard";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import { readSessionUser, useSessionUser } from "./auth/session";
import { Toaster } from "react-hot-toast";
<<<<<<< HEAD
=======

/* admin */

import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";

>>>>>>> origin/deployment
import VerifyEmailReset from "./pages/VerifyEmailReset";
const eventPageModules = import.meta.glob("./pages/events/*.jsx", {
  eager: true,
});

function VendorProfileRoute() {
  const { vendorId } = useParams();

  return <VendorProfile key={vendorId} />;
}
function LoginRedirect() {
  const location = useLocation();
  const requestedForm = new URLSearchParams(location.search).get("form");
  const form = requestedForm === "vendor" ? "vendor" : "customer";

  return <Navigate to={`/?form=${form}`} replace />;
}
function VendorDashboardRoute({ isIntroFinished }) {
  const [showEntryAnimation, setShowEntryAnimation] = useState(
    () => isIntroFinished,
  );

  const handleAnimationFinish = useCallback(() => {
    setShowEntryAnimation(false);
  }, []);

  return (
    <>
      <VendorDashboard />

      {showEntryAnimation && <MainAnimation onFinish={handleAnimationFinish} />}
    </>
  );
}

const eventPageRouteAliases = {
  "ceremony-baby-shower": "naming-ceremony-baby-shower",
};

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    const previousSegments = previousPathname.current.split("/");
    const currentSegments = pathname.split("/");
    previousPathname.current = pathname;
    if (currentSegments[1] === "vendor-dashboard") return;
    const changingVendorSelection =
      previousSegments[1] === "vendor-categories" &&
      currentSegments[1] === "vendor-categories" &&
      previousSegments[2] === currentSegments[2] &&
      Boolean(currentSegments[2]);
    const returningToVendorDirectory =
      previousSegments[1] === "enquiry" &&
      currentSegments[1] === "vendor-categories";
    if (changingVendorSelection || returningToVendorDirectory) return;

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    if (document.scrollingElement) {
      document.scrollingElement.scrollTop = 0;
    }

    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search, hash]);

  return null;
}
const guestPaths = new Set([
  "/",
  "/favorites",
  "/signup",
  "/verify-otp",
  "/forgot-password",
  "/reset-password",
  "/login",
  "/vendor-login",
  "/join-as-vendor",
  "/verify-email-reset",

  // Public legal pages
  "/terms-and-conditions",
  "/privacy-policy",
]);
function isPublicVendorProfile(pathname) {
  return (
    pathname === "/vendor-profile" ||
    /^\/(?:vendors|vendor-profile)\/[^/]+$/.test(pathname)
  );
}

const accountRecoveryPaths = new Set([
  "/forgot-password",
  "/verify-otp",
  "/reset-password",
]);

function isVendorApp(pathname) {
  return (
    pathname === "/vendor-dashboard" ||
    pathname.startsWith("/vendor-dashboard/")
  );
}
<<<<<<< HEAD
=======
function AppFloatingActionsRoute({ isChecklistOpen, isIntroFinished }) {
  const { pathname } = useLocation();
  const isAdminPath = pathname.startsWith("/admin");

  return (
    <AppFloatingActions
      isChecklistOpen={isChecklistOpen}
      isIntroFinished={isIntroFinished}
    />
  );
}
>>>>>>> origin/deployment

function App() {
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const [isIntroFinished, setIsIntroFinished] = useState(false);

  const handleChecklistVisibilityChange = useCallback((isOpen) => {
    setIsChecklistOpen(isOpen);
  }, []);
  const handleIntroFinished = useCallback(() => {
    setIsIntroFinished(true);
  }, []);

  return (
    <BrowserRouter>
      <>
        <Toaster
          position="top-center"
          reverseOrder={false}
          gutter={12}
          containerStyle={{
            top: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: "auto",
            right: "auto",
            zIndex: 99999,
          }}
          toastOptions={{
            duration: 4000,
            className: "harevent-toast",
            style: {
              borderRadius: "16px",
              padding: "18px 24px",
              fontSize: "14px",
              fontWeight: 600,
              minWidth: "300px",
              maxWidth: "min(420px, calc(100vw - 32px))",
              boxShadow: "0 12px 40px rgba(0,0,0,0.16)",
            },
            success: {
              duration: 3500,
              className: "harevent-toast harevent-toast-success",
            },
            error: {
              duration: 4500,
              className: "harevent-toast harevent-toast-error",
            },
          }}
        />
        <ScrollToTop />
        {/* Brand intro: first thing rendered on every load / reload */}
        <MainAnimation onFinish={handleIntroFinished} />
        <AccessGuard>
          <PageTransition>
            <Routes>
              <Route
                path="/"
                element={
                  <Home
                    onChecklistVisibilityChange={
                      handleChecklistVisibilityChange
                    }
                  />
                }
              />
              <Route
                path="/event-categories"
                element={
                  <EventCategories
                    onChecklistVisibilityChange={
                      handleChecklistVisibilityChange
                    }
                  />
                }
              />
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
              <Route
                path="/event-planners"
                element={
                  <EventPlanners
                    onChecklistVisibilityChange={
                      handleChecklistVisibilityChange
                    }
                  />
                }
              />
              {Object.entries(eventPageModules).map(
                ([filePath, pageModule]) => {
                  const fileName = filePath.slice(
                    filePath.lastIndexOf("/") + 1,
                  );
                  const slug = fileName.replace(/\.jsx$/, "");
                  const EventPage = pageModule.default;

                  const routeSlugs = [slug, eventPageRouteAliases[slug]].filter(
                    Boolean,
                  );

                  return routeSlugs.map((routeSlug) => (
                    <Route
                      key={routeSlug}
                      path={`/event-categories/${routeSlug}`}
                      element={<EventPage />}
                    />
                  ));
                },
              )}
              <Route
                path="/vendor-categories"
                element={
                  <VendorCategoryLanding
                    onChecklistVisibilityChange={
                      handleChecklistVisibilityChange
                    }
                  />
                }
              />
              <Route
                path="/vendor-categories/:eventSlug/:categorySlug"
                element={
                  <VendorCategories
                    onChecklistVisibilityChange={
                      handleChecklistVisibilityChange
                    }
                  />
                }
              />
              <Route
                path="/vendors/:vendorId"
                element={<VendorProfileRoute />}
              />
              <Route
                path="/vendor-profile/:vendorId"
                element={<VendorProfileRoute />}
              />
              <Route path="/vendor-profile" element={<VendorProfileRoute />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/enquiry" element={<Enquiry />} />
              <Route path="/login" element={<LoginRedirect />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/vendor-login"
                element={<Navigate to="/?form=vendor" replace />}
              />
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
              <Route path="/my-profile" element={<MyProfile />} />
              <Route
                path="/vendor-dashboard/:tab?"
                element={
                  <VendorDashboardRoute isIntroFinished={isIntroFinished} />
                }
              />
<<<<<<< HEAD

=======
>>>>>>> origin/deployment
              <Route path="/signup" element={<Signup />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route
                path="/join-as-vendor"
                element={<Navigate to="/signup?form=vendor" replace />}
              />
<<<<<<< HEAD

=======
              //admin
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminDashboard />} />
>>>>>>> origin/deployment
              <Route path="/search" element={<Search />} />
              <Route
                path="/verify-email-reset"
                element={<VerifyEmailReset />}
              />
              <Route
                path="/terms-and-conditions"
                element={<TermsAndConditions />}
              />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </AccessGuard>
<<<<<<< HEAD

        <AppFloatingActions
=======
        <AppFloatingActionsRoute
>>>>>>> origin/deployment
          key={isChecklistOpen ? "checklist-open" : "checklist-closed"}
          isChecklistOpen={isChecklistOpen}
          isIntroFinished={isIntroFinished}
        />
      </>
    </BrowserRouter>
  );
}

function AccessGuard({ children }) {
  const location = useLocation();

  useSessionUser();

  const user = readSessionUser();
  const { pathname, search } = location;

  if (user?.role === "vendor") {
    // If the user is a vendor and they are on the home page, redirect them to their dashboard
    // if (pathname === "/") {
    //  return <Navigate to="/vendor-dashboard" replace />;
    // }

    if (
      isVendorApp(pathname) ||
      accountRecoveryPaths.has(pathname) ||
      guestPaths.has(pathname) ||
      isPublicVendorProfile(pathname)
    ) {
      return children;
    }

    return <Navigate to="/vendor-dashboard" replace />;
  }
  if (user?.role === "customer") {
    if (isVendorApp(pathname)) {
      return <Navigate to="/" replace />;
    }

    if (pathname === "/" && new URLSearchParams(search).has("form")) {
      return <Navigate to="/" replace />;
    }

    return children;
  }

<<<<<<< HEAD
  if (guestPaths.has(pathname) || isPublicVendorProfile(pathname)) {
=======
  if (
    pathname.startsWith("/admin") ||
    guestPaths.has(pathname) ||
    isPublicVendorProfile(pathname)
  ) {
>>>>>>> origin/deployment
    return children;
  }

  return <Navigate to="/?form=customer" replace />;
}
function AppFloatingActions({ isChecklistOpen, isIntroFinished }) {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  return (
    <>
      {isIntroFinished && !isChecklistOpen && !isChatbotOpen && (
        <button
          type="button"
          onClick={() => setIsChatbotOpen((isOpen) => !isOpen)}
          aria-label={
            isChatbotOpen ? "Close HarEvent chatbot" : "Open HarEvent chatbot"
          }
          aria-expanded={isChatbotOpen}
          aria-controls="harevent-chatbot"
          title="Chat with NiDi"
          className="fixed bottom-3 right-3 z-[1100] flex h-24 w-24 items-center justify-center bg-transparent transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4145A] motion-reduce:transition-none"
        >
          <img
            src="/nidiBot.png"
            alt=""
            aria-hidden="true"
            className="h-24 w-24 object-contain"
          />
        </button>
      )}
      {isIntroFinished && isChatbotOpen && !isChecklistOpen && (
        <div id="harevent-chatbot">
          <NiDiChatbot onClose={() => setIsChatbotOpen(false)} />
        </div>
      )}
    </>
  );
}

export default App;
