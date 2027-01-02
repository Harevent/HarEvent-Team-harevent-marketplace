const Booking = require("../models/Booking");
const User = require("../models/User");
const Review = require("../models/Review");
const { sendTemplate } = require("./emailService");

const HOUR = 60 * 60 * 1000;
const sentKeys = new Set();
let timer = null;
let lastDailyReportDay = "";

const dayWindow = (offsetDays) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + offsetDays);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};
const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

async function sendEventReminders() {
  const { start, end } = dayWindow(1); // events tomorrow
  const bookings = await Booking.find({ eventDate: { $gte: start, $lt: end }, status: { $in: ["confirmed", "accepted"] }, customerEmail: { $exists: true, $ne: "" } }).lean();
  let sent = 0;
  for (const b of bookings) {
    const key = `reminder:${b._id}:${start.toISOString().slice(0, 10)}`;
    if (sentKeys.has(key)) continue;
    await sendTemplate(b.customerEmail, "eventReminder", { name: b.customerName || "there", eventName: b.eventType || b.title || "your event", date: fmt(b.eventDate), venue: b.venue || b.city || b.location || "", vendorName: b.vendorName || "your vendor" });
    sentKeys.add(key);
    sent += 1;
  }
  return sent;
}

async function sendReviewRequests() {
  const { start, end } = dayWindow(-1); // events yesterday
  const bookings = await Booking.find({ eventDate: { $gte: start, $lt: end }, status: { $in: ["confirmed", "accepted", "completed"] }, customerEmail: { $exists: true, $ne: "" } }).lean();
  const base = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
  let sent = 0;
  for (const b of bookings) {
    const key = `reviewRequest:${b._id}`;
    if (sentKeys.has(key)) continue;
    if (await Review.exists({ booking: b._id })) { sentKeys.add(key); continue; }
    await sendTemplate(b.customerEmail, "reviewRequest", { name: b.customerName || "there", vendorName: b.vendorName || "your vendor", reviewLink: `${base}/reviews?bookingId=${b._id}` });
    sentKeys.add(key);
    sent += 1;
  }
  return sent;
}

async function sendDailyReport() {
  const { start, end } = dayWindow(0);
  const [totalBookings, newUsers, pendingBookings, todays] = await Promise.all([
    Booking.countDocuments({ createdAt: { $gte: start, $lt: end } }),
    User.countDocuments({ createdAt: { $gte: start, $lt: end } }),
    Booking.countDocuments({ status: "pending" }),
    Booking.find({ createdAt: { $gte: start, $lt: end } }).select("totalAmount amount price").lean(),
  ]);
  const revenue = todays.reduce((sum, b) => sum + Number(b.totalAmount || b.amount || b.price || 0), 0);
  const admins = await User.find({ role: { $in: ["admin", "superadmin"] }, email: { $exists: true, $ne: "" } }).select("name email").lean();
  const recipients = admins.length ? admins : process.env.ADMIN_EMAIL ? [{ name: "Admin", email: process.env.ADMIN_EMAIL }] : [];
  let sent = 0;
  for (const admin of recipients) {
    await sendTemplate(admin.email, "dailyReport", { name: admin.name || "Admin", date: fmt(start), totalBookings, newUsers, pendingBookings, revenue });
    sent += 1;
  }
  return sent;
}

async function runEmailJobs(now = new Date()) {
  const reminderHour = Number(process.env.EMAIL_REMINDER_HOUR ?? 9);
  const reportHour = Number(process.env.EMAIL_DAILY_REPORT_HOUR ?? 22);
  const results = {};
  if (now.getHours() === reminderHour) {
    results.reminders = await sendEventReminders();
    results.reviewRequests = await sendReviewRequests();
  }
  const day = now.toISOString().slice(0, 10);
  if (now.getHours() === reportHour && lastDailyReportDay !== day) {
    results.dailyReports = await sendDailyReport();
    lastDailyReportDay = day;
  }
  return results;
}

function startEmailScheduler() {
  if (timer || process.env.EMAIL_SCHEDULER_ENABLED === "false") return timer;
  const tick = () => runEmailJobs().catch((e) => console.error("Email scheduler failed:", e.message));
  tick();
  timer = setInterval(tick, HOUR);
  if (timer.unref) timer.unref();
  console.log("Email scheduler started (event reminders, review requests, daily report).");
  return timer;
}

function stopEmailScheduler() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = { startEmailScheduler, stopEmailScheduler, runEmailJobs, sendEventReminders, sendReviewRequests, sendDailyReport };
