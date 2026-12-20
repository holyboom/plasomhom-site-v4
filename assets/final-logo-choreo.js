/* Final Logo Choreography — ปลาส้มหอม บ้านเรา
 * Photorealistic 3-color woven palm-leaf ribbons (media/final-ribbon-palm.webp)
 * flutter gracefully across the full viewport width outside the logo, then
 * glide smoothly INTO the medallion on scroll, triggering a lively Pla Tapian
 * fish flick & proud head-lift. 100% reversible, render-on-demand rAF.
 */
(function () {
  var stage = document.getElementById('final-logo-stage');
  if (!stage) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('is-docked');
    return;
  }

  var maskPaths = [].slice.call(stage.querySelectorAll('.fl-mask-path'));
  var wingL = document.getElementById('fl-wing-left');
  var wingR = document.getElementById('fl-wing-right');
  var innerMasks = [].slice.call(stage.querySelectorAll('.fl-inner-veil'));

  var lengths = maskPaths.map(function (p) {
    var len = 0;
    try { len = p.getTotalLength(); } catch (_) { len = 820; }
    p.style.strokeDasharray = len + ' ' + (len + 80);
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

    // Ribbons stay fanned out & fluttering while .final enters lower viewport,
    // then glide smoothly inward into the medallion over the last ~360px of scroll
    var rawByRect = clamp((vh * 0.68 - r.top) / (vh * 0.44), 0, 1);
    var rawByBottom = clamp(1 - remaining / 340, 0, 1);
    var raw = Math.max(rawByRect * 0.85, rawByBottom);
    if (remaining <= 6) raw = 1;

    var flowP = easeInOut(clamp(raw / 0.88, 0, 1));
    stage.style.setProperty('--flutter', (1 - flowP).toFixed(3));

    // Retract SVG masks along the sweeping curves (outer edge -> medallion)
    maskPaths.forEach(function (p, idx) {
      var len = lengths[idx];
      var localP = easeInOut(clamp((raw - idx * 0.04) / 0.82, 0, 1));
      p.style.strokeDashoffset = (-len * localP).toFixed(1);
    });

    // Subtle physical inward glide so the palm-leaf strips visibly slide into the logo
    var glide = flowP * 95;
    var wingOp = flowP > 0.86 ? (1 - (flowP - 0.86) / 0.14) : 1;
    if (wingL) {
      wingL.style.transform = 'translateX(' + glide.toFixed(1) + 'px)';
      wingL.style.opacity = clamp(wingOp, 0, 1).toFixed(3);
    }
    if (wingR) {
      wingR.style.transform = 'translateX(' + (-glide).toFixed(1) + 'px)';
      wingR.style.opacity = clamp(wingOp, 0, 1).toFixed(3);
    }

    // Inner painted ribbons inside medallion reveal seamlessly as outer palm-leaf strips arrive
    var veilOp = (1 - easeInOut(clamp((raw - 0.22) / 0.56, 0, 1))) * 0.86;
    innerMasks.forEach(function (m) {
      m.style.opacity = clamp(veilOp, 0, 1).toFixed(3);
    });

    // When ribbons finish gliding home -> Pla Tapian fish flicks & lifts its head proudly!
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
