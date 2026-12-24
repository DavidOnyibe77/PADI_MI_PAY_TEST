/* ==========================================================================
   landing.js — builds the category tiles, the string of lights, the price.
   ========================================================================== */

(function () {

  var DATA = window.PADIMI;
  var CONFIG = window.PADIMI_CONFIG;

  /* ---------- price shown in the hero (set in config.js) ---------- */

  var price = document.getElementById("price-line");
  if (price) price.textContent = CONFIG.priceLabel;

  /* ---------- support email in the footer, if you set one ---------- */

  if (CONFIG.REPORT_EMAIL) {
    document.getElementById("foot-report").hidden = false;
    document.getElementById("foot-email").textContent = CONFIG.REPORT_EMAIL;
  }

  /* ---------- category tiles (the same list the creator uses) ---------- */

  var tiles = document.getElementById("tiles");

  function gradient(t) {
    return "linear-gradient(" + t.angle + "deg, " + t.a + " 0%, " + t.mid + " " + t.midAt + "%, " + t.b + " 100%)";
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var icons = [
    "M3 6h18v12H3zM3 7l9 7 9-7",
    "M6 10h10v5a5 5 0 0 1-10 0zM16 11h2a2 2 0 0 1 0 5h-2M9 3v3M13 3v3",
    "M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0",
    "M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5",
    "M12 12c-7 0-7-7 0 0 0-7 7-7 0 0 7 0 7 7 0 0 0 7-7 7 0 0M12 14v7",
    "M4 20h16M6 16l10-11 3 3-10 9H6z",
    "M12 3l2.5 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z",
    "M9 21V11h6v10zM12 3c3 3 2 5 0 5s-3-2 0-5"
  ];

  tiles.innerHTML = DATA.categories.map(function (c, i) {
    return '<a class="keep" href="create.html#' + c.key + '">' +
      '<span class="keep-top">No. 0' + (i + 1) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[i % icons.length] + '"/></svg></span>' +
      '<span class="keep-name">' + esc(c.label) + '</span>' +
      '<span class="keep-line">' + esc(c.tagline) + '</span>' +
      '<span class="keep-go">Open questions <span aria-hidden="true">\u2192</span></span>' +
    '</a>';
  }).join("");

  /* ---------- card motion ---------- */
  var cards = tiles.querySelectorAll(".keep");
  cards.forEach(function (card) {
    function off() { card.classList.remove("pressed"); }
    card.addEventListener("touchstart", function () { card.classList.add("pressed"); }, { passive: true });
    ["touchend", "touchcancel", "touchmove"].forEach(function (t) { card.addEventListener(t, off, { passive: true }); });
  });
  if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var seen = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
        seen.unobserve(e.target);
        setTimeout(function () { e.target.classList.remove("waiting"); }, Math.floor(i / 2) * 90);
      });
    }, { threshold: 0.15 });
    cards.forEach(function (card) { card.classList.add("waiting"); seen.observe(card); });
  }

  /* ---------- string lights along the top of the hero ---------- */

  var svg = document.getElementById("lights");
  var colors = ["#e04848", "#ecd5a3", "#5fae84", "#f7f0e4"];
  var wire = "M0 6 Q 100 54 200 8 T 400 8 T 600 8 T 800 8 T 1000 8 T 1200 8";
  var bulbs = "";

  for (var i = 0; i < 17; i++) {
    var x = 40 + i * 70;
    /* follow the wire's gentle sag */
    var y = 10 + Math.abs(Math.sin((x / 200) * Math.PI)) * 26;
    var color = colors[i % colors.length];
    bulbs +=
      '<g class="bulb" style="animation-delay:' + ((i * 0.37) % 3).toFixed(2) + 's">' +
        '<line x1="' + x + '" y1="' + (y - 4) + '" x2="' + x + '" y2="' + (y + 4) + '" stroke="#0a1a12" stroke-width="2"/>' +
        '<ellipse cx="' + x + '" cy="' + (y + 12) + '" rx="6" ry="9" fill="' + color + '"/>' +
        '<ellipse cx="' + x + '" cy="' + (y + 12) + '" rx="14" ry="18" fill="' + color + '" opacity="0.18"/>' +
      '</g>';
  }

  svg.innerHTML = '<path d="' + wire + '" fill="none" stroke="#0a1a12" stroke-width="2"/>' + bulbs;

})();
