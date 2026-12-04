/* Homepage motion built around the hero's night sky.
   - A quiet star field and rising motes behind the whole page, so the sky carries on below the hero
   - Section titles rise in word by word; work images wipe in; columns and rows follow in a stagger
   - The domain band speeds up with scroll, a thin amber line shows reading progress
   Everything stops with reduced motion or "Pause animations". */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function still() { return root.classList.contains('still'); }

  /* ---------- 1. Words that rise into place ---------- */
  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    var i = 0, walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      if (t.parentNode.closest('.cnt')) return;
      var parts = t.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var o = document.createElement('span'), w = document.createElement('span');
        o.className = 'w'; w.textContent = p; w.style.setProperty('--i', i++);
        o.appendChild(w); frag.appendChild(o);
      });
      t.parentNode.replaceChild(frag, t);
    });
  }
  var titles = [].slice.call(document.querySelectorAll('.sh h2, .contact .big'));
  var staged = [].slice.call(document.querySelectorAll('#work .card, #skills .col, #writing .posts li, .contact .mailrow, .stats .st'));
  if (!reduce && 'IntersectionObserver' in window) {
    titles.forEach(splitWords);
    root.classList.add('fx');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    titles.concat(staged).forEach(function (el) { io.observe(el); });
    // a small stagger inside each group
    [['#work .card'], ['#skills .col'], ['#writing .posts li'], ['.stats .st']].forEach(function (g) {
      [].slice.call(document.querySelectorAll(g[0])).forEach(function (el, k) { el.style.setProperty('--k', k % 3); });
    });
  }

  var cu=document.querySelector('.cnt-up');
  if(cu&&!reduce&&'IntersectionObserver' in window){var to=+cu.dataset.to,done=false;cu.textContent='0';
    new IntersectionObserver(function(es,ob){if(!es[0].isIntersecting||done)return;done=true;ob.disconnect();var t0=performance.now();
      (function step(t){var p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,3);cu.textContent=Math.round(e*to);if(p<1)requestAnimationFrame(step);})(t0);}).observe(cu);}
  /* ---------- 2. Reading progress and a band that feels the scroll ---------- */
  var bar = document.createElement('div'); bar.className = 'prog'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var mq = document.querySelector('.mq'), mqAnim = null, lastY = scrollY, vel = 0, ticking = 0;
  function onScroll() {
    ticking = 0;
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0).toFixed(4) + ')';
    var cue = document.querySelector('.cue'); if (cue) cue.classList.toggle('gone', scrollY > 40);
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (reduce) return;

  if (mq && mq.getAnimations) {
    (function spin() {
      if (!mqAnim) mqAnim = mq.getAnimations()[0] || null;
      var d = Math.abs(scrollY - lastY); lastY = scrollY;
      vel += (Math.min(d, 80) - vel) * .12;
      if (mqAnim && !still()) mqAnim.playbackRate = 1 + vel / 9;
      requestAnimationFrame(spin);
    })();
  }

  /* ---------- 3. The sky behind the page ---------- */
  var cv = document.createElement('canvas'); cv.className = 'night'; cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, stars = [], motes = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    var n = Math.round(W * H / 16000);
    stars = []; for (var i = 0; i < n; i++) stars.push({ x: rnd(0, W), y: rnd(0, H * 1.6), r: rnd(.5, 1.5), p: rnd(0, 6.3), s: rnd(.6, 1.8), d: rnd(.05, .25) });
    var mn = W < 700 ? 7 : 14; motes = []; for (i = 0; i < mn; i++) motes.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.8, 1.8), v: rnd(6, 16), p: rnd(0, 6.3) });
  }
  size(); addEventListener('resize', size);
  var raf = 0, last = 0;
  function frame(t) {
    raf = 0;
    if (document.hidden || still()) return;
    var dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
    var s = t / 1000, dark = root.getAttribute('data-mode') === 'dark', y0 = scrollY;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    var star = dark ? '255,240,250' : '120,100,170', mote = dark ? '255,200,140' : '214,140,70';
    for (var i = 0; i < stars.length; i++) {
      var o = stars[i], y = ((o.y - y0 * o.d) % (H * 1.6) + H * 1.6) % (H * 1.6);
      if (y > H) continue;
      var a = (dark ? .55 : .35) * (.45 + .55 * Math.sin(s * o.s + o.p));
      if (a <= .02) continue;
      cx.fillStyle = 'rgba(' + star + ',' + a.toFixed(3) + ')';
      cx.beginPath(); cx.arc(o.x, y, o.r, 0, 6.2832); cx.fill();
    }
    for (i = 0; i < motes.length; i++) {
      var m = motes[i]; m.y -= m.v * dt; if (m.y < -10) { m.y = H + 10; m.x = rnd(0, W); }
      var mx = m.x + Math.sin(s * .4 + m.p) * 10, ma = (dark ? .38 : .26) * (.5 + .5 * Math.sin(s * 1.1 + m.p));
      var g = cx.createRadialGradient(mx, m.y, 0, mx, m.y, m.r * 4);
      g.addColorStop(0, 'rgba(' + mote + ',' + ma.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + mote + ',0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(mx, m.y, m.r * 4, 0, 6.2832); cx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden && !still()) { last = 0; raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', kick);
  new MutationObserver(function () { if (still()) cx.clearRect(0, 0, cv.width, cv.height); kick(); }).observe(root, { attributes: true, attributeFilter: ['class', 'data-mode'] });
  kick();
})();
