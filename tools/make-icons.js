// Optional: regenerates every icon in public/icons from the SVG artwork below.
// Needs Playwright with Chromium:  npm i -D playwright && npx playwright install chromium && node tools/make-icons.js
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "public", "icons");
const BG = "#0F6B5C", PAPER = "#FFFFFF", GOLD = "#F2B84B";

const art = () => `
  <path d="M148 96h160l76 76v228a22 22 0 0 1-22 22H148a22 22 0 0 1-22-22V118a22 22 0 0 1 22-22z" fill="${PAPER}"/>
  <path d="M308 96v54a22 22 0 0 0 22 22h54z" fill="#C9DAD5"/>
  <circle cx="196" cy="188" r="30" fill="${BG}"/>
  <rect x="244" y="168" width="52" height="14" rx="7" fill="${BG}"/>
  <rect x="244" y="194" width="40" height="10" rx="5" fill="#8AA9A1"/>
  <rect x="158" y="250" width="200" height="12" rx="6" fill="#B7C9C4"/>
  <rect x="158" y="278" width="170" height="12" rx="6" fill="#B7C9C4"/>
  <rect x="158" y="306" width="120" height="12" rx="6" fill="#B7C9C4"/>
  <circle cx="352" cy="360" r="62" fill="${GOLD}"/>
  <g fill="none" stroke="${BG}" stroke-width="9" stroke-linecap="round">
    <circle cx="352" cy="360" r="40"/><ellipse cx="352" cy="360" rx="17" ry="40"/><path d="M312 360h80"/>
  </g>`;
const svg = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${bg}${inner}</svg>`;
const SVGS = {
  "icon.svg": svg(art(), `<rect width="512" height="512" rx="112" fill="${BG}"/>`),
  "icon-square.svg": svg(art(), `<rect width="512" height="512" fill="${BG}"/>`),
  "icon-maskable.svg": svg(`<g transform="translate(30.7 30.7) scale(.88)">${art()}</g>`, `<rect width="512" height="512" fill="${BG}"/>`),
  "icon-monochrome.svg": svg(`<g transform="translate(30.7 30.7) scale(.88)"><path fill-rule="evenodd" fill="#000" d="M148 96h160l76 76v228a22 22 0 0 1-22 22H148a22 22 0 0 1-22-22V118a22 22 0 0 1 22-22zM158 250h200v12H158zM158 278h170v12H158zM158 306h120v12H158z"/><circle cx="352" cy="360" r="62" fill="#000"/></g>`, ""),
  "favicon.svg": svg(art(), `<rect width="512" height="512" rx="112" fill="${BG}"/>`),
};

(async () => {
  const dirs = ["svg", "png", "maskable", "jpg", "android", "ios", "windows"];
  dirs.forEach((d) => fs.mkdirSync(path.join(OUT, d), { recursive: true }));
  for (const [n, s] of Object.entries(SVGS)) fs.writeFileSync(path.join(OUT, "svg", n), s);

  const { chromium } = require("playwright");
  const b = await chromium.launch(), page = await b.newPage();
  async function render(file, size, out, opts = {}) {
    await page.setViewportSize({ width: size, height: size });
    const data = "data:image/svg+xml;base64," + Buffer.from(SVGS[file]).toString("base64");
    await page.setContent(`<body style="margin:0;background:${opts.bg || "transparent"}"><img src="${data}" width="${size}" height="${size}" style="display:block"></body>`);
    await page.waitForFunction(() => document.images[0].complete);
    const buf = await page.screenshot({ type: opts.jpg ? "jpeg" : "png", quality: opts.jpg ? 92 : undefined, omitBackground: !opts.jpg && !opts.bg });
    fs.writeFileSync(path.join(OUT, out), buf); return buf;
  }
  const png = {};
  for (const s of [16, 32, 48, 72, 96, 128, 144, 152, 167, 180, 192, 256, 384, 512, 1024]) png[s] = await render("icon.svg", s, `png/icon-${s}.png`);
  for (const s of [192, 512]) await render("icon-maskable.svg", s, `maskable/icon-maskable-${s}.png`);
  for (const s of [192, 512, 1024]) await render("icon-square.svg", s, `jpg/icon-${s}.jpg`, { jpg: true, bg: BG });
  for (const s of [36, 48, 72, 96, 144, 192]) await render("icon.svg", s, `android/icon-${s}.png`);
  await render("icon.svg", 512, "android/play-store-512.png");
  for (const s of [57, 60, 72, 76, 114, 120, 144, 152, 167, 180, 1024]) await render("icon-square.svg", s, `ios/apple-touch-icon-${s}.png`, { bg: BG });
  for (const s of [70, 150, 310]) await render("icon.svg", s, `windows/tile-${s}.png`);
  await b.close();
  // favicon.ico from 16/32/48 PNGs
  const sizes = [16, 32, 48], bufs = sizes.map((s) => png[s]);
  const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let off = 6 + 16 * sizes.length; const dir = [];
  sizes.forEach((s, i) => { const e = Buffer.alloc(16); e[0] = s; e[1] = s; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(bufs[i].length, 8); e.writeUInt32LE(off, 12); off += bufs[i].length; dir.push(e); });
  fs.writeFileSync(path.join(OUT, "..", "favicon.ico"), Buffer.concat([head, ...dir, ...bufs]));
  console.log("icons done");
})();
