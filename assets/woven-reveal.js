/* Phase 1 Signature Moment: Photorealistic 3-Color Woven Palm-Leaf Pla Tapian -> Real Crispy Fried Pla Som Match-Cut
   Pure deterministic F(progress) — 100% reversible on scroll up/down, render-on-demand rAF,
   zero cartoon SVG polygons, zero neon glow, honors prefers-reduced-motion. */
(function () {
  var d = document;
  var runway = d.getElementById('hero-runway');
  var reveal = d.getElementById('woven-reveal');
  var dishLayer = d.getElementById('woven-dish');
  var craftLayer = d.getElementById('woven-craft-svg');
  var holes = [].slice.call(d.querySelectorAll('#woven-unweave-mask .m-hole'));
  var tagEl = d.getElementById('woven-tag');

  if (!runway || !reveal || !dishLayer || !craftLayer || !holes.length) return;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    reveal.style.opacity = '0';
    return;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function range(p, a, b) { return smooth((p - a) / (b - a)); }

  var lastP = -1;
  var scheduled = false;

  // Deterministic pure frame function: F(progress)
  function renderFrame(p) {
    // 0.00 -> 0.24: Photorealistic 3-color woven Pla Tapian glides cleanly over the 4K hero
    var stageIn = range(p, 0.01, 0.20);
    reveal.style.opacity = stageIn.toFixed(3);

    // Subtle tactile zoom-settle as the woven craft enters
    var entryScale = 1.06 - 0.06 * range(p, 0.01, 0.34);
    craftLayer.style.transform = 'scale(' + entryScale.toFixed(4) + ')';

    // Real fried fish (plated.jpg) sits ready underneath the woven mask by p=0.22
    var dishOp = range(p, 0.14, 0.30);
    dishLayer.style.opacity = dishOp.toFixed(3);

    // 0.34 -> 0.86: Invisible diamond-lattice mask opens head-to-tail along the woven palm-leaf grid,
    // unweaving the real palm-leaf Pla Tapian square-by-square into the real crispy fried Pla Som!
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i];
      var delay = i * 0.018;
      var openT = range(p, 0.34 + delay, 0.58 + delay);
      // Black polygon grows from scale(0) -> scale(1.22) inside white SVG mask = cuts open that weave cell
      var sc = openT * 1.24;
      h.style.transform = 'scale(' + sc.toFixed(3) + ')';
    }

    // 0.82 -> 0.96: Final gentle dissolve of outer banana-leaf edge into pure plated.jpg
    var craftOut = 1 - range(p, 0.82, 0.96);
    craftLayer.style.opacity = craftOut.toFixed(3);

    // Artisanal caption cue
    if (tagEl) {
      var tagOp = range(p, 0.12, 0.24) * (1 - range(p, 0.80, 0.94));
      tagEl.style.opacity = clamp(tagOp, 0, 1).toFixed(3);
      if (p < 0.42) {
        tagEl.textContent = 'ปลาตะเพียนสานใบลาน 3 สี · ส้มอิฐ · ทองกรอบ · เขียวใบตอง';
      } else {
        tagEl.textContent = 'คลี่ลายสาน... สู่ปลาส้มปลาตะเพียนทอดเหลืองกรอบทั้งตัว';
      }
    }

    runway.setAttribute('data-woven-p', p.toFixed(3));
  }

  function computeProgress() {
    var rect = runway.getBoundingClientRect();
    var total = runway.offsetHeight - window.innerHeight;
    if (total <= 1) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  function tick() {
    scheduled = false;
    if (d.hidden) return;
    var p = computeProgress();
    if (Math.abs(p - lastP) > 0.0005) {
      lastP = p;
      renderFrame(p);
    }
  }

  function requestTick() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(tick);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () { lastP = -1; requestTick(); }, { passive: true });
  d.addEventListener('visibilitychange', function () { if (!d.hidden) requestTick(); });

  renderFrame(computeProgress());
})();
