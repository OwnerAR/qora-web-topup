"use client";

import { usePathname } from "next/navigation";

const LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  games: "Games",
  orders: "Orders",
};

export function useBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const items: { title: string; link: string }[] = [];

  let path = "";
  for (const segment of segments) {
    path += `/${segment}`;
    items.push({
      title: LABELS[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1),
      link: path,
    });
  }

  return items;
}