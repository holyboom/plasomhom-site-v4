/* Final Logo Grand Finale Choreography — ปลาส้มหอม บ้านเรา
 * 1. Starts at ~80% of screen size, half-submerged like a rising sun directly
 *    above the bottom CTA headline (clipped cleanly at the horizon edge).
 * 2. On scroll down through .final-runway, rises smoothly UPWARD and scales down
 *    to a crisp full round medallion (~24-26% of screen) centered above the text.
 * 3. Photorealistic 3-color woven palm-leaf ribbons flutter outside, then draw
 *    smoothly INTO the medallion as it settles.
 * 4. Upon docking, the Pla Tapian fish inside the logo flicks & lifts its head.
 * 100% reversible, render-on-demand rAF, honors prefers-reduced-motion.
 */
(function () {
  var runway = document.getElementById('final-runway');
  var stage = document.getElementById('final-logo-stage');
  var risingStage = document.getElementById('final-rising-stage');
  var medallion = document.getElementById('fl-medallion-mover');
  if (!runway || !stage || !risingStage || !medallion) return;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('is-docked');
    return;
  }

  var wingL = document.getElementById('fl-wing-left');
  var wingR = document.getElementById('fl-wing-right');
  var innerMasks = [].slice.call(stage.querySelectorAll('.fl-inner-veil'));

  var clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  var easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  var raf = 0;
  var flicked = false;
  var flickTimer = 0;

  function update() {
    raf = 0;
    var r = runway.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var vw = window.innerWidth || 1280;
    var stickyH = Math.max(520, vh - 60);
    var travel = Math.max(1, runway.offsetHeight - stickyH);

    // progress 0 when runway top hits sticky top (60px), 1 when runway finishes scrolling
    var raw = clamp((60 - r.top) / travel, 0, 1);

    // ── 1. Rising Sun Medallion: ~80% screen half-circle -> ~25% centered full circle ──
    var stageH = risingStage.clientHeight || 360;
    var baseSize = stage.clientHeight || 210; // Resting medallion diameter (~24-26% of screen)
    var targetBig = Math.min(vw * 0.80, vh * 0.82);
    var startScale = clamp(targetBig / baseSize, 1.55, 3.6);

    // At p=0: medallion center sits right at the bottom edge of risingStage (so ONLY top 50% shows above the headline!)
    // At p=1: medallion center sits cleanly at vertical center of risingStage (full round circle!)
    var riseP = easeOutCubic(clamp(raw / 0.86, 0, 1));
    var curScale = startScale + (1 - startScale) * riseP;
    var startShiftY = (stageH * 0.5) + (baseSize * startScale * 0.02);
    var curY = startShiftY * (1 - riseP);

    medallion.style.transform = 'translate3d(0,' + curY.toFixed(1) + 'px,0) scale(' + curScale.toFixed(4) + ')';

    // ── 2. Photorealistic 3-color woven palm-leaf ribbons: flutter outside -> glide into logo ──
    var flowP = easeInOut(clamp((raw - 0.08) / 0.78, 0, 1));
    stage.style.setProperty('--flutter', (1 - flowP).toFixed(3));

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
    var veilOp = (1 - easeInOut(clamp((raw - 0.25) / 0.55, 0, 1))) * 0.86;
    innerMasks.forEach(function (m) {
      m.style.opacity = clamp(veilOp, 0, 1).toFixed(3);
    });

    // ── 3. Upon docking: Pla Tapian fish flicks & lifts its head proudly! ──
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
