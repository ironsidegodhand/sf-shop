import { randomBytes, scryptSync } from "node:crypto";
import nextEnv from "@next/env";
import mongoose from "mongoose";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const MONGODB_URI = process.env.MONGODB_URI;
const MAIN_ADMIN_EMAIL = process.env.MAIN_ADMIN_EMAIL;
const MAIN_ADMIN_NAME = process.env.MAIN_ADMIN_NAME;
const MAIN_ADMIN_POSITION = process.env.MAIN_ADMIN_POSITION
const MAIN_ADMIN_PASSWORD = process.env.MAIN_ADMIN_PASSWORD;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

const AdminUserSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, unique: true },
    position: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["main_admin", "admin", "manager", "sales", "inventory"],
      required: true,
    },
    passwordHash: { type: String, required: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    permissions: {
      products: { type: Boolean, default: false },
      sales: { type: Boolean, default: false },
      analytics: { type: Boolean, default: false },
      admins: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

const AdminUser = mongoose.models.AdminUser || mongoose.model("AdminUser", AdminUserSchema);

async function main() {
  await mongoose.connect(MONGODB_URI, { dbName: "wbst-admin" });

  const passwordHash = hashPassword(MAIN_ADMIN_PASSWORD);

  const admin = await AdminUser.findOneAndUpdate(
    { email: MAIN_ADMIN_EMAIL },
    {
      $set: {
        fullName: MAIN_ADMIN_NAME,
        email: MAIN_ADMIN_EMAIL,
        position: MAIN_ADMIN_POSITION,
        role: "main_admin",
        passwordHash,
        status: "active",
        permissions: {
          products: true,
          sales: true,
          analytics: true,
          admins: true,
        },
      },
    },
    {
      new: true,
      upsert: true,
    },
  );

  console.log("Main admin seeded successfully.");
  console.log(`Email: ${admin.email}`);
  console.log(`Name: ${admin.fullName}`);
  console.log(`Position: ${admin.position}`);
}

main()
  .catch((error) => {
    console.error("Failed to seed main admin.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
