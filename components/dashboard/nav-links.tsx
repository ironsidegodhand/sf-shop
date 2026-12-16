"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/categories", label: "Categories" },
  { href: "/dashboard/products", label: "Products" },
  { href: "/dashboard/sales", label: "Sales" },
  { href: "/dashboard/analytics", label: "Analytics" },
  { href: "/dashboard/admins", label: "Admins" },
];

export function DashboardNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="dashboard-nav" aria-label="Dashboard">
      {links.map((link) => {
        const isActive = pathname === link.href;

        return (
          <Link key={link.href} className={isActive ? "is-active" : ""} href={link.href}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
