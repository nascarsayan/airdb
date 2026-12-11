import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const baseIdx = args.indexOf("--base");
const rawBase = baseIdx !== -1 && args[baseIdx + 1] ? args[baseIdx + 1] : "";
const BASE_PATH = rawBase.replace(/\/+$/, ""); // "" or "/airdb"
const OUT_DIR = "dist-wasm";

console.log(`Building AirDB static WASM site into ${OUT_DIR}/ (BASE_PATH="${BASE_PATH || "/"}")...`);

if (!existsSync(join(OUT_DIR, "pkg", "airdb_bg.wasm"))) {
  throw new Error("Missing dist-wasm/pkg/airdb_bg.wasm — run wasm-pack build first.");
}
if (!existsSync(join(OUT_DIR, "demo.sql"))) {
  throw new Error("Missing dist-wasm/demo.sql — generate demo.sql first.");
}

// Copy UI assets into dist-wasm (preserving pkg/ and demo.sql)
cpSync("assets/nocodb-ui", OUT_DIR, { recursive: true, force: true });

// Remove any stale sw/workbox files and wasm-pack's pkg/.gitignore
for (const stale of ["sw.js", "registerSW.js", "pkg/.gitignore"]) {
  const p = join(OUT_DIR, stale);
  if (existsSync(p)) rmSync(p);
}

const swCode = `/* AirDB in-browser WASM Service Worker */
const BASE_PATH = ${JSON.stringify(BASE_PATH)};
importScripts(BASE_PATH + "/pkg/airdb.js");

let readyPromise = null;
let storedRefreshCookie = "";
let explicitlySignedOut = false;

async function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await wasm_bindgen(BASE_PATH + "/pkg/airdb_bg.wasm");
      const sqlResp = await fetch(BASE_PATH + "/demo.sql");
      if (!sqlResp.ok) throw new Error("Failed to load demo.sql: " + sqlResp.status);
      const sqlText = await sqlResp.text();
      wasm_bindgen.init_airdb(sqlText);
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

const BACKEND_PREFIXES = [
  "/api/",
  "/auth/",
  "/data/",
  "/socket.io",
  "/license",
  "/notice",
];

function stripBase(pathname) {
  if (BASE_PATH && (pathname === BASE_PATH || pathname.startsWith(BASE_PATH + "/"))) {
    return pathname.slice(BASE_PATH.length) || "/";
  }
  return pathname;
}

function isBackendPath(appPath) {
  return BACKEND_PREFIXES.some((p) => appPath === p || appPath.startsWith(p));
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const appPath = stripBase(url.pathname);

  if (isBackendPath(appPath)) {
    event.respondWith(handleBackend(req, appPath, url.search));
    return;
  }

  // SPA navigation fallback under BASE_PATH
  if (req.mode === "navigate" && (!BASE_PATH || url.pathname.startsWith(BASE_PATH))) {
    const lastSeg = appPath.split("/").pop() || "";
    if (!lastSeg.includes(".")) {
      event.respondWith(
        fetch(BASE_PATH + "/index.html").catch(() => fetch(req))
      );
      return;
    }
  }
});

async function handleBackend(req, appPath, search) {
  try {
    await ensureReady();

    if (appPath.endsWith("/auth/user/signout")) {
      explicitlySignedOut = true;
      storedRefreshCookie = "";
    } else if (appPath.endsWith("/auth/user/signin")) {
      explicitlySignedOut = false;
    }

    // Automatic frictionless guest/demo login on first visit (no password form needed!)
    if (
      req.method === "POST" &&
      appPath.endsWith("/auth/token/refresh") &&
      !storedRefreshCookie &&
      !explicitlySignedOut
    ) {
      const signinBody = new TextEncoder().encode(
        JSON.stringify({ email: "admin@example.com", password: "admin123" })
      );
      const res = await wasm_bindgen.handle_request(
        "POST",
        "/api/v1/auth/user/signin",
        JSON.stringify([["content-type", "application/json"]]),
        signinBody
      );
      const respHeaders = new Headers();
      for (const [k, v] of res.headers) {
        if (k.toLowerCase() === "set-cookie") {
          const m = v.match(/refresh_token=([^;]+)/);
          if (m) storedRefreshCookie = m[1] ? "refresh_token=" + m[1] : "";
        } else {
          respHeaders.append(k, v);
        }
      }
      return new Response(res.body, {
        status: res.status,
        headers: respHeaders,
      });
    }

    const headers = [];
    let hasCookie = false;
    for (const [k, v] of req.headers.entries()) {
      if (k.toLowerCase() === "cookie") hasCookie = true;
      headers.push([k, v]);
    }
    if (!hasCookie && storedRefreshCookie) {
      headers.push(["cookie", storedRefreshCookie]);
    }
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const bodyBuf = hasBody ? new Uint8Array(await req.arrayBuffer()) : new Uint8Array(0);
    const res = await wasm_bindgen.handle_request(
      req.method,
      appPath + search,
      JSON.stringify(headers),
      bodyBuf
    );
    const respHeaders = new Headers();
    for (const [k, v] of res.headers) {
      if (k.toLowerCase() === "set-cookie") {
        const m = v.match(/refresh_token=([^;]+)/);
        if (m) {
          storedRefreshCookie = m[1] ? "refresh_token=" + m[1] : "";
        }
      } else {
        respHeaders.append(k, v);
      }
    }
    return new Response(res.body, {
      status: res.status,
      headers: respHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ msg: "AirDB WASM error: " + String(err) }),
      { status: 500, headers: { "content-type": "application/json" } }
    );
  }
}
`;

