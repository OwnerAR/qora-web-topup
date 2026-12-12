import Link from "next/link";

type Props = { params: Promise<{ slug: string }> };

export default async function GamePage({ params }: Props) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto max-w-lg">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← Kembali
        </Link>
        <h1 className="mt-4 text-2xl font-semibold capitalize">{slug.replace(/-/g, " ")}</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Halaman checkout & SKU akan ditambahkan pada iterasi berikutnya.
        </p>
      </div>
    </div>
  );
}