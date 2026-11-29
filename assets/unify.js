/* Copy-email button in the shared contact band */
(function () {
  document.querySelectorAll(".u-copy").forEach(function (b) {
    var st = b.nextElementSibling, t;
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy"), cl = b.querySelector(".cl");
      function done() { cl.textContent = "Copied"; b.classList.add("ok"); if (st) st.textContent = "Email address copied"; clearTimeout(t); t = setTimeout(function () { cl.textContent = "Copy"; b.classList.remove("ok"); if (st) st.textContent = ""; }, 2000); }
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
