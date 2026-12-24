/* ==========================================================================
   slides.js — the card experience: wax-seal envelope, then tap-through slides.

   Used in two places:
     - card.html       what the recipient sees
     - create.html     the watermarked preview the sender sees

   Everything the sender types is escaped before it touches the page, so
   nobody can slip code into a card.

   Public API:  window.PadimiSlides.mount(rootElement, card, options)
   ========================================================================== */

(function () {

  var DATA = window.PADIMI;
  var CONFIG = window.PADIMI_CONFIG || {};

  /* ---------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------- */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Only allow photo addresses we expect: a data image, https, or blob. */
  function safePhoto(src) {
    return /^(data:image\/(jpeg|png|webp);base64,|https:\/\/|blob:)/.test(src || "") ? src : "";
  }

  /* Trim, collapse spaces and make sure the sentence ends properly. */
  function tidy(text) {
    var t = String(text || "").replace(/\s+/g, " ").trim();
    if (!t) return "";
    if (!/[.!?\u2026]$/.test(t)) t += ".";
    return t;
  }

  function getCategory(key) {
    var list = DATA.categories;
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return list[0];
  }

  function gradient(cat) {
    var t = cat.theme;
    return "linear-gradient(" + t.angle + "deg, " + t.a + " 0%, " + t.mid + " " + t.midAt + "%, " + t.b + " 100%)";
  }

  /* Longer words get a smaller handwriting size so they always fit. */
  function sizeClass(text, small, mid) {
    var n = (text || "").length;
    return n > mid ? "size-s" : n > small ? "size-m" : "size-l";
  }


  /* ---------------------------------------------------------------
     Decorations (inline SVG so there is nothing to download)
     --------------------------------------------------------------- */

  var HOLLY =
    '<svg class="holly" viewBox="0 0 120 80" aria-hidden="true">' +
      '<g fill="none" stroke="#d9bb8a" stroke-width="1.4" stroke-linecap="round">' +
        '<path d="M6 60 C30 58 50 44 70 22"/>' +
        '<path d="M42 50 c-6-14 2-26 16-30 c4 14-2 26-16 30z" fill="rgba(217,187,138,.16)"/>' +
        '<path d="M64 34 c-4-12 4-22 18-24 c2 12-4 22-18 24z" fill="rgba(217,187,138,.16)"/>' +
        '<path d="M26 56 c-10-8-10-22 0-30 c10 8 10 22 0 30z" fill="rgba(217,187,138,.1)"/>' +
      '</g>' +
      '<circle cx="50" cy="52" r="4.5" fill="#b83c3c"/>' +
      '<circle cx="58" cy="57" r="4" fill="#b83c3c"/>' +
      '<circle cx="43" cy="58" r="3.6" fill="#962d31"/>' +
    '</svg>';

  var UNDERLINE =
    '<svg class="underline" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M3 9 C60 2, 110 12, 170 6 S270 4, 297 8" fill="none" stroke="#ecd5a3" stroke-width="2.4" stroke-linecap="round"/>' +
    '</svg>';

  var SEAL =
    '<svg viewBox="0 0 80 80" width="62" height="62" aria-hidden="true">' +
      '<defs><radialGradient id="waxg" cx="35%" cy="30%" r="70%">' +
        '<stop offset="0%" stop-color="#c24848"/><stop offset="55%" stop-color="#962d31"/><stop offset="100%" stop-color="#5a1517"/>' +
      '</radialGradient></defs>' +
      '<path d="M40 4 C50 3 59 8 66 14 C73 20 77 30 76 41 C75 51 71 61 63 68 C55 75 44 77 34 75 C23 73 14 68 9 59 C4 50 4 38 7 28 C10 18 19 9 29 6 C33 5 36 4 40 4Z" fill="url(#waxg)"/>' +
      '<circle cx="40" cy="40" r="23" fill="none" stroke="rgba(247,240,228,.3)" stroke-width="1.5"/>' +
      '<text x="40" y="49" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="30" fill="#f7f0e4">P</text>' +
    '</svg>';

  /* A wreath drawn from leaves and berries, used when there is no photo. */
  function wreath() {
    var parts = "";
    var i, a, x, y;
    for (i = 0; i < 26; i++) {
      a = (i / 26) * Math.PI * 2;
      x = 100 + Math.cos(a) * 62;
      y = 100 + Math.sin(a) * 62;
      parts += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="16" ry="6.5" transform="rotate(' +
        (a * 180 / Math.PI + 90 + (i % 2 ? 24 : -24)).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) +
        ')" fill="' + (i % 2 ? "#2b6b4f" : "#1f5640") + '"/>';
    }
    for (i = 0; i < 9; i++) {
      a = (i / 9) * Math.PI * 2 + 0.3;
      x = 100 + Math.cos(a) * 62;
      y = 100 + Math.sin(a) * 62;
      parts += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.6" fill="#b83c3c"/>';
    }
    parts +=
      '<path d="M100 166 C84 150 70 160 78 176 C90 180 98 172 100 166Z" fill="#962d31"/>' +
      '<path d="M100 166 C116 150 130 160 122 176 C110 180 102 172 100 166Z" fill="#962d31"/>' +
      '<circle cx="100" cy="168" r="6" fill="#7a2023"/>';
    return '<svg class="wreath" viewBox="0 0 200 200" aria-hidden="true">' + parts + '</svg>';
  }


  /* ---------------------------------------------------------------
     Slides: one function per kind of slide
     --------------------------------------------------------------- */

  function slideTitle(card, cat) {
    return '<div class="sl sl-title">' + HOLLY +
      '<p class="sl-small">A Christmas card for</p>' +
      '<h2 class="script sl-big-name">' + esc(card.to) + '</h2>' +
      '<p class="sl-title-line">' + esc(cat.title) + '</p>' +
      '<p class="sl-small sl-from-line">from ' + esc(card.from) + '</p>' +
    '</div>';
  }

  function slidePrompt(prompt, answer, index) {
    var text = tidy(answer);
    return '<div class="sl sl-prompt sl-prompt-' + (index % 2) + '">' +
      '<p class="sl-q">' + esc(prompt.q) + '</p>' +
      '<p class="sl-a hand ' + sizeClass(text, 34, 62) + '"><span>' + esc(text) + '</span></p>' +
      UNDERLINE +
    '</div>';
  }

  function slideNote(card) {
    var body = esc(card.message).replace(/\n/g, "<br>");
    return '<div class="sl sl-note">' +
      '<div class="note-paper">' +
        '<p class="note-to hand">Dear ' + esc(card.to) + ',</p>' +
        '<p class="note-body hand ' + sizeClass(card.message, 120, 220) + '">' + body + '</p>' +
        '<p class="note-sign hand">' + esc(card.from) + '</p>' +
      '</div>' +
    '</div>';
  }

  function slideFinal(card, options) {
    var photo = safePhoto(card.photo);
    var report = options && options.reportHref
      ? '<a class="sl-report" href="' + esc(options.reportHref) + '">Report this card</a>'
      : "";
    var art = photo
      ? '<figure class="polaroid"><span class="tape" aria-hidden="true"></span><img src="' + esc(photo) + '" alt="A photo of ' + esc(card.from) + ' and ' + esc(card.to) + '"></figure>'
      : wreath();

    return '<div class="sl sl-final">' + art +
      '<p class="sl-merry">Merry Christmas,</p>' +
      '<p class="script sl-final-name">' + esc(card.to) + '</p>' +
      '<p class="sl-final-from">from <strong>' + esc(card.from) + '</strong></p>' +
      '<a class="sl-make" href="index.html">Make one for someone you love</a>' +
      '<button type="button" class="sl-replay" data-replay>Watch again</button>' +
      report +
    '</div>';
  }

  function buildSlides(card, options) {
    var cat = getCategory(card.cat);
    var slides = [slideTitle(card, cat)];
    var answers = card.answers || [];

    for (var i = 0; i < answers.length; i++) {
      if (String(answers[i] || "").trim()) {
        slides.push(slidePrompt(cat.prompts[i], answers[i], i));
      }
    }

    if (String(card.message || "").trim()) slides.push(slideNote(card));
    slides.push(slideFinal(card, options));
    return slides;
  }


  /* ---------------------------------------------------------------
     Player: progress bars, tap zones, swipe, keyboard
     --------------------------------------------------------------- */

  function Player(root, slides, options) {
    var self = this;
    options = options || {};

    this.root = root;
    this.slides = slides;
    this.index = 0;
    this.onChange = options.onChange || function () {};

    var bars = slides.map(function () { return '<span class="pl-bar"><i></i></span>'; }).join("");
    var panes = slides.map(function (html, i) {
      return '<section class="pl-slide" data-v="' + (i % 4) + '">' + html + '</section>';
    }).join("");

    root.innerHTML =
      '<div class="pl-bars">' + bars + '</div>' +
      '<div class="pl-stage">' + panes + '</div>' +
      '<button type="button" class="pl-zone pl-prev" aria-label="Previous"></button>' +
      '<button type="button" class="pl-zone pl-next" aria-label="Next"></button>' +
      (options.watermark ? '<div class="pl-watermark" aria-hidden="true">' + new Array(14).join("<span>Padi Mi preview</span>") + '</div>' : "");

    this.panes = root.querySelectorAll(".pl-slide");
    this.bars = root.querySelectorAll(".pl-bar");

    root.querySelector(".pl-prev").addEventListener("click", function () { if (!self.swiped) self.prev(); self.swiped = false; });
    root.querySelector(".pl-next").addEventListener("click", function () { if (!self.swiped) self.next(); self.swiped = false; });

    root.querySelectorAll("[data-replay]").forEach(function (btn) {
      btn.addEventListener("click", function () { self.go(0); });
    });

    /* swipe left / right */
    var startX = null;
    root.addEventListener("pointerdown", function (e) { startX = e.clientX; self.swiped = false; });
    root.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 45) {
        self.swiped = true;
        if (dx < 0) self.next(); else self.prev();
      }
    });

    this.keyHandler = function (e) {
      if (!document.body.contains(root)) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); self.next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); self.prev(); }
    };
    document.addEventListener("keydown", this.keyHandler);

    this.go(0);
  }

  Player.prototype.go = function (i) {
    if (i < 0 || i >= this.slides.length) return;
    this.index = i;

    for (var n = 0; n < this.panes.length; n++) {
      this.panes[n].classList.toggle("is-active", n === i);
      this.bars[n].classList.toggle("is-done", n <= i);
    }

    this.root.classList.toggle("on-last", i === this.slides.length - 1);
    this.onChange(i, this.slides.length);
  };

  Player.prototype.next = function () { this.go(this.index + 1); };
  Player.prototype.prev = function () { this.go(this.index - 1); };

  Player.prototype.destroy = function () {
    document.removeEventListener("keydown", this.keyHandler);
  };


  /* ---------------------------------------------------------------
     Envelope + player, mounted into any element
     --------------------------------------------------------------- */

  function envelopeHtml(card) {
    return '<div class="env-stage">' +
      '<p class="env-kicker">A little Christmas surprise</p>' +
      '<h2 class="env-for">For <span class="script">' + esc(card.to) + '</span></h2>' +
      '<button type="button" class="env" aria-label="Tap the seal to open your card">' +
        '<span class="env-back"></span>' +
        '<span class="env-letter"><i></i><i></i><i></i></span>' +
        '<span class="env-front"></span>' +
        '<span class="env-flap"></span>' +
        '<span class="env-seal">' + SEAL + '</span>' +
      '</button>' +
      '<p class="env-from">from <strong>' + esc(card.from) + '</strong></p>' +
      '<p class="env-hint">Tap the seal to open</p>' +
    '</div>';
  }

  /*
    mount(root, card, options)
      options.watermark   true to overlay "Padi Mi preview" (used before payment)
      options.skipEnvelope true to jump straight to the slides
  */
  function mount(root, card, options) {
    options = options || {};
    var cat = getCategory(card.cat);
    var slides = buildSlides(card, options);
    var player = null;
    var audio = null;

    root.classList.add("xp");
    root.style.setProperty("--card-bg", gradient(cat));
    root.innerHTML =
      '<div class="xp-envelope">' + envelopeHtml(card) + '</div>' +
      '<div class="xp-player" hidden></div>' +
      (CONFIG.MUSIC_URL ? '<button type="button" class="xp-music" hidden aria-label="Mute music">\u266A</button>' : "");

    var envelopeBox = root.querySelector(".xp-envelope");
    var playerBox = root.querySelector(".xp-player");
    var envelope = root.querySelector(".env");
    var musicBtn = root.querySelector(".xp-music");

    function startPlayer() {
      envelopeBox.hidden = true;
      playerBox.hidden = false;
      player = new Player(playerBox, slides, { watermark: options.watermark });
      if (musicBtn) musicBtn.hidden = false;
    }

    function openEnvelope() {
      if (envelope.classList.contains("open")) return;
      envelope.classList.add("open");

      /* Music starts here because phones only allow sound after a tap. */
      if (CONFIG.MUSIC_URL) {
        try {
          audio = new Audio(CONFIG.MUSIC_URL);
          audio.loop = true;
          audio.volume = 0.55;
          audio.play().catch(function () {});
        } catch (e) { /* sound is optional */ }
      }

      setTimeout(function () { envelopeBox.classList.add("leaving"); }, 1500);
      setTimeout(startPlayer, 1950);
    }

    envelope.addEventListener("click", openEnvelope);

    if (musicBtn) {
      musicBtn.addEventListener("click", function () {
        if (!audio) return;
        audio.muted = !audio.muted;
        musicBtn.classList.toggle("is-muted", audio.muted);
        musicBtn.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
      });
    }

    if (options.skipEnvelope) startPlayer();

    return {
      destroy: function () {
        if (player) player.destroy();
        if (audio) audio.pause();
      }
    };
  }


  window.PadimiSlides = {
    mount: mount,
    buildSlides: buildSlides,
    getCategory: getCategory,
    gradient: gradient,
    esc: esc,
    tidy: tidy,
    safePhoto: safePhoto
  };

})();
