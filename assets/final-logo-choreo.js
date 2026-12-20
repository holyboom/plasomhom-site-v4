/* Final Logo Choreography — ปลาส้มหอม บ้านเรา
 * Photorealistic 3-color woven palm-leaf ribbons (media/final-ribbon-palm-v2.webp)
 * flutter gracefully across the full viewport width outside the logo, then
 * physically glide ALL THE WAY INTO the medallion (clipped cleanly at medallion
 * center with zero sliced edges), triggering the Pla Tapian fish flick & head-lift.
 */
(function () {
  var stage = document.getElementById('final-logo-stage');
  if (!stage) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('is-docked');
    return;
  }

  var wingL = document.getElementById('fl-wing-left');
  var wingR = document.getElementById('fl-wing-right');
  var innerMasks = [].slice.call(stage.querySelectorAll('.fl-inner-veil'));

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

    // Stay fanned out & fluttering while .final enters lower viewport,
    // then physically draw both woven palm-leaf wings into the medallion over the last ~360px
    var rawByRect = clamp((vh * 0.68 - r.top) / (vh * 0.44), 0, 1);
    var rawByBottom = clamp(1 - remaining / 340, 0, 1);
    var raw = Math.max(rawByRect * 0.85, rawByBottom);
    if (remaining <= 6) raw = 1;

    var flowP = easeInOut(clamp(raw / 0.88, 0, 1));
    stage.style.setProperty('--flutter', (1 - flowP).toFixed(3));

    // Smooth physical pull-in: ribbons glide 680px straight into the medallion center (hidden behind medallion!)
    var pullX = flowP * 680;
    var pullY = flowP * 14;
    var scaleY = 1 - flowP * 0.42;
    var wingOp = flowP > 0.82 ? (1 - (flowP - 0.82) / 0.18) : 1;

    if (wingL) {
      wingL.style.transform = 'translate(' + pullX.toFixed(1) + 'px,' + pullY.toFixed(1) + 'px) scaleY(' + scaleY.toFixed(3) + ')';
      wingL.style.opacity = clamp(wingOp, 0, 1).toFixed(3);
    }
    if (wingR) {
      wingR.style.transform = 'translate(' + (-pullX).toFixed(1) + 'px,' + (-pullY).toFixed(1) + 'px) scaleY(' + scaleY.toFixed(3) + ')';
      wingR.style.opacity = clamp(wingOp, 0, 1).toFixed(3);
    }

    // Inner painted ribbons inside medallion reveal seamlessly as outer palm-leaf strips draw home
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
