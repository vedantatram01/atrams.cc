/* Direction D helpers for inner pages: hide the side contents rail once the
   next-case card arrives, and respect reduced motion for hero video. */
(function () {
  var toc = document.getElementById("toc"), end = document.querySelector(".u-next, .u-contact");
  if (toc && end && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { toc.classList.toggle("d-off", e.isIntersecting || e.boundingClientRect.top < 0); }); }).observe(end);
  }
  var v = document.querySelector(".d-media video");
  if (v && window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); v.removeAttribute("autoplay"); }
})();
/* Persona spectrum: keep participant dots from overlapping at any width.
   Dots closer than one dot apart form a cluster and are stacked around the line. */
(function () {
  var trks = document.querySelectorAll(".spec .trk");
  if (!trks.length) return;
  function lay() {
    trks.forEach(function (t) {
      var w = t.clientWidth, D = 28;
      var ds = Array.prototype.map.call(t.querySelectorAll(".sd"), function (d) { return { el: d, x: parseFloat(d.style.left) / 100 * w }; }).sort(function (a, b) { return a.x - b.x; });
      var groups = [], g = [];
      ds.forEach(function (d) { if (g.length && d.x - g[g.length - 1].x >= D) { groups.push(g); g = []; } g.push(d); });
      if (g.length) groups.push(g);
      groups.forEach(function (gr) { var n = gr.length; gr.forEach(function (d, i) { d.el.style.setProperty("--dy", ((i - (n - 1) / 2) * D) + "px"); }); });
      var max = 0; groups.forEach(function (gr) { max = Math.max(max, gr.length); });
      t.style.height = Math.max(76, max * D + 24) + "px";
    });
  }
  lay();
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(lay, 100); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
})();
/* Section links: land each heading just below the bar, on every width.
   The browser's own jump added two offsets on top of each other (page padding and
   section margin) and then the section's top padding, so headings landed far down. */
(function () {
  var toc = document.getElementById("toc"), nav = document.querySelector(".nav");
  if (!toc || !nav) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function offset() {
    var o = nav.getBoundingClientRect().bottom;
    if (getComputedStyle(toc).position === "sticky") o = Math.max(o, nav.offsetHeight + toc.offsetHeight);
    return o + 24;
  }
  function target(id) {
    var s = document.getElementById(id); if (!s) return null;
    return { s: s, h: s.querySelector("h2") || s };
  }
  function go(id, smooth) {
    var t = target(id); if (!t) return;
    t.s.classList.add("in");
    var abs = function (el) { var v = 0; while (el) { v += el.offsetTop; el = el.offsetParent; } return v; };
    var y = function () { return Math.max(0, abs(t.h) - offset()); };
    window.scrollTo({ top: y(), behavior: smooth && !reduce ? "smooth" : "auto" });
    var tries = 0, last = -1;
    (function settle() {
      // After the scroll ends, correct any drift from content that changed size on the way.
      if (Math.abs(window.scrollY - last) > 1 && tries++ < 60) { last = window.scrollY; return setTimeout(settle, 80); }
      if (Math.abs(window.scrollY - Math.min(y(), document.documentElement.scrollHeight - window.innerHeight)) > 3) window.scrollTo({ top: y(), behavior: "auto" });
    })();
  }
  toc.addEventListener("click", function (e) {
    var a = e.target.closest("a[href^='#']"); if (!a) return;
    e.preventDefault();
    var id = a.getAttribute("href").slice(1);
    go(id, true);
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });
  if (location.hash && document.getElementById(location.hash.slice(1)) && toc.querySelector("a[href='" + location.hash + "']")) {
    var id0 = location.hash.slice(1);
    window.addEventListener("load", function () { go(id0, false); });
  }
})();
/* Side rail and wide figures share the page without overlapping.
   On wide screens the rail stays put; any figure or table that would reach under it
   starts just to the right of the rail instead. No fading in and out while reading. */
(function () {
  var toc = document.getElementById("toc"); if (!toc) return;
  var wq = matchMedia("(min-width: 1400px)");
  var done = [];
  function reset() {
    done.forEach(function (el) { el.style.removeProperty("margin-left"); el.style.removeProperty("width"); el.style.removeProperty("max-width"); el.classList.remove("rail-clear"); });
    done = [];
  }
  function lay() {
    reset();
    toc.classList.remove("d-hide");
    if (!wq.matches) return;
    var vis = toc.style.visibility; toc.style.visibility = "hidden"; toc.classList.add("measure");
    var tr = toc.getBoundingClientRect();
    toc.classList.remove("measure"); toc.style.visibility = vis;
    if (!tr.width) return;
    var edge = tr.right + 32, vw = document.documentElement.clientWidth;
    var els = document.querySelectorAll("main .sec > *, main .sec figure, main .sec table, main .breakout, main .chap figure, main .chap .wide");
    Array.prototype.forEach.call(els, function (el) {
      if (done.some(function (d) { return d.contains(el); })) return;
      var r = el.getBoundingClientRect();
      if (!r.width || r.left >= edge || r.width >= vw * 0.98) return;
      var cs = getComputedStyle(el), d = edge - r.left;
      el.style.setProperty("margin-left", (parseFloat(cs.marginLeft) + d) + "px", "important");
      el.style.setProperty("width", (r.width - d) + "px", "important");
      el.style.setProperty("max-width", "none", "important");
      el.classList.add("rail-clear");
      done.push(el);
    });
  }
  window.addEventListener("resize", function () { clearTimeout(lay.t); lay.t = setTimeout(lay, 150); });
  window.addEventListener("load", lay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  lay();
})();

/* Goal-gradient: a thin reading-progress line under the bar on case studies */
(function () {
  if (!document.getElementById("toc")) return;
  var bar = document.createElement("div"); bar.className = "readbar"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var main = document.querySelector("main") || document.body, tick = false;
  function upd() {
    tick = false;
    var r = main.getBoundingClientRect(), total = r.height - innerHeight, p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener("resize", upd); upd();
})();
