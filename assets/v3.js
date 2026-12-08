/* atrams.cc v3: theme, menu, copy, pause, reveals, stage parallax, work videos. */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function still() { return reduce || root.classList.contains('still'); }

  /* Theme */
  var mode = document.getElementById('mode');
  function sync() { var d = root.getAttribute('data-mode') === 'dark'; mode.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); }
  sync();
  mode.addEventListener('click', function () { var d = root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark'; root.setAttribute('data-mode', d); try { localStorage.setItem('io-mode', d); } catch (e) {} sync(); });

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

  /* Reveal on scroll */
  var rv = [].slice.call(document.querySelectorAll('.card, .col, .tools, .posts li, .sh, .ct-card'));
  rv.forEach(function (el) { el.classList.add('rv'); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el, i) { el.style.transitionDelay = (el.matches('.col, .posts li, .card') ? (i % 3) * 80 : 0) + 'ms'; io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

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

  /* Work videos play only while a card is hovered or focused, so nothing moves on its own */
  function vids() {}
  if (!reduce) [].slice.call(document.querySelectorAll('.card')).forEach(function (c) {
    var v = c.querySelector('video.vid'); if (!v) return; v.muted = true;
    function on() { if (still()) return; v.preload = 'auto'; var q = v.play(); q && q.then && q.then(function () { v.classList.add('on'); }).catch(function () {}); }
    function off() { v.pause(); v.classList.remove('on'); }
    c.addEventListener('pointerenter', on); c.addEventListener('focus', on);
    c.addEventListener('pointerleave', off); c.addEventListener('blur', off);
  });
})();
