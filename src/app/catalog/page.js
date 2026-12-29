import { flavours as fallbackFlavours } from "./flavours";
import { fetchCakesFromSheet, REFRESH_MS } from "./sheetCakes";
import AutoRefresh from "./AutoRefresh";
import CatalogClient from "./CatalogClient";

export const metadata = {
  title: "Cake Catalog | Bread Factory",
};

// Without this, Next.js would cache this page's render and never actually
// re-run the fetch below on later visits/refreshes — force-dynamic makes
// every request (including the ones AutoRefresh triggers) do a fresh fetch.
export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  // Runs on the server, so this fetch — and the logs inside it — show up in
  // the terminal, not the browser console. Falls back to flavours.js if the
  // sheet can't be read for any reason.
  const sheetCakes = await fetchCakesFromSheet();
  const cakes = sheetCakes ?? fallbackFlavours;

  return (
    <>
      {/* Client-side timer that calls router.refresh() every REFRESH_MS,
          which re-runs this server component and therefore the fetch above. */}
      <AutoRefresh seconds={REFRESH_MS / 1000} />
      <CatalogClient cakes={cakes} />
    </>
  );
}