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
  ArrowRight,
  Briefcase,
  Layers,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MyProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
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
        // If not logged in, prompt or redirect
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
    <div className="min-h-screen overflow-x-hidden bg-[#FFFDFE] font-poppins text-[#30232B]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1280px] px-4 pb-16 pt-7 sm:px-6 lg:px-8 lg:pt-9">
       

        <section className="mb-6 rounded-[24px] border border-[#EEE0E6] bg-white p-5 shadow-[0_12px_36px_rgba(67,38,52,0.07)] sm:p-7">
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[20px] bg-[linear-gradient(145deg,#FFF0F5,#FFE5ED)] ring-1 ring-[#F2D0DC]">
                <div className="flex h-[58px] w-[58px] items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#D4145A,#FF7628)] text-[26px] font-bold text-white shadow-[0_8px_18px_rgba(212,20,90,0.18)]">
                  {formData.fullName ? formData.fullName.charAt(0).toUpperCase() : "U"}
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[24px] font-bold tracking-[-0.025em] text-[#281D23] sm:text-[28px]">{formData.fullName}</h1>
                </div>
                <p className="mt-1 text-[14px] text-[#806D76]">
                  {isVendor && formData.businessName ? `${formData.businessName} · ` : ""}
                  {formData.city || "Amravati, Maharashtra"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 gap-2">
              {!isEditing ? (
                <button type="button" onClick={() => setIsEditing(true)} className="inline-flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(90deg,#D4145A,#FF7628)] px-4 text-[14px] font-bold text-white shadow-[0_7px_16px_rgba(212,20,90,0.16)] transition hover:-translate-y-0.5">
                  <Edit3 size={14} /> Edit Profile
                </button>
              ) : (
                <button type="button" onClick={() => setIsEditing(false)} className="inline-flex h-10 items-center rounded-full border border-[#E8D0DA] bg-white px-4 text-[14px] font-semibold text-[#806A74]">
                  Cancel
                </button>
              )}
              <button type="button" onClick={handleLogout} className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E8D0DA] bg-white px-4 text-[14px] font-semibold text-[#C43B62] transition hover:border-[#D4145A]/40 hover:bg-[#FFF7FA]">
                <LogOut size={14} /> Logout
              </button>
            </div>
          </div>

          {saveNotice && (
            <div className="mt-4 flex items-center gap-2 rounded-[12px] border border-[#BDE8CD] bg-[#F2FBF5] px-4 py-2.5 text-[14px] font-semibold text-[#277447]">
              <CheckCircle2 size={16} /> {saveNotice}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="space-y-5">
            <section className="rounded-[20px] border border-[#EEE1E6] bg-white p-5 shadow-[0_8px_24px_rgba(67,38,52,0.045)]">
              <h2 className="mb-4 flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#C91453]">
                <ShieldCheck size={16} /> Account Security
              </h2>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-[12px] bg-[#FFF8FA] px-3.5 py-3">
                  <div className="flex items-center gap-2 text-[14px] font-medium text-[#58454F]"><Phone size={14} className="text-[#D4145A]" /> Phone OTP</div>
                  <span className="rounded-full bg-[#EAF8EF] px-2 py-0.5 text-[10px] font-bold text-[#23834A]">Verified</span>
                </div>
                <div className="flex items-center justify-between rounded-[12px] bg-[#FFF8FA] px-3.5 py-3">
                  <div className="flex items-center gap-2 text-[14px] font-medium text-[#58454F]"><ShieldCheck size={14} className="text-[#FF7628]" /> Account Role</div>
                  <span className="text-[11.5px] font-bold capitalize text-[#D74B23]">{formData.role}</span>
                </div>
              </div>
            </section>

            <section className="rounded-[20px] border border-[#EEE1E6] bg-white p-5 shadow-[0_8px_24px_rgba(67,38,52,0.045)]">
              <h2 className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#98858F]">Quick Links</h2>
              <div className="space-y-1">
                <Link to="/favorites" className="group flex items-center justify-between rounded-[12px] px-3 py-3 text-[14px] font-semibold text-[#51434B] transition hover:bg-[#FFF4F7] hover:text-[#C91453]">
                  <span className="flex items-center gap-2.5"><Heart size={15} className="text-[#D4145A]" />Saved Favorites</span>
                  <ArrowRight size={13} className="transition group-hover:translate-x-1" />
                </Link>
                {isVendor ? (
                  <Link to="/vendor-profile" className="group flex items-center justify-between rounded-[12px] px-3 py-3 text-[14px] font-semibold text-[#51434B] transition hover:bg-[#FFF4F7] hover:text-[#C91453]">
                    <span className="flex items-center gap-2.5"><Briefcase size={15} className="text-[#D4145A]" />Public Listing</span>
                    <ArrowRight size={13} className="transition group-hover:translate-x-1" />
                  </Link>
                ) : (
                  <Link to="/vendor-categories" className="group flex items-center justify-between rounded-[12px] px-3 py-3 text-[14px] font-semibold text-[#51434B] transition hover:bg-[#FFF4F7] hover:text-[#C91453]">
                    <span className="flex items-center gap-2.5"><Layers size={15} className="text-[#D4145A]" />Explore Vendors</span>
                    <ArrowRight size={13} className="transition group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            </section>
          </aside>

          <section className="rounded-[20px] border border-[#EEE1E6] bg-white p-5 shadow-[0_8px_24px_rgba(67,38,52,0.045)] sm:p-7">
            <div className="mb-6 flex items-start justify-between border-b border-[#F2E7EC] pb-5">
              <div>
                <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#30232B]">Personal Information</h2>
                <p className="mt-1 text-[14px] text-[#927E87]">Manage your identity and contact details</p>
              </div>
            </div>

              {!isEditing ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { icon: User, label: "Full Name", value: formData.fullName },
                    { icon: Phone, label: "Phone Number", value: formData.phone || "Not specified" },
                    { icon: Mail, label: "Email Address", value: formData.email || "Not specified" },
                    { icon: MapPin, label: "City / Location", value: formData.city || "Not specified" },
                    ...(isVendor
                      ? [
                          { icon: Building2, label: "Business Name", value: formData.businessName || "Not specified" },
                          { icon: Briefcase, label: "Service Category", value: formData.serviceCategory || "Event Services" },
                        ]
                      : []),
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="rounded-[16px] border border-[#F1E5EA] bg-[#FFFCFD] p-4 transition hover:border-[#E9C5D3] hover:bg-[#FFF9FB]">
                      <div className="mb-2 flex items-center gap-2 text-[14px] font-medium text-[#927E87]">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF0F5] text-[#D4145A]"><Icon size={14} /></span>
                        {label}
                      </div>
                      <p className="text-[14px] font-bold text-[#382A32]">{value}</p>
                    </div>
                  ))}

                  <div className="sm:col-span-2 rounded-[16px] border border-[#F1E5EA] bg-[#FFFCFD] p-4">
                    <p className="mb-2 text-[14px] font-medium text-[#927E87]">About / Bio</p>
                    <p className="text-[14px] leading-6 text-[#584650]">{formData.bio}</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSave} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      { label: "Full Name", name: "fullName", type: "text", required: true },
                      { label: "Phone Number", name: "phone", type: "tel", placeholder: "+91 XXXXX XXXXX", disabled: true },
                      { label: "Email Address", name: "email", type: "email", placeholder: "you@example.com", disabled: true },
                      { label: "City / Location", name: "city", type: "text", placeholder: "e.g. Amravati, Maharashtra" },
                      ...(isVendor
                        ? [
                            { label: "Business Name", name: "businessName", type: "text" },
                            { label: "Service Category", name: "serviceCategory", type: "text" },
                          ]
                        : []),
                    ].map((field) => (
                      <label key={field.name} className="block">
                        <span className="mb-2 block text-[14px] font-semibold text-[#584650]">{field.label}</span>
                        <input
                          type={field.type}
                          name={field.name}
                          value={formData[field.name]}
                          onChange={handleChange}
                          required={field.required}
                          placeholder={field.placeholder}
                          disabled={field.disabled}
                          className="h-11 w-full rounded-[12px] border border-[#E7D6DE] bg-[#FFFCFD] px-3.5 text-[14px] text-[#382A32] outline-none transition placeholder:text-[#B29EA7] focus:border-[#D4145A] focus:ring-4 focus:ring-[#D4145A]/10 disabled:cursor-not-allowed disabled:border-[#ECE4E8] disabled:bg-[#F6F3F4] disabled:text-[#9B8E94]"
                        />
                      </label>
                    ))}

                    <label className="block sm:col-span-2">
                      <span className="mb-2 block text-[14px] font-semibold text-[#584650]">About / Bio</span>
                      <textarea
                        rows={3}
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        className="w-full resize-none rounded-[12px] border border-[#E7D6DE] bg-[#FFFCFD] px-3.5 py-3 text-[14px] text-[#382A32] outline-none transition focus:border-[#D4145A] focus:ring-4 focus:ring-[#D4145A]/10"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-3 border-t border-[#F1E5EA] pt-5">
                    <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(90deg,#D4145A,#FF7628)] px-5 text-[14px] font-bold text-white shadow-[0_8px_18px_rgba(212,20,90,0.18)]">
                      <Save size={15} /> Save Changes
                    </button>
                    <button type="button" onClick={() => setIsEditing(false)} className="h-10 rounded-full border border-[#E6CDD7] px-5 text-[14px] font-semibold text-[#806A74] transition hover:border-[#D4145A]/40 hover:text-[#C91453]">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}