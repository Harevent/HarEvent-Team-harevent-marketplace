require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const SuperAdmin = require("./models/SuperAdmin");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

async function createSuperAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("\n=== HAREVENT SUPERADMIN SETUP ===\n");

    const name = (await ask("SuperAdmin name: ")).trim();
    const email = (await ask("SuperAdmin email: ")).trim().toLowerCase();
    const password = await ask("SuperAdmin password: ");

    if (!name || !email || !password) {
      throw new Error("All fields are required.");
    }

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters.");
    }

    const existing = await SuperAdmin.findOne({ email });

    if (existing) {
      throw new Error("A SuperAdmin with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await SuperAdmin.create({
      name,
      email,
      passwordHash,
      role: "admin",
      isVerified: true,
      isActive: true,
    });

    console.log("\nSuperAdmin created successfully!");
    console.log("Email:", email);
    console.log("Verified: Yes");
  } catch (error) {
    console.error("\nSetup failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
    process.exit();
  }
}

createSuperAdmin();
