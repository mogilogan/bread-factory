// Fetches the cake list from a Google Sheet, read as CSV.
//
// SETUP (one time, in Google Sheets):
//   1. Give the sheet these column headers in row 1 (any order, case-insensitive):
//        ref | name | color | halfPrice | fullPrice | image | type
//      - ref: a unique reference number per cake, e.g. BF-001. To have the
//        sheet generate this by itself (no typing, no duplicates), put this
//        formula in the ref cell of row 2 and drag/fill it down for every
//        row below it:
//          ="BF-"&TEXT(ROW()-1,"000")
//        This reads its own row number, so row 2 becomes BF-001, row 3
//        becomes BF-002, and so on automatically as you add new rows —
//        just drag the little square at the bottom-right of the cell
//        down whenever you add a new cake.
//      - type: "normal" shows the cake under Our Premium Cakes, "customizable"
//        shows it under Customizable Cakes. Blank counts as normal.
//      - halfPrice / fullPrice: plain numbers. Leave halfPrice empty if that
//        cake has no ½ kg size (fullPrice is then used as a flat per-kg rate).
//        Leave fullPrice empty/0 to show "Price on request".
//      - color: a hex code like #7a3b22, used for the drawn cake icon when
//        there's no photo yet. Can be left blank.
//      - image: a direct link to the photo. For a Google Drive file, just
//        paste the normal "Share" link (either form below) — it's converted
//        automatically:
//          https://drive.google.com/file/d/FILE_ID/view?usp=sharing
//          https://drive.google.com/open?id=FILE_ID
//        Make sure the Drive file's sharing is "Anyone with the link".
//   2. Click Share (top right) → under "General access" choose
//      "Anyone with the link" → role "Viewer". No "Publish to web" needed.
//   3. Build the CSV URL from your sheet's own address bar:
//        https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=SHEET_GID
//      - SHEET_ID is the long id in the sheet's URL, e.g. in
//        .../spreadsheets/d/1AbC...XyZ/edit#gid=0 it's "1AbC...XyZ".
//      - SHEET_GID is the number after gid= in that same URL (0 for the
//        first/default tab).
//   4. Paste that URL into SHEET_CSV_URL below.
//
// If SHEET_CSV_URL is left empty, or the fetch fails for any reason, the
// catalog silently falls back to the hardcoded list in flavours.js.


export const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1yRKCLItpmHRwgswUkYtYLw9SmFQaTOjJxpgkjPx2S5M/export?format=csv&gid=0";

export const REFRESH_MS = 60 * 1000; // re-fetch every 1 minute

// Converts a Drive "share" link into a direct-view image link.
// Uses Drive's thumbnail endpoint rather than uc?export=view: the latter is
// unreliable when hotlinked from another site (Google often serves a
// "can't scan this file" interstitial instead of the image), while the
// thumbnail endpoint is built for embedding and works consistently.
// sz=w1000 asks for a version up to 1000px wide, plenty for a cake card photo.
const resolveImageUrl = (url) => {
  const text = (url || "").trim();
  if (!text) return "";
  const match = text.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|thumbnail\?id=|uc\?(?:export=view&)?id=)([^/?&]+)/);
  if (match) return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
  return text;
};

// Minimal CSV parser: handles quoted fields, escaped quotes (""), and commas/newlines inside quotes.
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
};

const toNumberOrNull = (text) => {
  const trimmed = (text || "").trim();
  if (trimmed === "") return null;
  const n = Number(trimmed.replace(/[₹,\s]/g, ""));
  return Number.isFinite(n) ? n : null;
};

// Parses CSV text into the same shape as flavours.js entries.
// Rows missing a name, or with nothing usable, are skipped rather than
// breaking the whole fetch.
export const parseCakesCsv = (csvText) => {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return [];

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (key) => header.indexOf(key);
  const nameCol = col("name");
  if (nameCol === -1) return [];

  const colorCol = col("color");
  const halfCol = col("halfprice");
  const fullCol = col("fullprice");
  const imageCol = col("image");
  const typeCol = col("type");
  const refCol = col("ref");

  return rows
    .slice(1)
    .map((cells) => {
      const name = (cells[nameCol] || "").trim();
      if (!name) return null;
      return {
        name,
        ref: refCol > -1 ? (cells[refCol] || "").trim() : "",
        color: (colorCol > -1 && cells[colorCol]?.trim()) || "#a8520f",
        halfPrice: halfCol > -1 ? toNumberOrNull(cells[halfCol]) : null,
        fullPrice: (fullCol > -1 ? toNumberOrNull(cells[fullCol]) : 0) || 0,
        image: imageCol > -1 ? resolveImageUrl(cells[imageCol]) : "",
        // "cust" also catches spellings like "custamizable"
        custom: typeCol > -1 && /^\s*cust/i.test(cells[typeCol] || ""),
      };
    })
    .filter(Boolean);
};

// Fetches and parses the sheet. Returns null (instead of throwing) on any
// failure, so callers can just keep using the previous/fallback list.
// This runs on the server (called from the catalog's server component), so
// these logs show up in your terminal, not the browser console.
export const fetchCakesFromSheet = async () => {
  if (!SHEET_CSV_URL) {
    console.log("[sheet] SHEET_CSV_URL is empty — skipping fetch, using fallback.");
    return null;
  }
  console.log("[sheet] fetching…", new Date().toLocaleTimeString());
  try {
    const res = await fetch(SHEET_CSV_URL, { cache: "no-store" });
    if (!res.ok) {
      console.log(`[sheet] fetch failed: HTTP ${res.status}`);
      return null;
    }
    const csvText = await res.text();
    const cakes = parseCakesCsv(csvText);
    console.log(`[sheet] parsed ${cakes.length} cake(s)`);
    return cakes.length > 0 ? cakes : null;
  } catch (err) {
    console.log("[sheet] fetch threw an error:", err.message);
    return null;
  }
};