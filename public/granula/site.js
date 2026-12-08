/* Granula — drobné interakcie pre obsahové stránky. */
(function () {
  // pásky (.tape .track): rovnaká rýchlosť 30 px/s bez ohľadu na dĺžku textu a veľkosť obrazovky (CSS animácia posúva o polovicu šírky)
  var TAPE_PX_S = 30;
  function tapeSpeed() {
    document.querySelectorAll(".tape .track").forEach(function (t) {
      var half = t.scrollWidth / 2;
      if (half > 0) t.style.animationDuration = (half / TAPE_PX_S).toFixed(1) + "s";
    });
  }
  tapeSpeed();
  window.addEventListener("resize", tapeSpeed);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tapeSpeed);

  // objavovanie pri scrolle
  var els = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  // karusel: šípky posúvajú o jednu kartu, na konci sa vypnú
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var row = root.querySelector("[data-carousel-row]");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    function step() {
      var card = row.firstElementChild;
      return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 0) : row.clientWidth;
    }
    function sync() {
      var max = row.scrollWidth - row.clientWidth - 2;
      root.classList.toggle("is-static", max <= 0); // všetko sa zmestí: šípky ostanú, len nič nerobia
      prev.disabled = row.scrollLeft <= 2;
      next.disabled = row.scrollLeft >= max;
    }
    prev.addEventListener("click", function () { row.scrollBy({ left: -step(), behavior: "smooth" }); });
    next.addEventListener("click", function () { row.scrollBy({ left: step(), behavior: "smooth" }); });
    row.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  });

  // suroviny: filter podľa skupiny a šípky, ktoré posúvajú o šírku riadku
  document.querySelectorAll("[data-ingredients]").forEach(function (root) {
    var row = root.querySelector("[data-ig-row]");
    var prev = root.querySelector("[data-ig-prev]");
    var next = root.querySelector("[data-ig-next]");
    var tabs = root.querySelectorAll("[data-ig-filter]");
    var items = row.querySelectorAll(".ig-it");
    var still = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      var max = row.scrollWidth - row.clientWidth - 2;
      prev.disabled = row.scrollLeft <= 2;
      next.disabled = row.scrollLeft >= max;
    }
    function move(dir) { row.scrollBy({ left: dir * row.clientWidth, behavior: still.matches ? "auto" : "smooth" }); }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var f = t.dataset.igFilter;
        tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === t ? "true" : "false"); });
        items.forEach(function (it) { it.hidden = f !== "all" && it.dataset.cat !== f; });
        row.scrollLeft = 0;
        sync();
      });
    });
    prev.addEventListener("click", function () { move(-1); });
    next.addEventListener("click", function () { move(1); });
    row.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  });
})();
