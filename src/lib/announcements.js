// Fetches shop announcements/offers from a Google Sheet, read as CSV — same
// pattern as app/catalog/sheetCakes.js, kept separate so the two features
// don't depend on each other.
//
// SETUP (one time, in Google Sheets):
//   1. Make a new sheet (or a new tab in an existing one) with these column
//      headers in row 1 (any order, case-insensitive):
//        message | image | active
//      - message: the text shown on the site, e.g.
//          "Christmas special cakes available till 28th Dec!"
//        Can be left blank if you just want an image with no text.
//      - image: optional. A direct image link for a popup picture (poster,
//        offer banner, etc). Google Sheets itself can't host images for
//        this, so use Google Drive instead:
//          a) Upload the image to Drive, right-click -> Share -> "Anyone
//             with the link" -> Viewer.
//          b) Copy its link, which looks like:
//               https://drive.google.com/file/d/FILE_ID/view?usp=sharing
//          c) Turn it into a direct-image link by swapping the pattern to:
//               https://drive.google.com/uc?export=view&id=FILE_ID
//             (same FILE_ID, just a different URL shape). Put that in the
//             image column.
//        Leave blank for a text-only announcement.
//      - active: "yes" to show it, "no" (or blank) to hide it. Keep as many
//        rows as you like in the sheet; only "yes" rows are ever shown.
//   2. If you add MORE THAN ONE row with active = yes, all of them are shown
//      together as a small swipeable set (dots at the bottom let visitors
//      flip between them) -- so it's safe to run two offers at once, you
//      don't have to keep only one active.
//   3. Share the sheet the same way as your cake sheet: Share -> "Anyone
//      with the link" -> Viewer.
//   4. Build the CSV URL the same way as the cake sheet:
//        https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=SHEET_GID
//   5. Paste that URL into ANNOUNCEMENTS_CSV_URL below.
//
// If the URL is left empty, or the fetch fails, nothing is shown -- the
// rest of the site is unaffected.

export const ANNOUNCEMENTS_CSV_URL = "https://docs.google.com/spreadsheets/d/1D_uBImzLW2L2REcT5GA0bwekdLAiNuKuYPmS_hA3ve0/export?format=csv&gid=0";

export const ANNOUNCEMENTS_REFRESH_MS = 60 * 1000; // re-check every 1 minute

// Converts a Drive "share" link into a direct-view image link, exactly like
// app/catalog/sheetCakes.js does for cake photos. Without this, a normal
// Drive share link (.../file/d/FILE_ID/view) opens Drive's viewer page
// instead of the raw image, so <img> can't display it.
const resolveImageUrl = (url) => {
  const text = (url || "").trim();
  if (!text) return "";
  const match = text.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|thumbnail\?id=|uc\?(?:export=view&)?id=)([^/?&]+)/);
  if (match) return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
  return text;
};

// Reuses the same minimal CSV parser shape as sheetCakes.js (duplicated
// rather than imported, so this file has no dependency on the catalog code).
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

// Returns EVERY active announcement, in sheet order, as
// [{ message, image }, ...] -- or [] if none / on failure. A row needs at
// least a message or an image (not necessarily both).
export const fetchAnnouncements = async () => {
  if (!ANNOUNCEMENTS_CSV_URL) return [];
  try {
    // Uses Next.js's fetch cache with a 60-second revalidation window,
    // matching layout.js's `revalidate = 60` -- so the Google Sheet is
    // only actually re-checked at most once a minute, not on every single
    // page view. (Previously this used { cache: "no-store" }, which
    // forces a live re-fetch on every request and silently overrides the
    // 60-second setting in layout.js.)
    const res = await fetch(ANNOUNCEMENTS_CSV_URL, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const rows = parseCsv(await res.text());
    if (rows.length < 2) return [];

    const header = rows[0].map((h) => h.trim().toLowerCase());
    const messageCol = header.indexOf("message");
    const imageCol = header.indexOf("image");
    const activeCol = header.indexOf("active");

    return rows
      .slice(1)
      .map((cells) => {
        const message = messageCol > -1 ? (cells[messageCol] || "").trim() : "";
        const image = imageCol > -1 ? resolveImageUrl(cells[imageCol]) : "";
        const active = activeCol > -1 ? (cells[activeCol] || "").trim().toLowerCase() : "yes";
        if (active !== "yes" || (!message && !image)) return null;
        return { message, image };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
};