function dateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const createdAt = new Date().toISOString();

export const previewEnquiry = {
  id: "inquiry-preview-01",
  isPreview: true,
  name: "Aarav Mehta",
  phone: "+91 00000 00000",
  email: "aarav.mehta@example.invalid",
  event: "Wedding",
  date: dateAfterDays(45),
  guests: 180,
  budget: 250000,
  city: "Jaipur",
  message:
    "We are planning a wedding celebration for around 180 guests and would like to discuss your venue, decor, and available packages.",
  status: "New",
  received: "Just now",
  createdAt,
  receivedAt: createdAt,
  replies: [],
};

export function isPreviewInquiry(inquiry) {
  return inquiry?.isPreview === true;
}
