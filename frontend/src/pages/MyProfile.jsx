import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Building2,
  ShieldCheck,
  Heart,
  LogOut,
  Edit3,
  CheckCircle2,
  Save,
  Briefcase,
  Grid2X2,
  CalendarDays,
  ArrowRight,
  Lock,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MyProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    role: "customer",
    businessName: "",
    serviceCategory: "",
    bio: "",
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("harevent_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        setFormData({
          fullName:
            parsed.fullName ||
            (parsed.role === "vendor" ? "Vendor Partner" : "HarEvent User"),
          phone: parsed.phone || "",
          email: parsed.email || "",
          city: parsed.city || "Amravati, Maharashtra",
          role: parsed.role || "customer",
          businessName: parsed.businessName || "",
          serviceCategory: parsed.serviceCategory || "Event Services",
          bio:
            parsed.bio ||
            (parsed.role === "vendor"
              ? "Professional event services provider on HarEvent."
              : "Looking forward to planning memorable celebrations on HarEvent!"),
        });
      } else {
        navigate("/?form=customer");
      }
    } catch {
      navigate("/");
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...user,
      ...formData,
    };
    try {
      localStorage.setItem("harevent_user", JSON.stringify(updated));
      window.dispatchEvent(new Event("harevent_auth_change"));
      setUser(updated);
      setIsEditing(false);
      setSaveNotice("Profile updated successfully!");
      setTimeout(() => setSaveNotice(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("harevent_user");
      window.dispatchEvent(new Event("harevent_auth_change"));
    } catch (e) {
      console.error(e);
    }
    setUser(null);
    navigate(formData.role === "vendor" ? "/?form=vendor" : "/?form=customer");
  };

  if (!user) return null;

  const isVendor = formData.role === "vendor";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFF9FA] font-poppins text-[#30232B]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
          {/* Sidebar Card */}
          <aside className="overflow-hidden rounded-[22px] border border-[#F1DDE5] bg-white shadow-[0_8px_28px_rgba(48,35,43,0.06)]">
            {/* Gradient Cover Strip */}
            <div className="h-20 w-full bg-gradient-to-r from-[#D4145A] to-[#FF7628]" />

            <div className="-mt-11 flex flex-col items-center px-6 pb-6 text-center">
              <div className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-[36px] font-bold text-white ring-4 ring-white shadow-[0_8px_20px_rgba(212,20,90,0.22)]">
                {formData.fullName
                  ? formData.fullName.charAt(0).toUpperCase()
                  : "U"}
              </div>

              <h1 className="mt-3.5 text-[20px] font-bold leading-tight text-[#24171F]">
                {formData.fullName}
              </h1>

              <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-[#7D6772]">
                <MapPin size={13} className="text-[#D4145A]" />
                <span>{formData.city || "Amravati, Maharashtra"}</span>
              </p>

              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-1 text-[12px] font-semibold capitalize text-[#D4145A]">
                <ShieldCheck size={13} />
                {formData.role} Account
              </span>

              <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("profile");
                    setIsEditing(true);
                  }}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(212,20,90,0.2)] transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  <Edit3 size={14} /> Edit
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#EAD4DD] bg-white text-[13px] font-semibold text-[#D4145A] transition hover:border-[#D4145A] hover:bg-[#FFF5F8]"
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            </div>

            <nav className="border-t border-[#F4E6EC] px-3 py-3 text-left">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("profile");
                  setIsEditing(false);
                }}
                className={`flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-[13.5px] transition ${
                  activeTab === "profile"
                    ? "bg-[#FFF1F5] font-semibold text-[#D4145A]"
                    : "font-medium text-[#5B4752] hover:bg-[#FFF8FA] hover:text-[#D4145A]"
                }`}
              >
                <User size={16} /> Personal Info
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("security");
                  setIsEditing(false);
                }}
                className={`mt-1 flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-[13.5px] transition ${
                  activeTab === "security"
                    ? "bg-[#FFF1F5] font-semibold text-[#D4145A]"
                    : "font-medium text-[#5B4752] hover:bg-[#FFF8FA] hover:text-[#D4145A]"
                }`}
              >
                <ShieldCheck size={16} /> Account Security
              </button>

              <Link
                to="/favorites"
                className="mt-1 flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-[13.5px] font-medium text-[#5B4752] transition hover:bg-[#FFF8FA] hover:text-[#D4145A]"
              >
                <Heart size={16} /> Saved Favorites
              </Link>

              <Link
                to="/vendor-categories"
                className="mt-1 flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-[13.5px] font-medium text-[#5B4752] transition hover:bg-[#FFF8FA] hover:text-[#D4145A]"
              >
                <Grid2X2 size={16} /> Explore Vendors
              </Link>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("bookings");
                  setIsEditing(false);
                }}
                className={`mt-1 flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-[13.5px] transition ${
                  activeTab === "bookings"
                    ? "bg-[#FFF1F5] font-semibold text-[#D4145A]"
                    : "font-medium text-[#5B4752] hover:bg-[#FFF8FA] hover:text-[#D4145A]"
                }`}
              >
                <CalendarDays size={16} /> My Bookings
              </button>
            </nav>
          </aside>

          {/* Main Content Panel */}
          <section className="rounded-[22px] border border-[#F1DDE5] bg-white p-6 shadow-[0_8px_28px_rgba(48,35,43,0.06)] sm:p-8">
            {saveNotice && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#BDE8CD] bg-[#F2FBF5] px-4 py-2.5 text-[13.5px] font-semibold text-[#277447]">
                <CheckCircle2 size={16} /> {saveNotice}
              </div>
            )}

            {activeTab === "profile" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4E6EC] pb-5">
                  <div>
                    <h2 className="text-[20px] font-bold text-[#24171F]">
                      Personal Information
                    </h2>
                    <p className="mt-1 text-[13.5px] text-[#7D6772]">
                      Manage your profile settings and contact details
                    </p>
                  </div>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#EAD4DD] bg-[#FFF9FB] px-4 text-[13px] font-semibold text-[#D4145A] transition hover:border-[#D4145A] hover:bg-[#FFF0F5]"
                    >
                      <Edit3 size={13} /> Edit Details
                    </button>
                  )}
                </div>

                {!isEditing ? (
                  <div className="mt-6 space-y-5">
                    {/* Status Row */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex items-center gap-3.5 rounded-2xl border border-[#F3E4EA] bg-gradient-to-br from-[#FFF9FB] to-white p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                          <User size={18} />
                        </span>
                        <div>
                          <p className="text-[12px] font-medium text-[#897680]">
                            Account Role
                          </p>
                          <p className="mt-0.5 flex items-center gap-2 text-[14px] font-bold capitalize text-[#24171F]">
                            {formData.role}
                            <span className="rounded-full bg-[#EAF8EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#23834A]">
                              Verified
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3.5 rounded-2xl border border-[#F3E4EA] bg-gradient-to-br from-[#FFF9FB] to-white p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                          <ShieldCheck size={18} />
                        </span>
                        <div>
                          <p className="text-[12px] font-medium text-[#897680]">
                            Verification
                          </p>
                          <p className="mt-0.5 text-[14px] font-bold text-[#24171F]">
                            Phone OTP Verified
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {[
                        {
                          icon: User,
                          label: "Full Name",
                          value: formData.fullName,
                        },
                        {
                          icon: Phone,
                          label: "Phone Number",
                          value: formData.phone || "Not specified",
                        },
                        {
                          icon: Mail,
                          label: "Email Address",
                          value: formData.email || "Not specified",
                        },
                        {
                          icon: MapPin,
                          label: "Location",
                          value: formData.city || "Not specified",
                        },
                        ...(isVendor
                          ? [
                              {
                                icon: Building2,
                                label: "Business Name",
                                value: formData.businessName || "Not specified",
                              },
                              {
                                icon: Briefcase,
                                label: "Service Category",
                                value:
                                  formData.serviceCategory || "Event Services",
                              },
                            ]
                          : []),
                      ].map(({ icon: Icon, label, value }) => (
                        <div
                          key={label}
                          className="rounded-2xl border border-[#F3E4EA] bg-[#FFFDFD] px-4 py-3.5 transition hover:border-[#E8C5D3]"
                        >
                          <div className="mb-1 flex items-center gap-2 text-[12px] font-medium text-[#897680]">
                            <Icon size={14} className="text-[#D4145A]" />
                            {label}
                          </div>
                          <p className="truncate text-[14px] font-semibold text-[#24171F]">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Bio */}
                    <div className="rounded-2xl border border-[#F3E4EA] bg-[#FFFDFD] px-4 py-4">
                      <p className="mb-1.5 text-[12px] font-medium text-[#897680]">
                        About / Bio
                      </p>
                      <p className="text-[14px] leading-6 text-[#3A2B33]">
                        {formData.bio}
                      </p>
                    </div>

                    <p className="flex items-center gap-2 pt-1 text-[12.5px] text-[#897680]">
                      <ShieldCheck size={15} className="text-[#D4145A]" />
                      Your profile details are private and secure.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSave} className="mt-6 space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {[
                        {
                          label: "Full Name",
                          name: "fullName",
                          type: "text",
                          required: true,
                          placeholder: "Enter your full name",
                        },
                        {
                          label: "Phone Number",
                          name: "phone",
                          type: "tel",
                          placeholder: "+91 XXXXX XXXXX",
                          disabled: true,
                        },
                        {
                          label: "Email Address",
                          name: "email",
                          type: "email",
                          placeholder: "you@example.com",
                          disabled: true,
                        },
                        {
                          label: "City / Location",
                          name: "city",
                          type: "text",
                          placeholder: "e.g. Pune, Maharashtra",
                        },
                        ...(isVendor
                          ? [
                              {
                                label: "Business Name",
                                name: "businessName",
                                type: "text",
                                placeholder: "Your business name",
                              },
                              {
                                label: "Service Category",
                                name: "serviceCategory",
                                type: "text",
                                placeholder: "e.g. Event Planners",
                              },
                            ]
                          : []),
                      ].map((field) => (
                        <label key={field.name} className="block">
                          <span className="mb-1.5 block text-[13.5px] font-semibold text-[#493740]">
                            {field.label}
                          </span>
                          <input
                            type={field.type}
                            name={field.name}
                            value={formData[field.name]}
                            onChange={handleChange}
                            required={field.required}
                            placeholder={field.placeholder}
                            disabled={field.disabled}
                            className="h-11 w-full rounded-xl border border-[#E7D6DE] bg-[#FFFCFD] px-3.5 text-[14px] text-[#382A32] outline-none transition placeholder:text-[13px] placeholder:text-[#B29EA7] focus:border-[#D4145A] focus:ring-4 focus:ring-[#D4145A]/10 disabled:cursor-not-allowed disabled:border-[#ECE4E8] disabled:bg-[#F6F3F4] disabled:text-[#9B8E94]"
                          />
                        </label>
                      ))}

                      <label className="block sm:col-span-2">
                        <span className="mb-1.5 block text-[13.5px] font-semibold text-[#493740]">
                          About / Bio
                        </span>
                        <textarea
                          rows={3}
                          name="bio"
                          value={formData.bio}
                          onChange={handleChange}
                          placeholder="Tell us a little about yourself..."
                          className="w-full resize-none rounded-xl border border-[#E7D6DE] bg-[#FFFCFD] px-3.5 py-3 text-[14px] text-[#382A32] outline-none transition placeholder:text-[13px] placeholder:text-[#B29EA7] focus:border-[#D4145A] focus:ring-4 focus:ring-[#D4145A]/10"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-[#F4E6EC] pt-5">
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-6 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_rgba(212,20,90,0.2)] transition hover:-translate-y-0.5"
                      >
                        <Save size={15} /> Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="h-10 rounded-full border border-[#E6CDD7] px-5 text-[13.5px] font-semibold text-[#685760] transition hover:border-[#D4145A]/40 hover:text-[#D4145A]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}

            {activeTab === "security" && (
              <div>
                <div className="border-b border-[#F4E6EC] pb-5">
                  <h2 className="text-[20px] font-bold text-[#24171F]">
                    Account Security
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#7D6772]">
                    Keep your HarEvent account protected
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#F3E4EA] bg-[#FFFDFD] p-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF8EF] text-[#23834A]">
                        <Phone size={18} />
                      </span>
                      <div>
                        <p className="text-[14px] font-bold text-[#24171F]">
                          Phone Verification
                        </p>
                        <p className="text-[13px] text-[#7D6772]">
                          {formData.phone || "Registered phone"} is verified via
                          OTP
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#EAF8EF] px-3 py-1 text-[12px] font-semibold text-[#23834A]">
                      Active
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F3E4EA] bg-[#FFFDFD] p-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                        <Lock size={18} />
                      </span>
                      <div>
                        <p className="text-[14px] font-bold text-[#24171F]">
                          Password Management
                        </p>
                        <p className="text-[13px] text-[#7D6772]">
                          Update or reset your login password anytime
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/forgot-password"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#EAD4DD] bg-white px-4 text-[13px] font-semibold text-[#D4145A] transition hover:border-[#D4145A] hover:bg-[#FFF0F5]"
                    >
                      Reset Password
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "bookings" && (
              <div>
                <div className="border-b border-[#F4E6EC] pb-5">
                  <h2 className="text-[20px] font-bold text-[#24171F]">
                    My Bookings
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#7D6772]">
                    Track your upcoming event enquiries and vendor bookings
                  </p>
                </div>

                <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[#E8CBD7] bg-[#FFF9FB] px-6 py-12 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D4145A] to-[#FF7628] text-white shadow-[0_8px_20px_rgba(212,20,90,0.2)]">
                    <CalendarDays size={24} />
                  </span>
                  <h3 className="mt-4 text-[17px] font-bold text-[#24171F]">
                    No bookings yet
                  </h3>
                  <p className="mt-1.5 max-w-[380px] text-[13.5px] leading-6 text-[#7D6772]">
                    Explore curated event categories and send enquiries to
                    vendors to start planning your celebration.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <Link
                      to="/event-categories"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(212,20,90,0.2)] transition hover:-translate-y-0.5"
                    >
                      Explore Events
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/vendor-categories"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAD4DD] bg-white px-5 text-[13px] font-semibold text-[#3A2B33] transition hover:border-[#D4145A] hover:text-[#D4145A]"
                    >
                      Browse Vendors
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
