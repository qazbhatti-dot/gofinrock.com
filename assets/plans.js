/* Prices come from the app's plans, so the site and the app never disagree. The figures written in the HTML are the
   fallback: if the request fails, is refused or takes longer than about 4 seconds, nothing on the page changes.
   Attributes it fills (all by plan id, a plan's own or its accountant version's):
     data-plan-price="sole_trader"            the monthly price, "£14.99"
     data-plan-saving="company_own_and_sole_trader"   what the two together save, "£5"
     data-accountant-adds="sole_trader"       what our accountant adds to that plan, "£10"
     data-together-price="sole_trader"        that plan's price beside a company, "£9.99"
     data-plan-discount="company_own+sole_trader"   what the two cost apart less what they cost as one, "£9.99"
     data-plan-trial="sole_trader"            how long that plan's free trial is, "7 days"
     data-plan-name / data-plan-tagline       a plan's name and its one line, as the console's Plans page words them
     data-plan-features="sole_trader"         a plan's lines, as the list's items
     data-accountant-steps="sole_trader"      what our accountant does, step by step
   It also leaves window.frPlanPrice(id, fallback) for scripts that write prices into sentences. */
(function () {
  // The extras our accountant can take on are not in the plans list, so their prices are kept here and nowhere else:
  // the pricing page's rows, its comparison and "What you'd pay" all read this table (window.frExtras, in pence;
  // cis_included is a count). Should the list ever send an `extras` object with these keys, its values are used.
  //   data-extra="vat"            a price from the table, "£10"
  //   data-extra-n="cis_included" a count from the table, "5"
  var EX = window.frExtras = { vat: 1000, payroll_person: 500, cis: 1500, cis_included: 5, cis_each: 300 };
  function fillExtras() {
    [].forEach.call(document.querySelectorAll('[data-extra]'), function (el) { var v = EX[el.getAttribute('data-extra')]; if (typeof v === 'number') el.textContent = money(v, 'GBP'); });
    [].forEach.call(document.querySelectorAll('[data-extra-n]'), function (el) { var v = EX[el.getAttribute('data-extra-n')]; if (typeof v === 'number') el.textContent = v; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillExtras); else fillExtras();
  var URL = 'https://app.gofinrock.com/api/public/plans?country=GB', byId = {}, done = false;
  function money(minor, cur) {
    var v = minor / 100, whole = Math.round(v) === v;
    try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur || 'GBP', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).format(v); }
    catch (e) { return '£' + (whole ? v : v.toFixed(2)); }
  }
  function index(plans) {
    for (var i = 0; i < plans.length; i++) {
      var p = plans[i]; if (!p || !p.id || typeof p.price_minor !== 'number') continue;
      byId[p.id] = p;
      if (p.filed_upgrade && p.filed_upgrade.id && typeof p.filed_upgrade.price_minor === 'number') {
        var f = p.filed_upgrade; byId[f.id] = byId[f.id] || { id: f.id, price_minor: f.price_minor, currency: p.currency, yearly_minor: f.yearly_minor };
        byId[p.id + '#adds'] = { price_minor: f.price_minor - p.price_minor, currency: p.currency };
      }
    }
  }
  function fill() {
    [].forEach.call(document.querySelectorAll('[data-plan-price]'), function (el) {
      var p = byId[el.getAttribute('data-plan-price')]; if (p) el.textContent = money(p.price_minor, p.currency);
    });
    [].forEach.call(document.querySelectorAll('[data-plan-saving]'), function (el) {
      var p = byId[el.getAttribute('data-plan-saving')]; if (p && typeof p.together_saving_minor === 'number') el.textContent = money(p.together_saving_minor, p.currency);
    });
    [].forEach.call(document.querySelectorAll('[data-plan-name]'), function (el) {
      var p = byId[el.getAttribute('data-plan-name')]; if (p && p.name) el.textContent = p.name;
    });
    [].forEach.call(document.querySelectorAll('[data-plan-tagline]'), function (el) {
      var p = byId[el.getAttribute('data-plan-tagline')]; if (p && p.tagline) el.textContent = p.tagline;
    });
    function items(el, lines, icon) {
      if (!lines || !lines.length) return;
      el.innerHTML = '';
      lines.forEach(function (line) {
        var li = document.createElement('li');
        if (icon) { var i = document.createElement('i'); i.setAttribute('data-lucide', 'check'); li.appendChild(i); }
        var s = document.createElement('span'); s.textContent = line; li.appendChild(s); el.appendChild(li);
      });
    }
    [].forEach.call(document.querySelectorAll('[data-plan-features]'), function (el) {
      var p = byId[el.getAttribute('data-plan-features')]; if (p) items(el, p.features, true);
    });
    [].forEach.call(document.querySelectorAll('[data-accountant-steps]'), function (el) {
      var p = byId[el.getAttribute('data-accountant-steps')]; if (p && p.filed_upgrade) items(el, p.filed_upgrade.steps, false);
    });
    if (window.lucide && window.lucide.createIcons) { try { window.lucide.createIcons(); } catch (e) {} }
    [].forEach.call(document.querySelectorAll('[data-together-price]'), function (el) {
      var c = byId['company_own_and_' + el.getAttribute('data-together-price')], co = byId.company_own;
      if (c && co) el.textContent = money(c.price_minor - co.price_minor, c.currency);
    });
    [].forEach.call(document.querySelectorAll('[data-plan-trial]'), function (el) {
      var p = byId[el.getAttribute('data-plan-trial')], n = p && p.trial_days; if (n > 0) el.textContent = n + (n === 1 ? ' day' : ' days');
    });
    [].forEach.call(document.querySelectorAll('[data-plan-discount]'), function (el) {
      var d = discount(el.getAttribute('data-plan-discount')); if (d) el.textContent = d;
    });
    [].forEach.call(document.querySelectorAll('[data-accountant-adds]'), function (el) {
      var p = byId[el.getAttribute('data-accountant-adds') + '#adds']; if (p) el.textContent = money(p.price_minor, p.currency);
    });
  }
  // What two plans save when kept together: the two on their own, less the two as one. "company_own+sole_trader".
  function discount(pair) {
    var ab = String(pair || '').split('+'), a = byId[ab[0]], b = byId[ab[1]], c = byId[ab[0] + '_and_' + ab[1]];
    return a && b && c ? money(a.price_minor + b.price_minor - c.price_minor, c.currency) : null;
  }
  // By the month or by the year. The cards switch only when the list sends a yearly price for every price they show
  // (yearly_minor, worked out and sold by the app: nothing here multiplies), so the switch stays hidden until then.
  var per = 'month';
  function period() {
    var sw = document.getElementById('period'), cards = document.getElementById('cards'); if (!sw || !cards) return;
    var els = cards.querySelectorAll('[data-plan-price]'), all = els.length > 0;
    [].forEach.call(els, function (el) { var p = byId[el.getAttribute('data-plan-price')]; if (!p || typeof p.yearly_minor !== 'number') all = false; });
    if (!all) { sw.hidden = true; per = 'month'; return; }
    sw.hidden = false; cards.setAttribute('data-period', per);
    [].forEach.call(els, function (el) { var p = byId[el.getAttribute('data-plan-price')]; el.textContent = money(per === 'year' ? p.yearly_minor : p.price_minor, p.currency); });
    [].forEach.call(cards.querySelectorAll('.price small'), function (el) { el.textContent = per === 'year' ? '/yr' : '/mo'; });
    [].forEach.call(sw.querySelectorAll('[data-period]'), function (b) { b.setAttribute('aria-checked', b.getAttribute('data-period') === per ? 'true' : 'false'); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#period [data-period]'); if (!b) return;
    per = b.getAttribute('data-period') === 'year' ? 'year' : 'month'; period();
  });
  document.addEventListener('frplans', period);
  window.frPlanDiscount = function (pair, fallback) { return discount(pair) || fallback; };
  window.frPlanPrice = function (id, fallback) { var p = byId[id]; return p ? money(p.price_minor, p.currency) : fallback; };
  if (!window.fetch) return;
  var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 4000);
  fetch(URL, { headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (j) {
      clearTimeout(t); if (!j || !j.plans || !j.plans.length) return;
      if (j.extras) { for (var k in EX) if (typeof j.extras[k] === 'number') EX[k] = j.extras[k]; fillExtras(); }
      index(j.plans); done = true;
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
      try { document.dispatchEvent(new CustomEvent('frplans')); } catch (e) {}
    })
    .catch(function () { clearTimeout(t); });
})();
