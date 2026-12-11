/* AirDB in-browser WASM Service Worker */
const BASE_PATH = "/airdb";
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
