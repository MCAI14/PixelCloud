/* PixelCloud PWA: registers the service worker and offers install.
   The worker only caches this site's static shell — never account
   data (see sw.js). Install button appears only when the browser
   says the app is installable; iOS gets the manual hint instead. */
(function () {
  "use strict";
  var script = document.currentScript;
  var base = script && script.src ? new URL(".", script.src) : new URL(".", location.href);
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(new URL("sw.js", base), { scope: base.pathname })
        .catch(function () { /* PWA is an extra; the site works without it */ });
    });
  }
  var pt = (document.documentElement.lang || "").toLowerCase().indexOf("pt") === 0;
  try { pt = (localStorage.getItem("ca-lang") || (pt ? "pt" : "en")) === "pt"; } catch (e) {}
  var T = pt
    ? { install: "Instalar app", ios: "Para instalar: Partilhar \u2192 Adicionar ao ecr\u00e3 principal", close: "Fechar" }
    : { install: "Install app", ios: "To install: Share \u2192 Add to Home Screen", close: "Close" };
  var standalone = window.matchMedia("(display-mode: standalone)").matches ||
                   window.navigator.standalone === true;
  if (standalone) return;
  var dismissed = 0;
  try { dismissed = +localStorage.getItem("ca-pwa-dismissed") || 0; } catch (e) {}
  if (Date.now() - dismissed < 14 * 24 * 3600 * 1000) return;
  function dismiss(el) {
    try { localStorage.setItem("ca-pwa-dismissed", String(Date.now())); } catch (e) {}
    if (el) el.remove();
  }
  function bar(label, onTap) {
    var el = document.createElement("div");
    el.id = "ca-pwa-install";
    el.setAttribute("style",
      "position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:99999;" +
      "display:flex;gap:8px;align-items:center;padding:10px 14px;border-radius:999px;" +
      "background:rgba(20,20,28,.72);color:#fff;backdrop-filter:blur(18px) saturate(1.6);" +
      "-webkit-backdrop-filter:blur(18px) saturate(1.6);border:1px solid rgba(255,255,255,.25);" +
      "box-shadow:0 10px 32px rgba(0,0,0,.35);font:600 14px system-ui,sans-serif;max-width:min(92vw,420px)");
    var b = document.createElement("button");
    b.textContent = "☁️ " + label;
    b.setAttribute("style", "background:none;border:0;color:#fff;font:inherit;cursor:pointer;padding:0;text-align:left");
    b.addEventListener("click", function () { onTap(el); });
    var x = document.createElement("button");
    x.textContent = "\u00d7"; x.setAttribute("aria-label", T.close);
    x.setAttribute("style", "background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:0 2px");
    x.addEventListener("click", function () { dismiss(el); });
    el.appendChild(b); el.appendChild(x);
    document.body.appendChild(el);
    return el;
  }
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    if (document.getElementById("ca-pwa-install")) return;
    bar(T.install, function (el) {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function (c) {
        deferred = null;
        if (c && c.outcome === "accepted") el.remove(); else dismiss(el);
      });
    });
  });
  window.addEventListener("appinstalled", function () {
    var el = document.getElementById("ca-pwa-install");
    if (el) el.remove();
  });
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  if (ios) {
    window.addEventListener("load", function () {
      setTimeout(function () {
        if (!document.getElementById("ca-pwa-install"))
          bar(T.ios, function (el) { dismiss(el); });
      }, 2500);
    });
  }
})();
