/* Privacy-First Group & Creative UTM Telemetry Beacon + Meta Pixel for ปลาส้มหอม บ้านเรา (biz=plasomhom)
   Honors Global Privacy Control (GPC), Do Not Track, and ?notrack=1. */
(function () {
  try {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
    if (location.search.indexOf("notrack=1") !== -1) return;

    const META_PIXEL_ID = "1098325303265682";
    const TIKTOK_PIXEL_ID = "";
    const ENDPOINT = "https://jarvis-penthouse.holyboom18.workers.dev/api/telemetry";
    const qs = new URLSearchParams(location.search);
    const utmSource = (qs.get("utm_source") || "").slice(0, 64);
    const utmMedium = (qs.get("utm_medium") || "").slice(0, 64);
    const utmCampaign = (qs.get("utm_campaign") || "").slice(0, 96);
    const utmContent = (qs.get("utm_content") || "").slice(0, 96);
    const fbclid = (qs.get("fbclid") || "").slice(0, 96);
    const ttclid = (qs.get("ttclid") || "").slice(0, 96);
    const pagePath = location.pathname || "/";

    function classifyPage(p) {
      if (p === "/") return "home";
      if (p.indexOf("/price-shipping") === 0) return "pricing";
      if (p.indexOf("/how-to-fry") === 0) return "how_to_fry";
      if (p.indexOf("/faq") === 0) return "faq";
      if (p.indexOf("/recipes/") === 0) return "recipe";
      if (p.indexOf("/guide") === 0) return "guide";
      return "other";
    }
    const pageCategory = classifyPage(pagePath);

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
        if (pageCategory === "home" || pageCategory === "pricing") {
          window.fbq("track", "ViewContent", {
            content_name: pageCategory === "home" ? "Plasomhom Home" : "Plasomhom Price & Shipping",
            content_ids: ["PSH-TRIAL-3", "PSH-PROMO-9"],
            content_type: "product",
            currency: "THB",
            value: 239
          });
        } else {
          window.fbq("track", "ViewContent", {
            content_name: document.title || pagePath,
            content_category: pageCategory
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
    let scroll50 = false;
    let scroll85 = false;

    function pushInteraction(type, target) {
      if (interactions.length >= 25) return;
      interactions.push({ type: type, target: String(target || "").slice(0, 80), ts: new Date().toISOString() });
    }

    // Passive scroll-depth milestones (50% and 85%) for high-intent reader signal
    window.addEventListener("scroll", function () {
      try {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = (window.scrollY || window.pageYOffset || 0) / maxScroll;
        if (!scroll50 && pct >= 0.5) {
          scroll50 = true;
          pushInteraction("scroll_50", pagePath);
          if (window.fbq) window.fbq("trackCustom", "DeepRead", { page: pagePath, category: pageCategory, depth: 50 });
        }
        if (!scroll85 && pct >= 0.85) {
          scroll85 = true;
          pushInteraction("scroll_85", pagePath);
          if (window.fbq) window.fbq("trackCustom", "DeepRead", { page: pagePath, category: pageCategory, depth: 85 });
        }
      } catch (_) {}
    }, { passive: true });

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
          if (window.fbq) window.fbq("track", "Contact", { content_name: "LINE OA @plasomhom", page: pagePath });
        } catch (_) {}
        flush(true);
      } else if (href.indexOf("tel:") === 0) {
        pushInteraction("click_phone", "store_phone");
        try {
          if (window.fbq) window.fbq("track", "Contact", { content_name: "Store Phone", page: pagePath });
        } catch (_) {}
        flush(true);
      }
    }, true);

    function flush(force) {
      const totalSeconds = Math.round(((Date.now() - startedAt) / 1000) * 10) / 10;
      if (!force && totalSeconds < 3 && interactions.length === 0) return;
      if (sent && !force) return;
      sent = true;

      const hasCta = interactions.some(function (x) { return x.type.indexOf("click_") === 0; });
      const payload = {
        biz: "plasomhom",
        sessionId: sessionId,
        page: pagePath,
        pageCategory: pageCategory,
        utmSource: utmSource || (fbclid ? "facebook" : (ttclid ? "tiktok" : "")),
        utmMedium: utmMedium,
        utmCampaign: utmCampaign,
        utmContent: utmContent,
        hasFbclid: Boolean(fbclid),
        hasTtclid: Boolean(ttclid),
        scrollDepth: scroll85 ? 85 : (scroll50 ? 50 : 0),
        referrer: (document.referrer || "").slice(0, 200),
        device: window.innerWidth <= 768 ? "mobile" : "desktop",
        viewport: window.innerWidth + "x" + window.innerHeight,
        totalSeconds: Math.max(totalSeconds, force ? 3 : totalSeconds),
        interactions: interactions,
        behaviorClass: hasCta ? "high_intent_cta" : (scroll50 ? "deep_reader" : "group_reader"),
        intentScore: hasCta ? 85 : (scroll85 ? 65 : (scroll50 ? 50 : (utmCampaign || fbclid || ttclid ? 45 : 25))),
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
