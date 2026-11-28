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
