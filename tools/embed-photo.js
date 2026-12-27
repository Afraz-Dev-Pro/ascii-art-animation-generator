// Bakes your photo into my-portrait.js so index.html shows it when you double-click it
// (browsers block reading pixels from local image files, but embedded photos are fine).
//
// Usage:  node tools/embed-photo.js my-photo.jpg
// Needs Node.js, no packages. Settings come from portrait.js (or your existing my-portrait.js).
// my-portrait.js is listed in .gitignore so your photo is never committed by accident.

const fs = require("fs");
const path = require("path");

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Usage: node tools/embed-photo.js <photo.jpg|photo.png>");
  process.exit(1);
}
const MIME_TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  bmp: "image/bmp",
  avif: "image/avif",
  ico: "image/x-icon",
};
const rawExt = path.extname(file).slice(1).toLowerCase();
const mime = MIME_TYPES[rawExt] || `image/${rawExt || "png"}`;
if (!MIME_TYPES[rawExt]) {
  console.warn(`Warning: .${rawExt || "(none)"} may not decode in all browsers. Prefer JPG, PNG, WebP, or GIF.`);
}
const base64 = fs.readFileSync(file).toString("base64");

const root = path.join(__dirname, "..");
const out = path.join(root, "my-portrait.js");

// Extract the balanced {...} object literal assigned to window.PORTRAIT_SETTINGS.
const readSettings = (f) => {
  if (!fs.existsSync(f)) return null;
  const text = fs.readFileSync(f, "utf8");
  const m = text.match(/window\.PORTRAIT_SETTINGS\s*=\s*\{/);
  if (!m) return null;
  const start = m.index + m[0].length - 1;
  let depth = 0, quote = null, inLineComment = false, inBlockComment = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (inLineComment) { if (ch === "\n") inLineComment = false; continue; }
    if (inBlockComment) { if (ch === "*" && next === "/") { inBlockComment = false; i++; } continue; }
    if (quote) {
      if (ch === "\\") { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && next === "/") { inLineComment = true; i++; continue; }
    if (ch === "/" && next === "*") { inBlockComment = true; i++; continue; }
    if (ch === "'" || ch === '"' || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return text.slice(start, i + 1);
  }
  return null;
