// Next.js shows this automatically the instant you navigate to this route,
// and swaps it for the real page as soon as CatalogPage's server-side sheet
// fetch finishes. No wiring needed elsewhere — just having this file here is
// enough.
export default function CatalogLoading() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-[92%] max-w-5xl flex-col items-center justify-center py-10 text-center">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-[#f0d4a8] border-t-[#a8520f]" />
      <p className="mt-4 text-sm font-semibold text-[#8a6a45]">Loading cake collection…</p>
    </main>
  );
}