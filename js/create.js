/* ==========================================================================
   create.js — the step-by-step card builder.

   Flow:
     category > names > photo (optional) > quick or full > sentences
     > message > preview > pay > done (link, WhatsApp, picture)

   Nothing is sent anywhere until the sender taps Pay. The photo stays in
   this browser until payment is confirmed.
   ========================================================================== */

(function () {

  var CONFIG = window.PADIMI_CONFIG;
  var DATA = window.PADIMI;
  var Slides = window.PadimiSlides;
  var Store = window.PadimiStore;
  var esc = Slides.esc;

  var stage = document.getElementById("stage");
  var fill = document.getElementById("progress-fill");
  var modal = document.getElementById("modal");

  var state = {
    pos: 0,
    cat: null,
    to: "",
    from: "",
    photo: "",
    path: "full",
    answers: ["", "", "", "", ""],
    message: "",
    email: "",
    id: null,
    link: ""
  };

  var previewHandle = null;

  if (CONFIG.DEMO_MODE) document.getElementById("demo-pill").hidden = false;


  /* ---------------------------------------------------------------
     The order of steps (3 or 5 sentences, depending on the path)
     --------------------------------------------------------------- */

  function flow() {
    var count = state.path === "quick" ? 3 : 5;
    var steps = ["category", "names", "photo", "path"];
    for (var i = 0; i < count; i++) steps.push("q" + i);
    steps.push("message", "preview", "pay", "done");
    return steps;
  }

  function goTo(step) {
    state.pos = flow().indexOf(step);
    render();
    window.scrollTo(0, 0);
  }

  function next() { state.pos = Math.min(state.pos + 1, flow().length - 1); render(); window.scrollTo(0, 0); }
  function back() { state.pos = Math.max(state.pos - 1, 0); render(); window.scrollTo(0, 0); }

  function category() { return Slides.getCategory(state.cat); }

  function card() {
    var count = state.path === "quick" ? 3 : 5;
    return {
      cat: state.cat,
      to: state.to.trim(),
      from: state.from.trim(),
      path: state.path,
      answers: state.answers.slice(0, count),
      message: state.message.trim(),
      photo: state.photo
    };
  }

  function $(id) { return document.getElementById(id); }

  function backButton() {
    return state.pos > 0 ? '<button type="button" class="back" id="back">\u2190 Back</button>' : "";
  }

  function bindBack() {
    var b = $("back");
    if (b) b.addEventListener("click", back);
  }

  /* Warn before leaving halfway: the photo lives only in this page until payment. */
  window.addEventListener("beforeunload", function (e) {
    var step = flow()[state.pos];
    if (step === "category" || step === "done") return;
    if (!state.to && !state.from && !state.photo) return;
    e.preventDefault();
    e.returnValue = "";
  });


  /* ---------------------------------------------------------------
     Draw the current step
     --------------------------------------------------------------- */

  function render() {
    if (previewHandle) { previewHandle.destroy(); previewHandle = null; }

    var steps = flow();
    var step = steps[state.pos];
    fill.style.width = Math.round((state.pos / (steps.length - 1)) * 100) + "%";

    stage.style.animation = "none";
    void stage.offsetWidth;
    stage.style.animation = "";

    if (step === "category") viewCategory();
    else if (step === "names") viewNames();
    else if (step === "photo") viewPhoto();
    else if (step === "path") viewPath();
    else if (/^q\d$/.test(step)) viewQuestion(parseInt(step.slice(1), 10));
    else if (step === "message") viewMessage();
    else if (step === "preview") viewPreview();
    else if (step === "pay") viewPay();
    else if (step === "done") viewDone();
  }


  /* ---------- 1. who is it for ---------- */

  /* Little line icons for the 8 cards (same ones as the home page). */
  var CAT_ICONS = [
    "M3 6h18v12H3zM3 7l9 7 9-7",
    "M6 10h10v5a5 5 0 0 1-10 0zM16 11h2a2 2 0 0 1 0 5h-2M9 3v3M13 3v3",
    "M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0",
    "M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5",
    "M12 12c-7 0-7-7 0 0 0-7 7-7 0 0 7 0 7 7 0 0 0 7-7 7 0 0M12 14v7",
    "M4 20h16M6 16l10-11 3 3-10 9H6z",
    "M12 3l2.5 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z",
    "M9 21V11h6v10zM12 3c3 3 2 5 0 5s-3-2 0-5"
  ];

  function viewCategory() {
    var tiles = DATA.categories.map(function (c, i) {
      return '<button type="button" class="keep" data-key="' + c.key + '">' +
        '<span class="keep-top">No. 0' + (i + 1) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + CAT_ICONS[i % CAT_ICONS.length] + '"/></svg></span>' +
        '<span class="keep-name">' + esc(c.label) + '</span>' +
        '<span class="keep-line">' + esc(c.tagline) + '</span>' +
        '<span class="keep-go">Open questions <span aria-hidden="true">\u2192</span></span>' +
      '</button>';
    }).join("");

    stage.innerHTML =
      '<div id="recover" class="recover" hidden></div>' +
      '<h1 class="step-title">Who is this card for?</h1>' +
      '<p class="step-lead">Pick one. Every choice has its own questions, written for that kind of person.</p>' +
      '<div class="keep-grid">' + tiles + '</div>';

    stage.querySelectorAll(".keep").forEach(function (btn) {
      btn.addEventListener("click", function () { chooseCategory(btn.getAttribute("data-key")); });
    });

    recoverLastCard();
  }

  function chooseCategory(key) {
    if (state.cat !== key) state.answers = ["", "", "", "", ""];
    state.cat = key;
    try { localStorage.setItem("padimi_cat", key); } catch (e) {}
    goTo("names");
  }

  /* If the sender paid, closed the page and came back, show their link again. */
  function recoverLastCard() {
    var id = Store.lastCardId();
    if (!id) return;
    Store.getCard(id).then(function (c) {
      if (!c) return;
      var box = $("recover");
      if (!box) return;
      box.hidden = false;
      box.innerHTML = 'Your card for <strong>' + esc(c.to) + '</strong> is ready. <a href="' + esc(Store.linkFor(id)) + '">Open it</a>';
    });
  }


  /* ---------- 2. names ---------- */

  function viewNames() {
    stage.innerHTML =
      backButton() +
      '<h1 class="step-title">Two quick names</h1>' +
      '<p class="step-lead">They go on the envelope, so the card feels like it came from you.</p>' +
      '<label class="field"><span>Their first name</span>' +
        '<input class="input" id="to" maxlength="24" autocomplete="off" placeholder="Chioma" value="' + esc(state.to) + '"></label>' +
      '<label class="field"><span>Your name</span>' +
        '<input class="input" id="from" maxlength="24" autocomplete="given-name" placeholder="Tola" value="' + esc(state.from) + '"></label>' +
      '<div class="actions"><button type="button" class="btn btn-cream btn-wide" id="go">Next</button></div>';

    bindBack();

    function submit() {
      var to = $("to").value.trim();
      var from = $("from").value.trim();
      if (!to) return $("to").focus();
      if (!from) return $("from").focus();
      state.to = to;
      state.from = from;
      next();
    }

    $("go").addEventListener("click", submit);
    $("from").addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    $("to").addEventListener("keydown", function (e) { if (e.key === "Enter") $("from").focus(); });
    $("to").focus();
  }


  /* ---------- 3. photo (optional) ---------- */

  /* Shrink the photo in the browser so it is small to store and quick to load. */
  function compressPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1000;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("unsupported")); };
      img.src = url;
    });
  }

  function viewPhoto() {
    var chosen = Slides.safePhoto(state.photo);

    stage.innerHTML =
      backButton() +
      '<h1 class="step-title">Add a photo of you two?</h1>' +
      '<p class="step-lead">Optional. It appears on the last slide, next to "Merry Christmas".</p>' +
      (chosen
        ? '<figure class="photo-chosen"><img src="' + esc(chosen) + '" alt="Your chosen photo"></figure>'
        : '<label class="drop" for="file"><strong>Choose a photo</strong><span>From your gallery or camera</span></label>') +
      '<input type="file" id="file" accept="image/*" hidden>' +
      '<p class="error" id="photo-error" hidden></p>' +
      '<div class="actions">' +
        '<button type="button" class="btn btn-cream btn-wide" id="go">' + (chosen ? "Looks good" : "Skip for now") + '</button>' +
        (chosen ? '<button type="button" class="link-quiet" id="change">Choose a different photo</button>' : "") +
      '</div>' +
      '<p class="fine">Your photo stays on your phone until you pay. After that it is stored only to show this card, and deleted in January.</p>';

    bindBack();

    var input = $("file");
    var change = $("change");

    /* the big "Choose a photo" box is a <label>, so it opens the picker by itself */
    if (change) change.addEventListener("click", function () { input.click(); });

    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      compressPhoto(file)
        .then(function (dataUrl) { state.photo = dataUrl; viewPhoto(); })
        .catch(function () {
          var err = $("photo-error");
          err.hidden = false;
          err.textContent = "That photo type isn't supported. Try a JPG or PNG.";
        });
    });

    $("go").addEventListener("click", next);
  }


  /* ---------- 4. quick or full ---------- */

  function viewPath() {
    stage.innerHTML =
      backButton() +
      '<h1 class="step-title">How much time do you have?</h1>' +
      '<p class="step-lead">Either way you can add your own message at the end.</p>' +
      '<div class="choice-list">' +
        '<button type="button" class="choice" data-path="quick" aria-pressed="' + (state.path === "quick") + '"><strong>Quick card</strong><span>Finish 3 sentences. About a minute.</span></button>' +
        '<button type="button" class="choice" data-path="full" aria-pressed="' + (state.path === "full") + '"><strong>Full card</strong><span>Finish 5 sentences. About three minutes.</span></button>' +
      '</div>' +
      '<div class="actions"><button type="button" class="btn btn-cream btn-wide" id="go">Start</button></div>';

    bindBack();

    stage.querySelectorAll(".choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.path = btn.getAttribute("data-path");
        stage.querySelectorAll(".choice").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
      });
    });

    $("go").addEventListener("click", next);
  }


  /* ---------- 5. the sentences ---------- */

  function viewQuestion(i) {
    var cat = category();
    var prompt = cat.prompts[i];
    var total = state.path === "quick" ? 3 : 5;
    var isLast = i === total - 1;

    stage.innerHTML =
      backButton() +
      '<p class="q-count">Sentence ' + (i + 1) + ' of ' + total + '</p>' +
      '<h1 class="q-sentence">' + esc(prompt.q) + '\u2026</h1>' +
      '<textarea class="input" id="ans" rows="3" maxlength="90" autocapitalize="none" spellcheck="true" ' +
        'placeholder="e.g. ' + esc(prompt.hint) + '">' + esc(state.answers[i]) + '</textarea>' +
      '<p class="counter"><span id="count">0</span> / 90</p>' +
      '<p class="q-live" id="live" aria-live="polite"></p>' +
      '<div class="actions"><button type="button" class="btn btn-cream btn-wide" id="go">' + (isLast ? "Write your message" : "Next") + '</button></div>';

    bindBack();

    var box = $("ans");
    var live = $("live");
    var go = $("go");

    function update() {
      var text = box.value;
      $("count").textContent = text.length;
      go.disabled = text.trim().length < 2;
      live.innerHTML = text.trim()
        ? esc(state.to) + ' will read:<span class="hand">' + esc(prompt.q) + " " + esc(Slides.tidy(text)) + '</span>'
        : "";
    }

    box.addEventListener("input", function () { state.answers[i] = box.value; update(); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!go.disabled) next(); }
    });
    go.addEventListener("click", next);

    update();
    box.focus();
  }


  /* ---------- 6. their own message ---------- */

  function viewMessage() {
    var required = state.path === "quick";

    stage.innerHTML =
      backButton() +
      '<h1 class="step-title">Now say it in your own words</h1>' +
      '<p class="step-lead">This is the note ' + esc(state.to) + ' reads last. Even two or three sentences mean a lot.</p>' +
      '<textarea class="input" id="msg" rows="7" maxlength="300" placeholder="Write something only you would say to ' + esc(state.to) + '">' + esc(state.message) + '</textarea>' +
      '<p class="counter"><span id="count">0</span> / 300</p>' +
      '<div class="actions"><button type="button" class="btn btn-cream btn-wide" id="go"></button></div>';

    bindBack();

    var box = $("msg");
    var go = $("go");

    function update() {
      var has = box.value.trim().length > 0;
      $("count").textContent = box.value.length;
      if (required) {
        go.disabled = !has;
        go.textContent = "See your card";
      } else {
        go.textContent = has ? "See your card" : "Skip the message";
      }
    }

    box.addEventListener("input", function () { state.message = box.value; update(); });
    go.addEventListener("click", next);

    update();
    box.focus();
  }


  /* ---------- 7. preview ---------- */

  function viewPreview() {
    stage.innerHTML =
      backButton() +
      '<h1 class="step-title">Here is what ' + esc(state.to) + ' will see</h1>' +
      '<p class="step-lead">Tap the seal to open it, then tap the right side of the card to move on. The watermark disappears after you pay.</p>' +
      '<div class="phone"><div id="xp"></div></div>' +
      '<div class="actions"><button type="button" class="btn btn-red btn-wide" id="go">Unlock for ' + esc(CONFIG.priceLabel) + '</button></div>';

    bindBack();
    previewHandle = Slides.mount($("xp"), card(), { watermark: true });
    $("go").addEventListener("click", next);
  }


  /* ---------- 8. pay ---------- */

  function viewPay() {
    stage.innerHTML =
      backButton() +
      '<h1 class="step-title">Almost there</h1>' +
      '<p class="step-lead">Paystack needs an email for your receipt.</p>' +
      '<div class="summary">' +
        '<div class="summary-row"><span>Card for ' + esc(state.to) + '</span><span>' + esc(category().label) + '</span></div>' +
        '<div class="summary-row"><span>Includes</span><span>Link + picture</span></div>' +
        '<div class="summary-row total"><span>Total</span><span>' + esc(CONFIG.priceLabel) + '</span></div>' +
      '</div>' +
      (CONFIG.DEMO_MODE
        ? '<p class="demo-note">Demo mode: no real payment happens. The button below pretends to pay so you can test the whole experience.</p>'
        : "") +
      '<label class="field"><span>Your email</span>' +
        '<input class="input" id="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" value="' + esc(state.email) + '"></label>' +
      '<p class="error" id="pay-error" hidden></p>' +
      '<p>Please check your words before paying. <a href="refund.html" target="_blank" rel="noopener">Read our refund policy</a>.</p>' +
      '<div class="actions"><button type="button" class="btn btn-red btn-wide" id="go">' + (CONFIG.DEMO_MODE ? "Pretend to pay " : "Pay ") + esc(CONFIG.priceLabel) + '</button></div>';

    bindBack();

    var go = $("go");
    var errorBox = $("pay-error");
    var label = go.textContent;

    function fail(message) {
      go.disabled = false;
      go.textContent = label;
      if (message) { errorBox.hidden = false; errorBox.textContent = message; }
    }

    go.addEventListener("click", function () {
      var email = $("email").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        errorBox.hidden = false;
        errorBox.textContent = "Enter a valid email so Paystack can send your receipt.";
        return $("email").focus();
      }

      state.email = email;
      errorBox.hidden = true;
      go.disabled = true;
      go.textContent = "Processing\u2026";

      var data = card();
      data.email = email;

      /* 1. save the card as unpaid  2. take payment  3. only then show the link */
      Store.createCard(data)
        .then(function (res) {
          state.id = res.id;
          return Store.pay({ id: res.id, email: email, photo: state.photo });
        })
        .then(function () {
          state.link = Store.linkFor(state.id);
          goTo("done");
        })
        .catch(function (err) {
          if (err && err.message === "closed") return fail();
          fail((err && err.message) || "Something went wrong. You have not been charged twice. Please try again.");
        });
    });
  }


  /* ---------- 9. done: the link ---------- */

  function viewDone() {
    var c = card();
    var shareText = "Hi " + c.to + ". " + c.from + " made something for you this Christmas. Open it here: " + state.link;

    stage.innerHTML =
      '<p class="script done-script">Done.</p>' +
      '<h1 class="step-title">' + esc(c.to) + '\u2019s card is ready</h1>' +
      '<p class="step-lead">Send the link on WhatsApp. They tap it, open the envelope and read your card.</p>' +
      '<div class="link-box">' +
        '<input class="input" id="link" readonly value="' + esc(state.link) + '" aria-label="Your card link">' +
        '<button type="button" class="btn btn-ghost" id="copy">Copy</button>' +
      '</div>' +
      '<div class="share-actions">' +
        '<a class="btn btn-cream" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '">Send on WhatsApp</a>' +
        '<button type="button" class="btn btn-ghost" id="share" hidden>Share another way</button>' +
        '<button type="button" class="btn btn-ghost" id="jpeg">Get it as a picture (JPEG)</button>' +
        '<a class="btn btn-ghost" id="open" target="_blank" rel="noopener" href="' + esc(state.link) + '">Open the card</a>' +
      '</div>' +
      (CONFIG.DEMO_MODE
        ? '<p class="demo-note" style="margin-top:20px">Demo mode: this card was saved in this browser only, so the link opens here. When your Supabase and Paystack keys are in, links open on any phone.</p>'
        : "") +
      '<p class="fine"><a href="index.html">Make another card</a></p>';

    $("copy").addEventListener("click", function () {
      var btn = $("copy");
      function ok() { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1800); }
      try {
        navigator.clipboard.writeText(state.link).then(ok, selectLink);
      } catch (e) { selectLink(); }
      function selectLink() { $("link").select(); btn.textContent = "Press copy"; }
    });

    if (navigator.share) {
      $("share").hidden = false;
      $("share").addEventListener("click", function () {
        navigator.share({ title: "A Christmas card from " + c.from, text: shareText, url: state.link }).catch(function () {});
      });
    }

    $("jpeg").addEventListener("click", function () {
      var btn = $("jpeg");
      btn.disabled = true;
      btn.textContent = "Drawing your picture\u2026";
      window.PadimiJPEG.cardToDataUrl(c)
        .then(function (url) {
          $("modal-img").src = url;
          $("modal-download").href = url;
          modal.hidden = false;
        })
        .catch(function () { /* nothing to show */ })
        .then(function () { btn.disabled = false; btn.textContent = "Get it as a picture (JPEG)"; });
    });
  }

  $("modal-close").addEventListener("click", function () { modal.hidden = true; });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.hidden = true; });


  /* ---------------------------------------------------------------
     Start. If the landing page sent us a category, skip step one.
     --------------------------------------------------------------- */

  function start() {
    var wanted = window.location.hash.replace(/^#/, "") ||
      new URLSearchParams(window.location.search).get("cat") || "";

    if (!wanted) { try { wanted = localStorage.getItem("padimi_cat") || ""; } catch (e) {} }

    var valid = DATA.categories.some(function (c) { return c.key === wanted; });
    /* only use a remembered category when it came from the link, not an old visit */
    var fromLink = !!(window.location.hash.replace(/^#/, "") || new URLSearchParams(window.location.search).get("cat"));

    if (valid && fromLink) {
      state.cat = wanted;
      state.pos = 1;
    }
    render();
  }

  start();

})();
