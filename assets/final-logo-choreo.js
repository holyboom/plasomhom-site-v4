/* Final Logo Grand Finale — Real-Time Canvas 3D Palm-Leaf Ribbon Engine
 * ปลาส้มหอม บ้านเรา
 *
 * Zero static PNG stickers: renders 6 live physics-driven 3D dried palm-leaf
 * ribbons (3 top-left + 3 bottom-right) directly on a Retina <canvas>:
 * - Anchored live to the rising/shrinking medallion (80% half-sun -> 25% full circle)
 * - Broad, dramatic, organically pointed outer palm-leaf tips tapering smoothly
 *   down to slender delicate strands entering the medallion
 * - Live travelling wind-wave physics + 3D twist shading + fine parallel leaf fibers
 * - True curve-following retraction into the medallion on scroll + Pla Tapian fish flick
 * - 100% reversible, auto-pauses when offscreen or docked, honors prefers-reduced-motion
 */
(function () {
  var runway = document.getElementById('final-runway');
  var stage = document.getElementById('final-logo-stage');
  var risingStage = document.getElementById('final-rising-stage');
  var medallion = document.getElementById('fl-medallion-mover');
  var canvas = document.getElementById('fl-ribbon-canvas');
  if (!runway || !stage || !risingStage || !medallion || !canvas) return;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('is-docked');
    canvas.style.display = 'none';
    return;
  }

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  var easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  // 3 Brand Palm-Leaf Palettes (sunlit highlight, rich dyed core, shaded underside)
  var PALETTES = {
    spice: { hi: [232, 126, 68], mid: [194, 67, 18], lo: [122, 36, 10] },
    gold:  { hi: [249, 206, 114], mid: [214, 142, 35], lo: [142, 86, 14] },
    leaf:  { hi: [152, 180, 84], mid: [94, 111, 36], lo: [52, 66, 18] }
  };

  // 6 Ribbons: 3 fanning out TOP-LEFT (anchored beside fish), 3 fanning out BOTTOM-RIGHT (anchored under mountains)
  // wRatio: outer blade width as % of viewport height (13%–17% of screen height = bold dramatic palm-leaf blades!)
  var RIBBONS = [
    // Top-Left 3 strands
    { side: -1, pal: PALETTES.spice, ax: -0.68, ay: -0.34, fanY: -0.78, reach: 1.00, wRatio: 0.165, phase: 0.0,  freq: 4.4, amp: 46, stagger: 0.00 },
    { side: -1, pal: PALETTES.gold,  ax: -0.72, ay: -0.24, fanY: -0.20, reach: 0.96, wRatio: 0.150, phase: 1.45, freq: 4.1, amp: 42, stagger: 0.05 },
    { side: -1, pal: PALETTES.leaf,  ax: -0.68, ay: -0.14, fanY:  0.34, reach: 0.92, wRatio: 0.135, phase: 2.85, freq: 3.8, amp: 38, stagger: 0.10 },
    // Bottom-Right 3 strands (visible even at 0% half-medallion rise!)
    { side:  1, pal: PALETTES.spice, ax:  0.68, ay: -0.18, fanY: -0.68, reach: 0.98, wRatio: 0.165, phase: 0.75, freq: 4.3, amp: 46, stagger: 0.02 },
    { side:  1, pal: PALETTES.gold,  ax:  0.66, ay: -0.06, fanY: -0.12, reach: 0.96, wRatio: 0.150, phase: 2.15, freq: 4.0, amp: 42, stagger: 0.07 },
    { side:  1, pal: PALETTES.leaf,  ax:  0.62, ay:  0.08, fanY:  0.40, reach: 0.90, wRatio: 0.135, phase: 3.55, freq: 3.7, amp: 38, stagger: 0.12 }
  ];

  var cw = 0, ch = 0, dpr = 1;
  var inView = false;
  var rafId = 0;
  var flicked = false;
  var flickTimer = 0;
  var lastRaw = -1;

  function resize() {
    var rect = risingStage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(320, Math.round(rect.width));
    ch = Math.max(260, Math.round(rect.height));
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }

  function lerpRgb(a, b, t) {
    var r = Math.round(a[0] + (b[0] - a[0]) * t);
    var g = Math.round(a[1] + (b[1] - a[1]) * t);
    var bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  // Evaluate cubic Bezier point
  function bez(p0, p1, p2, p3, t) {
    var mt = 1 - t, mt2 = mt * mt, t2 = t * t;
    return mt2 * mt * p0 + 3 * mt2 * t * p1 + 3 * mt * t2 * p2 + t2 * t * p3;
  }

  // Natural palm-leaf dramatic taper: ultra-slender ~6px entering medallion -> MASSIVE 14-17% screen-height broad blade at outer end -> graceful pointed tip
  function leafWidth(u, maxW) {
    if (u <= 0) return 4;
    var grow = 0.045 + 0.955 * Math.pow(u, 1.55);
    var tip = u > 0.86 ? Math.pow(clamp((1 - u) / 0.14, 0, 1), 0.65) : 1;
    return maxW * grow * tip;
  }

  function drawRibbon(rb, cx, cy, R, flowP, time, pass) {
    // Curve-following retraction: uMax shrinks smoothly from 1 -> 0 along the curve!
    var localFlow = easeInOut(clamp((flowP - rb.stagger) / (1 - rb.stagger), 0, 1));
    var uMax = 1 - localFlow;
    if (uMax <= 0.015) return;

    var side = rb.side;
    var vh = window.innerHeight || 800;
    var mobileScale = cw < 720 ? 0.62 : 1;
    var maxW = clamp(vh * rb.wRatio, 78, 170) * mobileScale;
    var spanX = (cw * 0.54) * rb.reach;
    var spanY = Math.min(ch * 0.48, 250);

    // Live anchor inside medallion rim (clamped cleanly inside canvas so all 6 ribbons shine even at 0% half-rise)
    var x0 = cx + rb.ax * R;
    var y0 = clamp(cy + rb.ay * R, 30, ch - 30);

    // Sweeping organic S-curve control points fanning wide toward viewport edge
    var x3 = cx + side * (R * 0.45 + spanX);
    var y3 = clamp(cy + rb.fanY * spanY, 34, ch - 26);

    var x1 = x0 + side * spanX * 0.34;
    var y1 = y0 + rb.fanY * spanY * 0.25 - side * 56;

    var x2 = x0 + side * spanX * 0.70;
    var y2 = y3 - rb.fanY * spanY * 0.18 + side * 64;

    var steps = 54;
    var pts = [];
    // Rest completely still at flowP=0 (and when idle); billow gracefully ONLY while retracting inward on scroll!
    var retractFlutter = Math.sin(localFlow * Math.PI);
    var flowWaveShift = localFlow * 7.8;

    for (var i = 0; i <= steps; i++) {
      var frac = i / steps;
      var u = frac * uMax; // 0 (inside logo) -> uMax (outer tip)
      var bx = bez(x0, x1, x2, x3, u);
      var by = bez(y0, y1, y2, y3, u);

      // Scroll-driven silky billow: 0 when resting still, lush wave ONLY as ribbons retract inward!
      var env = Math.pow(u, 1.22);
      var wave = Math.sin(u * rb.freq + flowWaveShift + rb.phase) * rb.amp * mobileScale * env * retractFlutter;
      var wave2 = Math.cos(u * (rb.freq * 0.65) + flowWaveShift * 0.7 + rb.phase) * (rb.amp * 0.35) * mobileScale * env * retractFlutter;

      // Keep ribbons cleanly above the bottom horizon so they never collide with the headline
      var px = bx + wave2 * 0.35 * side;
      var py = clamp(by + wave, 14, ch - 12);

      // 3D ribbon twist along spine driven smoothly by retraction progress (completely still when not scrolling)
      var twist = u * 3.1 + rb.phase + flowWaveShift * 0.45;
      var cosT = Math.cos(twist);
      var twistWidthFactor = 0.56 + 0.44 * Math.abs(cosT);

      // Map width using 'frac' near the tip so the outer tip ALWAYS keeps its gorgeous pointed leaf silhouette even while retracting!
      var w = leafWidth(u, maxW) * (frac > 0.84 ? Math.pow(clamp((1 - frac) / 0.16, 0, 1), 0.7) : 1) * twistWidthFactor;

      pts.push({ x: px, y: py, w: w, cosT: cosT, u: u });
    }

    // Compute smooth perpendicular normals along spine
    var leftEdge = [], rightEdge = [];
    for (var j = 0; j < pts.length; j++) {
      var prev = pts[j > 0 ? j - 1 : j];
      var next = pts[j < pts.length - 1 ? j + 1 : j];
      var dx = next.x - prev.x;
      var dy = next.y - prev.y;
      var d = Math.hypot(dx, dy) || 1;
      var nx = -dy / d;
      var ny = dx / d;
      var hw = pts[j].w * 0.5;
      leftEdge.push({ x: pts[j].x + nx * hw, y: pts[j].y + ny * hw, nx: nx, ny: ny, hw: hw });
      rightEdge.push({ x: pts[j].x - nx * hw, y: pts[j].y - ny * hw });
    }

    var alpha = uMax < 0.18 ? clamp(uMax / 0.18, 0, 1) : 1;

    if (pass === 'shadow') {
      ctx.save();
      ctx.globalAlpha = 0.13 * alpha;
      ctx.fillStyle = '#4A2B10';
      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y + 12);
      for (var s1 = 1; s1 < leftEdge.length; s1++) ctx.lineTo(leftEdge[s1].x, leftEdge[s1].y + 12);
      for (var s2 = rightEdge.length - 1; s2 >= 0; s2--) ctx.lineTo(rightEdge[s2].x, rightEdge[s2].y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    // Main 3D shaded ribbon quads
    ctx.save();
    ctx.globalAlpha = alpha;
    var pal = rb.pal;
    for (var q = 0; q < pts.length - 1; q++) {
      var cT = (pts[q].cosT + pts[q + 1].cosT) * 0.5;
      var shade = cT >= 0 ? lerpRgb(pal.mid, pal.hi, cT * 0.72) : lerpRgb(pal.mid, pal.lo, -cT * 0.78);
      var edgeShade = cT >= 0 ? lerpRgb(pal.mid, pal.lo, 0.35) : lerpRgb(pal.lo, pal.mid, 0.25);

      var l0 = leftEdge[q], l1 = leftEdge[q + 1];
      var r0 = rightEdge[q], r1 = rightEdge[q + 1];

      // Transverse gradient across ribbon width for authentic cylindrical palm-leaf volume
      var grad = ctx.createLinearGradient(l0.x, l0.y, r0.x, r0.y);
      grad.addColorStop(0, edgeShade);
      grad.addColorStop(0.32, shade);
      grad.addColorStop(0.68, lerpRgb(pal.mid, pal.hi, Math.max(0, cT * 0.45)));
      grad.addColorStop(1, edgeShade);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(l0.x, l0.y);
      ctx.lineTo(l1.x, l1.y);
      ctx.lineTo(r1.x, r1.y);
      ctx.lineTo(r0.x, r0.y);
      ctx.closePath();
      ctx.fill();
    }

    // Fine longitudinal palm-leaf fiber veins along the broad blade (9 crisp organic veins)
    var offsets = [-0.78, -0.58, -0.38, -0.18, 0.0, 0.18, 0.38, 0.58, 0.78];
    offsets.forEach(function (of, oi) {
      ctx.beginPath();
      for (var k = 0; k < pts.length; k++) {
        var fx = pts[k].x + leftEdge[k].nx * (leftEdge[k].hw * of);
        var fy = pts[k].y + leftEdge[k].ny * (leftEdge[k].hw * of);
        if (k === 0) ctx.moveTo(fx, fy);
        else ctx.lineTo(fx, fy);
      }
      ctx.strokeStyle = oi % 2 === 0 ? 'rgba(255,244,218,0.22)' : 'rgba(42,18,6,0.16)';
      ctx.lineWidth = oi === 4 ? 1.2 : 0.85;
      ctx.stroke();
    });

    // Crisp organic outer edge hairlines
    ctx.beginPath();
    ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
    for (var e1 = 1; e1 < leftEdge.length; e1++) ctx.lineTo(leftEdge[e1].x, leftEdge[e1].y);
    ctx.strokeStyle = 'rgba(60,28,8,0.26)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightEdge[0].x, rightEdge[0].y);
    for (var e2 = 1; e2 < rightEdge.length; e2++) ctx.lineTo(rightEdge[e2].x, rightEdge[e2].y);
    ctx.strokeStyle = 'rgba(60,28,8,0.22)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.restore();
  }

  function frame(now) {
    rafId = 0;
    if (!inView) return;

    var r = runway.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var vw = window.innerWidth || 1280;
    var stickyH = Math.max(520, vh - 60);
    var travel = Math.max(1, runway.offsetHeight - stickyH);
    var raw = clamp((60 - r.top) / travel, 0, 1);

    // 1. Update Rising Sun Medallion (~80% half-circle -> ~25% centered full circle)
    if (Math.abs(raw - lastRaw) > 0.0005 || lastRaw < 0) {
      lastRaw = raw;
      var baseSize = medallion.offsetHeight || 220;
      var targetBig = Math.min(vw * 0.78, vh * 0.80);
      var startScale = clamp(targetBig / baseSize, 1.6, 3.4);
      var riseP = easeOutCubic(clamp(raw / 0.84, 0, 1));
      var curScale = startScale + (1 - startScale) * riseP;
      var startShiftY = (baseSize * 0.5) + 22;
      var curY = startShiftY * (1 - riseP);

      medallion.style.transform = 'translate3d(-50%,' + curY.toFixed(1) + 'px,0) scale(' + curScale.toFixed(4) + ')';
    }

    // 2. Render live 3D Canvas Palm-Leaf Ribbons anchored to medallion
    var flowP = clamp((raw - 0.04) / 0.80, 0, 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    if (flowP < 0.995) {
      var sr = risingStage.getBoundingClientRect();
      var mr = medallion.getBoundingClientRect();
      var cx = (mr.left + mr.width * 0.5) - sr.left;
      var cy = (mr.top + mr.height * 0.5) - sr.top;
      var R = mr.width * 0.5;
      var tSec = now * 0.001;

      // Soft warm shadow pass first, then 3D textured palm-leaf ribbon pass
      for (var i = 0; i < RIBBONS.length; i++) drawRibbon(RIBBONS[i], cx, cy, R, flowP, tSec, 'shadow');
      for (var j = 0; j < RIBBONS.length; j++) drawRibbon(RIBBONS[j], cx, cy, R, flowP, tSec, 'body');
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

    // Render-on-demand ONLY (0% idle GPU/CPU when not scrolling — ribbons stay calm & still until user scrolls!)
  }

  function wake() {
    if (!rafId && inView) rafId = requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.isIntersecting;
        if (inView) { resize(); wake(); }
      });
    }, { threshold: 0.01 });
    io.observe(runway);
  } else {
    inView = true;
  }

  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', function () { resize(); lastRaw = -1; wake(); }, { passive: true });
  resize();
  wake();
})();
