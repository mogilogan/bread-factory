
import AutoRefresh from "./AutoRefresh";
import AvailableTabs from "./AvailableTabs";
import { getItems } from "./sheetShelf";

export const metadata = {
  title: "Shelf | Bread Factory",
};

export const dynamic = "force-dynamic";

export default async function AvailablePage() {
  // Keep the sheet's own row order; AvailableTabs splits/filters this itself.
  const items = await getItems();

  const availableItems = items.filter(
    (item) => item.available === "yes"
  );

  const otherProducts = items.filter(
    (item) => item.available === "no"
  );

  return (
    <main className="mx-auto min-h-[60vh] w-[92%] max-w-5xl py-10">

      <AutoRefresh seconds={15} />

      <AvailableTabs items={items} />

    </main>
  );
}