/* Final Logo Choreography — ปลาส้มหอม บ้านเรา
 * Top & bottom 3-color logo ribbons flutter outside before scroll arrival,
 * then flow smoothly back INTO the logo medallion on scroll, triggering
 * a subtle spring flick + proud head-lift on the Pla Tapian fish.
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
    try { len = p.getTotalLength(); } catch (_) { len = 420; }
    p.style.strokeDasharray = len + ' ' + (len + 40);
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
    // progress 0 when stage enters bottom of viewport (top = vh * 0.96)
    // progress 1 when stage settles near center/upper-middle (top = vh * 0.34)
    // Also reaches 1 cleanly when scrolled all the way to the bottom of the page
    var raw = clamp((vh * 0.96 - r.top) / (vh * 0.62), 0, 1);
    var docH = document.documentElement.scrollHeight;
    var scrollBottom = (window.scrollY || document.documentElement.scrollTop) + vh;
    if (docH - scrollBottom < 36) raw = Math.max(raw, 1);

    // Phase A (0.00 -> 0.84): ribbons glide smoothly from outside INTO the logo
    var flowP = easeInOut(clamp(raw / 0.84, 0, 1));

    // Flutter amplitude fades to 0 as ribbons glide home
    stage.style.setProperty('--flutter', (1 - flowP).toFixed(3));

    paths.forEach(function (p, idx) {
      var len = lengths[idx];
      // Stagger each of the 3 colors slightly (terracotta -> gold -> olive)
      var colorIdx = idx % 3;
      var localP = easeInOut(clamp((raw - colorIdx * 0.05) / 0.74, 0, 1));
      // Negative dashoffset slides the visible stroke inward along path direction (outside -> inside logo)
      p.style.strokeDashoffset = (-len * localP).toFixed(1);
      // Fade stroke opacity cleanly right at the end so the real logo artwork takes over seamlessly
      var op = localP > 0.86 ? (1 - (localP - 0.86) / 0.14) : 1;
      p.style.opacity = clamp(op, 0, 1).toFixed(3);
    });

    // Subtle veil over the logo's painted ribbons fades out as the live ribbons flow home
    var veilOp = (1 - easeInOut(clamp((raw - 0.18) / 0.56, 0, 1))) * 0.88;
    innerMasks.forEach(function (m) {
      m.style.opacity = clamp(veilOp, 0, 1).toFixed(3);
    });

    // Phase B (raw >= 0.84): fish flicks & lifts head proudly!
    if (raw >= 0.84 && !flicked) {
      flicked = true;
      stage.classList.add('is-docked');
      stage.classList.remove('is-flicking');
      // Force reflow so re-entry replays smoothly
      void stage.offsetWidth;
      stage.classList.add('is-flicking');
      clearTimeout(flickTimer);
      flickTimer = setTimeout(function () {
        stage.classList.remove('is-flicking');
      }, 1150);
    } else if (raw < 0.35 && flicked) {
      // Reversible: reset when scrolling back up so scrolling down replays the flick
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
