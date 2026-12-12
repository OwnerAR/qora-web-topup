import Link from "next/link";

import { listGames } from "@/features/games/api";

export default async function Home() {
  let games: Awaited<ReturnType<typeof listGames>> = [];
  let loadError: string | null = null;

  try {
    games = await listGames();
  } catch (e) {
    loadError = e instanceof Error ? e.message : "Failed to load games";
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <span className="text-lg font-semibold tracking-tight">Top-up Game</span>
          <span className="text-sm text-zinc-500">Storefront (web-member)</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Pilih game</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Katalog diambil dari API Go. Pastikan backend dan PostgreSQL sudah berjalan.
        </p>

        {loadError ? (
          <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {loadError}
          </p>
        ) : null}

        <ul className="mt-8 grid gap-3">
          {games.length === 0 && !loadError ? (
            <li className="rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-8 text-center text-sm text-zinc-500">
              Belum ada game aktif. Tambahkan data di database atau panel admin nanti.
            </li>
          ) : null}
          {games.map((game) => (
            <li key={game.id}>
              <Link
                href={`/games/${game.slug}`}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-4 transition hover:border-zinc-400"
              >
                <span className="font-medium">{game.name}</span>
                <span className="text-xs text-zinc-500">{game.slug}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}