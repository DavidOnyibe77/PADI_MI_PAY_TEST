/* ==========================================================================
   store.js — where cards are saved, paid for and fetched.

   DEMO MODE  (placeholders in config.js unchanged)
     Cards are saved in this browser only and the payment is a fake button.

   REAL MODE  (real keys pasted in config.js)
     Cards go to your Supabase Edge Functions:
       create-card     saves the answers as an UNPAID card, returns its id
       verify-payment  asks Paystack if the payment is real, marks card PAID
       get-card        returns a PAID card for the recipient page
     The function files come with the backend. Each one has comments at the
     top saying what to set. The Paystack SECRET key lives only in Supabase.
   ========================================================================== */

(function () {

  var CONFIG = window.PADIMI_CONFIG;
  var DEMO_KEY = "padimi_demo_cards";
  var LAST_KEY = "padimi_last_card";


  /* ---------------------------------------------------------------
     Tiny safe wrappers around localStorage (it can be blocked)
     --------------------------------------------------------------- */

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "") || fallback; }
    catch (e) { return fallback; }
  }

  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  function randomId() {
    var bytes = new Uint8Array(10);
    crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return (b % 36).toString(36); }).join("");
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }


  /* ---------------------------------------------------------------
     REAL MODE: calling the Supabase Edge Functions
     --------------------------------------------------------------- */

  function callFunction(name, method, payload) {
    var url = CONFIG.SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/" + name;
    var options = {
      method: method,
      headers: {
        "Content-Type": "application/json",
        "apikey": CONFIG.SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + CONFIG.SUPABASE_ANON_KEY
      }
    };

    if (method === "GET") url += "?" + new URLSearchParams(payload).toString();
    else options.body = JSON.stringify(payload);

    return fetch(url, options).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) throw new Error(json.error || "Something went wrong");
        return json;
      });
    });
  }

  function loadPaystackScript() {
    return new Promise(function (resolve, reject) {
      if (window.PaystackPop) return resolve();
      var s = document.createElement("script");
      s.src = "https://js.paystack.co/v1/inline.js";
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Could not load Paystack. Check your connection.")); };
      document.head.appendChild(s);
    });
  }

  /* Upload the photo to the one-time address the server gave us. */
  function uploadPhoto(uploadUrl, dataUrl) {
    return fetch(dataUrl)
      .then(function (r) { return r.blob(); })
      .then(function (blob) {
        return fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": blob.type || "image/jpeg" }, body: blob });
      });
  }


  /* ---------------------------------------------------------------
     Public API
     --------------------------------------------------------------- */

  var Store = {

    isDemo: CONFIG.DEMO_MODE,

    /* The link the sender shares. In demo mode it uses #id so it works
       anywhere; in real mode it uses ?c=id so WhatsApp can read the page. */
    linkFor: function (id) {
      var base = CONFIG.SITE_URL ? CONFIG.SITE_URL.replace(/\/$/, "") + "/" : new URL("./", window.location.href).href;
      return base + "card.html" + (CONFIG.DEMO_MODE ? "#" + id : "?c=" + id);
    },

    lastCardId: function () {
      try { return localStorage.getItem(LAST_KEY); } catch (e) { return null; }
    },

    /* Step 1: save the card as unpaid. Returns { id }.
       The photo is NOT sent here; it goes up after payment is confirmed. */
    createCard: function (card) {
      if (CONFIG.DEMO_MODE) {
        var all = readJson(DEMO_KEY, {});
        var id = randomId();
        all[id] = Object.assign({}, card, { id: id, status: "pending" });
        if (!writeJson(DEMO_KEY, all)) {
          return Promise.reject(new Error("Your browser's storage is full or blocked, so the demo can't save this card."));
        }
        try { localStorage.setItem(LAST_KEY, id); } catch (e) {}
        return Promise.resolve({ id: id });
      }

      return callFunction("create-card", "POST", {
        cat: card.cat,
        to: card.to,
        from: card.from,
        path: card.path,
        answers: card.answers,
        message: card.message,
        email: card.email,
        hasPhoto: !!card.photo
      }).then(function (res) {
        try { localStorage.setItem(LAST_KEY, res.id); } catch (e) {}
        return res;
      });
    },

    /* Step 2: take payment. Resolves with { id } once the card is PAID. */
    pay: function (opts) {
      /* opts: { id, email, photo } */

      if (CONFIG.DEMO_MODE) {
        return wait(1100).then(function () {
          var all = readJson(DEMO_KEY, {});
          if (!all[opts.id]) throw new Error("Card not found");
          all[opts.id].status = "paid";
          all[opts.id].email = opts.email;
          all[opts.id].photo = opts.photo || "";
          if (!writeJson(DEMO_KEY, all)) {
            /* Most likely the photo is too big for demo storage: save without it. */
            all[opts.id].photo = "";
            writeJson(DEMO_KEY, all);
          }
          return { id: opts.id };
        });
      }

      return loadPaystackScript().then(function () {
        return new Promise(function (resolve, reject) {
          var handler = window.PaystackPop.setup({
            key: CONFIG.PAYSTACK_PUBLIC_KEY,           // from config.js
            email: opts.email,
            amount: CONFIG.CARD_PRICE_NAIRA * 100,     // Paystack wants kobo
            currency: "NGN",
            ref: opts.id,                              // the card id is the payment reference
            callback: function (response) {
              /* Paystack says it worked. Do NOT trust the browser: ask the server to check. */
              callFunction("verify-payment", "POST", { id: opts.id, reference: response.reference, hasPhoto: !!opts.photo })
                .then(function (res) {
                  if (!res.paid) throw new Error("We could not confirm your payment yet. If you were charged, your card will be ready shortly.");
                  if (res.photoUploadUrl && opts.photo) {
                    return uploadPhoto(res.photoUploadUrl, opts.photo).catch(function () { /* card still works without the photo */ });
                  }
                })
                .then(function () { resolve({ id: opts.id }); })
                .catch(reject);
            },
            onClose: function () { reject(new Error("closed")); }
          });
          handler.openIframe();
        });
      });
    },

    /* Fetch a PAID card for the recipient page. Resolves with the card or null. */
    getCard: function (id) {
      if (!id) return Promise.resolve(null);

      if (CONFIG.DEMO_MODE) {
        var card = readJson(DEMO_KEY, {})[id];
        return Promise.resolve(card && card.status === "paid" ? card : null);
      }

      return callFunction("get-card", "GET", { id: id })
        .then(function (res) { return res.card || null; })
        .catch(function () { return null; });
    },

    /* Is a card paid yet? Used to recover the link if the sender closed the page. */
    isPaid: function (id) {
      return Store.getCard(id).then(function (c) { return !!c; });
    }
  };

  window.PadimiStore = Store;

})();