writeFileSync(join(OUT_DIR, "sw.js"), swCode);

const bootCode = `/* AirDB WASM Bootstrap + Demo Sign-In Auto-Prefill + Reset/Clear Control */
(function () {
  var BASE_PATH = ${JSON.stringify(BASE_PATH)};
  var DEMO_EMAIL = "admin@example.com";
  var DEMO_PASS = "admin123";

  // Avoid prompting for persistent storage quota since the WASM demo runs in-memory
  try {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      navigator.storage.persist = function () {
        return Promise.resolve(false);
      };
    }
  } catch (_) {}

  function showSplash() {
    if (document.getElementById("airdb-wasm-splash")) return;
    var el = document.createElement("div");
    el.id = "airdb-wasm-splash";
    el.style.cssText =
      "position:fixed;inset:0;z-index:999999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#1e293b;";
    el.innerHTML =
      '<div style="width:56px;height:56px;border-radius:14px;border:4px solid #3544d8;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:32px;color:#3544d8;position:relative;margin-bottom:16px;">A<span style="position:absolute;right:-4px;bottom:-4px;width:12px;height:12px;border-radius:999px;background:#f43f5e;"></span></div>' +
      '<div style="font-size:18px;font-weight:600;margin-bottom:6px;">Starting AirDB in Browser (WASM)</div>' +
      '<div style="font-size:13px;color:#64748b;">Loading SQLite + Rust engine &amp; Enterprise Operations Hub...</div>';
    if (document.body) {
      document.body.appendChild(el);
    } else {
      document.addEventListener("DOMContentLoaded", function () {
        if (!document.getElementById("airdb-wasm-splash")) document.body.appendChild(el);
      });
    }
  }

  if ("serviceWorker" in navigator) {
    var swUrl = BASE_PATH + "/sw.js";
    var scope = BASE_PATH + "/";
    if (!navigator.serviceWorker.controller) {
      showSplash();
      navigator.serviceWorker
        .register(swUrl, { scope: scope })
        .then(function () {
          return navigator.serviceWorker.ready;
        })
        .then(function () {
          if (navigator.serviceWorker.controller) {
            window.location.reload();
          } else {
            navigator.serviceWorker.addEventListener(
              "controllerchange",
              function () {
                window.location.reload();
              },
              { once: true }
            );
          }
        })
        .catch(function (err) {
          console.error("AirDB SW registration failed:", err);
        });
    } else {
      navigator.serviceWorker.register(swUrl, { scope: scope }).catch(function () {});
    }
  }

  // Prefill demo credentials on the Sign In screen for a frictionless experience
  function setNativeValue(input, value) {
    var proto = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
    if (proto && proto.set) {
      proto.set.call(input, value);
    } else {
      input.value = value;
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  var prefilled = false;
  function tryPrefillSignin() {
    if (prefilled) return;
    if (window.location.pathname.indexOf("signin") === -1) return;
    var emailInput =
      document.querySelector('input[type="email"]') ||
      document.querySelector('input[name="email"]') ||
      document.querySelector('input[placeholder*="mail" i]');
    var passInput = document.querySelector('input[type="password"]');
    if (emailInput && passInput) {
      if (!emailInput.value) setNativeValue(emailInput, DEMO_EMAIL);
      if (!passInput.value) setNativeValue(passInput, DEMO_PASS);
      prefilled = true;
    }
  }

  window.addEventListener("DOMContentLoaded", function () {
    var observer = new MutationObserver(function () {
      if (window.location.pathname.indexOf("signin") !== -1) {
        tryPrefillSignin();
      } else {
        prefilled = false;
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(tryPrefillSignin, 250);
    setTimeout(tryPrefillSignin, 800);

    // Subtle floating button to wipe all browser state (SW, caches, storage) & reset demo
    if (!document.getElementById("airdb-reset-btn")) {
      var btn = document.createElement("button");
      btn.id = "airdb-reset-btn";
      btn.type = "button";
      btn.title = "Unregister Service Worker and clear all local browser demo state";
      btn.textContent = "Clear Demo Data";
      btn.style.cssText =
        "position:fixed;right:14px;bottom:10px;z-index:9999;padding:5px 10px;border-radius:6px;border:1px solid #cbd5e1;background:rgba(255,255,255,0.92);color:#475569;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;font-size:11px;font-weight:500;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.08);backdrop-filter:blur(4px);";
      btn.addEventListener("mouseenter", function () {
        btn.style.borderColor = "#f43f5e";
        btn.style.color = "#e11d48";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.borderColor = "#cbd5e1";
        btn.style.color = "#475569";
      });
      btn.addEventListener("click", async function () {
        btn.disabled = true;
        btn.textContent = "Clearing...";
        try {
          localStorage.clear();
          sessionStorage.clear();
          if ("caches" in window) {
            var keys = await caches.keys();
            await Promise.all(keys.map(function (k) { return caches.delete(k); }));
          }
          if ("indexedDB" in window && indexedDB.databases) {
            var dbs = await indexedDB.databases();
            await Promise.all(
              dbs.map(function (db) {
                return db.name ? new Promise(function (res) {
                  var req = indexedDB.deleteDatabase(db.name);
                  req.onsuccess = req.onerror = req.onblocked = res;
                }) : Promise.resolve();
              })
            );
          }
          if ("serviceWorker" in navigator) {
            var regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map(function (r) { return r.unregister(); }));
          }
        } catch (e) {
          console.warn("AirDB cleanup warning:", e);
        }
        window.location.href = BASE_PATH + "/";
      });
      document.body.appendChild(btn);
    }
  });
})();
`;

