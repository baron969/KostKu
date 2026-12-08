import { chromium } from "playwright-core";

const shots = "tmp/shots";
const base = "http://localhost:3000";

const pages = [
  { name: "home", path: "/", w: 1440, h: 900 },
  { name: "home-tablet", path: "/", w: 768, h: 1024 },
  { name: "home-mobile", path: "/", w: 375, h: 812 },
  { name: "search", path: "/search", w: 1440, h: 900 },
  { name: "search-mobile", path: "/search", w: 375, h: 812 },
  { name: "detail", path: "/kost/kost-bukit-ngesong", w: 1440, h: 900 },
  { name: "detail-mobile", path: "/kost/kost-bukit-ngesong", w: 375, h: 812 },
  { name: "tentang", path: "/tentang", w: 1440, h: 900 },
  { name: "faq", path: "/faq", w: 1440, h: 900 },
  { name: "login", path: "/login", w: 1440, h: 900 },
  { name: "register", path: "/register", w: 1440, h: 900 },
];

const browser = await chromium.launch({ channel: "chrome" });
const errors = [];

for (const { name, path, w, h } of pages) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`${name}: console ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`${name}: pageerror ${err.message}`));

  // Smooth scroll makes programmatic scrolls lag in tests.
  await page.addInitScript(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });

  await page.goto(`${base}${path}`, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);

  // Full-height screenshot for overflow detection on key pages.
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
  await page.close();
}

// Reduced-motion check: nothing should stay hidden.
const rm = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  colorScheme: "light",
  reducedMotion: "reduce",
});
await rm.addInitScript(() => {
  document.documentElement.style.scrollBehavior = "auto";
});
await rm.goto(`${base}/`, { waitUntil: "networkidle", timeout: 30000 });
await rm.waitForTimeout(800);
await rm.screenshot({ path: `${shots}/home-reduced.png`, fullPage: true });
await rm.close();

// Dark-mode check.
const dark = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  colorScheme: "dark",
});
await dark.addInitScript(() => {
  document.documentElement.style.scrollBehavior = "auto";
});
await dark.goto(`${base}/`, { waitUntil: "networkidle", timeout: 30000 });
await dark.waitForTimeout(800);
await dark.screenshot({ path: `${shots}/home-dark.png`, fullPage: true });
await dark.close();

await browser.close();

if (errors.length) {
  console.log("ERRORS:\n" + errors.join("\n"));
} else {
  console.log("OK: 0 console errors across all pages");
}
