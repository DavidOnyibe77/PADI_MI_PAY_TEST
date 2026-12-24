/* water.js: ripples across the hero. Touch or move to disturb the surface. */
(function () {
  var c = document.getElementById('water');
  if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = c.parentElement, ctx = c.getContext('2d'), CELL = 4, PHONE = matchMedia('(pointer: coarse)').matches, BOOST = PHONE ? 1.7 : 1;
  var w, h, a, b, img, seen = true, tick = 0;
  function size() {
    w = Math.ceil(hero.clientWidth / CELL); h = Math.ceil(hero.clientHeight / CELL);
    c.width = w; c.height = h;
    a = new Float32Array(w * h); b = new Float32Array(w * h);
    img = ctx.createImageData(w, h);
  }
  function drop(x, y, force) {
    x = Math.floor(x); y = Math.floor(y);
    for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) {
      var px = x + i, py = y + j, d = Math.sqrt(i * i + j * j);
      if (d <= 2 && px > 0 && py > 0 && px < w - 1 && py < h - 1) a[py * w + px] += force * (1 - d / 3);
    }
  }
  function frame() {
    requestAnimationFrame(frame);
    if (!seen || (tick++ & 1)) return;            // 30 steps a second
    if (tick % (PHONE ? 36 : 70) === 1) drop(Math.random() * w, Math.random() * Math.min(h, innerHeight / CELL), 7 * BOOST);
    var p = img.data;
    for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) {
      var i = y * w + x;
      b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 2 - b[i]) * 0.975;
      var light = (b[i - 1] - b[i + 1]) + (b[i - w] - b[i + w]), k = i * 4;
      if (light > 0) { p[k] = 236; p[k + 1] = 222; p[k + 2] = 184; p[k + 3] = Math.min(light * 38 * BOOST, 48 * BOOST); }
      else { p[k] = 0; p[k + 1] = 8; p[k + 2] = 5; p[k + 3] = Math.min(-light * 50 * BOOST, 70 * BOOST); }
    }
    var t = a; a = b; b = t;
    ctx.putImageData(img, 0, 0);
  }
  function touch(e, force) {
    var r = hero.getBoundingClientRect();
    drop((e.clientX - r.left) / CELL, (e.clientY - r.top) / CELL, force);
  }
  ['touchstart', 'touchmove'].forEach(function (type) {
    hero.addEventListener(type, function (e) { touch(e.touches[0], type === 'touchstart' ? 14 : 4); }, { passive: true });
  });
  hero.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') touch(e, 9); });
  hero.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') touch(e, 0.7); });
  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(hero);
  size(); frame();
})();
