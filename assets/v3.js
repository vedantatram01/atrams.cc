/* atrams.cc v3: theme, menu, copy, pause, reveals, stage parallax, work videos. */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function still() { return reduce || root.classList.contains('still'); }

  /* Theme */
  var mode = document.getElementById('mode');
  function sync() { var d = root.getAttribute('data-mode') === 'dark'; mode.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); }
  sync();
  mode.addEventListener('click', function () { var d = root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark'; var go = function () { root.setAttribute('data-mode', d); sync(); }; try { localStorage.setItem('io-mode', d); } catch (e) {} if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.add('vt-theme'); document.startViewTransition(go).finished.finally(function () { root.classList.remove('vt-theme'); }); } else go(); });

  /* Header border on scroll */
  var hd = document.getElementById('topbar');
  function sc() { hd.classList.toggle('scrolled', scrollY > 8); }
  sc(); addEventListener('scroll', sc, { passive: true });

  /* Mobile menu */
  var mb = document.getElementById('mbtn'), mp = document.getElementById('mpanel');
  function mset(o, f) { mb.setAttribute('aria-expanded', o); mp.hidden = !o; document.body.classList.toggle('menu-open', !!o); if (o) { var a = mp.querySelector('a'); a && a.focus(); } else if (f) mb.focus(); }
  mb.addEventListener('click', function () { mset(mb.getAttribute('aria-expanded') !== 'true'); });
  mp.addEventListener('click', function (e) { if (e.target.closest('a')) mset(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mp.hidden) mset(false, true); });
  matchMedia('(min-width: 721px)').addEventListener('change', function (e) { if (e.matches) mset(false); });

  /* Current section in nav */
  var wl = document.querySelector('.nav a[href="#work"]'), ws = document.querySelector('#work .grid');
  if (wl && ws && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) wl.setAttribute('aria-current', 'true'); else wl.removeAttribute('aria-current'); }); }, { rootMargin: '-40% 0px -55% 0px' }).observe(ws);

  /* Copy email */
  var cb = document.getElementById('copy'), cs = document.getElementById('copy-status'), ct;
  if (cb) cb.addEventListener('click', function () {
    try { navigator.clipboard.writeText('vedantatram157@gmail.com'); } catch (e) {}
    var cl = cb.querySelector('.cl'); cl.textContent = 'Copied'; cb.classList.add('ok'); cs.textContent = 'Email address copied';
    clearTimeout(ct); ct = setTimeout(function () { cl.textContent = 'Copy email'; cb.classList.remove('ok'); cs.textContent = ''; }, 2000);
  });

  /* Pause animations */
  var sb = document.getElementById('still');
  function setStill(on) { root.classList.toggle('still', on); sb.setAttribute('aria-pressed', on ? 'true' : 'false'); sb.querySelector('.vh').textContent = on ? 'Play animations' : 'Pause animations'; try { localStorage.setItem('io-still', on ? '1' : '0'); } catch (e) {} }
  if (sb) { setStill(root.classList.contains('still')); sb.addEventListener('click', function () { setStill(!root.classList.contains('still')); vids(); }); }

  /* Stage: the scene fills the rounded card like object-fit: cover, anchored to the floor; layers move by depth */
  var stage = document.getElementById('stage');
  if (stage) {
  var box = stage.querySelector('.gbox'), bg = stage.querySelector('.gl-bg'), fig = stage.querySelector('.gl-fig');
  var fls = [].slice.call(stage.querySelectorAll('.fl')).map(function (e) { return [e, parseFloat(getComputedStyle(e).getPropertyValue('--d')) || 1]; });
  var R = 3344 / 1882;
  function fit() {
    var w = stage.clientWidth, h = stage.clientHeight, bw = w, bh = w / R;
    if (bh < h) { bh = h; bw = h * R; }
    var k = 1.05; box.style.width = (bw * k) + 'px'; box.style.height = (bh * k) + 'px';
  }
  var px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  function frame() {
    raf = 0; px += (tx - px) * .08; py += (ty - py) * .08;
    var r = stage.getBoundingClientRect(), p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
    if (still()) { bg.style.transform = fig.style.transform = ''; fls.forEach(function (f) { f[0].style.transform = ''; }); return; }
    bg.style.transform = 'translate3d(' + (px * -8).toFixed(2) + 'px,' + (p * 18 + py * -5).toFixed(2) + 'px,0)';
    fig.style.transform = 'translate3d(' + (px * 12).toFixed(2) + 'px,' + (p * 6 + py * 6).toFixed(2) + 'px,0)';
    fls.forEach(function (f) { var d = f[1]; f[0].style.transform = 'translate3d(' + (px * 8 * d).toFixed(2) + 'px,' + (p * -10 * d + py * 5 * d).toFixed(2) + 'px,0)'; });
    if (Math.abs(tx - px) > .002 || Math.abs(ty - py) > .002) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  fit(); kick();
  addEventListener('resize', function () { fit(); kick(); });
  addEventListener('scroll', kick, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    stage.addEventListener('pointermove', function (e) { var r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; kick(); });
    stage.addEventListener('pointerleave', function () { tx = ty = 0; kick(); });
  }

  }

  /* Reveal on scroll: once, short and quick */
  // anything already on screen when this runs stays put: hiding it now would make it vanish and fade back in
  var rv = [].slice.call(document.querySelectorAll('.card, .col, .tools, .posts li, .ct-card')).filter(function (el) { return el.getBoundingClientRect().top > innerHeight * .94; });
  if ('IntersectionObserver' in window && !reduce) {
    rv.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el, i) { el.style.transitionDelay = (el.matches('.col, .posts li') ? (i % 3) * 60 : 0) + 'ms'; io.observe(el); });
  }

  /* Work thumbnails: the mockup animations loop while in view. Each card has its own pause button,
     and the choice is remembered; reduced motion keeps them still. */
  var paused = false; try { paused = localStorage.getItem('io-vids') === '0'; } catch (e) {}
  var cards = [].slice.call(document.querySelectorAll('.card')).filter(function (c) { return c.querySelector('video.vid'); });
  var seen = new Set();
  function setBtn(b) { b.setAttribute('aria-pressed', paused ? 'true' : 'false'); b.querySelector('.vh').textContent = paused ? 'Play animation' : 'Pause animation'; b.classList.toggle('is-paused', paused); }
  function vids() { cards.forEach(function (c) { var v = c.querySelector('video.vid'); if (!reduce && !paused && !still() && seen.has(v)) { v.preload = 'auto'; var q = v.play(); q && q.then && q.then(function () { v.classList.add('on'); }).catch(function () {}); } else { v.pause(); } }); }
  if (!reduce) cards.forEach(function (c) {
    var v = c.querySelector('video.vid'); v.muted = true;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'vp';
    b.innerHTML = '<svg class="i-pause" aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><rect x="3.5" y="3" width="3" height="10" rx=".8"/><rect x="9.5" y="3" width="3" height="10" rx=".8"/></svg><svg class="i-play" aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><path d="M4.5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.4 2.7a.6.6 0 0 0-.9.5z"/></svg><span class="vh">Pause animation</span>';
    c.parentNode.insertBefore(b, c); var wrap = document.createElement('div'); wrap.className = 'card-wrap' + (c.classList.contains('wide') ? ' wide' : ''); c.parentNode.insertBefore(wrap, b); wrap.appendChild(c); wrap.appendChild(b);
    setBtn(b);
    b.addEventListener('click', function () { paused = !paused; try { localStorage.setItem('io-vids', paused ? '0' : '1'); } catch (e) {} document.querySelectorAll('.vp').forEach(setBtn); vids(); });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); vids(); }, { rootMargin: '100px' });
    cards.forEach(function (c) { vo.observe(c.querySelector('video.vid')); });
  }
})();

