/* Final Logo Choreography — ปลาส้มหอม บ้านเรา
 * Full-viewport-width sweeping 3-color ribbons (top-left & bottom-right)
 * flutter gracefully outside the logo, then glide smoothly INTO the medallion
 * on scroll, triggering a lively Pla Tapian fish flick & proud head-lift.
 * 100% reversible, render-on-demand rAF, honors prefers-reduced-motion.
 */
(function () {
  var stage = document.getElementById('final-logo-stage');
  if (!stage) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('is-docked');
    return;
  }

  var paths = [].slice.call(stage.querySelectorAll('.fl-ribbon-path'));
  var innerMasks = [].slice.call(stage.querySelectorAll('.fl-inner-veil'));
  var lengths = paths.map(function (p) {
    var len = 0;
    try { len = p.getTotalLength(); } catch (_) { len = 820; }
    p.style.strokeDasharray = len + ' ' + (len + 60);
    return len;
  });

  var clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  var raf = 0;
  var flicked = false;
  var flickTimer = 0;

  function update() {
    raf = 0;
    var r = stage.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var docH = document.documentElement.scrollHeight;
    var scrollY = window.scrollY || document.documentElement.scrollTop;
    var remaining = docH - (scrollY + vh);

    // Keep ribbons fully extended & fluttering while .final enters lower half of screen,
    // then glide them smoothly INWARD over the last ~360px of scroll into the bottom!
    var rawByRect = clamp((vh * 0.68 - r.top) / (vh * 0.44), 0, 1);
    var rawByBottom = clamp(1 - remaining / 340, 0, 1);
    var raw = Math.max(rawByRect * 0.85, rawByBottom);
    if (remaining <= 6) raw = 1;

    var flowP = easeInOut(clamp(raw / 0.88, 0, 1));
    stage.style.setProperty('--flutter', (1 - flowP).toFixed(3));

    paths.forEach(function (p, idx) {
      var len = lengths[idx];
      var colorIdx = idx % 3;
      // Stagger terracotta -> gold -> olive slightly for organic silk-ribbon motion
      var localP = easeInOut(clamp((raw - colorIdx * 0.045) / 0.80, 0, 1));
      // Negative dashoffset slides stroke cleanly inward from screen edge into the medallion
      p.style.strokeDashoffset = (-len * localP).toFixed(1);
      var op = localP > 0.88 ? (1 - (localP - 0.88) / 0.12) : 1;
      p.style.opacity = clamp(op, 0, 1).toFixed(3);
    });

    // Inner painted ribbons inside medallion stay softly veiled while outer ribbons are out,
    // then reveal seamlessly as the ribbons glide home
    var veilOp = (1 - easeInOut(clamp((raw - 0.22) / 0.58, 0, 1))) * 0.86;
    innerMasks.forEach(function (m) {
      m.style.opacity = clamp(veilOp, 0, 1).toFixed(3);
    });

    // When ribbons finish gliding into the logo -> Fish flicks & lifts its head!
    if (raw >= 0.88 && !flicked) {
      flicked = true;
      stage.classList.add('is-docked');
      stage.classList.remove('is-flicking');
      void stage.offsetWidth;
      stage.classList.add('is-flicking');
      clearTimeout(flickTimer);
      flickTimer = setTimeout(function () {
        stage.classList.remove('is-flicking');
      }, 1200);
    } else if (raw < 0.35 && flicked) {
      flicked = false;
      stage.classList.remove('is-docked', 'is-flicking');
    }
  }

  function requestUpdate() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate, { passive: true });
  update();
})();
