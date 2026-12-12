"use client";

import type { CSSProperties, ReactNode } from "react";

import type { AdminUser } from "@/features/auth/types";
import { AdminUserProvider } from "@/components/layout/admin-user-context";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DashboardHeader } from "@/components/layout/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

type DashboardShellProps = {
  children: ReactNode;
  user: AdminUser;
  defaultSidebarOpen: boolean;
};

export function DashboardShell({ children, user, defaultSidebarOpen }: DashboardShellProps) {
  return (
    <SidebarProvider
      defaultOpen={defaultSidebarOpen}
      className="h-dvh"
      style={{ "--sidebar-width-icon": "2.375rem" } as CSSProperties}
    >
      <AppSidebar user={user} />
      <SidebarInset
        className="md:ring-foreground/10 min-h-0 min-w-0 overflow-hidden md:ring-1 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-0.5"
      >
        <DashboardHeader />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto p-4 md:p-6">
          <AdminUserProvider user={user}>{children}</AdminUserProvider>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}