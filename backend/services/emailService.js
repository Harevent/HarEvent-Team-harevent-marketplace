const nodemailer = require("nodemailer");

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT || 587),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
}

async function sendEmail(to, subject, body) {
  if (!to) {
    console.log("Email not configured, skipping:", subject);
    return;
  }
  const rawEmailFrom = process.env.EMAIL_FROM || process.env.EMAIL_USER || "";
  const emailFromMatch = rawEmailFrom.match(/<([^>]+)>/);
  const senderEmail = (emailFromMatch ? emailFromMatch[1] : rawEmailFrom).trim() || process.env.EMAIL_USER;
    if (!process.env.BREVO_API_KEY || !senderEmail) {
      console.error("Brevo email skipped: BREVO_API_KEY or sender email is not set");
    }
  if (process.env.BREVO_API_KEY && senderEmail) {
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "HarEvent", email: senderEmail },
          to: [{ email: to }],
          subject: `[HarEvent] ${subject}`,
          textContent: body,
        }),
      });
      if (response.ok) { console.log("Brevo email sent successfully to", to, "-", subject); return; }
      console.error("Brevo email failed:", response.status, response.statusText,  await response.text());
    } catch (error) {
    console.error("Brevo email failed:", error.cause?.message || error.message);
    }
  }
    if  (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    console.log("Email not configured, skipping:", subject);
    return;
  }
  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject: `[HarEvent] ${subject}`,
      text: body,
    });
  } catch (error) {
    console.error("Email failed:", error.message);
  }
}

const templates = {
  welcome: (name, detail) => ({ subject: "Welcome to HarEvent", text: `Hi ${name}, welcome to HarEvent. ${detail || ""}` }),
  verifyEmail: (name, detail) => ({ subject: "Verify your email", text: `Hi ${name}, please verify your email. ${detail || ""}` }),
  loginOtp: (name, detail) => ({ subject: "Your login OTP", text: `Hi ${name}, your login OTP is ${detail || ""}.` }),
  enquirySent: (name, detail) => ({ subject: "Enquiry sent", text: `Hi ${name}, your enquiry has been sent to ${detail || "the vendor"}.` }),
  newEnquiry: (name, detail) => ({ subject: "New enquiry received", text: `Hi ${name}, you have received a new enquiry from ${detail || "a customer"}.` }),
  bookingConfirmed: (name, detail) => ({ subject: "Booking confirmed", text: `Hi ${name}, your booking is confirmed. ${detail || ""}` }),
  paymentReceipt: (name, detail) => ({ subject: "Payment receipt", text: `Hi ${name}, your payment receipt: ${detail || ""}` }),
  eventReminder: (name, detail) => ({ subject: "Event reminder", text: `Hi ${name}, reminder for your event. ${detail || ""}` }),
  reviewRequest: (name, detail) => ({ subject: "Please review your experience", text: `Hi ${name}, please share your review. ${detail || ""}` }),
  adminAlert: (name, detail) => ({ subject: name, text: `Hi Admin, ${detail || ""}` }),
  passwordReset: (name, detail) => ({ subject: "Reset your password", text: `Hi ${name}, reset your password using: ${detail || ""}` }),
  vendorApproved: (name, detail) => ({ subject: "Vendor profile approved", text: `Hi ${name}, your vendor profile has been approved. ${detail || ""}` }),
  vendorRejected: (name, detail) => ({ subject: "Vendor profile update", text: `Hi ${name}, your vendor profile was not approved. ${detail || ""}` }),
  vendorReply: (name, detail) => ({ subject: "Vendor replied to your enquiry", text: `Hi ${name}, the vendor replied to your enquiry. ${detail || ""}` }),
  paymentReceived: (name, detail) => ({ subject: "Payment received", text: `Hi ${name}, payment received. ${detail || ""}` }),
  reviewReceived: (name, detail) => ({ subject: "New review received", text: `Hi ${name}, you received a new review. ${detail || ""}` }),
  securityAlert: (name, detail) => ({ subject: "Security alert", text: `Hi ${name}, security alert for your account. ${detail || ""}` }),
  profileIncomplete: (name, detail) => ({ subject: "Complete your profile", text: `Hi ${name}, please complete your profile. ${detail || ""}` }),
  offer: (name, detail) => ({ subject: "Special offer for you", text: `Hi ${name}, a special offer for you. ${detail || ""}` }),
  thankYou: (name, detail) => ({ subject: "Thank you", text: `Hi ${name}, thank you for using HarEvent. ${detail || ""}` }),
  dailyReport: (name, detail) => ({ subject: "Daily report", text: `Hi ${name}, your daily report: ${detail || ""}` }),
};

async function sendTemplate(to, templateName, name, detail) {
  const template = templates[templateName];
  if (!template) return;
  const { subject, text } = template(name, detail);
  await sendEmail(to, subject, text);
}

module.exports = { getTransporter, sendEmail, sendTemplate, templates };
