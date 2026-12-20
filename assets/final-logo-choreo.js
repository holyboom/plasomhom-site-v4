/* Final Logo Grand Finale — 3-Strand Over-Under Woven Palm-Leaf Braid Engine
 * ปลาส้มหอม บ้านเรา
 *
 * 1. Exact Locked Anchors (behind circular medallion at all scroll stages):
 *    - Top-Left group: exact left-upper fish wave entry (-0.72R, -0.27R), sweeping UP-LEFT
 *    - Bottom-Right group: exact bottom-right mountain wave entry (+0.68R, +0.54R), sweeping DOWN-RIGHT
 * 2. True 3-Strand Over-Under Palm-Leaf Braid near the logo (u: 0 -> 0.50),
 *    rendered via per-segment Painter's Algorithm z-sorting so terracotta, gold,
 *    and olive strands genuinely weave OVER & UNDER each other with weave shadows,
 *    then smoothly unbraid & fan out into broad sweeping palm-leaf blades (12–16% vh)!
 * 3. Calm & still at rest (0% idle CPU); on scroll, the braid smoothly unweaves,
 *    flutters gently ONLY while retracting, and flows back into the logo before
 *    the Pla Tapian fish flicks & lifts its head proudly.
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
  var smoothstep = function (e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 3 Brand Palm-Leaf Palettes + Real Photographic Palm-Leaf Fiber Texture Tiles (5.9KB total)
  var PALETTES = [
    { name: 'spice', texSrc: 'media/tex-palm-spice.webp', hi: [232, 126, 68], mid: [194, 67, 18], lo: [122, 36, 10] },
    { name: 'gold',  texSrc: 'media/tex-palm-gold.webp',  hi: [249, 206, 114], mid: [214, 142, 35], lo: [142, 86, 14] },
    { name: 'leaf',  texSrc: 'media/tex-palm-leaf.webp',  hi: [152, 180, 84], mid: [94, 111, 36], lo: [52, 66, 18] }
  ];
  PALETTES.forEach(function (p) {
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () { p.tex = img; wake(); };
    img.src = p.texSrc;
  });

  // Exact locked logo anchor groups (matching Boom's red reference paths 1:1!)
  // Left group: enters at top-left fish ribbon (-0.70R, -0.27R), sweeps gracefully UP-LEFT
  // Right group: enters at bottom-right mountain ribbon (+0.68R, +0.52R), arches slightly then sweeps DOWN-RIGHT
  var GROUPS = [
    {
      side: -1,
      anchorX: -0.70,
      anchorY: -0.27,
      // Spine control points as offsets in (spanX, spanY) from anchor
      c1x: -0.26, c1y:  0.04,
      c2x: -0.64, c2y: -0.06,
      ex:  -1.02, ey:  -0.58,
      fanAngles: [-0.36, 0.00, 0.36], // Fan-out vertical offsets after unbraiding
      phase: 0.0
    },
    {
      side: 1,
      anchorX: 0.68,
      anchorY: 0.52,
      c1x:  0.28, c1y: -0.14,
      c2x:  0.66, c2y: -0.06,
      ex:   1.02, ey:   0.36,
      fanAngles: [-0.36, 0.00, 0.36],
      phase: 1.05
    }
  ];

  var cw = 0, ch = 0, dpr = 1;
  var inView = false;
  var rafId = 0;
  var flicked = false;
  var flickTimer = 0;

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

  function bez(p0, p1, p2, p3, t) {
    var mt = 1 - t, mt2 = mt * mt, t2 = t * t;
    return mt2 * mt * p0 + 3 * mt2 * t * p1 + 3 * mt * t2 * p2 + t2 * t * p3;
  }

  // Dramatic organic taper: slender braided strand near logo -> broad 13-16% vh blade at outer end -> pointed leaf tip
  function leafWidth(u, frac, maxW) {
    if (u <= 0) return 5;
    var grow = 0.08 + 0.92 * Math.pow(u, 1.42);
    var tip = frac > 0.84 ? Math.pow(clamp((1 - frac) / 0.16, 0, 1), 0.65) : 1;
    return maxW * grow * tip;
  }

  function drawBraidedGroup(grp, cx, cy, R, flowP) {
    var localFlow = easeInOut(flowP);
    var uMax = 1 - localFlow;
    if (uMax <= 0.02) return;

    var vh = window.innerHeight || 800;
    var mobileScale = cw < 720 ? 0.60 : 1;
    var spanX = cw * 0.50;
    var spanY = Math.min(ch * 0.54, 300);

    // EXACT locked anchor on medallion (never drifts!)
    var x0 = cx + grp.anchorX * R;
    var y0 = cy + grp.anchorY * R;

    var x1 = x0 + grp.c1x * spanX;
    var y1 = y0 + grp.c1y * spanY;
    var x2 = x0 + grp.c2x * spanX;
    var y2 = y0 + grp.c2y * spanY;
    var x3 = x0 + grp.ex  * spanX;
    var y3 = y0 + grp.ey  * spanY;

    var steps = 60;
    var baseMaxW = clamp(vh * 0.145, 72, 150) * mobileScale;
    var braidAmp = clamp(R * 0.17, 15, 28) * mobileScale;
    var braidCycles = 3.25; // Number of crisp over-under weave crossings near the logo!

    // As user scrolls (localFlow: 0 -> 1), braid smoothly loosens & unweaves while fluttering gently!
    var unweaveP = easeInOut(clamp(localFlow * 1.25, 0, 1));
    var retractFlutter = Math.sin(localFlow * Math.PI);
    var flowWaveShift = localFlow * 8.0;

    // Precompute spine + normals + 3 braided strand geometries
    var spine = [];
    for (var i = 0; i <= steps; i++) {
      var frac = i / steps;
      var u = frac * uMax;
      var sx = bez(x0, x1, x2, x3, u);
      var sy = bez(y0, y1, y2, y3, u);
      // Gentle scroll-only flutter along the main spine while retracting
      var flutterY = Math.sin(u * 4.5 + flowWaveShift + grp.phase) * 34 * mobileScale * Math.pow(u, 1.2) * retractFlutter;
      spine.push({ x: sx, y: sy + flutterY, u: u, frac: frac });
    }

    // Compute smooth spine normals
    for (var n = 0; n <= steps; n++) {
      var pA = spine[n > 0 ? n - 1 : n];
      var pB = spine[n < steps ? n + 1 : n];
      var dx = pB.x - pA.x;
      var dy = pB.y - pA.y;
      var d = Math.hypot(dx, dy) || 1;
      spine[n].nx = -dy / d;
      spine[n].ny = dx / d;
    }

    // Build all 3 strands (k=0 terracotta, k=1 gold, k=2 olive)
    var strands = [];
    var widthScale = [1.06, 0.96, 0.88];
    for (var k = 0; k < 3; k++) {
      var pts = [];
      var bPhase = k * (Math.PI * 2 / 3) + grp.phase;
      var fanY = grp.fanAngles[k] * spanY * 0.95;

      for (var j = 0; j <= steps; j++) {
        var sp = spine[j];
        var u = sp.u;
        var frac = sp.frac;

        // Braid envelope: tight 3-strand weave from u=0.04..0.46, then smoothly unbraids!
        // Also smoothly loosens & unweaves as user scrolls down (1 - unweaveP * 0.85)
        var inBraid = smoothstep(0.0, 0.08, u) * (1 - smoothstep(0.36, 0.62, u));
        var braidFactor = inBraid * (1 - unweaveP * 0.82);

        // Fan-out envelope: opens gracefully AFTER leaving the braid (u > 0.34 -> 1.0)
        var fanFactor = smoothstep(0.30, 0.86, u);

        // True 3-strand braid wave + z-depth (strict clean layering outside braid to prevent sawtooth overlap!)
        var angle = u * Math.PI * 2 * braidCycles + bPhase - localFlow * 3.8;
        var bOff = Math.sin(angle) * braidAmp * braidFactor;
        var zDepth = braidFactor > 0.04 ? Math.cos(angle) * braidFactor : (2 - k) * 0.5;

        // Slight individual strand flutter while retracting
        var strandWave = Math.sin(u * 5.2 + flowWaveShift + bPhase) * 18 * mobileScale * fanFactor * retractFlutter;

        // Combine normal braid offset + vertical fan-out
        var px = sp.x + sp.nx * bOff;
        var py = sp.y + sp.ny * bOff + fanY * fanFactor + strandWave;

        // 3D twist shading driven by braid angle & outer flare
        var cosT = Math.cos(angle * 0.55 + u * 1.4);
        var w = leafWidth(u, frac, baseMaxW * widthScale[k]) * (0.72 + 0.28 * Math.abs(cosT));

        pts.push({ x: px, y: py, w: w, z: zDepth, cosT: cosT, braid: braidFactor, u: u });
      }

      // Compute strand-local normals for clean quad edges
      var leftE = [], rightE = [];
      for (var m = 0; m <= steps; m++) {
        var a = pts[m > 0 ? m - 1 : m];
        var b = pts[m < steps ? m + 1 : m];
        var sdx = b.x - a.x, sdy = b.y - a.y;
        var sd = Math.hypot(sdx, sdy) || 1;
        var snx = -sdy / sd, sny = sdx / sd;
        var hw = pts[m].w * 0.5;
        leftE.push({ x: pts[m].x + snx * hw, y: pts[m].y + sny * hw, nx: snx, ny: sny, hw: hw });
        rightE.push({ x: pts[m].x - snx * hw, y: pts[m].y - sny * hw });
      }
      strands.push({ k: k, pal: PALETTES[k], pts: pts, left: leftE, right: rightE });
    }

    var alpha = uMax < 0.18 ? clamp(uMax / 0.18, 0, 1) : 1;

    // Pass 1: Soft warm ground shadow under all 3 strands
    ctx.save();
    ctx.globalAlpha = 0.11 * alpha;
    ctx.fillStyle = '#4A2B10';
    for (var s = 0; s < 3; s++) {
      var st = strands[s];
      ctx.beginPath();
      ctx.moveTo(st.left[0].x, st.left[0].y + 11);
      for (var p1 = 1; p1 <= steps; p1++) ctx.lineTo(st.left[p1].x, st.left[p1].y + 11);
      for (var p2 = steps; p2 >= 0; p2--) ctx.lineTo(st.right[p2].x, st.right[p2].y + 11);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Pass 2: True Painter's Algorithm for braid zone (u <= 0.56), then clean continuous strand passes for outer blades (0% sawtooth!)
    ctx.save();
    ctx.globalAlpha = alpha;
    var veinOffsets = [-0.72, -0.48, -0.24, 0.0, 0.24, 0.48, 0.72];

    function drawSegment(str, q) {
      var pal = str.pal;
      var pt0 = str.pts[q], pt1 = str.pts[q + 1];
      var l0 = str.left[q], l1 = str.left[q + 1];
      var r0 = str.right[q], r1 = str.right[q + 1];

      var zAvg = (pt0.z + pt1.z) * 0.5;
      var cT = (pt0.cosT + pt1.cosT) * 0.5;
      var light = clamp(cT * 0.48 + zAvg * 0.60, -1, 1);

      ctx.beginPath();
      ctx.moveTo(l0.x, l0.y);
      ctx.lineTo(l1.x, l1.y);
      ctx.lineTo(r1.x, r1.y);
      ctx.lineTo(r0.x, r0.y);
      ctx.closePath();

      if (pal.tex && pal.tex.naturalWidth) {
        // Map real photographed dried palm-leaf fiber texture directly along this curved segment!
        var sdx = pt1.x - pt0.x, sdy = pt1.y - pt0.y;
        var segLen = Math.hypot(sdx, sdy) + 1.8;
        var ang = Math.atan2(sdy, sdx);
        var wAvg = Math.max(pt0.w, pt1.w) + 2.4;
        var tw = pal.tex.naturalWidth, th = pal.tex.naturalHeight;
        // Seamless ping-pong UV sampling along the photographic palm-leaf tile (ZERO wrap seam!)
        var maxOff = Math.max(1, tw - 48);
        var rawP = (q * 7) % (maxOff * 2);
        var srcX = rawP <= maxOff ? rawP : (maxOff * 2 - rawP);
        var srcW = Math.min(48, tw - srcX);

        ctx.save();
        ctx.clip();
        ctx.translate(pt0.x, pt0.y);
        ctx.rotate(ang);
        ctx.drawImage(pal.tex, srcX, 6, srcW, th - 12, -0.9, -wAvg * 0.5, segLen, wAvg);

        // Authentic 3D weave lighting & under-strand ambient occlusion shadow
        if (light < 0) {
          ctx.fillStyle = 'rgba(34,14,4,' + (-light * 0.44).toFixed(3) + ')';
          ctx.fillRect(-0.9, -wAvg * 0.5, segLen, wAvg);
        } else if (light > 0.1) {
          ctx.fillStyle = 'rgba(255,244,218,' + (light * 0.18).toFixed(3) + ')';
          ctx.fillRect(-0.9, -wAvg * 0.5, segLen, wAvg);
        }
        ctx.restore();
      } else {
        // Instant fallback before 2KB WebP texture finishes decoding
        var bodyCol = light >= 0 ? lerpRgb(pal.mid, pal.hi, light * 0.68) : lerpRgb(pal.mid, pal.lo, -light * 0.75);
        ctx.fillStyle = bodyCol;
        ctx.fill();
      }

      // Crisp natural palm-leaf cut edge
      ctx.strokeStyle = 'rgba(48,22,6,0.28)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(l0.x, l0.y); ctx.lineTo(l1.x, l1.y);
      ctx.moveTo(r0.x, r0.y); ctx.lineTo(r1.x, r1.y);
      ctx.stroke();
    }

    var braidSplit = steps;
    for (var bs = 0; bs < steps; bs++) {
      if (strands[0].pts[bs].u > 0.38) { braidSplit = bs; break; }
    }

    // 2a. Braid zone: per-segment z-sorted over-under weaving
    for (var q = 0; q < braidSplit; q++) {
      var order = [0, 1, 2].sort(function (a, b) {
        var za = (strands[a].pts[q].z + strands[a].pts[q + 1].z) * 0.5;
        var zb = (strands[b].pts[q].z + strands[b].pts[q + 1].z) * 0.5;
        return za - zb;
      });
      for (var oi = 0; oi < 3; oi++) drawSegment(strands[order[oi]], q);
    }

    // 2b. Outer fan zone: draw each full blade continuously (olive -> gold -> terracotta) for 100% razor-smooth edges!
    for (var fk = 2; fk >= 0; fk--) {
      for (var fq = braidSplit; fq < steps; fq++) drawSegment(strands[fk], fq);
    }
    ctx.restore();
  }

  var stickyEl = runway.querySelector('.final-sticky');

  function frame() {
    rafId = 0;
    if (!inView) return;

    var r = runway.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var vw = window.innerWidth || 1280;
    var stickyH = (stickyEl && stickyEl.offsetHeight) ? stickyEl.offsetHeight : Math.max(520, vh - 60);
    var travel = Math.max(1, runway.offsetHeight - stickyH);
    var raw = travel <= 4 ? 1 : clamp((60 - r.top) / travel, 0, 1);

    // 1. Update Rising Sun Medallion (~75-80% half-circle -> ~22-25% centered full circle)
    var baseSize = medallion.offsetHeight || 200;
    var stageH = risingStage.clientHeight || 320;
    var targetBig = Math.min(vw * 0.72, stageH * 1.55, vh * 0.72);
    var startScale = clamp(targetBig / baseSize, 1.5, 3.0);
    var riseP = easeOutCubic(clamp(raw / 0.84, 0, 1));
    var curScale = startScale + (1 - startScale) * riseP;
    var startShiftY = (baseSize * 0.5) + 18;
    var curY = startShiftY * (1 - riseP);

    medallion.style.transform = 'translate3d(-50%,' + curY.toFixed(1) + 'px,0) scale(' + curScale.toFixed(4) + ')';

    // 2. Render 3-Strand Over-Under Braided Palm-Leaf Ribbons locked to exact medallion anchors
    var flowP = clamp((raw - 0.04) / 0.80, 0, 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    if (flowP < 0.995) {
      var sr = risingStage.getBoundingClientRect();
      var mr = medallion.getBoundingClientRect();
      var cx = (mr.left + mr.width * 0.5) - sr.left;
      var cy = (mr.top + mr.height * 0.5) - sr.top;
      var R = mr.width * 0.5;

      drawBraidedGroup(GROUPS[0], cx, cy, R, flowP);
      drawBraidedGroup(GROUPS[1], cx, cy, R, flowP);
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
  addEventListener('resize', function () { resize(); wake(); }, { passive: true });
  resize();
  wake();
})();
