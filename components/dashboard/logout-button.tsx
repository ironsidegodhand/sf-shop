"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button className="topbar-button topbar-button-light sidebar-logout-button" onClick={handleLogout} type="button">
      Sign out
    </button>
  );
}
