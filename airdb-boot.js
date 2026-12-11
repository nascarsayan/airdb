/* AirDB WASM Bootstrap + Demo Sign-In Auto-Prefill + Reset/Clear Control */
(function () {
  var BASE_PATH = "/airdb";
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