/* Process reel: plays muted while in view; its own pause button is remembered.
   Reduced motion: it stays on the poster until someone presses play. */
(function () {
  var v = document.getElementById('reelv'), b = document.getElementById('reelb'), bar = document.getElementById('reelp');
  if (!v || !b) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var off = reduce; try { var k = localStorage.getItem('reel'); if (k === '0') off = true; if (k === '1' && !reduce) off = false; } catch (e) {}
  var inView = false;
  function ui() { var p = v.paused; b.classList.toggle('is-paused', p); b.setAttribute('aria-pressed', p ? 'true' : 'false'); b.querySelector('.vh').textContent = p ? 'Play reel' : 'Pause reel'; }
  function sync() { if (!off && inView) { v.preload = 'auto'; var q = v.play(); q && q.catch && q.catch(function () {}); } else v.pause(); }
  v.addEventListener('play', ui); v.addEventListener('pause', ui);
  v.addEventListener('timeupdate', function () { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  b.addEventListener('click', function () { off = !v.paused; try { localStorage.setItem('reel', off ? '0' : '1'); } catch (e) {} if (off) v.pause(); else { inView = true; sync(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }, { threshold: .35 }).observe(v);
  ui();
})();

/* Reel sound: off by default (browsers block autoplay with sound); one tap turns the score on. */
(function () {
  var v = document.getElementById('reelv'), s = document.getElementById('reels'), b = document.getElementById('reelb');
  if (!v || !s) return;
  function ui() { var on = !v.muted; s.setAttribute('aria-pressed', on ? 'true' : 'false'); s.querySelector('.vh').textContent = on ? 'Turn sound off' : 'Turn sound on'; }
  s.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && v.paused) { b.click(); } ui(); });
  v.addEventListener('volumechange', ui); ui();
})();

/* Brand: node field in the hero, connectors that draw in, the sign-off */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // section connectors + sign-off reveal
  var targets = document.querySelectorAll('.sh, .sign');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .4 });
    targets.forEach(function (t) { io.observe(t); });
  } else targets.forEach(function (t) { t.classList.add('on'); });

  var cv = document.querySelector('.nodes'); if (!cv) return;
  var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, G = 24;
  var px = -999, py = -999, tx = -999, ty = -999, hasPointer = false, t0 = performance.now(), running = false, visible = true;
  function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now()); }
  function dark() { return document.documentElement.getAttribute('data-mode') === 'dark'; }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    var d = dark(), base = d ? 'rgba(148,160,184,.22)' : 'rgba(18,21,29,.13)';
    if (!hasPointer && !reduce) { var s = (now - t0) / 1000; tx = W * (.72 + .18 * Math.sin(s * .35)); ty = H * (.5 + .32 * Math.sin(s * .52 + 1)); }
    px += (tx - px) * .12; py += (ty - py) * .12;
    var R = 150, lit = [];
    for (var y = G / 2; y < H; y += G) for (var x = G / 2; x < W; x += G) {
      var dx = x - px, dy = y - py, dist = Math.sqrt(dx * dx + dy * dy), k = reduce ? 0 : Math.max(0, 1 - dist / R);
      if (k > 0) { lit.push([x, y, k]); continue; }
      ctx.fillStyle = base; ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 6.283); ctx.fill();
    }
    // connectors between lit neighbours
    ctx.lineWidth = 1;
    for (var i = 0; i < lit.length; i++) for (var j = i + 1; j < lit.length; j++) {
      var a = lit[i], b = lit[j]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== G) continue;
      var k2 = Math.min(a[2], b[2]); if (k2 < .25) continue;
      ctx.strokeStyle = 'rgba(16,185,129,' + (k2 * .55).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    lit.forEach(function (p) { ctx.fillStyle = 'rgba(16,185,129,' + (.25 + .75 * p[2]).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p[0], p[1], 1.1 + 2.4 * p[2], 0, 6.283); ctx.fill(); });
  }
  function loop(now) { if (!visible) { running = false; return; } draw(now); requestAnimationFrame(loop); }
  function start() { if (reduce || running) return; running = true; requestAnimationFrame(loop); }
  addEventListener('resize', size);
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = cv.getBoundingClientRect(); hasPointer = true; tx = e.clientX - r.left; ty = e.clientY - r.top; });
  document.documentElement.addEventListener('pointerleave', function () { hasPointer = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(cv);
  new MutationObserver(function () { draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  size(); start();
})();

/* In-page links glide; everything else (back, reload, restored scroll) lands instantly */
(function () {
  var h = document.documentElement, t;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^=\"#\"]");
    if (!a || a.getAttribute("href").length < 2) return;
    h.classList.add("glide"); clearTimeout(t); t = setTimeout(function () { h.classList.remove("glide"); }, 1200);
  }, true);
})();

/* Homepage: the faint name behind the intro drifts up and fades as you scroll away */
(function () {
  var n = document.querySelector('#top .bgn');
  if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var q = false, last = -1;
  function f() { q = false; var p = Math.min(1, Math.max(0, scrollY / 420)); if (Math.abs(p - last) > .004) { last = p; n.style.setProperty('--p', p.toFixed(3)); } }
  addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(f); } }, { passive: true }); f();
})();
