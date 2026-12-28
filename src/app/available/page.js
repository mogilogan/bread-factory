import AutoRefresh from "./AutoRefresh";

export const metadata = { title: "Available Today | Bread Factory" };
export const dynamic = "force-dynamic"; // read the sheet on every reload

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/16sOfE9YQfUIvZSCeKZ4IGlqncjDwJIWbOkuI7aXRpek/export?format=csv&gid=0";

// Reads CSV text, including values with commas inside quotes
function parseCSV(text) {
  const rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') row[row.length - 1] += text[++i];
      else quoted = !quoted;
    } else if (c === "," && !quoted) row.push("");
    else if (c === "\n" && !quoted) rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows;
}

// Sheet columns: A = Name, B = Price, C = Available (type "no" to hide)
async function getItems() {
  const res = await fetch(SHEET_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not read the Google Sheet");
  if (!res.headers.get("content-type")?.includes("text/csv")) {
    throw new Error("The sheet link did not return CSV. Check that sharing is on.");
  }
  return parseCSV(await res.text())
    .slice(1) // skip the heading row
    .map(([name = "", price = "", available = ""]) => ({
      name: name.trim(),
      price: price.trim().replace(/^₹\s*/, ""),
      available: available.trim().toLowerCase() !== "no",
    }))
    .filter((item) => item.name && item.available);
}

export default async function AvailablePage() {
  const items = await getItems();

  return (
    <main className="mx-auto min-h-[60vh] w-[92%] max-w-5xl py-10">
      <AutoRefresh seconds={15} />
      <h1 className="mb-8 text-center text-3xl font-bold text-[#1E3A8A]">Available Today</h1>
      {items.length === 0 ? (
        <p className="text-center text-[#3b1f12]">Nothing is listed right now. Please call us.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <li key={i} className="rounded-2xl border-2 border-[#c56517] bg-[#fff5e4] p-5">
              <p className="text-lg font-semibold text-[#3b1f12]">{item.name}</p>
              {item.price && <p className="text-[#a8520f]">₹{item.price}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
