/* ==========================================================================
   card.js — what happens when someone opens a card link.

   The link can look like any of these:
     card.html?c=k8x2m9qa7w      (real mode)
     card.html#k8x2m9qa7w        (demo mode)
     card.html#sample            (the built-in example card)
   ========================================================================== */

(function () {

  var CONFIG = window.PADIMI_CONFIG;
  var Store = window.PadimiStore;
  var Slides = window.PadimiSlides;

  var frame = document.getElementById("xp");
  var notReady = document.getElementById("not-ready");
  var loading = document.getElementById("loading");

  function cardIdFromAddress() {
    var fromQuery = new URLSearchParams(window.location.search).get("c");
    if (fromQuery) return fromQuery;

    var hash = window.location.hash.replace(/^#/, "");
    if (hash) return hash;

    /* also supports pretty links like /c/k8x2m9qa7w if your host is set up for them */
    var parts = window.location.pathname.split("/").filter(Boolean);
    var at = parts.indexOf("c");
    return at > -1 ? parts[at + 1] : "";
  }

  function show(card) {
    loading.hidden = true;
    notReady.hidden = true;
    frame.hidden = false;
    Slides.mount(frame, card, {
      reportHref: CONFIG.REPORT_EMAIL
        ? "mailto:" + CONFIG.REPORT_EMAIL + "?subject=" + encodeURIComponent("Report a card: " + card.id)
        : ""
    });
  }

  function showNotReady() {
    loading.hidden = true;
    frame.hidden = true;
    notReady.hidden = false;
  }

  function load() {
    var id = cardIdFromAddress();

    if (id === "sample") return show(window.PADIMI.sampleCard);

    Store.getCard(id).then(function (card) {
      if (card) show(card); else showNotReady();
    });
  }

  window.addEventListener("hashchange", function () { window.location.reload(); });
  load();

})();
