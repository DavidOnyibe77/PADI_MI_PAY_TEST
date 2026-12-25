/* ==========================================================================
   lights.js — the string of Christmas lights along the top of the page.
   Same lights as the home page. Draws into <svg id="lights">.
   Nothing to edit here.
   ========================================================================== */

(function () {

  var svg = document.getElementById("lights");
  if (!svg) return;

  var colors = ["#e04848", "#ecd5a3", "#5fae84", "#f7f0e4"];
  var wire = "M0 6 Q 100 54 200 8 T 400 8 T 600 8 T 800 8 T 1000 8 T 1200 8";
  var bulbs = "";

  for (var i = 0; i < 17; i++) {
    var x = 40 + i * 70;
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
