import { AdminManager } from "@/components/dashboard/admin-manager";
import { requireSession } from "@/lib/auth";
import { getAdmins } from "@/lib/dashboard-data";
import { redirect } from "next/navigation";

export default async function AdminsPage() {
  const session = await requireSession();

  if (session.role !== "main_admin") {
    redirect("/dashboard");
  }

  const admins = await getAdmins();

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <p className="kicker">Access control</p>
          <h1>Admin and staff permissions</h1>
        </div>
      </header>

      <AdminManager initialAdmins={admins} />
    </>
  );
}
