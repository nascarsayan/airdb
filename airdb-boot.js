/* AirDB WASM Bootstrap + Demo Sign-In Auto-Prefill */
(function () {
  var BASE_PATH = "/airdb";
  var DEMO_EMAIL = "admin@example.com";
  var DEMO_PASS = "admin123";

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
  });
})();
