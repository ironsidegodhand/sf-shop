import { Schema, model, models } from "mongoose";

const PermissionsSchema = new Schema(
  {
    products: { type: Boolean, default: false },
    sales: { type: Boolean, default: false },
    analytics: { type: Boolean, default: false },
    admins: { type: Boolean, default: false },
  },
  { _id: false },
);

const AdminUserSchema = new Schema(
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
    permissions: { type: PermissionsSchema, required: true },
  },
  {
    timestamps: true,
  },
);

export const AdminUser = models.AdminUser || model("AdminUser", AdminUserSchema);
