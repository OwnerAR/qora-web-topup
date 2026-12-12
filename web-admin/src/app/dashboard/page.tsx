export default function DashboardOverviewPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Overview</h2>
      <p className="max-w-xl text-sm text-zinc-600">
        Dashboard awal. Langkah berikutnya: login admin (JWT dari Go), CRUD games/SKU, dan daftar order
        dengan TanStack Table.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Games", desc: "Katalog & SKU" },
          { title: "Orders", desc: "Status & dukungan" },
          { title: "Payments", desc: "Webhook & rekonsiliasi" },
        ].map((card) => (
          <li key={card.title} className="rounded-lg border border-zinc-200 bg-white p-4">
            <p className="font-medium">{card.title}</p>
            <p className="mt-1 text-sm text-zinc-500">{card.desc}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}