import Link from "next/link";
import { Gamepad2, Package } from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const tiles = [
  {
    title: "Games",
    desc: "Katalog game dan SKU",
    href: "/dashboard/games",
    icon: Gamepad2,
  },
  {
    title: "Orders",
    desc: "Status order dan dukungan",
    href: "/dashboard/orders",
    icon: Package,
  },
];

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Panel operasional top-up — auth via API Go, UI shadcn (pola next-shadcn-dashboard-starter).
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link key={tile.href} href={tile.href}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Icon className="text-muted-foreground size-4" />
                    <CardTitle className="text-base">{tile.title}</CardTitle>
                  </div>
                  <CardDescription>{tile.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}