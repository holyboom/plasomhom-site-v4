/* Phase 1 Signature Moment: Woven 3-Color Pla Tapian -> Real Crispy Fried Pla Som Match-Cut
   Pure deterministic F(progress) — 100% reversible on scroll up/down, render-on-demand rAF,
   zero neon glow, zero full-screen canvas overhead, honors prefers-reduced-motion. */
(function () {
  var d = document;
  var runway = d.getElementById('hero-runway');
  var reveal = d.getElementById('woven-reveal');
  var dishLayer = d.getElementById('woven-dish');
  var svg = d.getElementById('woven-svg');
  var strips = [].slice.call(d.querySelectorAll('#woven-svg .w-strip'));
  var cells = [].slice.call(d.querySelectorAll('#woven-svg .w-cell'));
  var tagEl = d.getElementById('woven-tag');

  if (!runway || !reveal || !dishLayer || !svg || !strips.length) return;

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
    // Stage opacity: 0% resting hero (subtle woven tail hint) -> full stage during 0.05..0.96 -> settles cleanly
    var stageIn = range(p, 0.01, 0.14);
    reveal.style.opacity = (stageIn * 0.98).toFixed(3);

    // Phase A (0.00 -> 0.38): 8 woven strips glide & interlock into the Thai Pla Tapian silhouette
    // Phase B (0.38 -> 0.78): Woven diamond cells open along scored skin -> Match Cut reveals plated.jpg
    // Phase C (0.78 -> 1.00): Gold melts into crispy skin, Green settles on banana leaf, Spice settles by chili
    var weaveIn = range(p, 0.02, 0.36);
    var unweave = range(p, 0.42, 0.84);
    var settleOut = range(p, 0.78, 0.98);

    // Reveal the real fried fish (plated.jpg) cleanly underneath the woven lattice during Match Cut
    var dishOpacity = range(p, 0.34, 0.68);
    dishLayer.style.opacity = dishOpacity.toFixed(3);

    // Animate each of the 8 woven palm-leaf strips deterministically
    for (var i = 0; i < strips.length; i++) {
      var el = strips[i];
      var dxIn = Number(el.getAttribute('data-dx') || 0);
      var dyIn = Number(el.getAttribute('data-dy') || 0);
      var dxOut = Number(el.getAttribute('data-ox') || 0);
      var dyOut = Number(el.getAttribute('data-oy') || 0);
      var rotIn = Number(el.getAttribute('data-rot') || 0);
      var delay = i * 0.032;

      var tIn = range(p, 0.02 + delay, 0.34 + delay * 0.5);
      var tOut = range(p, 0.48 + delay, 0.92);

      var tx = dxIn * (1 - tIn) + dxOut * tOut;
      var ty = dyIn * (1 - tIn) + dyOut * tOut;
      var rot = rotIn * (1 - tIn) + (dxOut * 0.035) * tOut;
      var op = tIn * (1 - tOut * 0.92);

      el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
      el.style.opacity = clamp(op, 0, 1).toFixed(3);
    }

    // Animate the woven diamond scored-skin cutouts opening in head-to-tail stagger
    for (var j = 0; j < cells.length; j++) {
      var c = cells[j];
      var cDelay = j * 0.022;
      var openT = range(p, 0.38 + cDelay, 0.70 + cDelay);
      // Scale from 1 (closed woven diamond) -> 0 (opened to reveal real fried fish skin underneath)
      var sc = 1 - openT;
      c.style.transform = 'scale(' + sc.toFixed(3) + ')';
      c.style.opacity = (1 - openT * 0.95).toFixed(3);
    }

    // Subtle artisanal caption cue (appears mid-weave, fades once real dish takes over)
    if (tagEl) {
      var tagOp = range(p, 0.14, 0.28) * (1 - range(p, 0.72, 0.88));
      tagEl.style.opacity = clamp(tagOp, 0, 1).toFixed(3);
      if (p < 0.44) {
        tagEl.textContent = 'งานสานปลาตะเพียน 3 สี · ส้มอิฐ · ทองกรอบ · เขียวใบตอง';
      } else {
        tagEl.textContent = 'คลี่ลายบั้ง... สู่ปลาส้มปลาตะเพียนทอดเหลืองกรอบทั้งตัว';
      }
    }

    // Expose numeric progress for automated testing / verification
    runway.setAttribute('data-woven-p', p.toFixed(3));
    void weaveIn; void unweave; void settleOut;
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

  // Initial deterministic paint
  renderFrame(computeProgress());
})();
