
import AutoRefresh from "./AutoRefresh";
import AvailableTabs from "./AvailableTabs";

export const metadata = {
  title: "Shelf | Bread Factory",
};

export const dynamic = "force-dynamic";

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/16sOfE9YQfUIvZSCeKZ4IGlqncjDwJIWbOkuI7aXRpek/export?format=csv&gid=0";

function parseCSV(text) {
  const rows = [[""]];
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];

    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        row[row.length - 1] += text[++i];
      } else {
        quoted = !quoted;
      }
    } else if (c === "," && !quoted) {
      row.push("");
    } else if (c === "\n" && !quoted) {
      rows.push([""]);
    } else if (c !== "\r") {
      row[row.length - 1] += c;
    }
  }

  return rows;
}

async function getItems() {
  const res = await fetch(SHEET_URL, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Could not read the Google Sheet");
  }

  if (!res.headers.get("content-type")?.includes("text/csv")) {
    throw new Error("The sheet link did not return CSV.");
  }

  return parseCSV(await res.text())
    .slice(1)
    .map(([name = "", price = "", available = ""]) => ({
      name: name.trim(),
      price: price.trim().replace(/^₹\s*/, ""),
      available: available.trim().toLowerCase(),
    }))
    .filter((item) => item.name);
}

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