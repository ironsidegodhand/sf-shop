import type { ReactNode } from "react";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { DashboardNavLinks } from "@/components/dashboard/nav-links";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { getAdmins, getAnalytics } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();
  const [admins, analytics] = await Promise.all([getAdmins(), getAnalytics()]);
  const currentAdmin = admins.find((admin) => admin.id === session.adminId) ?? admins[0];

  return (
    <main className="dashboard-shell dashboard-shell-management">
      <div className="dashboard-frame dashboard-frame-management">
        <aside className="dashboard-sidebar">
          <div className="dashboard-sidebar-inner">
            <div className="dashboard-sidebar-top">
              <Link className="dashboard-brand" href="/dashboard">
                <span className="dashboard-brand-mark">SF</span>
                <div>
                  <strong>SF Plumbing Hub</strong>
                  <span>Showroom dashboard</span>
                </div>
              </Link>

              <div className="sidebar-section-label">Store workspace</div>
              <DashboardNavLinks />
            </div>

            <div className="dashboard-sidebar-bottom">
              <div className="sidebar-card sidebar-card-primary">
                <p className="sidebar-label">Active workspace</p>
                <strong>{currentAdmin?.fullName ?? "Main Admin"}</strong>
                <p>{currentAdmin?.position ?? "Managing Director"}</p>
              </div>

              <div className="sidebar-card sidebar-card-secondary">
                <p className="sidebar-label">Quick snapshot</p>
                <strong>{analytics.totalProducts} plumbing items tracked</strong>
                <p>{analytics.totalSalesCount} counter sales recorded so far.</p>
              </div>

              <LogoutButton />
            </div>
          </div>
        </aside>

        <section className="dashboard-main">{children}</section>
      </div>
    </main>
  );
}
