/* Privacy-First Group & Creative UTM Telemetry Beacon + Meta Pixel for ปลาส้มหอม บ้านเรา (biz=plasomhom)
   Honors Global Privacy Control (GPC), Do Not Track, and ?notrack=1. */
(function () {
  try {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
    if (location.search.indexOf("notrack=1") !== -1) return;

    const META_PIXEL_ID = "1098325303265682";
    const ENDPOINT = "https://jarvis-penthouse.holyboom18.workers.dev/api/telemetry";
    const qs = new URLSearchParams(location.search);
    const utmSource = (qs.get("utm_source") || "").slice(0, 64);
    const utmMedium = (qs.get("utm_medium") || "").slice(0, 64);
    const utmCampaign = (qs.get("utm_campaign") || "").slice(0, 96);
    const utmContent = (qs.get("utm_content") || "").slice(0, 96);

    // Initialize Meta Pixel (deferred, non-blocking)
    (function initMetaPixel() {
      try {
        if (!window.fbq) {
          var n = window.fbq = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
          };
          if (!window._fbq) window._fbq = n;
          n.push = n;
          n.loaded = true;
          n.version = "2.0";
          n.queue = [];
          var t = document.createElement("script");
          t.async = true;
          t.src = "https://connect.facebook.net/en_US/fbevents.js";
          var s = document.getElementsByTagName("script")[0];
          if (s && s.parentNode) s.parentNode.insertBefore(t, s);
          else document.head.appendChild(t);
        }
        window.fbq("init", META_PIXEL_ID);
        window.fbq("track", "PageView");
        var p = location.pathname || "/";
        if (p === "/" || p.indexOf("/price-shipping") === 0) {
          window.fbq("track", "ViewContent", {
            content_name: p === "/" ? "Plasomhom Home" : "Plasomhom Price & Shipping",
            content_ids: ["PSH-TRIAL-3", "PSH-PROMO-9"],
            content_type: "product",
            currency: "THB",
            value: 239
          });
        } else {
          window.fbq("track", "ViewContent", {
            content_name: document.title || p,
            content_category: "Plasomhom Guide"
          });
        }
      } catch (_) {}
    })();

    const sidKey = "psh_tel_sid";
    let sessionId = "";
    try { sessionId = sessionStorage.getItem(sidKey) || ""; } catch (_) {}
    if (!sessionId) {
      sessionId = "psh_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
      try { sessionStorage.setItem(sidKey, sessionId); } catch (_) {}
    }

    const startedAt = Date.now();
    const interactions = [];
    let sent = false;

    function pushInteraction(type, target) {
      if (interactions.length >= 25) return;
      interactions.push({ type: type, target: String(target || "").slice(0, 80), ts: new Date().toISOString() });
    }

    document.addEventListener("click", function (e) {
      const a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a || !a.href) return;
      const href = a.href;
      if (href.indexOf("shop.line.me") !== -1) {
        pushInteraction("click_line_shop", href);
        try {
          if (window.fbq) {
            window.fbq("track", "InitiateCheckout", {
              content_name: "LINE MyShop Click",
              content_ids: ["PSH-TRIAL-3", "PSH-PROMO-9"],
              content_type: "product",
              currency: "THB",
              value: 239
            });
          }
        } catch (_) {}
        flush(true);
      } else if (href.indexOf("lin.ee") !== -1 || href.indexOf("line.me") !== -1) {
        pushInteraction("click_line_oa", href);
        try {
          if (window.fbq) window.fbq("track", "Contact", { content_name: "LINE OA @plasomhom" });
        } catch (_) {}
        flush(true);
      } else if (href.indexOf("tel:") === 0) {
        pushInteraction("click_phone", "store_phone");
        try {
          if (window.fbq) window.fbq("track", "Contact", { content_name: "Store Phone" });
        } catch (_) {}
        flush(true);
      }
    }, true);

    function flush(force) {
      const totalSeconds = Math.round(((Date.now() - startedAt) / 1000) * 10) / 10;
      if (!force && totalSeconds < 3 && interactions.length === 0) return;
      if (sent && !force) return;
      sent = true;

      const payload = {
        biz: "plasomhom",
        sessionId: sessionId,
        page: location.pathname || "/",
        utmSource: utmSource,
        utmMedium: utmMedium,
        utmCampaign: utmCampaign,
        utmContent: utmContent,
        referrer: (document.referrer || "").slice(0, 200),
        device: window.innerWidth <= 768 ? "mobile" : "desktop",
        viewport: window.innerWidth + "x" + window.innerHeight,
        totalSeconds: Math.max(totalSeconds, force ? 3 : totalSeconds),
        interactions: interactions,
        behaviorClass: interactions.length ? "high_intent_cta" : "group_reader",
        intentScore: interactions.length ? 85 : (utmCampaign ? 45 : 25),
        ts: new Date().toISOString()
      };

      try {
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
          mode: "cors"
        }).catch(function () {});
      } catch (_) {}
    }

    setTimeout(function () { flush(false); }, 4500);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flush(false);
    });
  } catch (_) {}
})();
