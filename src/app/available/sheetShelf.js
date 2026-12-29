// Fetches the shelf's item list from a Google Sheet, read as CSV.
//
// Sheet columns, in this exact order (read by position, not header name):
//   A = Name  |  B = Price  |  C = Available ("yes"/"no")  |  D = Category (optional)
//
// SETUP (one time, in Google Sheets):
//   1. Share → General access → "Anyone with the link" → Viewer.
//   2. Build the CSV URL from the sheet's own address bar:
//        https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=SHEET_GID
//      - SHEET_ID is the long id in the sheet's URL, e.g. in
//        .../spreadsheets/d/16sOfE9YQ.../edit#gid=0 it's "16sOfE9YQ...".
//      - SHEET_GID is the number after gid= in that same URL (0 for the
//        first/default tab).
//   3. Paste that URL into SHEET_URL below.

export const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/16sOfE9YQfUIvZSCeKZ4IGlqncjDwJIWbOkuI7aXRpek/export?format=csv&gid=0";

// Minimal CSV parser: handles quoted fields, escaped quotes (""), and commas/newlines inside quotes.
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

// Fetches and parses the sheet into the shelf's item list. Runs on the
// server (called from page.js), so these logs show up in your terminal.
export async function getItems() {
  console.log("[shelf] fetching sheet…", new Date().toLocaleTimeString());

  const res = await fetch(SHEET_URL, { cache: "no-store" });

  if (!res.ok) {
    throw new Error("Could not read the Google Sheet");
  }

  if (!res.headers.get("content-type")?.includes("text/csv")) {
    throw new Error("The sheet link did not return CSV.");
  }

  const items = parseCSV(await res.text())
    .slice(1)
    .map(([name = "", price = "", available = "", category = ""]) => ({
      name: name.trim(),
      price: price.trim().replace(/^₹\s*/, ""),
      available: available.trim().toLowerCase(),
      // Optional 4th sheet column. Leave a row's cell blank to let
      // AvailableTabs guess the category from the item's name instead.
      category: category.trim(),
    }))
    .filter((item) => item.name);

  console.log(`[shelf] parsed ${items.length} item(s)`);
  return items;
}