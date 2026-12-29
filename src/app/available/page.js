
import AutoRefresh from "./AutoRefresh";

export const metadata = { title: "Available Today | Bread Factory" };
export const dynamic = "force-dynamic";

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/16sOfE9YQfUIvZSCeKZ4IGlqncjDwJIWbOkuI7aXRpek/export?format=csv&gid=0";

// CSV parser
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

// Read products from Google Sheet
async function getItems() {
  const res = await fetch(SHEET_URL, { cache: "no-store" });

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
      available: available.trim().toLowerCase() === "yes",
    }))
    .filter((item) => item.name);
}

// Reusable product card
function ProductCard({ item, isAvailable }) {
  return (
    <li className="rounded-2xl border-2 border-[#c56517] bg-[#fff5e4] p-5">

      {isAvailable && (
        <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
          <span className="h-2 w-2 rounded-full bg-green-600"></span>
          Available Today
        </span>
      )}

      <p className="text-lg font-semibold text-[#3b1f12]">
        {item.name}
      </p>

      {item.price && (
        <p className="text-[#a8520f]">
          ₹{item.price}
        </p>
      )}

    </li>
  );
}

export default async function AvailablePage() {
  const items = await getItems();

  // Separate products based on Google Sheet availability
  const availableItems = items.filter((item) => item.available);
  const otherProducts = items.filter((item) => !item.available);

  return (
    <main className="mx-auto min-h-[60vh] w-[92%] max-w-5xl py-10">

      <AutoRefresh seconds={15} />

      {/* SECTION 1: AVAILABLE TODAY AT SHOP */}

      <section className="mb-12">

        <h1 className="mb-8 text-center text-3xl font-bold text-[#1E3A8A]">
          Available Today at Shop
        </h1>

        {availableItems.length === 0 ? (
          <p className="text-center text-[#3b1f12]">
            Nothing is available today. Please check our products below.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableItems.map((item, i) => (
              <ProductCard
                key={`available-${i}`}
                item={item}
                isAvailable={true}
              />
            ))}
          </ul>
        )}

      </section>

      {/* SECTION 2: OUR PRODUCTS */}

      <section>

        <h2 className="mb-8 text-center text-3xl font-bold text-[#1E3A8A]">
          Our Products
        </h2>

        {otherProducts.length === 0 ? (
          <p className="text-center text-[#3b1f12]">
            All listed products are available today!
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherProducts.map((item, i) => (
              <ProductCard
                key={`product-${i}`}
                item={item}
                isAvailable={false}
              />
            ))}
          </ul>
        )}

      </section>

    </main>
  );
}