writeFileSync(join(OUT_DIR, "airdb-boot.js"), bootCode);

// Rewrite HTML files
const bootTag = `<script src="${BASE_PATH}/airdb-boot.js"></script>`;
let htmlFiles = 0;

for await (const relPath of new Bun.Glob("**/*.html").scan(OUT_DIR)) {
  const fullPath = join(OUT_DIR, relPath);
  let html = await Bun.file(fullPath).text();

  if (!html.includes("airdb-boot.js")) {
    html = html.replace("<head>", `<head>${bootTag}`);
  }

  if (BASE_PATH) {
    html = html
      .replaceAll('baseURL:"/"', `baseURL:"${BASE_PATH}/"`)
      .replaceAll('cdnURL:"/"', `cdnURL:"${BASE_PATH}/"`)
      .replaceAll('ncBackendUrl:""', `ncBackendUrl:"${BASE_PATH}"`)
      .replaceAll('"#entry":"/_nuxt/', `"#entry":"${BASE_PATH}/_nuxt/`)
      .replaceAll('href="/_nuxt/', `href="${BASE_PATH}/_nuxt/`)
      .replaceAll('src="/_nuxt/', `src="${BASE_PATH}/_nuxt/`)
      .replaceAll('href="/favicon.', `href="${BASE_PATH}/favicon.`)
      .replaceAll('href="/apple-touch-icon', `href="${BASE_PATH}/apple-touch-icon`)
      .replaceAll('href="/manifest.webmanifest"', `href="${BASE_PATH}/manifest.webmanifest"`);
  }

  await Bun.write(fullPath, html);
  htmlFiles++;
}

// Copy index.html -> 404.html for GitHub Pages SPA routing, and add .nojekyll
cpSync(join(OUT_DIR, "index.html"), join(OUT_DIR, "404.html"), { force: true });
writeFileSync(join(OUT_DIR, ".nojekyll"), "");

console.log(`Built static WASM site in ${OUT_DIR}/ (${htmlFiles} HTML files patched).`);
