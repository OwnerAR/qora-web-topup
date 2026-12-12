import type { AdminUser } from "@/features/auth/types";
import type { LucideIcon } from "lucide-react";
import { Gamepad2, LayoutDashboard, Package } from "lucide-react";

export type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  roles?: AdminUser["role"][];
};

export const navItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Games",
    url: "/dashboard/games",
    icon: Gamepad2,
    roles: ["super_admin", "support"],
  },
  {
    title: "Orders",
    url: "/dashboard/orders",
    icon: Package,
    roles: ["super_admin", "finance", "support"],
  },
];

export function filterNavByRole(items: NavItem[], role: AdminUser["role"]): NavItem[] {
  return items.filter((item) => !item.roles || item.roles.includes(role));
}