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

  tiles.innerHTML = DATA.categories.map(function (c, i) {
    var tilt = [-0.7, 0.5, -0.3, 0.8][i % 4];
    return '<a class="tile" href="create.html#' + c.key + '" style="--tile-bg:' + gradient(c.theme) + ';--tilt:' + tilt + 'deg">' +
      '<span class="tile-emoji" aria-hidden="true">' + c.emoji + '</span>' +
      '<span class="tile-label">' + esc(c.label) + '</span>' +
      '<span class="tile-line">' + esc(c.tagline) + '</span>' +
    '</a>';
  }).join("");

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
