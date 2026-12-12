import Link from "next/link";

const nav = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/games", label: "Games" },
  { href: "/dashboard/orders", label: "Orders" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      <aside className="hidden w-56 shrink-0 border-r border-zinc-200 bg-white p-4 md:block">
        <p className="text-sm font-semibold tracking-tight">Top-up Admin</p>
        <nav className="mt-6 flex flex-col gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="mt-8 text-xs leading-relaxed text-zinc-500">
          Opsional: ganti UI dengan{" "}
          <a
            className="underline"
            href="https://github.com/Kiranism/next-shadcn-dashboard-starter"
            target="_blank"
            rel="noreferrer"
          >
            next-shadcn-dashboard-starter
          </a>{" "}
          lalu sambungkan auth ke API Go (lihat Cursor rule web-admin-integrations).
        </p>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="border-b border-zinc-200 bg-white px-4 py-3 md:px-6">
          <span className="text-sm text-zinc-600">web-admin · port 3001</span>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}