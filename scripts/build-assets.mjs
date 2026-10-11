/**
 * Generates binary/static assets (run once, outputs committed):
 *  - /public/icons/savepop-{180,192,512}.png  (512 doubles as maskable + og:image)
 *  - /public/icons/favicon.ico
 *  - /public/icons/services/*.svg   (21 platform marks via simple-icons, CC0)
 *  - /public/vendor/ffmpeg/*        (ffmpeg.wasm core for the local remux tool)
 */
import { mkdir, writeFile, readFile, copyFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import pngToIco from "png-to-ico";
import * as si from "simple-icons";

const root = path.resolve(import.meta.dirname, "..");
const iconsDir = path.join(root, "public", "icons");
const servicesDir = path.join(iconsDir, "services");
const vendorDir = path.join(root, "public", "vendor", "ffmpeg");
await mkdir(servicesDir, { recursive: true });
await mkdir(vendorDir, { recursive: true });

/* ---------- app icons ---------- */

const logoSvg = await readFile(path.join(iconsDir, "savepop.svg"));

for (const size of [180, 192]) {
  await sharp(logoSvg).resize(size, size).png().toFile(path.join(iconsDir, `savepop-${size}.png`));
  console.log(`savepop-${size}.png`);
}

// 512 is "any maskable": full-bleed brand green with the mark in the safe zone.
const logo384 = await sharp(logoSvg).resize(384, 384).png().toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: "#58cc02" },
})
  .composite([{ input: logo384, left: 64, top: 64 }])
  .png()
  .toFile(path.join(iconsDir, "savepop-512.png"));
console.log("savepop-512.png (maskable)");

const png32 = await sharp(logoSvg).resize(32, 32).png().toBuffer();
const png16 = await sharp(logoSvg).resize(16, 16).png().toBuffer();
await writeFile(path.join(iconsDir, "favicon.ico"), await pngToIco([png16, png32]));
console.log("favicon.ico");

/* ---------- service icons (simple-icons; letter-tile fallback) ---------- */

const services = [
  ["youtube", "siYoutube"],
  ["facebook", "siFacebook"],
  ["instagram", "siInstagram"],
  ["tiktok", "siTiktok"],
  ["x", "siX"],
  ["soundcloud", "siSoundcloud"],
  ["reddit", "siReddit"],
  ["twitch", "siTwitch"],
  ["vimeo", "siVimeo"],
  ["pinterest", "siPinterest"],
  ["snapchat", "siSnapchat"],
  ["bluesky", "siBluesky"],
  ["bilibili", "siBilibili"],
  ["dailymotion", "siDailymotion"],
  ["loom", "siLoom"],
  ["newgrounds", "siNewgrounds"],
  ["odnoklassniki", "siOdnoklassniki"],
  ["rutube", "siRutube"],
  ["streamable", "siStreamable"],
  ["tumblr", "siTumblr"],
  ["vk", "siVk"],
];

const fallbackColors = {
  streamable: "0F90FA",
  snapchat: "FFFC00",
  newgrounds: "FFF17A",
};

for (const [name, key] of services) {
  const icon = si[key];
  let svg;
  if (icon) {
    // Dark-mode-safe: very light brand colors get a charcoal fill instead.
    const hex = icon.hex.toUpperCase();
    const luminance =
      0.299 * parseInt(hex.slice(0, 2), 16) +
      0.587 * parseInt(hex.slice(2, 4), 16) +
      0.114 * parseInt(hex.slice(4, 6), 16);
    const fill = luminance > 200 ? "#4b4b4b" : `#${hex}`;
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" role="img" aria-label="${icon.title}"><path fill="${fill}" d="${icon.path}"/></svg>\n`;
  } else {
    const color = fallbackColors[name] ?? "68727C";
    const letter = name[0].toUpperCase();
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" role="img" aria-label="${name}"><rect x="1" y="1" width="22" height="22" rx="6" fill="#${color}"/><text x="12" y="16.5" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">${letter}</text></svg>\n`;
    console.log(`  (fallback tile for ${name})`);
  }
  await writeFile(path.join(servicesDir, `${name}.svg`), svg);
}
console.log(`service icons: ${services.length}`);

/* ---------- ffmpeg.wasm core for /remux ---------- */

const coreDist = path.join(root, "node_modules", "@ffmpeg", "core", "dist", "umd");
for (const f of ["ffmpeg-core.js", "ffmpeg-core.wasm"]) {
  await copyFile(path.join(coreDist, f), path.join(vendorDir, f));
  console.log(`vendor/ffmpeg/${f}`);
}
