/* ==========================================================================
   quiz.js — the Christmas personality quiz.
   Questions and results are written in content.js. Nothing is generated.
   ========================================================================== */

(function () {

  var QUIZ = window.PADIMI.quiz;
  var esc = window.PadimiSlides.esc;

  var stage = document.getElementById("stage");
  var fill = document.getElementById("progress-fill");
  var modal = document.getElementById("modal");

  var index = -1;      /* -1 means the intro screen */
  var scores = {};

  function $(id) { return document.getElementById(id); }

  function gradient(t) {
    return "linear-gradient(" + t.angle + "deg, " + t.a + " 0%, " + t.mid + " " + t.midAt + "%, " + t.b + " 100%)";
  }

  function replayAnimation() {
    stage.style.animation = "none";
    void stage.offsetWidth;
    stage.style.animation = "";
  }

  function intro() {
    index = -1;
    scores = {};
    fill.style.width = "0%";
    replayAnimation();

    stage.innerHTML =
      '<p class="script quiz-intro-script">Which one are you?</p>' +
      '<h1 class="step-title">Your Christmas personality</h1>' +
      '<p class="step-lead">Six quick questions. No wrong answers, only a very accurate result.</p>' +
      '<div class="actions"><button type="button" class="btn btn-cream btn-wide" id="start">Start the quiz</button></div>';

    $("start").addEventListener("click", function () { ask(0); });
  }

  function ask(i) {
    index = i;
    var q = QUIZ.questions[i];
    fill.style.width = Math.round((i / QUIZ.questions.length) * 100) + "%";
    replayAnimation();

    stage.innerHTML =
      '<p class="q-count">Question ' + (i + 1) + ' of ' + QUIZ.questions.length + '</p>' +
      '<h1 class="quiz-q">' + esc(q.q) + '</h1>' +
      '<div class="quiz-options">' +
        q.options.map(function (o, n) {
          return '<button type="button" class="quiz-option" data-n="' + n + '">' + esc(o[0]) + '</button>';
        }).join("") +
      '</div>';

    stage.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = q.options[parseInt(btn.getAttribute("data-n"), 10)][1];
        scores[key] = (scores[key] || 0) + 1;
        if (i + 1 < QUIZ.questions.length) ask(i + 1); else finish();
      });
    });
  }

  /* The winner is the personality picked most often. A tie goes to whichever
     was picked first, so the result is the same every time for the same answers. */
  function winner() {
    var best = null;
    Object.keys(QUIZ.results).forEach(function (key) {
      if (best === null || (scores[key] || 0) > (scores[best] || 0)) best = key;
    });
    return best;
  }

  function finish() {
    var key = winner();
    var r = QUIZ.results[key];
    fill.style.width = "100%";
    replayAnimation();

    var quizLink = new URL("quiz.html", window.location.href).href;
    var shareText = "I'm " + r.title + " \uD83C\uDF84 What's your Christmas personality? " + quizLink;

    stage.innerHTML =
      '<div class="result-card" style="--result-bg:' + gradient(r.theme) + '">' +
        '<p class="result-is">My Christmas personality is</p>' +
        '<h1 class="result-title">' + esc(r.title) + '</h1>' +
        '<p class="result-text">' + esc(r.text) + '</p>' +
        '<ul class="result-traits">' + r.traits.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' +
      '</div>' +
      '<div class="share-actions" style="margin-top:22px">' +
        '<a class="btn btn-cream" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '">Share on WhatsApp</a>' +
        '<button type="button" class="btn btn-ghost" id="save">Save as a picture</button>' +
        '<a class="btn btn-red" href="create.html">Make a card for someone you love</a>' +
        '<button type="button" class="link-quiet" id="again">Take it again</button>' +
      '</div>';

    $("again").addEventListener("click", intro);

    $("save").addEventListener("click", function () {
      var btn = $("save");
      btn.disabled = true;
      btn.textContent = "Drawing your picture\u2026";
      window.PadimiJPEG.quizToDataUrl(r)
        .then(function (url) {
          $("modal-img").src = url;
          $("modal-download").href = url;
          modal.hidden = false;
        })
        .catch(function () {})
        .then(function () { btn.disabled = false; btn.textContent = "Save as a picture"; });
    });
  }

  $("modal-close").addEventListener("click", function () { modal.hidden = true; });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.hidden = true; });

  intro();

})();
