/* Final Logo Grand Finale Choreography — ปลาส้มหอม บ้านเรา
 * - Uses the clean original photorealistic 3-color woven palm-leaf ribbon photo
 *   (media/final-ribbon-palm-v2.webp), calm & still at rest (0% idle CPU).
 * - Rising Sun Medallion: ~75-80% half-circle above headline -> ~22-25% centered
 *   full round medallion above the 3-column artisanal footer.
 * - On scroll, both palm-leaf wings glide smoothly inward behind the medallion,
 *   then trigger the Pla Tapian fish flick & proud head-lift.
 */
(function () {
  var runway = document.getElementById('final-runway');
  var stage = document.getElementById('final-logo-stage');
  var risingStage = document.getElementById('final-rising-stage');
  var medallion = document.getElementById('fl-medallion-mover');
  var stickyEl = runway ? runway.querySelector('.final-sticky') : null;
  if (!runway || !stage || !risingStage || !medallion) return;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('is-docked');
    return;
  }

  var wingL = document.getElementById('fl-wing-left');
  var wingR = document.getElementById('fl-wing-right');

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
    var stickyH = (stickyEl && stickyEl.offsetHeight) ? stickyEl.offsetHeight : Math.max(520, vh - 60);
    var travel = Math.max(1, runway.offsetHeight - stickyH);
    var raw = travel <= 4 ? 1 : clamp((60 - r.top) / travel, 0, 1);

    // 1. Rising Sun Medallion: ~75-80% half-circle -> ~22-25% centered full round medallion
    var baseSize = medallion.offsetHeight || 200;
    var stageH = risingStage.clientHeight || 320;
    var targetBig = Math.min(vw * 0.72, stageH * 1.55, vh * 0.72);
    var startScale = clamp(targetBig / baseSize, 1.5, 3.0);
    var riseP = easeOutCubic(clamp(raw / 0.84, 0, 1));
    var curScale = startScale + (1 - startScale) * riseP;
    var startShiftY = (baseSize * 0.5) + 18;
    var curY = startShiftY * (1 - riseP);

    medallion.style.transform = 'translate3d(-50%,' + curY.toFixed(1) + 'px,0) scale(' + curScale.toFixed(4) + ')';

    // 2. Photorealistic palm-leaf ribbons: calm at rest, glide smoothly behind medallion on scroll
    var flowP = easeInOut(clamp((raw - 0.04) / 0.78, 0, 1));
    var pullX = flowP * 680;
    var pullYLeft = flowP * 54;
    var pullYRight = -flowP * 18;
    var scaleY = 1 - flowP * 0.48;
    var wingOp = flowP > 0.78 ? (1 - (flowP - 0.78) / 0.22) : 1;

    if (wingL) {
      wingL.style.transform = 'translate(' + pullX.toFixed(1) + 'px,' + pullYLeft.toFixed(1) + 'px) scaleY(' + scaleY.toFixed(3) + ')';
      wingL.style.opacity = clamp(wingOp, 0, 1).toFixed(3);
    }
    if (wingR) {
      wingR.style.transform = 'translate(' + (-pullX).toFixed(1) + 'px,' + pullYRight.toFixed(1) + 'px) scaleY(' + scaleY.toFixed(3) + ')';
      wingR.style.opacity = clamp(wingOp, 0, 1).toFixed(3);
    }

    // 3. Upon docking: Pla Tapian fish flicks & lifts its head proudly!
    if (raw >= 0.86 && !flicked) {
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
