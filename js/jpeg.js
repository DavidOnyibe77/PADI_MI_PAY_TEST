/* ==========================================================================
   jpeg.js — draws the shareable picture (1080 x 1920, made for WhatsApp
   status and Instagram stories) from a finished card, or a quiz result.

   It draws on a <canvas> in the browser. Nothing is uploaded anywhere.

   window.PadimiJPEG.cardToDataUrl(card)    -> Promise<string>
   window.PadimiJPEG.quizToDataUrl(result)  -> Promise<string>
   ========================================================================== */

(function () {

  var W = 1080;
  var H = 1920;

  var GOLD = "#ecd5a3";
  var CREAM = "#f7f0e4";
  var INK = "#1d2a22";
  var CRIMSON = "#962d31";

  var Slides = window.PadimiSlides;
  var DATA = window.PADIMI;


  /* ---------------------------------------------------------------
     Helpers
     --------------------------------------------------------------- */

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var wanted = ['100px "Pinyon Script"', '600 48px "Cormorant Garamond"', 'italic 500 48px "Cormorant Garamond"'];
    return Promise.all(wanted.map(function (f) { return document.fonts.load(f, "Merry Christmas Aa"); }))
      .catch(function () {});
  }

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  /* Break text into lines that fit a width. Honours line breaks the sender typed. */
  function wrap(ctx, text, maxWidth) {
    var out = [];
    String(text).split("\n").forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean);
      var line = "";
      if (!words.length) { out.push(""); return; }
      words.forEach(function (word) {
        var test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          out.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) out.push(line);
    });
    return out;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* Draw an image to fill a box, cropping the edges (like CSS object-fit: cover). */
  function drawCover(ctx, img, x, y, w, h) {
    var scale = Math.max(w / img.width, h / img.height);
    var sw = w / scale;
    var sh = h / scale;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  }

  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Red-to-green background, same angles and colours as the card itself. */
  function background(ctx, theme) {
    var a = ((theme.angle - 90) * Math.PI) / 180;
    var len = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a));
    var cx = W / 2;
    var cy = H / 2;
    var dx = (Math.cos(a) * len) / 2;
    var dy = (Math.sin(a) * len) / 2;

    var g = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    g.addColorStop(0, theme.a);
    g.addColorStop(theme.midAt / 100, theme.mid);
    g.addColorStop(1, theme.b);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var glow = ctx.createRadialGradient(W * 0.85, H * 0.06, 0, W * 0.85, H * 0.06, 700);
    glow.addColorStop(0, "rgba(236,213,163,0.22)");
    glow.addColorStop(1, "rgba(236,213,163,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* snow */
    var rnd = seeded(7);
    for (var i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,252,244," + (0.15 + rnd() * 0.5).toFixed(2) + ")";
      ctx.arc(rnd() * W, rnd() * H, 1.5 + rnd() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    /* gold double frame */
    ctx.strokeStyle = "rgba(236,213,163,0.75)";
    ctx.lineWidth = 3;
    roundRect(ctx, 34, 34, W - 68, H - 68, 14);
    ctx.stroke();
    ctx.strokeStyle = "rgba(236,213,163,0.3)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, 54, 54, W - 108, H - 108, 8);
    ctx.stroke();
  }

  /* Shrink a script/serif font until the text fits one line. */
  function fitLine(ctx, text, family, startSize, maxWidth, style) {
    var size = startSize;
    do {
      ctx.font = (style || "") + " " + size + "px " + family;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 4;
    } while (size > 28);
    return size;
  }

  function polaroid(ctx, img, cx, y, size) {
    var pad = size * 0.045;
    var frameW = size;
    var frameH = size + size * 0.16;

    ctx.save();
    ctx.translate(cx, y + frameH / 2);
    ctx.rotate(0.045);

    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(-frameW / 2, -frameH / 2, frameW, frameH);
    ctx.shadowColor = "transparent";

    drawCover(ctx, img, -frameW / 2 + pad, -frameH / 2 + pad, frameW - pad * 2, frameW - pad * 2);

    ctx.fillStyle = "rgba(217,187,138,0.75)";
    ctx.save();
    ctx.translate(0, -frameH / 2);
    ctx.rotate(-0.07);
    ctx.fillRect(-70, -18, 140, 40);
    ctx.restore();

    ctx.restore();
    return frameH;
  }

  /* The sender's message on a sheet of lined paper, in handwriting. */
  function note(ctx, to, message, y, maxH) {
    var paperW = 860;
    var x = (W - paperW) / 2;
    var inner = paperW - 100;
    var size = 62;
    var lines;
    var lineH;
    var needed;

    do {
      ctx.font = "600 " + size + "px 'Cormorant Garamond', serif";
      lineH = Math.round(size * 1.18);
      lines = wrap(ctx, message, inner);
      needed = lines.length * lineH + lineH * 2.1 + 70;
      if (needed <= maxH) break;
      size -= 3;
    } while (size > 30);

    var h = Math.min(maxH, needed);

    ctx.save();
    ctx.translate(W / 2, y + h / 2);
    ctx.rotate(-0.02);

    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = "#fbf7ee";
    ctx.fillRect(-paperW / 2, -h / 2, paperW, h);
    ctx.shadowColor = "transparent";

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = CRIMSON;
    ctx.font = "600 " + Math.round(size * 1.08) + "px 'Cormorant Garamond', serif";
    var ty = -h / 2 + 34 + lineH;
    ctx.fillText("Dear " + to + ",", -paperW / 2 + 50, ty);

    ctx.fillStyle = INK;
    ctx.font = "600 " + size + "px 'Cormorant Garamond', serif";
    ty += lineH;
    lines.forEach(function (line) {
      ctx.fillText(line, -paperW / 2 + 50, ty);
      ty += lineH;
    });

    ctx.restore();
    return h;
  }

  function sentences(ctx, items, y, count, maxH) {
    var used = 0;
    ctx.textAlign = "center";
    ctx.fillStyle = CREAM;

    for (var i = 0; i < Math.min(count, items.length); i++) {
      var size = 50;
      var lines;
      do {
        ctx.font = "italic 400 " + size + "px 'Cormorant Garamond', Georgia, serif";
        lines = wrap(ctx, items[i], W - 240);
        if (lines.length <= 3) break;
        size -= 4;
      } while (size > 30);

      var blockH = lines.length * (size * 1.3) + 40;
      if (used + blockH > maxH) break;

      lines.forEach(function (line, n) {
        ctx.fillText(line, W / 2, y + used + size + n * size * 1.3);
      });
      used += blockH;

      /* a little gold diamond between sentences */
      ctx.fillStyle = GOLD;
      ctx.fillRect(W / 2 - 5, y + used - 24, 10, 10);
      ctx.fillStyle = CREAM;
    }
    return used;
  }


  /* ---------------------------------------------------------------
     A finished card, as one picture
     --------------------------------------------------------------- */

  function cardToDataUrl(card) {
    var cat = Slides.getCategory(card.cat);

    return Promise.all([loadFonts(), loadImage(Slides.safePhoto(card.photo))]).then(function (res) {
      var photo = res[1];
      var canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext("2d");

      background(ctx, cat.theme);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      /* top: brand, greeting, recipient */
      ctx.fillStyle = GOLD;
      ctx.font = "72px 'Pinyon Script', cursive";
      ctx.fillText("Padi Mi", W / 2, 170);

      var size = fitLine(ctx, "Merry Christmas", "'Pinyon Script', cursive", 200, W - 200);
      ctx.fillStyle = CREAM;
      ctx.font = size + "px 'Pinyon Script', cursive";
      ctx.fillText("Merry Christmas", W / 2, 350);

      var toSize = fitLine(ctx, card.to, "'Pinyon Script', cursive", 150, W - 260);
      ctx.fillStyle = GOLD;
      ctx.font = toSize + "px 'Pinyon Script', cursive";
      ctx.fillText(card.to, W / 2, 350 + toSize * 0.95);

      /* middle: whatever the sender gave us */
      var top = 350 + toSize * 0.95 + 70;
      var bottom = H - 330;
      var room = bottom - top;

      var items = [];
      (card.answers || []).forEach(function (a, i) {
        if (String(a || "").trim()) items.push(cat.prompts[i].q + " " + Slides.tidy(a));
      });

      var hasMsg = !!String(card.message || "").trim();
      var y = top;

      if (photo && hasMsg) {
        y += polaroid(ctx, photo, W / 2, y, 360) + 50;
        note(ctx, card.to, card.message, y, bottom - y);
      } else if (photo) {
        y += polaroid(ctx, photo, W / 2, y, 500) + 70;
        sentences(ctx, items, y, 2, bottom - y);
      } else if (hasMsg) {
        var used = sentences(ctx, items, y, 1, 260);
        y += used + 20;
        note(ctx, card.to, card.message, y, bottom - y);
      } else {
        sentences(ctx, items, y, 3, room);
      }

      /* bottom: who it is from */
      ctx.textAlign = "center";
      ctx.fillStyle = CREAM;
      ctx.font = "italic 400 44px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("with love from", W / 2, H - 250);

      var fromSize = fitLine(ctx, card.from, "'Pinyon Script', cursive", 130, W - 260);
      ctx.fillStyle = GOLD;
      ctx.font = fromSize + "px 'Pinyon Script', cursive";
      ctx.fillText(card.from, W / 2, H - 250 + fromSize * 0.9);

      ctx.fillStyle = "rgba(247,240,228,0.65)";
      ctx.font = "400 30px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("Made with Padi Mi", W / 2, H - 92);

      return canvas.toDataURL("image/jpeg", 0.92);
    });
  }


  /* ---------------------------------------------------------------
     A quiz result, as one picture
     --------------------------------------------------------------- */

  function quizToDataUrl(result) {
    return loadFonts().then(function () {
      var canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext("2d");

      background(ctx, result.theme);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      ctx.fillStyle = GOLD;
      ctx.font = "72px 'Pinyon Script', cursive";
      ctx.fillText("Padi Mi", W / 2, 170);

      ctx.fillStyle = CREAM;
      ctx.font = "italic 400 52px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("My Christmas personality is", W / 2, 400);

      /* title, wrapped over up to three lines */
      var tSize = 130;
      var tLines;
      do {
        ctx.font = "600 " + tSize + "px 'Cormorant Garamond', Georgia, serif";
        tLines = wrap(ctx, result.title, W - 220);
        if (tLines.length <= 3) break;
        tSize -= 6;
      } while (tSize > 60);

      ctx.fillStyle = GOLD;
      var y = 560;
      tLines.forEach(function (line) {
        ctx.fillText(line, W / 2, y);
        y += tSize * 1.1;
      });

      /* description in handwriting */
      ctx.fillStyle = CREAM;
      ctx.font = "600 56px 'Cormorant Garamond', serif";
      var dLines = wrap(ctx, result.text, W - 260);
      y += 50;
      dLines.forEach(function (line) {
        ctx.fillText(line, W / 2, y);
        y += 68;
      });

      /* three traits */
      y += 40;
      ctx.font = "italic 400 44px 'Cormorant Garamond', Georgia, serif";
      result.traits.forEach(function (trait) {
        ctx.fillStyle = GOLD;
        ctx.fillRect(W / 2 - 5, y - 40, 10, 10);
        ctx.fillStyle = CREAM;
        ctx.fillText(trait, W / 2, y + 28);
        y += 118;
      });

      ctx.fillStyle = GOLD;
      ctx.font = "100px 'Pinyon Script', cursive";
      ctx.fillText("What's yours?", W / 2, H - 170);

      ctx.fillStyle = "rgba(247,240,228,0.65)";
      ctx.font = "400 30px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText("Take the Padi Mi Christmas quiz", W / 2, H - 92);

      return canvas.toDataURL("image/jpeg", 0.92);
    });
  }

  window.PadimiJPEG = {
    cardToDataUrl: cardToDataUrl,
    quizToDataUrl: quizToDataUrl
  };

})();
