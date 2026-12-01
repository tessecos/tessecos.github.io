/* Farland share panel for the end screens of Burn Notes and Sky Lanterns.
   - "Share video": Web Share API Level 2 with the recorded file (native share sheet on phones: WeChat, Douyin/TikTok,
     Xiaohongshu, Instagram, WhatsApp…). Shown only when the browser can share files.
   - "Share link": plain links to each platform's public share URL, opened in a new tab only when tapped.
   - A hint for apps that have no web share URL (download the video, then post it in the app).
   No third-party scripts, no requests until the person taps a target; nothing is uploaded by Farland.

   FarlandShare.mount(container, {
     url: "https://tessecos.com/<app>/",
     labels: function () { return { shareVideo, shareLink, copyLink, copied, copyFail, shareFail, appHint }; },
     text: function () { return "short localized text"; },
     title: function () { return "page title"; },
     file: function () { return File | null; },   // the finished recording, or null while it isn't ready
     toast: function (msg) {}
   }) -> { update() }   // call update() whenever the language or the recording state changes */
(function () {
  var STYLE =
    ".fs-share{margin:12px 0 4px;text-align:center}" +
    ".fs-video{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:320px;height:44px;margin:0 auto 12px;" +
    "border-radius:999px;border:1px solid rgba(255,215,170,.45);background:rgba(255,255,255,.1);color:inherit;font:inherit;font-size:15px;font-weight:700;cursor:pointer}" +
    ".fs-video:hover{background:rgba(255,255,255,.17)}.fs-video:active{transform:scale(.98)}.fs-video[hidden]{display:none}" +
    ".fs-video svg,.fs-copy svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".fs-label{margin:0 0 7px;font-size:12px;letter-spacing:.04em;opacity:.7}" +
    ".fs-row{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}" +
    ".fs-row a,.fs-copy{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 11px;border-radius:999px;border:1px solid rgba(255,255,255,.18);" +
    "background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:12.5px;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap}" +
    ".fs-row a:hover,.fs-copy:hover{background:rgba(255,255,255,.14)}" +
    ".fs-copy svg{width:14px;height:14px}" +
    ".fs-hint{margin:9px 0 0;font-size:11.5px;line-height:1.45;opacity:.62}";

  var TARGETS = [
    { id: "x", name: "X", href: function (u, t) { return "https://twitter.com/intent/tweet?text=" + e(t) + "&url=" + e(u); } },
    { id: "facebook", name: "Facebook", href: function (u) { return "https://www.facebook.com/sharer/sharer.php?u=" + e(u); } },
    { id: "whatsapp", name: "WhatsApp", href: function (u, t) { return "https://wa.me/?text=" + e(t + " " + u); } },
    { id: "telegram", name: "Telegram", href: function (u, t) { return "https://t.me/share/url?url=" + e(u) + "&text=" + e(t); } },
    { id: "reddit", name: "Reddit", href: function (u, t) { return "https://www.reddit.com/submit?url=" + e(u) + "&title=" + e(t); } },
    { id: "line", name: "LINE", href: function (u) { return "https://social-plugins.line.me/lineit/share?url=" + e(u); } },
    { id: "weibo", name: "微博 Weibo", href: function (u, t) { return "https://service.weibo.com/share/share.php?url=" + e(u) + "&title=" + e(t); } }
  ];

  function e(s) { return encodeURIComponent(s); }

  function injectStyle() {
    if (document.getElementById("farland-share-style")) return;
    var st = document.createElement("style");
    st.id = "farland-share-style";
    st.textContent = STYLE;
    document.head.appendChild(st);
  }

  function canShareFile(file) {
    if (!file || !navigator.share || !navigator.canShare) return false;
    try { return navigator.canShare({ files: [file] }); } catch (err) { return false; }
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
    var root = document.createElement("div");
    root.className = "fs-share";
    root.innerHTML =
      '<button type="button" class="fs-video" hidden>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>' +
        '<span class="fs-video-label"></span></button>' +
      '<p class="fs-label"></p>' +
      '<div class="fs-row"></div>' +
      '<p class="fs-hint"></p>';
    container.appendChild(root);

    var videoBtn = root.querySelector(".fs-video");
    var row = root.querySelector(".fs-row");
    var links = TARGETS.map(function (tg) {
      var a = document.createElement("a");
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("data-share", tg.id);
      a.textContent = tg.name;
      row.appendChild(a);
      return { tg: tg, a: a };
    });
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "fs-copy";
    copyBtn.setAttribute("data-share", "copy");
    copyBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg><span></span>';
    row.appendChild(copyBtn);

    function toast(msg) { if (opts.toast) opts.toast(msg); }

    videoBtn.addEventListener("click", function () {
      var file = opts.file();
      if (!canShareFile(file)) return;
      var data = { files: [file], title: opts.title(), text: opts.text() + " " + opts.url };
      navigator.share(data).catch(function (err) {
        if (err && err.name === "AbortError") return;
        // Some share targets refuse files together with text; try the file alone once.
        navigator.share({ files: [file] }).catch(function (err2) {
          if (err2 && err2.name !== "AbortError") toast(opts.labels().shareFail);
        });
      });
    });

    copyBtn.addEventListener("click", function () {
      var L = opts.labels();
      copyText(opts.url).then(function () { toast(L.copied); }, function () { toast(L.copyFail); });
    });

    function update() {
      var L = opts.labels();
      var text = opts.text();
      videoBtn.querySelector(".fs-video-label").textContent = L.shareVideo;
      videoBtn.hidden = !canShareFile(opts.file());
      root.querySelector(".fs-label").textContent = L.shareLink;
      root.querySelector(".fs-hint").textContent = L.appHint;
      copyBtn.querySelector("span").textContent = L.copyLink;
      links.forEach(function (l) {
        l.a.href = l.tg.href(opts.url, text);
        l.a.title = l.tg.name;
      });
    }

    update();
    return { update: update, element: root };
  }

  window.FarlandShare = { mount: mount };
})();
