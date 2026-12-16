"use client";

import { useState } from "react";
import type { SerializedAdmin } from "@/lib/dashboard-data";

type AdminManagerProps = {
  initialAdmins: SerializedAdmin[];
};

const permissionFields = [
  { key: "products", label: "Products" },
  { key: "sales", label: "Sales" },
  { key: "analytics", label: "Analytics" },
  { key: "admins", label: "Admins" },
] as const;

export function AdminManager({ initialAdmins }: AdminManagerProps) {
  const [admins, setAdmins] = useState(initialAdmins);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savingAdminId, setSavingAdminId] = useState<string | null>(null);
  const [deletingAdminId, setDeletingAdminId] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setMessage("");

    const permissions = {
      products: formData.get("products") === "on",
      sales: formData.get("sales") === "on",
      analytics: formData.get("analytics") === "on",
      admins: formData.get("admins") === "on",
    };

    const payload = {
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      position: String(formData.get("position") ?? ""),
      role: String(formData.get("role") ?? "admin"),
      password: String(formData.get("password") ?? ""),
      status: String(formData.get("status") ?? "active"),
      permissions,
    };

    const response = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to create admin account.");
      return;
    }

    setAdmins((current) => [...current, result.admin]);
    setMessage("Admin account created successfully.");
  }

  async function handleUpdateAdmin(adminId: string, formData: FormData) {
    setSavingAdminId(adminId);
    setMessage("");

    const payload = {
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      position: String(formData.get("position") ?? ""),
      role: String(formData.get("role") ?? "admin"),
      password: String(formData.get("password") ?? ""),
      status: String(formData.get("status") ?? "active"),
      permissions: {
        products: formData.get("products") === "on",
        sales: formData.get("sales") === "on",
        analytics: formData.get("analytics") === "on",
        admins: formData.get("admins") === "on",
      },
    };

    const response = await fetch(`/api/admins/${adminId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    setSavingAdminId(null);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to update admin account.");
      return;
    }

    setAdmins((current) => current.map((admin) => (admin.id === adminId ? result.admin : admin)));
    setMessage("Admin credentials updated successfully.");
  }

  async function handleDeleteAdmin(adminId: string, adminName: string) {
    const confirmed = window.confirm(`Delete admin account for "${adminName}"? This action cannot be undone.`);

    if (!confirmed) {
      return;
    }

    setDeletingAdminId(adminId);
    setMessage("");

    const response = await fetch(`/api/admins/${adminId}`, {
      method: "DELETE",
    });

    const result = await response.json();
    setDeletingAdminId(null);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to delete admin account.");
      return;
    }

    setAdmins((current) => current.filter((admin) => admin.id !== adminId));
    setMessage("Admin account deleted successfully.");
  }

  return (
    <div className="management-grid">
      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Main admin controls</p>
            <h3>Create admin users and access levels</h3>
          </div>
        </div>

        <form className="admin-form" action={handleSubmit}>
          <div className="form-grid">
            <label>
              Full name
              <input name="fullName" placeholder="Grace Udo" required />
            </label>
            <label>
              Email
              <input name="email" type="email" placeholder="grace@wbstng.com" required />
            </label>
            <label>
              Position
              <input name="position" placeholder="Inventory Manager" required />
            </label>
            <label>
              Initial password
              <input name="password" type="password" placeholder="Create a password" required />
            </label>
            <label>
              Role
              <select defaultValue="admin" name="role">
                <option value="main_admin">Main admin</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="sales">Sales</option>
                <option value="inventory">Inventory</option>
              </select>
            </label>
            <label>
              Status
              <select defaultValue="active" name="status">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>

          <div className="permission-grid">
            {permissionFields.map((field) => (
              <label className="permission-item" key={field.key}>
                <input defaultChecked={field.key !== "admins"} name={field.key} type="checkbox" />
                <span>{field.label}</span>
              </label>
            ))}
          </div>

          <button className="topbar-button topbar-button-dark" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : "Create admin"}
          </button>
          {message ? <p className="form-feedback">{message}</p> : null}
        </form>
      </section>

      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Team access</p>
            <h3>Current admin accounts and access</h3>
          </div>
        </div>

        <div className="admin-list">
          {admins.map((admin) => (
            <article className="admin-card admin-card-editable" key={admin.id}>
              <form action={(formData) => handleUpdateAdmin(admin.id, formData)} className="admin-form">
                <div className="form-grid">
                  <label>
                    Full name
                    <input defaultValue={admin.fullName} name="fullName" required />
                  </label>
                  <label>
                    Email
                    <input defaultValue={admin.email} name="email" type="email" required />
                  </label>
                  <label>
                    Position
                    <input defaultValue={admin.position} name="position" required />
                  </label>
                  <label>
                    New password
                    <input name="password" placeholder="Leave blank to keep current password" type="password" />
                  </label>
                  <label>
                    Role
                    <select defaultValue={admin.role} name="role">
                      <option value="main_admin">Main admin</option>
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="sales">Sales</option>
                      <option value="inventory">Inventory</option>
                    </select>
                  </label>
                  <label>
                    Status
                    <select defaultValue={admin.status} name="status">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </label>
                </div>

                <div className="permission-grid">
                  {permissionFields.map((field) => (
                    <label className="permission-item" key={`${admin.id}-${field.key}`}>
                      <input defaultChecked={admin.permissions[field.key]} name={field.key} type="checkbox" />
                      <span>{field.label}</span>
                    </label>
                  ))}
                </div>

                <div className="inventory-tags">
                  <span>Login email: {admin.email}</span>
                  <span>{admin.role.replaceAll("_", " ")}</span>
                  <span>{admin.status}</span>
                </div>

                <button
                  className="topbar-button topbar-button-dark"
                  disabled={savingAdminId === admin.id}
                  type="submit"
                >
                  {savingAdminId === admin.id ? "Saving..." : "Save credentials"}
                </button>

                {admin.role !== "main_admin" ? (
                  <div className="card-actions">
                    <button
                      className="topbar-button button-danger"
                      disabled={deletingAdminId === admin.id}
                      onClick={() => handleDeleteAdmin(admin.id, admin.fullName)}
                      type="button"
                    >
                      {deletingAdminId === admin.id ? "Deleting..." : "Delete admin"}
                    </button>
                  </div>
                ) : null}
              </form>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
