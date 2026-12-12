import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { adminApiGet } from "@/lib/api/server";
import type { AdminUser } from "@/features/auth/types";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let user: AdminUser;
  try {
    user = await adminApiGet<AdminUser>("/api/v1/admin/auth/me");
  } catch {
    redirect("/login");
  }

  const cookieStore = await cookies();
  const defaultSidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <DashboardShell user={user} defaultSidebarOpen={defaultSidebarOpen}>
      {children}
    </DashboardShell>
  );
}