// FEAT-049: Lucid Dreams ECHOES page. The key visual (Smo's 2025 key visual, redrawn in code: teal glowing strands,
// orange-rimmed circles that drift, star-like bursts that pulse, small pixel grids flickering, faint contour lines) in the
// side strips, behind the hero and in the gaps; the numbers count in; calm reveals; the 360° film in a panning 21:9 window.
// Drawn in code rather than from the key visual's images, so no letters or marks from the poster can show.
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var phone = function () { return matchMedia('(max-width: 720px)').matches || Math.min(screen.width, screen.height) <= 820; };
  var visible = !document.hidden;

  // ---------- the key visual ----------
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  var TEAL = [76, 201, 184], ORANGE = '#e2883a', GOLD = '#f2c25c';

  // a field of elements in a world W wide and H tall (for the side strips H is one tile, repeated down the page)
  function makeField(seed, W, H, dense) {
    var r = rng(seed), area = W * H / 100000 * dense, f = { W: W, H: H, contours: [], strands: [], circles: [], bursts: [], grids: [] }, i, k;
    var n = function (x) { return Math.max(1, Math.round(x)); };
    for (i = 0; i < n(H / 70); i++) f.contours.push({ y: r() * H, a: 6 + r() * 16, fq: 0.004 + r() * 0.01, ph: r() * 6.3, sp: 0.05 + r() * 0.08 });
    for (i = 0; i < n(area * 0.35); i++) {
      var x = r() * W, y = r() * H, len = 180 + r() * 420, pts = [], b = [], p1 = r() * 6, p2 = r() * 6, w1 = 0.006 + r() * 0.01, w2 = 0.02 + r() * 0.02;
      for (k = 0; k <= len; k += 8) pts.push([x + Math.sin(k * w1 + p1) * 26 + Math.sin(k * w2 + p2) * 9 + (r() - 0.5) * 4, y + k]);
      for (k = 0; k < 3 + r() * 4; k++) {   // small side shoots
        var at = pts[Math.floor(r() * pts.length)], dir = r() < 0.5 ? -1 : 1, bl = 14 + r() * 40, bp = [];
        for (var j = 0; j <= bl; j += 6) bp.push([at[0] + dir * j, at[1] - j * (0.3 + r() * 0.5) + (r() - 0.5) * 5]);
        b.push(bp);
      }
      f.strands.push({ pts: pts, br: b, ph: r() * 6.3 });
    }
    for (i = 0; i < n(area * 3.2); i++) {
      var big = r() < 0.18, rad = big ? 28 + r() * 40 : 5 + r() * 18;
      f.circles.push({ x: r() * W, y: r() * H, r: rad, star: big, dx: 4 + r() * 10, dy: 4 + r() * 10, ph: r() * 6.3, sp: 0.05 + r() * 0.07 });
    }
    for (i = 0; i < n(area * 1.0); i++) {
      var rays = [], R = 16 + r() * 52, nr = 22 + Math.floor(r() * 30);
      for (k = 0; k < nr; k++) rays.push([r() * 6.283, 0.45 + r() * 0.55, r() < 0.6]);
      f.bursts.push({ x: r() * W, y: r() * H, R: R, rays: rays, ph: r() * 6.3, sp: 0.35 + r() * 0.4, warm: r() < 0.55 });
    }
    for (i = 0; i < n(area * 0.55); i++) {
      var cols = 3 + Math.floor(r() * 4), rows = 3 + Math.floor(r() * 4), cs = 9 + r() * 7, cells = [];
      for (var cy = 0; cy < rows; cy++) for (var cx = 0; cx < cols; cx++) {
        if (r() < 0.22 && (cx === 0 || cy === 0 || cx === cols - 1)) continue;   // ragged edges, as in the key visual
        cells.push({ x: cx, y: cy, fill: r() < 0.45, c: r() < 0.5 ? 'rgba(76,201,184,' : (r() < 0.5 ? 'rgba(226,136,58,' : 'rgba(90,120,200,'), ph: r() * 6.3, sp: 0.4 + r() * 1.4 });
      }
      f.grids.push({ x: r() * W, y: r() * H, cs: cs, cells: cells, warm: r() < 0.6 });
    }
    return f;
  }

  // draw the field; oy = how far down the world the canvas shows (side strips: the page's scroll), t in seconds
  function drawField(ctx, f, cw, ch, oy, t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch);
    var H = f.H, tile = f.tile, i, k;
    // which copies of the world lie in view (one, or two across a tile edge)
    var offs = [];
    if (tile) { var base = Math.floor(oy / H) * H; for (var o = base - H; o < oy + ch + H; o += H) offs.push(o - oy); } else offs.push(-oy);
    var inY = function (y, m) { return y > -m && y < ch + m; };
    // faint contour lines
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(120,190,182,0.09)';
    offs.forEach(function (d) {
      f.contours.forEach(function (c) {
        var y0 = c.y + d; if (!inY(y0, 40)) return;
        ctx.beginPath();
        for (var x = 0; x <= cw + 16; x += 16) { var y = y0 + Math.sin(x * c.fq + c.ph + t * c.sp) * c.a; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
      });
    });
    offs.forEach(function (d) {
      // teal glowing strands
      f.strands.forEach(function (s) {
        var p0 = s.pts[0][1] + d, p1 = s.pts[s.pts.length - 1][1] + d; if (p1 < -20 || p0 > ch + 20) return;
        var sw = Math.sin(t * 0.18 + s.ph) * 5;
        var path = function (pts) { ctx.beginPath(); pts.forEach(function (p, j) { var x = p[0] + sw * Math.sin(j * 0.08 + s.ph), y = p[1] + d; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); };
        ctx.strokeStyle = 'rgba(' + TEAL + ',0.10)'; ctx.lineWidth = 7; path(s.pts);
        ctx.strokeStyle = 'rgba(' + TEAL + ',0.22)'; ctx.lineWidth = 3; path(s.pts); s.br.forEach(path);
        ctx.strokeStyle = 'rgba(150,235,222,0.75)'; ctx.lineWidth = 1; path(s.pts); s.br.forEach(path);
      });
      // small pixel grids, cells flickering on and off
      f.grids.forEach(function (g) {
        var gy = g.y + d; if (!inY(gy, 120)) return;
        ctx.lineWidth = 1; ctx.strokeStyle = g.warm ? 'rgba(226,136,58,0.6)' : 'rgba(' + TEAL + ',0.6)';
        g.cells.forEach(function (c) {
          var x = g.x + c.x * g.cs, y = gy + c.y * g.cs;
          if (c.fill) { var on = Math.sin(t * c.sp + c.ph); if (on > -0.2) { ctx.fillStyle = c.c + (0.12 + 0.28 * Math.max(0, on)).toFixed(3) + ')'; ctx.fillRect(x, y, g.cs, g.cs); } }
          ctx.strokeRect(x + 0.5, y + 0.5, g.cs, g.cs);
        });
      });
      // orange-rimmed circles that drift
      f.circles.forEach(function (c) {
        var x = c.x + Math.sin(t * c.sp + c.ph) * c.dx, y = c.y + d + Math.cos(t * c.sp * 0.8 + c.ph) * c.dy; if (!inY(y, c.r + 20)) return;
        ctx.beginPath(); ctx.arc(x, y, c.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(28,74,80,0.55)'; ctx.fill();
        ctx.lineWidth = c.star ? 1.8 : 1.3; ctx.strokeStyle = ORANGE; ctx.stroke();
        if (c.star) {   // the small six-armed star inside the big ones
          ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.2; ctx.fillStyle = ORANGE; var s = c.r * 0.28;
          for (k = 0; k < 6; k++) { var a = k * 1.0472 + t * 0.03; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.stroke();
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, 1.6, 0, 6.2832); ctx.fill(); }
        }
      });
      // star-like bursts that pulse softly
      f.bursts.forEach(function (b) {
        var y = b.y + d; if (!inY(y, b.R + 10)) return;
        var p = 0.86 + 0.14 * Math.sin(t * b.sp + b.ph), al = 0.55 + 0.3 * Math.sin(t * b.sp + b.ph);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(160,225,215,' + (al * 0.7).toFixed(3) + ')';
        ctx.beginPath();
        b.rays.forEach(function (ry) { var l = b.R * ry[1] * p; ctx.moveTo(b.x + Math.cos(ry[0]) * 3, y + Math.sin(ry[0]) * 3); ctx.lineTo(b.x + Math.cos(ry[0]) * l, y + Math.sin(ry[0]) * l); });
        ctx.stroke();
        ctx.fillStyle = b.warm ? GOLD : ORANGE; ctx.globalAlpha = al;
        b.rays.forEach(function (ry) { if (!ry[2]) return; var l = b.R * ry[1] * p; ctx.beginPath(); ctx.arc(b.x + Math.cos(ry[0]) * l, y + Math.sin(ry[0]) * l, 1.5, 0, 6.2832); ctx.fill(); });
        ctx.globalAlpha = 1;
      });
    });
  }

  // each canvas: hero, gaps (their own size) and the two side strips (one tile, moving with the page's scroll)
  var views = [], seed = 1049;
  function View(canvas, kind) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.kind = kind; this.seed = seed++; this.inView = kind === 'side'; this.f = null; this.w = 0; this.h = 0;
  }
  View.prototype.size = function () {
    var box = this.c.parentNode, w = box.clientWidth, h = this.kind === 'side' ? innerHeight : box.clientHeight;
    this.active = w > 8 && h > 8;
    if (!this.active) return;
    var dpr = Math.min(devicePixelRatio || 1, phone() ? 1 : 1.5);
    if (w !== this.w || h !== this.h || dpr !== this.dpr) {
      this.w = w; this.h = h; this.dpr = dpr;
      this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr);
      var dense = this.kind === 'side' ? 1.3 : (phone() ? 1.5 : 1);   // phones: no strips, so the gaps carry a little more
      this.f = makeField(this.seed, w, this.kind === 'side' ? 2600 : h, dense);
      if (this.kind === 'side') this.f.tile = true;
      this.dirty = true;
    }
  };
  View.prototype.draw = function (t) {
    if (!this.active || !this.f) return;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    drawField(this.ctx, this.f, this.w, this.h, this.kind === 'side' ? scrollY * 0.85 : 0, t);
    this.dirty = false;
  };
  document.querySelectorAll('.kv-side canvas').forEach(function (c) { views.push(new View(c, 'side')); });
  document.querySelectorAll('.hero .kv canvas, .gap .kv canvas').forEach(function (c) { views.push(new View(c, 'area')); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { views.forEach(function (v) { if (v.c === e.target) { v.inView = e.isIntersecting; v.dirty = true; } }); }); }, { rootMargin: '100px 0px' });
    views.forEach(function (v) { if (v.kind !== 'side') io.observe(v.c); });
  } else views.forEach(function (v) { v.inView = true; });
  function sizeAll() { views.forEach(function (v) { v.size(); }); }
  sizeAll();
  var rsz = 0; addEventListener('resize', function () { clearTimeout(rsz); rsz = setTimeout(function () { sizeAll(); kick(); }, 120); });

  // the loop: about 30 frames a second (20 on phones); stills with reduce motion, or when a device can't keep up
  var t0 = performance.now(), last = 0, still = reduce.matches, slow = 0, frames = 0, raf = 0, T = 0;
  function frame(now) {
    raf = 0;
    if (!visible) return;
    var step = 1000 / (phone() ? 20 : 30), moving = !still;
    if (moving && now - last < step - 2) { raf = requestAnimationFrame(frame); return; }
    if (moving) T = (now - t0) / 1000;
    last = now;
    var a = performance.now();
    views.forEach(function (v) { if (v.inView && (moving || v.dirty)) v.draw(T); });
    var cost = performance.now() - a;
    if (moving && ++frames > 20) { slow = cost > 14 ? slow + 1 : Math.max(0, slow - 1); if (slow > 30) still = true; }   // a weak device: the key visual stops
    if (moving) raf = requestAnimationFrame(frame);
  }
  function kick() { views.forEach(function (v) { v.dirty = true; }); if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', function () { views.forEach(function (v) { if (v.kind === 'side') v.dirty = true; }); if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  reduce.addEventListener && reduce.addEventListener('change', function () { still = reduce.matches; kick(); });
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; if (visible) kick(); });
  kick();

  // ---------- reveals and numbers (once, on scroll) ----------
  var rv = document.querySelectorAll('.rv'), nums = document.querySelectorAll('[data-count]');
  function count(el) {
    var to = +el.dataset.count, fmt = el.dataset.fmt, t1 = performance.now(), dur = 1400;
    if (reduce.matches) return;
    (function tick(now) {
      var k = Math.min(1, (now - t1) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt.replace('{n}', Math.round(to * e).toLocaleString('en-US'));
      if (k < 1) requestAnimationFrame(tick);
    })(t1);
  }
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { ro.observe(el); });
    var no = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); no.unobserve(e.target); } }); }, { threshold: 0.6 });
    nums.forEach(function (el) { no.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // ---------- the film: a 21:9 window panning along the whole strip ----------
  // the same files the 3D showroom plays (media/media.js, PANO); media.js itself is not touched
  var FILM = { big: '../../assets/media/showroom-360/echoes2026-360-4096.mp4', small: '../../assets/media/showroom-360/echoes2026-360-2560.mp4',
               still: '../../assets/media/showroom-360/echoes2026-360-still.webp' };
  var PAN = 150;   // seconds for one pan round the whole strip
  var smallFilm = function () { return Math.min(screen.width, screen.height) <= 820 || matchMedia('(max-width: 820px)').matches || !!(navigator.connection && navigator.connection.saveData); };
  var box = document.getElementById('film'), fc = document.getElementById('film-c'), fx = fc.getContext('2d'),
      full = document.getElementById('full'), bPlay = document.getElementById('film-play'), bSnd = document.getElementById('film-snd'),
      fSnd = document.getElementById('full-snd'), fX = document.getElementById('full-x');
  var vid = document.createElement('video');
  vid.muted = true; vid.defaultMuted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); vid.preload = 'none';
  vid.setAttribute('aria-label', '360° film, the whole strip');
  vid.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
  box.appendChild(vid);
  var img = new Image(), imgOk = false; img.decoding = 'async'; img.onload = function () { imgOk = true; drawFilm(); };
  var pos = 0.18, near = false, inView = false, userPaused = false, isFull = false, fraf = 0, flast = 0, loaded = false;

  function sizeFilm() {
    var dpr = Math.min(devicePixelRatio || 1, 2), w = box.clientWidth, h = box.clientHeight;
    if (fc.width !== Math.round(w * dpr) || fc.height !== Math.round(h * dpr)) { fc.width = Math.round(w * dpr); fc.height = Math.round(h * dpr); }
    drawFilm();
  }
  function drawFilm() {
    var src = vid.readyState >= 2 && vid.videoWidth ? vid : (imgOk ? img : null), W = fc.width, H = fc.height;
    fx.fillStyle = '#000'; fx.fillRect(0, 0, W, H);
    if (!src) return;
    var sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, s = H / sh, vw = W / s, sx = (pos % 1) * sw;
    var w1 = Math.min(vw, sw - sx);
    fx.drawImage(src, sx, 0, w1, sh, 0, 0, w1 * s, H);
    if (w1 < vw) fx.drawImage(src, 0, 0, vw - w1, sh, w1 * s, 0, (vw - w1) * s + 0.5, H);   // round the seam: the strip's start follows its end
  }
  function filmLoop(now) {
    fraf = 0;
    var dt = flast ? Math.min(0.1, (now - flast) / 1000) : 0; flast = now;
    if (!vid.paused && !reduce.matches) pos = (pos + dt / PAN) % 1;
    if (!isFull) drawFilm();
    if (!vid.paused && inView && visible) fraf = requestAnimationFrame(filmLoop); else flast = 0;
  }
  function loop() { if (!fraf) { flast = 0; fraf = requestAnimationFrame(filmLoop); } }
  function load() {
    if (loaded) return; loaded = true;
    vid.src = smallFilm() ? FILM.small : FILM.big; vid.preload = 'auto';
  }
  function play() { load(); var p = vid.play(); if (p && p.catch) p.catch(function () { paint(); }); }
  function paint() {
    var on = !vid.paused || (!userPaused && inView && loaded && vid.readyState < 3 && !vid.error && !reduce.matches);
    bPlay.querySelector('span').textContent = on ? 'Pause' : 'Play';
    bPlay.setAttribute('aria-label', on ? 'Pause' : 'Play');
    bPlay.querySelector('svg').innerHTML = on ? '<path d="M2 1h3v10H2zM7 1h3v10H7z"/>' : '<path d="M2 1l9 5-9 5z"/>';
    [bSnd, fSnd].forEach(function (b) { b.textContent = vid.muted ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!vid.muted)); });
  }
  ['play', 'pause', 'playing', 'volumechange', 'error'].forEach(function (ev) { vid.addEventListener(ev, function () { paint(); if (ev === 'play' || ev === 'playing') loop(); }); });
  vid.addEventListener('loadeddata', drawFilm);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {   // the still and the film are fetched only once the window comes near
      if (es[0].isIntersecting && !near) { near = true; img.src = FILM.still; }
    }, { rootMargin: '600px 0px' }).observe(box);
    new IntersectionObserver(function (es) {   // starts muted when it scrolls into view, pauses when out of view
      inView = es[0].isIntersecting;
      if (isFull) return;
      if (inView && !userPaused && !reduce.matches) play(); else if (!inView) vid.pause();   // reduce motion: the still frame, until Play or a tap
      paint(); loop();
    }, { threshold: 0.35 }).observe(box);
  } else { near = true; img.src = FILM.still; }
  bPlay.addEventListener('click', function () {
    if (vid.paused) { userPaused = false; play(); } else { userPaused = true; vid.pause(); }
    paint();
  });
  function toggleSound() { vid.muted = !vid.muted; if (!vid.muted && vid.paused) { userPaused = false; play(); } paint(); }
  bSnd.addEventListener('click', toggleSound); fSnd.addEventListener('click', toggleSound);

  // tap or click: the whole strip fullscreen, fitted to the screen's width on black, playing
  function openFull() {
    if (isFull) return; isFull = true;
    vid.style.cssText = ''; full.insertBefore(vid, full.firstChild);
    full.classList.add('on'); root.style.overflow = 'hidden';
    userPaused = false; play();
    try { if (full.requestFullscreen && !phone()) full.requestFullscreen().catch(function () {}); } catch (e) { /* stays a page overlay */ }
    fX.focus();
  }
  function closeFull() {
    if (!isFull) return; isFull = false;
    full.classList.remove('on'); root.style.overflow = '';
    vid.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; box.appendChild(vid);
    if (document.fullscreenElement) { try { document.exitFullscreen().catch(function () {}); } catch (e) { /* not in fullscreen */ } }
    if (!inView) vid.pause(); else if (!userPaused) play();
    paint(); drawFilm(); loop(); box.focus({ preventScroll: true });
  }
  box.addEventListener('click', openFull);
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFull(); } });
  fX.addEventListener('click', closeFull);
  full.addEventListener('click', function (e) { if (e.target === full) closeFull(); });   // a tap outside the film closes it
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && isFull) closeFull(); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && isFull) closeFull(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) vid.pause(); else if ((inView || isFull) && !userPaused && loaded) play(); });
  addEventListener('resize', sizeFilm);
  sizeFilm(); paint();
})();
