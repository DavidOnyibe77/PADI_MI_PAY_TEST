/* ==========================================================================
   config.js  —  THE ONLY FILE YOU NEED TO EDIT FOR YOUR KEYS
   ==========================================================================

   While any of the three PASTE_YOUR_... placeholders below are unchanged,
   the site runs in DEMO MODE automatically:
     - the "payment" is a fake button that always succeeds
     - cards are saved in the browser only (they open on this phone/laptop)
   Once you paste real values, the site switches to REAL MODE by itself.
   ========================================================================== */

(function () {

  /* ---------------------------------------------------------------
     1. SUPABASE
     Where to find these: Supabase dashboard > Project Settings > API
     Both values are PUBLIC and safe to put in the website.
     NEVER paste the "service_role" key anywhere in this project.
     --------------------------------------------------------------- */

  // <<< PASTE YOUR SUPABASE PROJECT URL HERE (looks like https://abcdxyz.supabase.co)
  var SUPABASE_URL = "https://xesrbtguxutpqqawsmxp.supabase.co";

  // <<< PASTE YOUR SUPABASE "anon" (or "publishable") KEY HERE
  var SUPABASE_ANON_KEY = "sb_publishable_it439_Pv_0oEB7Xilp6POQ_xQ7-IPac";


  /* ---------------------------------------------------------------
     2. PAYSTACK
     Where to find this: Paystack dashboard > Settings > API Keys & Webhooks
     Use the PUBLIC key only (starts with pk_test_ or pk_live_).
     Start with the pk_test_ key. Switch to pk_live_ when you launch.

     NEVER put your SECRET key (sk_...) in this file or in any website file.
     The secret key goes in Supabase: Edge Functions > Secrets, named
     PAYSTACK_SECRET_KEY (see the comments at the top of each function file).
     --------------------------------------------------------------- */

  // <<< PASTE YOUR PAYSTACK PUBLIC KEY HERE
  var PAYSTACK_PUBLIC_KEY = "pk_live_6f11a4a69287d4e7ec976c1b4990c8db6ee0d5e5";


  /* ---------------------------------------------------------------
     3. PRICE
     Price per card in NAIRA. The code converts it to kobo for Paystack.
     To change the price, change this one number.
     --------------------------------------------------------------- */

  var CARD_PRICE_NAIRA = 700;


  /* ---------------------------------------------------------------
     4. OPTIONAL SETTINGS
     --------------------------------------------------------------- */

  // <<< Your live website address with no trailing slash, e.g. "https://padimi.com"
  //     Leave it empty ("") and the site uses whatever address it is opened on.
  var SITE_URL = "https://https://padimi.site";

  // <<< Optional background music for the card. Put a royalty-free MP3 (licence must
  //     allow commercial use) in the assets folder and write its path here,
  //     e.g. "assets/christmas-loop.mp3". Leave empty for no music.
  var MUSIC_URL = "assets/christmas-loop.mp3"";

  // <<< Email shown in the footer so people can report a card
  var REPORT_EMAIL = "unibitesdevs@gmail.com";


  /* ---------------------------------------------------------------
     Nothing below this line needs editing.
     --------------------------------------------------------------- */

  function isPlaceholder(value) {
    return !value || String(value).indexOf("PASTE_YOUR") === 0;
  }

  var demo =
    isPlaceholder(SUPABASE_URL) ||
    isPlaceholder(SUPABASE_ANON_KEY) ||
    isPlaceholder(PAYSTACK_PUBLIC_KEY);

  window.PADIMI_CONFIG = {
    SUPABASE_URL: SUPABASE_URL,
    SUPABASE_ANON_KEY: SUPABASE_ANON_KEY,
    PAYSTACK_PUBLIC_KEY: PAYSTACK_PUBLIC_KEY,
    CARD_PRICE_NAIRA: CARD_PRICE_NAIRA,
    SITE_URL: SITE_URL,
    MUSIC_URL: MUSIC_URL,
    REPORT_EMAIL: isPlaceholder(REPORT_EMAIL) ? "" : REPORT_EMAIL,
    DEMO_MODE: demo,

    /* Price formatted for display, e.g. "₦700" */
    priceLabel: "\u20A6" + CARD_PRICE_NAIRA.toLocaleString("en-NG")
  };

})();
