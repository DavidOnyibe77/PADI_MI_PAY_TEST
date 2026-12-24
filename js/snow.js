/* ==========================================================================
   snow.js — soft falling snow across the whole page

   Add <canvas id="snow"></canvas> to a page and include this file.
   Optional: <body data-snow="dense"> for a heavier fall (used on cards).
   Stays light on cheap phones: capped flake count, capped pixel ratio,
   pauses when the tab is hidden, and is nearly still for people who have
   "reduce motion" switched on.
   ========================================================================== */

(function () {

  var canvas = document.getElementById("snow");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dense = document.body.getAttribute("data-snow") === "dense";

  var flakes = [];
  var width = 0;
  var height = 0;
  var ratio = 1;
  var running = true;
  var last = 0;

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    /* Flake count scales with screen size and is capped for older phones. */
    var target = Math.round(width / (dense ? 6 : 8));
    target = Math.max(70, Math.min(target, dense ? 200 : 160));
    if (reduceMotion) target = Math.round(target / 2);

    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }

  function makeFlake(randomY) {
    /* depth: 0 = far (small, slow, faint), 1 = near (bigger, faster, brighter) */
    var depth = Math.pow(Math.random(), 2.2);
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: (width < 700 ? 1.2 : 0.7) + depth * 3.4,
      speed: (width < 700 ? 28 : 14) + depth * 52,
      drift: 5 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.3 + (1 - depth) * 0.25 + depth * 0.2
    };
  }

  function draw(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (!reduceMotion) {
        f.y += f.speed * dt;
        f.phase += dt * 0.9;
        f.x += Math.sin(f.phase) * f.drift * dt;
      }
      if (f.y > height + 10) {
        flakes[i] = makeFlake(false);
        flakes[i].x = Math.random() * width;
        continue;
      }
      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;

      f.x += Math.sin(now / 5200) * f.r * 3 * dt * (reduceMotion ? 0 : 1);
      var glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
      glow.addColorStop(0, "rgba(255,252,244," + f.alpha.toFixed(2) + ")");
      glow.addColorStop(1, "rgba(255,252,244,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(f.x - f.r * 1.6, f.y - f.r * 1.6, f.r * 3.2, f.r * 3.2);
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) {
      last = performance.now();
      if (!reduceMotion) requestAnimationFrame(draw);
    }
  });

  window.addEventListener("resize", resize);
  resize();
  last = performance.now();
  requestAnimationFrame(draw);

})();
