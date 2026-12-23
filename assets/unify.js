/* Copy-email button in the shared contact band */
(function () {
  document.querySelectorAll(".u-copy").forEach(function (b) {
    var st = b.parentNode.querySelector("[role=status]"), t;
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy"), cl = b.querySelector(".cl");
      function done() { cl.textContent = "Copied"; b.classList.add("ok"); if (st) st.textContent = "Email address copied"; clearTimeout(t); t = setTimeout(function () { cl.textContent = "Copy email"; b.classList.remove("ok"); if (st) st.textContent = ""; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { window.location.href = "mailto:" + v; });
      else window.location.href = "mailto:" + v;
    });
  });
})();
/* Back to top: shows after two screens on long pages, hides at the contact band */
(function () {
  if (document.documentElement.scrollHeight < window.innerHeight * 4) return;
  var b = document.createElement("button");
  b.type = "button"; b.className = "u-top"; b.setAttribute("aria-label", "Back to top");
  b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg>';
  document.body.appendChild(b);
  var end = document.querySelector(".u-contact"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, t = false;
  function upd() { t = false; var past = window.scrollY > window.innerHeight * 2; var atEnd = end && end.getBoundingClientRect().top < window.innerHeight; b.classList.toggle("on", past && !atEnd); b.tabIndex = past && !atEnd ? 0 : -1; }
  window.addEventListener("scroll", function () { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  b.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    var h = document.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  });
})();
/* Light and dark: one behaviour on every page.
   Correct button label, browser chrome colour, and a short cross-fade when switching. */
(function () {
  var root = document.documentElement, btn = document.getElementById("mode");
  var meta = document.querySelector('meta[name="theme-color"]');
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sync() {
    var dark = root.getAttribute("data-mode") === "dark";
    root.style.colorScheme = dark ? "dark" : "light";
    if (meta) meta.setAttribute("content", dark ? "#0A0D14" : "#F5F6F8");
    if (btn) { btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); btn.removeAttribute("aria-pressed"); btn.setAttribute("title", dark ? "Light mode" : "Dark mode"); }
  }
  sync();
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-mode"] });
  if (btn && !reduce) btn.addEventListener("click", function () {
    root.classList.add("mode-fade"); clearTimeout(btn._t);
    btn._t = setTimeout(function () { root.classList.remove("mode-fade"); }, 450);
  }, true);
})();
/* Nav: one soft highlight that glides to the link under the pointer and rests on the current page */
(function () {
  var box = document.querySelector(".top .nav-c, .nav .menu");
  if (!box || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var wide = matchMedia("(min-width: 768px)");
  var links = Array.prototype.filter.call(box.querySelectorAll("a.nl, a.pill"), function (a) { return !a.classList.contains("nav-cta") && !a.classList.contains("d-mob"); });
  if (!links.length) return;
  var ind = document.createElement("span"); ind.className = "nav-ind"; ind.setAttribute("aria-hidden", "true");
  box.insertBefore(ind, box.firstChild); box.classList.add("has-ind");
  function cur() { for (var i = 0; i < links.length; i++) if (links[i].hasAttribute("aria-current")) return links[i]; return null; }
  function to(a, instant) {
    if (!wide.matches || !a) { ind.style.opacity = "0"; return; }
    if (instant) ind.style.transition = "none";
    ind.style.width = a.offsetWidth + "px"; ind.style.transform = "translateX(" + a.offsetLeft + "px)"; ind.style.opacity = "1";
    if (instant) { void ind.offsetWidth; ind.style.transition = ""; }
  }
  links.forEach(function (a) { a.addEventListener("pointerenter", function () { to(a); }); a.addEventListener("focus", function () { to(a); }); });
  box.addEventListener("pointerleave", function () { to(cur()); });
  new MutationObserver(function () { to(cur()); }).observe(box, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  window.addEventListener("resize", function () { to(cur(), true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { to(cur(), true); });
  to(cur(), true);
})();

/* Brand sign-off: rise into place once */
(function () {
  var s = document.querySelector('.sign'); if (!s) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { s.classList.add('on'); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { s.classList.add('on'); io.disconnect(); } }, { threshold: .3 });
  io.observe(s);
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
