/* admin.js — the password is checked by the server, never in this file. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var password = '', timer;
  var day = function (d) { return new Date(d).toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' }); };

  function box(parent, title, text) {
    var el = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    el.className = 'box'; b.textContent = title; s.textContent = text;
    el.append(b, s); parent.append(el);
  }

  function load() {
    fetch(window.PADIMI_CONFIG.SUPABASE_URL + '/functions/v1/admin-sales', { method: 'POST', headers: { 'x-admin-password': password } })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); return d; }); })
      .then(function (d) {
        var naira = function (n) { return '₦' + (n * d.price / 100).toLocaleString('en-NG'); };
        var today = day(Date.now()), week = day(Date.now() - 6 * 864e5);
        $('login').hidden = true;
        $('msg').textContent = 'Updated ' + new Date().toLocaleTimeString('en-NG');
        $('stats').replaceChildren(); $('list').replaceChildren();
        box($('stats'), naira(d.sales.length), 'Total revenue');
        box($('stats'), naira(d.sales.filter(function (s) { return day(s.paid_at) === today; }).length), 'Today');
        box($('stats'), naira(d.sales.filter(function (s) { return day(s.paid_at) >= week; }).length), 'Last 7 days');
        box($('stats'), String(d.sales.length), 'Paid cards');
        d.sales.slice(0, 50).forEach(function (s) {
          box($('list'), naira(1) + ' · ' + (s.email || 'unknown'),
            new Date(s.paid_at).toLocaleString('en-NG', { timeZone: 'Africa/Lagos' }) + ' · ' + s.cat);
        });
        clearTimeout(timer); timer = setTimeout(load, 30000);
      })
      .catch(function (e) { $('msg').textContent = e.message || 'Could not connect.'; });
  }

  $('login').addEventListener('submit', function (e) { e.preventDefault(); password = $('pass').value; load(); });
})();
