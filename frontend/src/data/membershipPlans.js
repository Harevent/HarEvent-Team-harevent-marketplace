export const MEMBERSHIP_PLANS = [
  {
    id: "Basic",
    name: "Basic Package",
    badge: "FREE",
    features: [
      "Basic Business Listing – Get your business listed on HarEvent.",
      "Portfolio Photos – Upload up to 5 portfolio photos.",
      "Business Video – Upload 1 business video.",
      "Customer Inquiries – Receive up to 3 customer inquiries per month.",
      "Standard Search Placement – Get standard placement in search results.",
      "City & Category Visibility – Appear in search results based on your city and business category.",
      "Email & Call Support – Get assistance through email and phone support.",
    ],
  },
  {
    id: "Gold",
    name: "Gold Package",
    badge: "ENHANCED",
    features: [
      "Personalized Company Webpage – Get a dedicated webpage for your business.",
      "Show Inquiry Form in Profile & WhatsApp – Let customers enquire directly.",
      "Photo Albums – Upload up to 10 photo albums.",
      "Digital / Price Brochures – Upload up to 5 digital or price brochures.",
      "Blog Feature – Get 1 blog published per year.",
      "WhatsApp Details – Display your WhatsApp contact details on your profile.",
      "Priority Visibility – Get priority visibility across HarEvent.",
      "Showcase Business Packages – Display your service packages to customers.",
      "Profile Optimization Guidance – Receive proper guidance to optimize your business profile.",
      "Customer Inquiries – Receive up to 50 inquiries per year.",
      "Direct Customer Contact Details – Access direct customer contact details.",
    ],
  },
  {
    id: "Platinum",
    name: "Platinum Package",
    badge: "PREMIUM",
    features: [
      "Personalized Company Webpage – Get a dedicated webpage for your business.",
      "Show Inquiry Form, WhatsApp & Mobile Number in Profile.",
      "Photo Albums – Upload up to 50 photo albums.",
      "Digital / Price Brochures – Upload up to 5 digital or price brochures.",
      "Blog Feature – Get up to 5 blogs published per year.",
      "Multiple Contact Channels – Display WhatsApp, phone number, and social media channels on your profile.",
      "Premium Visibility – Enhanced exposure across your city and state, including top search positions.",
      "Showcase Business Packages – Display your service packages to customers.",
      "Profile Optimization – Get professional profile optimization directly from the HarEvent team.",
      "Unlimited Customer Inquiries – Receive unlimited inquiries per year.",
      "Direct HarEvent Support – Get dedicated support from the HarEvent team.",
      "Analytics Dashboard – Track your business performance through an analytics dashboard.",
      "HarEvent Kit – Receive the exclusive HarEvent Kit.",
      "Website Visibility – Display your business website on your profile.",
      "Trust Brand Stamp – Get a HarEvent Trust Brand Stamp displayed on your profile.",
    ],
  },
];

export function defaultPlanCatalog() {
  return MEMBERSHIP_PLANS.map((plan) => ({
    ...plan,
    price: plan.id === "Basic" ? 0 : plan.id === "Gold" ? 4999 : 9999,
    period: plan.id === "Basic" ? "none" : "yearly",
    active: true,
  }));
}
