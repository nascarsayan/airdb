import sharp from "./ui-audit/node_modules/sharp/dist/index.mjs"

const ROOT = "assets/nocodb-ui"
const BLUE = "#3544d8"
const DEEP = "#2a1ea5"
const RED = "#f43f5e"

function fullLogo(white = false) {
  const foreground = white ? "#ffffff" : BLUE
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="171" viewBox="0 0 600 171">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${white ? "#ffffff" : "#4351e8"}"/><stop offset="1" stop-color="${white ? "#eef2ff" : DEEP}"/></linearGradient></defs>
    <rect x="18" y="17" width="137" height="137" rx="25" fill="none" stroke="url(#g)" stroke-width="12"/>
    <text x="86" y="119" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="92" font-weight="700" fill="url(#g)">A</text>
    <circle cx="145" cy="139" r="14" fill="${RED}"/>
    <text x="183" y="124" font-family="Arial,Helvetica,sans-serif" font-size="96" font-weight="700" letter-spacing="1" fill="${foreground}">AIRDB</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

function iconSvg(size: number, dark = false) {
  const background = dark ? "url(#bg)" : "#ffffff"
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4351e8"/><stop offset="1" stop-color="${DEEP}"/></linearGradient>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4351e8"/><stop offset="1" stop-color="#20206f"/></linearGradient>
    </defs>
    <rect x="10" y="10" width="236" height="236" rx="48" fill="${background}" stroke="url(#g)" stroke-width="14"/>
    <text x="128" y="185" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="174" font-weight="700" fill="${dark ? "#ffffff" : "url(#g)"}">A</text>
    <circle cx="228" cy="228" r="22" fill="${RED}"/>
  </svg>`
}

const [colorLogo, whiteLogo] = await Promise.all([fullLogo(false), fullLogo(true)])
await Promise.all([
  Bun.write(`${ROOT}/_nuxt/nocodb-full.BbgMiZUt.png`, colorLogo),
  Bun.write(`${ROOT}/_nuxt/nocodb.EOS_OGkb.png`, colorLogo),
  Bun.write(`${ROOT}/_nuxt/text.DQwJfW_t.png`, whiteLogo),
])

for (const [filename, size, dark] of [
  ["icon.png", 1024, false],
  ["_nuxt/icon.Fyf0dzyP.png", 1024, false],
  ["apple-touch-icon-180x180.png", 180, false],
  ["pwa-64x64.png", 64, false],
  ["pwa-192x192.png", 192, false],
  ["pwa-512x512.png", 512, false],
  ["pwa-512x512-dark.png", 512, true],
  ["pwa-maskable-512x512.png", 512, true],
] as const) {
  await sharp(Buffer.from(iconSvg(size, dark))).png().toFile(`${ROOT}/${filename}`)
}

await Bun.write(`${ROOT}/favicon.svg`, iconSvg(64, false))
console.log("Generated airDB light, dark, application icon, and favicon assets")
