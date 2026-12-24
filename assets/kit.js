/*
  Motion components adapted from EasyUI (https://github.com/Surajmaurya1/easyui),
  rebuilt in plain JS for this site: gliding nav pill, cursor follower,
  animated numbers and smooth accordion. The morphing theme icon is CSS in
  palette.css; the tour stepper lives in atrams-character.js.
  EasyUI: MIT License, Copyright (c) 2026 Suraj Maurya. Full notice in
  assets/LICENSE-easyui.txt.
*/
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  root.classList.add('k-on');

  /* ---------- Gliding nav pill (EasyUI PillNavigation) ---------- */
  function glide(nav, links) {
    if (!nav || !links.length) return;
    var ind = document.createElement('span'), shown = false;
    ind.className = 'k-glide'; ind.setAttribute('aria-hidden', 'true');
    nav.insertBefore(ind, nav.firstChild); nav.classList.add('k-glide-on');
    function usable(a) { return a && a.offsetParent !== null && a.getBoundingClientRect().width > 0; }
    function to(a) {
      if (!usable(a) || !fine.matches) { ind.style.opacity = '0'; shown = false; return; }
      var r = a.getBoundingClientRect(), p = nav.getBoundingClientRect();
      if (!shown) ind.style.transition = 'none';
      ind.style.width = r.width + 'px'; ind.style.height = r.height + 'px';
      ind.style.transform = 'translate(' + (r.left - p.left) + 'px,' + (r.top - p.top) + 'px)';
      if (!shown) { void ind.offsetWidth; ind.style.transition = ''; }
      ind.style.opacity = '1'; shown = true;
    }
    links.forEach(function (a) {
      a.addEventListener('pointerenter', function () { to(a); });
      a.addEventListener('focus', function () { if (a.matches(':focus-visible')) to(a); });
    });
    // the pill only answers the pointer; the current page keeps its own underline, so nothing pops in on load
    nav.addEventListener('pointerleave', function () { to(null); });
    nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) to(null); });
    addEventListener('resize', function () { shown = false; to(null); });
  }
  var hn = document.querySelector('.hd .nav');
  if (hn) glide(hn, [].slice.call(hn.querySelectorAll('a')));
  var mn = document.querySelector('nav.nav .menu');
  if (mn) glide(mn, [].slice.call(mn.querySelectorAll('a.pill:not(.m-only)')));

  /* ---------- Cursor follower on project cards (EasyUI CursorFollower) ---------- */
  (function () {
    var cards = [].slice.call(document.querySelectorAll('.grid.mason a.card, a.u-nx'));
    if (!cards.length) return;
    var el = null, x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, on = false, raf = 0, last = 0;
    var K = 450, C = 32;
    function make() { el = document.createElement('div'); el.className = 'k-follow'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<span>View case</span><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>'; document.body.appendChild(el); }
    function step(t) {
      var dt = Math.min(.032, last ? (t - last) / 1000 : .016); last = t;
      for (var i = 0; i < 2; i++) { var h = dt / 2; vx += (-K * (x - tx) - C * vx) * h; vy += (-K * (y - ty) - C * vy) * h; x += vx * h; y += vy * h; }
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (on || Math.abs(vx) + Math.abs(vy) > .5) raf = requestAnimationFrame(step); else { raf = 0; last = 0; }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(step); }
    cards.forEach(function (c) {
      c.addEventListener('pointerenter', function (e) {
        if (!fine.matches || reduce.matches || e.pointerType !== 'mouse') return;
        if (!el) make();
        tx = e.clientX + 16; ty = e.clientY + 16;
        if (!on) { x = tx; y = ty; vx = vy = 0; }
        on = true; el.classList.add('in'); kick();
      });
      c.addEventListener('pointermove', function (e) { if (!on) return; tx = e.clientX + 16; ty = e.clientY + 16; kick(); });
      c.addEventListener('pointerleave', function () { if (!on) return; on = false; el.classList.remove('in'); });
    });
    addEventListener('scroll', function () { if (on) { on = false; el.classList.remove('in'); } }, { passive: true });
  })();

  /* ---------- Animated numbers on About (EasyUI AnimatedNumber) ---------- */
  (function () {
    var items = [].slice.call(document.querySelectorAll('section[aria-labelledby="h-exp"] .what li'));
    if (!items.length || reduce.matches || !('IntersectionObserver' in window)) return;
    var rolls = [];
    items.forEach(function (li) {
      var walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT), nodes = [], n;
      while ((n = walker.nextNode())) if (/\d+%/.test(n.nodeValue)) nodes.push(n);
      nodes.forEach(function (node) {
        var parts = node.nodeValue.split(/(\d+%)/), frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          var m = /^(\d+)%$/.exec(part);
          if (!m) { if (part) frag.appendChild(document.createTextNode(part)); return; }
          var wrap = document.createElement('span'); wrap.className = 'k-num';
          var sr = document.createElement('span'); sr.className = 'vh'; sr.textContent = part;
          var vis = document.createElement('span'); vis.className = 'k-num-v'; vis.setAttribute('aria-hidden', 'true');
          m[1].split('').forEach(function (d, i, all) {
            var col = document.createElement('span'); col.className = 'k-col';
            var strip = document.createElement('span'); strip.className = 'k-strip';
            for (var k = 0; k <= 9; k++) { var s = document.createElement('span'); s.textContent = k; strip.appendChild(s); }
            strip.style.setProperty('--d', d); strip.style.transitionDelay = (all.length - 1 - i) * 70 + 'ms';
            col.appendChild(strip); vis.appendChild(col);
          });
          vis.appendChild(document.createTextNode('%'));
          wrap.appendChild(sr); wrap.appendChild(vis); frag.appendChild(wrap); rolls.push(wrap);
        });
        node.parentNode.replaceChild(frag, node);
      });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    rolls.forEach(function (w) { io.observe(w); });
  })();

  /* ---------- Sideways-scrolling strips show that there is more (tables, tab rows, the priority grid) ---------- */
  (function () {
    var els = [].slice.call(document.querySelectorAll('main *')).filter(function (e) {
      var ox = getComputedStyle(e).overflowX; return (ox === 'auto' || ox === 'scroll');
    });
    function check(e) {
      var more = e.scrollWidth > e.clientWidth + 4;
      e.classList.toggle('k-more', more);
      e.classList.toggle('k-end', !more || e.scrollLeft + e.clientWidth >= e.scrollWidth - 4);
      e.classList.toggle('k-start', e.scrollLeft <= 4);
    }
    els.forEach(function (e) { check(e); e.addEventListener('scroll', function () { check(e); }, { passive: true }); });
    addEventListener('resize', function () { els.forEach(check); });
  })();

  /* ---------- Smooth accordion for case-study details (EasyUI SmoothAccordion) ---------- */
  (function () {
    var all = [].slice.call(document.querySelectorAll('details'));
    if (!all.length || !Element.prototype.animate) return;
    var EASE = 'cubic-bezier(.32,.72,0,1)';
    all.forEach(function (d) {
      var sum = d.querySelector(':scope > summary'); if (!sum) return;
      var anim = null, closing = false;
      sum.addEventListener('click', function (e) {
        if (reduce.matches) return;
        e.preventDefault();
        var start = d.getBoundingClientRect().height;
        if (anim) anim.cancel();
        d.style.overflow = 'clip';
        if (d.open && !closing) {
          closing = true;
          var end = sum.getBoundingClientRect().height + parseFloat(getComputedStyle(d).paddingTop) + parseFloat(getComputedStyle(d).paddingBottom) + parseFloat(getComputedStyle(d).borderTopWidth) + parseFloat(getComputedStyle(d).borderBottomWidth);
          anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 300, easing: EASE });
          anim.onfinish = function () { d.open = false; done(); };
        } else {
          closing = false;
          d.open = true;
          var full = d.getBoundingClientRect().height;
          anim = d.animate({ height: [start + 'px', full + 'px'] }, { duration: 380, easing: EASE });
          [].forEach.call(d.querySelectorAll(':scope > :not(summary)'), function (c) { c.animate({ opacity: [0, 1], transform: ['translateY(-4px)', 'none'] }, { duration: 300, delay: 60, easing: EASE, fill: 'backwards' }); });
          anim.onfinish = done;
        }
        anim.oncancel = function () { closing = false; };
      });
      function done() { anim = null; closing = false; d.style.overflow = ''; }
    });
  })();
})();
