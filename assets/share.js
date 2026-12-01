/* Share panel for the end screens of Burn Notes and Sky Lanterns.
   - "Copy link": one tap copies the page URL and shows the "copied" toast.
   - "Share": the browser's native Web Share API (iOS / Android share sheet: Messages, AirDrop, WhatsApp, Instagram…).
   - Where navigator.share is missing (most desktop browsers) the panel falls back to plain share links for
     X, Facebook, WhatsApp, Messenger, Reddit and Pinterest, opened in a new tab only when tapped.
   No third-party scripts, no requests until the person taps a target.

   FarlandShare.mount(container, {
     url: "https://tessecos.com/<app>/",
     labels: function () { return { shareBtn, shareLink, copyLink, copied, copyFail, shareFail }; },
     text: function () { return "short localized text"; },
     title: function () { return "page title"; },
     image: function () { return "https://tessecos.com/og/<app>.png"; },   // used by Pinterest
     toast: function (msg) {}
   }) -> { update() }   // call update() whenever the language changes */
(function () {
  var STYLE =
    ".fs-share{margin:12px 0 4px;text-align:center}" +
    ".fs-label{margin:0 0 7px;font-size:12px;letter-spacing:.04em;opacity:.7}" +
    ".fs-row{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}" +
    ".fs-row a,.fs-row button{display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);" +
    "background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:12.5px;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap}" +
    ".fs-row a:hover,.fs-row button:hover{background:rgba(255,255,255,.14)}.fs-row button:active{transform:scale(.98)}" +
    ".fs-row button[hidden]{display:none}" +
    ".fs-row svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".fs-native{border-color:rgba(255,215,170,.45)!important;background:rgba(255,255,255,.1)!important}" +
    ".fs-more[hidden]{display:none}.fs-more{margin-top:8px}";

  var TARGETS = [
    { id: "x", name: "X", href: function (u, t) { return "https://twitter.com/intent/tweet?text=" + e(t) + "&url=" + e(u); } },
    { id: "facebook", name: "Facebook", href: function (u) { return "https://www.facebook.com/sharer/sharer.php?u=" + e(u); } },
    { id: "whatsapp", name: "WhatsApp", href: function (u, t) { return "https://wa.me/?text=" + e(t + " " + u); } },
    { id: "messenger", name: "Messenger", href: function (u) { return "https://www.facebook.com/dialog/send?app_id=291494419107518&link=" + e(u) + "&redirect_uri=" + e(u); } },
    { id: "reddit", name: "Reddit", href: function (u, t) { return "https://www.reddit.com/submit?url=" + e(u) + "&title=" + e(t); } },
    { id: "pinterest", name: "Pinterest", href: function (u, t, img) { return "https://www.pinterest.com/pin/create/button/?url=" + e(u) + "&description=" + e(t) + (img ? "&media=" + e(img) : ""); } }
  ];

  function e(s) { return encodeURIComponent(s); }

  function injectStyle() {
    if (document.getElementById("farland-share-style")) return;
    var st = document.createElement("style");
    st.id = "farland-share-style";
    st.textContent = STYLE;
    document.head.appendChild(st);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) {}
      ta.remove();
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  function mount(container, opts) {
    injectStyle();
    var hasNative = typeof navigator.share === "function";
    var root = document.createElement("div");
    root.className = "fs-share";
    root.innerHTML =
      '<p class="fs-label"></p>' +
      '<div class="fs-row">' +
        '<button type="button" class="fs-native" data-share="native"' + (hasNative ? "" : " hidden") + '>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span></span></button>' +
        '<button type="button" class="fs-copy" data-share="copy">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg><span></span></button>' +
      '</div>' +
      '<div class="fs-row fs-more"' + (hasNative ? " hidden" : "") + '></div>';
    container.appendChild(root);

    var nativeBtn = root.querySelector(".fs-native");
    var copyBtn = root.querySelector(".fs-copy");
    var more = root.querySelector(".fs-more");
    var links = TARGETS.map(function (tg) {
      var a = document.createElement("a");
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("data-share", tg.id);
      a.textContent = tg.name;
      more.appendChild(a);
      return { tg: tg, a: a };
    });

    function toast(msg) { if (opts.toast) opts.toast(msg); }

    nativeBtn.addEventListener("click", function () {
      navigator.share({ title: opts.title(), text: opts.text(), url: opts.url }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        toast(opts.labels().shareFail);
      });
    });

    copyBtn.addEventListener("click", function () {
      var L = opts.labels();
      copyText(opts.url).then(function () { toast(L.copied); }, function () { toast(L.copyFail); });
    });

    function update() {
      var L = opts.labels();
      var text = opts.text();
      var img = opts.image ? opts.image() : "";
      root.querySelector(".fs-label").textContent = L.shareLink;
      nativeBtn.querySelector("span").textContent = L.shareBtn;
      copyBtn.querySelector("span").textContent = L.copyLink;
      links.forEach(function (l) {
        l.a.href = l.tg.href(opts.url, text, img);
        l.a.title = l.tg.name;
      });
    }

    update();
    return { update: update, element: root };
  }

  window.FarlandShare = { mount: mount };
})();
