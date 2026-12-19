(function () {
  document.documentElement.classList.add('js');
  if (matchMedia('(prefers-color-scheme: dark)').matches) document.querySelectorAll('img[data-dark]').forEach(function (im) { im.src = im.dataset.dark; var s = im.closest('.screen'); if (s) s.style.background = '#0b0b10'; });
  var paint = function () { if (window.lucide) window.lucide.createIcons(); };
  paint(); window.addEventListener('load', paint);

  // The menu opens out of its own button: the sheet is told where the burger
  // is, and grows from there. Escape closes it.
  var b = document.querySelector('.burger'), s = document.querySelector('.sheet');
  if (b && s) {
    var menu = function (o) {
      var r = b.getBoundingClientRect();
      s.style.setProperty('--bx', (r.left + r.width / 2) + 'px'); s.style.setProperty('--by', (r.top + r.height / 2) + 'px');
      // Far enough to reach the corner furthest from the button, and no further, so the circle is seen growing.
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      s.style.setProperty('--br', Math.ceil(Math.sqrt(Math.pow(Math.max(cx, innerWidth - cx), 2) + Math.pow(Math.max(cy, innerHeight - cy), 2)) + 8) + 'px');
      s.classList.toggle('open', o); b.closest('.hdr').classList.toggle('open', o);
      b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? 'Close menu' : 'Menu');
      document.body.classList.toggle('lock', o);
      var sc = s.querySelector('.mnu'); if (o && sc) sc.scrollTop = 0;
    };
    b.addEventListener('click', function () { menu(!s.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && s.classList.contains('open')) { menu(false); b.focus(); } });
  }

  // How a section arrives. Every block under a page's hero rises into place
  // once, as the reader's own scroll brings it in, and a group of cards comes
  // one after another. A block already on the screen when the page opens is
  // left alone, one the page opened below (a link to a heading half way down)
  // is simply there, and somebody who asked for less motion gets the page whole.
  var calmRv = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calmRv && 'IntersectionObserver' in window) {
    var below = function (el) { return el.getBoundingClientRect().top > innerHeight * .92; };
    document.querySelectorAll('main > section:not(.hero) > .wrap:not(.rv)').forEach(function (w) {
      [].forEach.call(w.children, function (c) {
        if (c.classList.contains('rv') || c.classList.contains('tour') || c.querySelector('.rv')) return;
        if (below(c)) c.classList.add('rv');
      });
    });
    // A row of cards arrives card by card, where there is room for them side by side.
    document.querySelectorAll('.trust.rv,.tri.rv,.nations.rv,.quotes.rv,.swap-g.rv,.faq.rv' + (innerWidth >= 760 ? ',.plans.rv:not(.tabbed)' : '')).forEach(function (g) {
      var n = g.children.length;
      if (n < 2 || n > 9 || !below(g)) return;
      g.classList.remove('rv');
      [].forEach.call(g.children, function (c) { c.classList.add('rv'); });
    });
  }
  var rv = document.querySelectorAll('.rv');
  if (calmRv) rv.forEach(function (el) { el.classList.add('in'); });
  if ('IntersectionObserver' in window) {
    var landed = function (el) { if (!el.classList.contains('zz')) { el.classList.remove('rv', 'in', 'now'); el.style.transitionDelay = ''; } };
    var io = calmRv ? null : new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        var el = e.target;
        if (!e.isIntersecting) {
          // Already passed: it is there when the reader scrolls back up to it.
          if (e.boundingClientRect.bottom <= 0) { io.unobserve(el); el.classList.add('now', 'in'); landed(el); }
          return;
        }
        io.unobserve(el);
        if (k && !el.classList.contains('zz')) el.style.transitionDelay = Math.min(k, 6) * 70 + 'ms';
        k++;
        el.classList.add('in');
        setTimeout(function () { landed(el); }, 1500 + k * 70);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    if (io) rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // pricing chooser
  var ch = document.querySelector('.chooser');
  if (ch) {
    var sel = {}, over = null;
    var q2 = ch.querySelector('.q2'), out = ch.querySelector('.answer p'), go = ch.querySelector('.answer a');
    var P = function (id, fb) { return window.frPlanPrice ? window.frPlanPrice(id, fb) : fb; };
    var D = function (pair) { return window.frPlanDiscount ? window.frPlanDiscount(pair, '£9.99') : '£9.99'; };
    function pick(k) { document.querySelectorAll('.plan').forEach(function (p) { p.classList.toggle('pick', p.dataset.plan === k); }); if (k && window.frPickPlan) window.frPickPlan(k); }
    function run() {
      var plans = { life: ['My Life', 'Free'], st: ['Sole trader & Landlord', P('sole_trader', '£14.99')], se: ['Sole trader & Landlord · MTD', P('self_employed', '£24.99')] };
      var trade = sel.se || sel.prop;
      q2.classList.toggle('show', !!trade);
      var k, msg;
      if (!sel.pay && !trade && !sel.ltd) { out.innerHTML = 'Tap everything that applies.'; pick(null); go.href = '#plans'; return; }
      if (trade && over === null) { out.innerHTML = 'One more — is your <b>self-employed and rental income together</b> over £50,000?'; pick(null); return; }
      if (sel.ltd) {
        k = 'ltd';
        if (trade && over) msg = '<b>Limited company</b> · <span class="num">' + P('company_own', '£39.99') + '</span>/mo per company, plus your own self-employment and lets as <b>Sole trader &amp; Landlord · MTD</b> at ' + D('company_own+self_employed') + ' off: <span class="num">' + P('company_own_and_self_employed', '£54.99') + '</span> in all when your own accountant files. Our accountant on the company is £10 more.';
        else if (trade) msg = '<b>Limited company</b> · <span class="num">' + P('company_own', '£39.99') + '</span>/mo per company, plus your own self-employment and lets as <b>Sole trader &amp; Landlord</b> at ' + D('company_own+sole_trader') + ' off: <span class="num">' + P('company_own_and_sole_trader', '£44.99') + '</span> in all when your own accountant files, <span class="num">' + P('company_ours_and_sole_trader', '£54.99') + '</span> with ours. Your My Life is included.';
        else msg = '<b>Limited company</b> · <span class="num">' + P('company_own', '£39.99') + '</span>/mo per company when your own accountant files, <span class="num">' + P('company_ours', '£49.99') + '</span> with our accountant. Your My Life is included.';
      } else {
        if (trade) k = over ? 'se' : 'st'; else k = 'life';
        var p = plans[k];
        msg = '<b>' + p[0] + '</b> · <span class="num">' + p[1] + '</span>/mo';
        if (trade && sel.se && sel.prop) msg += ' — your trade <i>and</i> your lets, one price, My Life included.';
        else if (k === 'life') msg = '<b>My Life</b> · <span class="num">Free</span> — every account with Plus at ' + P('individual', '£4.99') + '/mo.';
        else if (k === 'st') msg += ' — Self Assessment incl. property pages, My Life included, no quarterly updates yet.';
        else msg += ' — every trade and every property, quarterly updates included, My Life included.';
      }
      var them = 0, bits = [];
      if (sel.ltd) { them += 76; bits.push('company software + accountant retainer'); }
      if (sel.se) { them += 22.80; bits.push('a sole trader app'); }
      if (sel.prop) { them += 12; bits.push('a landlord add-on'); }
      them += 9.99; bits.push('a budgeting app');
      msg += '<small class="els">Elsewhere: ' + bits.join(' + ') + ' ≈ <b>£' + them.toFixed(2) + '</b>/mo</small>';
      out.innerHTML = msg; pick(k); go.href = '#plans';
    }
    ch.querySelectorAll('[data-k]').forEach(function (o) {
      o.addEventListener('click', function () { var k = o.dataset.k; sel[k] = !sel[k]; o.setAttribute('aria-pressed', !!sel[k]); run(); });
    });
    ch.querySelectorAll('[data-over]').forEach(function (o) {
      o.addEventListener('click', function () {
        over = o.dataset.over === '1';
        ch.querySelectorAll('[data-over]').forEach(function (x) { x.setAttribute('aria-pressed', x === o); });
        run();
      });
    });
    run(); document.addEventListener('frplans', run);
  }
  
  // hero demo sequence
  var demo = document.querySelector('.demo');
  if (demo) {
    var imgs = demo.querySelectorAll('.seq img'), caps = demo.querySelectorAll('.cap span'), chips = demo.querySelectorAll('.chip[data-i]'), dots = demo.querySelectorAll('.dots button'), tap = demo.querySelector('.tap'), ci = 0, ct;
    var taps = [[50, 86], [50, 60], [50, 50], [50, 40], [50, 58]];
    var setC = function (i, anim) {
      var go = function () { imgs.forEach(function (x, j) { x.classList.toggle('on', j === i); x.classList.toggle('out', j === ci && i !== ci); }); caps.forEach(function (x, j) { x.classList.toggle('on', j === i); }); chips.forEach(function (x) { x.classList.toggle('on', +x.dataset.i === i); }); dots.forEach(function (x, j) { x.setAttribute('aria-selected', j === i); }); ci = i; };
      if (anim && tap) { tap.style.left = taps[ci][0] + '%'; tap.style.top = taps[ci][1] + '%'; tap.classList.remove('go'); void tap.offsetWidth; tap.classList.add('go'); setTimeout(go, 260); } else go();
    };
    var tick = function () { ct = setTimeout(function () { setC((ci + 1) % imgs.length, true); tick(); }, 3800); };
    dots.forEach(function (d, j) { d.addEventListener('click', function () { clearTimeout(ct); setC(j); tick(); }); });
    var refl = demo.querySelector('.refl img'); if (refl) { var _s = setC; setC = function (i, a) { _s(i, a); refl.src = imgs[i].src; }; }
    setC(0); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tick();
  }
  var md = document.querySelector('.mode');
  if (md) md.addEventListener('click', function () {
    var d = md.getAttribute('aria-pressed') !== 'true'; md.setAttribute('aria-pressed', d); md.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode');
    md.innerHTML = '<i data-lucide="' + (d ? 'sun' : 'moon') + '"></i>'; paint();
    document.querySelectorAll('.cyc img[data-d]').forEach(function (im) { im.src = d ? im.dataset.d : im.dataset.l; });
    document.querySelectorAll('.cyc .screen').forEach(function (s) { s.style.background = d ? '#0b0b10' : ''; });
  });
  var cw = document.querySelector('.cw');
  if (false && cw) { var ws = cw.children, wi = 0; setInterval(function () { ws[wi].classList.remove('on'); wi = (wi + 1) % ws.length; ws[wi].classList.add('on'); }, 2200); }
  // count-up
  var cnt = document.querySelectorAll('[data-count]');
  if (cnt.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; co.unobserve(e.target); var el = e.target, to = +el.dataset.count, pre = el.dataset.pre || '', t0 = performance.now(); (function f(now) { var p = Math.min(1, (now - t0) / 1400); p = 1 - Math.pow(1 - p, 3); el.textContent = pre + Math.round(to * p).toLocaleString('en-GB'); if (p < 1) requestAnimationFrame(f); })(t0); }); }, { threshold: .4 });
    cnt.forEach(function (el) { co.observe(el); });
  }
  // tilt on scroll/pointer
  var tilts = document.querySelectorAll('.tilt');
  if (tilts.length && !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(min-width:760px)').matches) {
    var upd = function () { tilts.forEach(function (el) { var r = el.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight - .5; el.style.setProperty('--rx', (c * 10).toFixed(2) + 'deg'); }); };
    addEventListener('scroll', upd, { passive: true }); upd();
    if (matchMedia('(hover:hover)').matches) tilts.forEach(function (el) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(2) + 'deg'); });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--ry', '0deg'); });
    });
  }
  // mobile tour stage
  var sm = document.querySelectorAll('.stage-m img'), sl = document.querySelectorAll('.stage-lbl span');
  if (sm.length) {
    var stepsM = document.querySelectorAll('.step');
    var mo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var i = [].indexOf.call(stepsM, e.target); sm.forEach(function (x, j) { x.classList.toggle('on', j === i); }); sl.forEach(function (x, j) { x.classList.toggle('on', j === i); }); stepsM.forEach(function (x, j) { x.classList.toggle('on', j === i); }); }); }, { rootMargin: '-40% 0px -40% 0px' });
    stepsM.forEach(function (el) { mo.observe(el); });
  }
  var mc = document.querySelector('.mcta'), hero = document.querySelector('.hero');
  // One Start free on the screen at a time: while a page's own orange button is in view (a plan card's lit button is one), the sticky bar slides away
  // and the header's steps aside; they come back when it has gone. The closing band also clears the chat's pill, which
  // would otherwise stand on its phone.
  if ('IntersectionObserver' in window) {
    var ctas = [].filter.call(document.querySelectorAll('main .btn-or, main .plan.hot .btn'), function (x) { return !x.closest('.mcta'); }), seen = [];
    var co2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var k = seen.indexOf(e.target); if (e.isIntersecting && k < 0) seen.push(e.target); if (!e.isIntersecting && k >= 0) seen.splice(k, 1); });
      document.documentElement.classList.toggle('cta-on', seen.length > 0);
      document.documentElement.classList.toggle('end-on', seen.some(function (x) { return x.closest('.final'); }));
    }, { rootMargin: '-64px 0px 0px 0px' });
    ctas.forEach(function (x) { co2.observe(x); });
  }
  if (mc && hero) { var onS = function () { mc.classList.toggle('show', scrollY > hero.offsetHeight * .7 && scrollY + innerHeight < document.body.scrollHeight - 200); }; addEventListener('scroll', onS, { passive: true }); onS(); }
  // Our accountant is one switch for the whole page, on unless somebody turns it off: every card, chip and column shows
  // the price for its state. The page reads right with it on and no script; the choice is kept for the visit.
  var root = document.documentElement;
  // A plan button carries the choice to sign-up: which plan, and whether our accountant is on.
  var setCta = function () {
    var acc = root.classList.contains('acc-off') ? 0 : 1, mtd = root.classList.contains('mtd-on');
    [].forEach.call(document.querySelectorAll('a[data-cta]'), function (a) {
      var plan = a.getAttribute('data-cta') === 'ltd' ? 'company_own' : (mtd ? 'self_employed' : 'sole_trader');
      a.href = a.href.split('?')[0] + '?plan=' + plan + '&accountant=' + acc;
    });
  };
  var setAcc = function (on, keep) {
    root.classList.toggle('acc-off', !on);
    [].forEach.call(document.querySelectorAll('.acc-sw:not(.wyp-xs)'), function (b) { b.setAttribute('aria-checked', on); });
    if (keep) { try { sessionStorage.setItem('fr-acc', on ? '1' : '0'); } catch (e) {} }
    setCta();
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.acc-sw:not(.wyp-xs)'); if (b) { setAcc(b.getAttribute('aria-checked') !== 'true', true); return; }
    // Under or over the MTD line: one card, two prices.
    var m = e.target.closest && e.target.closest('.mtd-seg button');
    if (m) { root.classList.toggle('mtd-on', m.getAttribute('data-mtd') === '1'); [].forEach.call(m.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === m); }); setCta(); }
  });
  addEventListener('load', function () { try { if (document.querySelector('.acc-sw') && sessionStorage.getItem('fr-acc') === '0') setAcc(false); } catch (e) {} });
  // A row of plan chips: one is chosen, and what it chooses is shown under it. The chosen chip is brought to the middle.
  function chipRow(labels, onPick, first) {
    var row = document.createElement('div'), btns = [];
    row.className = 'chips'; row.setAttribute('role', 'tablist');
    var choose = function (i, move) {
      btns.forEach(function (x, j) { x.setAttribute('aria-selected', j === i); });
      if (move) row.scrollTo({ left: btns[i].offsetLeft - (row.clientWidth - btns[i].offsetWidth) / 2, behavior: 'smooth' });
      onPick(i);
    };
    labels.forEach(function (html, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.innerHTML = html;
      b.addEventListener('click', function () { choose(i, true); });
      btns.push(b); row.appendChild(b);
    });
    choose(first || 0, false);
    requestAnimationFrame(function () { var s = btns[first || 0]; row.scrollLeft = s.offsetLeft - (row.clientWidth - s.offsetWidth) / 2; });
    return { el: row, choose: choose };
  }
  // A wide table's cells carry their column's heading, so a phone can set each row out under its own labels.
  [].forEach.call(document.querySelectorAll('table.cmp'), function (tb) {
    var hs = tb.querySelectorAll('thead th');
    [].forEach.call(tb.querySelectorAll('tbody tr'), function (tr) { [].forEach.call(tr.cells, function (td, i) { if (i && hs[i]) td.setAttribute('data-l', hs[i].textContent); }); });
  });
  // On a phone the plan comparison is one plan at a time, built from the table a wide screen shows, so the two can
  // never say different things, and a price the table is given later is given to the panes as well. Each plan leads
  // with what is its own. A tier inside a plan (Plus, over £50,000) marks its own lines rather than asking for a second
  // switch, since the two sides differ by a line or two; and the My Life a business plan includes is one line, opened
  // on a tap, so a company's list opens on the company and not on bills and road tax.
  var cm = document.querySelector('.cmp-m'), tb = document.querySelector('.tbl');
  if (cm && tb) {
    var ths = tb.querySelectorAll('thead th'), trs = [].filter.call(tb.querySelectorAll('tbody tr'), function (tr) { return !tr.classList.contains('grp'); });
    var cellOf = function (tr, c) { var td = tr.cells[c]; return { n: td.classList.contains('n'), y: td.classList.contains('y'), h: td.innerHTML, t: td.textContent.trim() }; };
    var low = function (h) { return h.replace(/^([A-Z])(?=[a-z])/, function (m) { return m.toLowerCase(); }); };
    var priceOf = function (c) { var sp = ths[c].querySelector('span'); return sp ? sp.innerHTML : ''; };
    // [name, the plan's column, its tier's column (0 for none), the tier's mark, the price line]
    var plans = [
      ['My Life', 1, 2, 'Plus', '<b>Free</b><small>or Plus at </small><b>' + priceOf(2) + '</b><small>/mo</small>'],
      ['Sole trader & Landlord', 3, 4, 'Over £50,000', '<b>' + priceOf(3) + '</b><small>/mo · over £50,000 </small><b>' + priceOf(4) + '</b>'],
      ['Company', 5, 0, '', '<b>' + priceOf(5) + '</b><small>/mo per company</small>']
    ];
    var g = 1, seg = document.createElement('div'), panes = [];
    seg.className = 'seg3'; seg.setAttribute('role', 'tablist');
    var show = function () {
      [].forEach.call(seg.children, function (x, i) { x.setAttribute('aria-selected', i === g); x.tabIndex = i === g ? 0 : -1; });
      panes.forEach(function (p, j) { p.classList.toggle('on', j === g); });
    };
    plans.forEach(function (pl, pi) {
      var own = '', lifeIn = '', exc = '', isLife = pi === 0;
      trs.forEach(function (tr) {
        var name = tr.cells[0].innerHTML, a = cellOf(tr, pl[1]), b = pl[2] ? cellOf(tr, pl[2]) : null, life = tr.hasAttribute('data-life');
        if (!isLife && life) { if (!a.n) lifeIn += '<li>' + name + '</li>'; return; }
        if (a.n && (!b || b.n)) { exc += '<li>' + name + '</li>'; return; }
        var val = a.n ? (b.y ? '' : b.h) : (a.y ? '' : a.h), tag = '';
        if (a.n) tag = pl[3];
        else if (b && !b.n && b.t !== a.t) tag = pl[3] + ': ' + (b.y ? 'no limit' : low(b.h));
        own += '<li><span>' + name + '</span>' + (val ? '<b>' + val + '</b>' : '') + (tag ? '<em>' + tag + '</em>' : '') + '</li>';
      });
      var pane = document.createElement('div'); pane.className = 'cmp-pane'; pane.setAttribute('role', 'tabpanel');
      var html = '<p class="cmp-price">' + pl[4] + '</p><ul class="cmp-in">' + own + '</ul>';
      if (lifeIn) html += '<details class="cmp-life"><summary><span class="cmp-life-i" aria-hidden="true"></span><span>Your own money, with My Life Plus<small>Every account, bills, renewals, scans, net worth</small></span><b>Included</b></summary><ul class="cmp-in">' + lifeIn + '</ul></details>';
      if (isLife) html += '<button type="button" class="cmp-up">Self-employed or a landlord? <b>See Sole trader &amp; Landlord</b></button>';
      else if (exc) html += '<p class="cmp-h">Not in this plan</p><ul class="cmp-out">' + exc + '</ul>';
      pane.innerHTML = html; panes.push(pane);
      var x = document.createElement('button'); x.type = 'button'; x.setAttribute('role', 'tab'); x.textContent = pl[0];
      x.addEventListener('click', function () { g = pi; show(); }); seg.appendChild(x);
    });
    seg.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); g = (g + d + plans.length) % plans.length; show(); seg.children[g].focus();
    });
    cm.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.cmp-up')) { g = 1; show(); seg.children[1].focus(); } });
    cm.appendChild(seg); panes.forEach(function (p) { cm.appendChild(p); }); show();
  }
  // Three or more plan cards are one card at a time on a phone, chosen from the same chips, each with its name and price.
  var planTabs = [];
  [].forEach.call(document.querySelectorAll('.plans'), function (ps) {
    var cards = [].filter.call(ps.children, function (x) { return x.classList.contains('plan'); });
    if (!ps.classList.contains('plans3')) return;
    var first = 0, lead = -1, ls = cards.map(function (p, i) {
      if (p.hasAttribute('data-lead')) lead = i; if (p.classList.contains('hot')) first = i;
      var h = p.querySelector('h3'), pr = p.querySelector('.price');
      return p.getAttribute('data-short') || (h ? h.textContent : '');
    });
    // The card a page opens on is the plan its headline quotes.
    if (lead >= 0) first = lead;
    var t = chipRow(ls, function (i) { cards.forEach(function (p, j) { p.classList.toggle('sel', j === i); }); }, first);
    t.el.classList.add('plan-tabs'); if (cards.length <= 3) t.el.classList.add('seg3'); ps.classList.add('tabbed'); ps.parentNode.insertBefore(t.el, ps);
    planTabs.push({ cards: cards, choose: t.choose });
  });
  window.frPickPlan = function (k) { planTabs.forEach(function (t) { t.cards.forEach(function (p, i) { if (p.dataset.plan === k) t.choose(i, true); }); }); };
  // pricing calculator
  var calc = document.querySelector('.calc');
  if (calc) {
    var fmt = function (n) { return '£' + n.toFixed(2); };
    var run2 = function () {
      var s = {}; calc.querySelectorAll('.opt2').forEach(function (o) { s[o.dataset.c] = o.getAttribute('aria-pressed') === 'true'; });
      var rows = [], them = 0;
      if (s.se) { rows.push(['A sole trader app', 22.80]); them += 22.80; }
      if (s.prop) { rows.push(['A landlord add-on', 12.00]); them += 12.00; }
      if (s.ltd) { rows.push(['Company accounting software', 16.00]); them += 16.00; rows.push(['Accountant retainer (from)', 60.00]); them += 60.00; }
      if (s.life) { rows.push(['A budgeting app', 9.99]); them += 9.99; }
      if (!rows.length) { rows.push(['Nothing selected', 0]); }
      var me, plan;
      if (s.ltd) { plan = 'Finrock Limited company' + ((s.se || s.prop) ? '' : ''); me = (s.se || s.prop) ? 44.99 : 39.99; }
      else if (s.se || s.prop) { plan = 'Finrock Sole trader & Landlord · MTD'; me = 24.99; }
      else { plan = 'Finrock My Life Plus'; me = 4.99; }
      document.getElementById('calc-rows').innerHTML = rows.map(function (r) { return '<div class="row"><span>' + r[0] + '</span><b>' + (r[1] ? fmt(r[1]) : '—') + '</b></div>'; }).join('');
      document.getElementById('calc-them').textContent = fmt(them);
      document.getElementById('calc-me').textContent = fmt(me);
      document.getElementById('calc-plan').textContent = plan;
      var sv = them - me; document.getElementById('calc-save').textContent = sv > 0 ? 'Save ' + fmt(sv) + ' a month — ' + fmt(sv * 12) + ' a year — and keep one app.' : (them ? 'Similar price — but one app, and your whole life in it.' : '');
    };
    calc.querySelectorAll('.opt2').forEach(function (o) { o.addEventListener('click', function () { o.setAttribute('aria-pressed', o.getAttribute('aria-pressed') !== 'true'); run2(); }); });
    run2();
  }
  // scrollSnapInit
  if (matchMedia('(max-width:759px)').matches) document.querySelectorAll('.plans').forEach(function (p) { var h = p.querySelector('.plan.hot'); if (h) p.scrollLeft = h.offsetLeft - (p.clientWidth - h.clientWidth) / 2 - 22; });
  var y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();

/* Cookie consent. Essential cookies always; analytics and advertising only after a yes.
   The choice is kept in localStorage under 'fr-consent' and announced with a 'fr-consent' event,
   which the analytics block on each page listens for. Footer "Cookie settings" reopens it.
   The banner only opens by itself on a page whose analytics block has an ID filled in
   (window.FR_TRACKING); with no trackers configured there is nothing to ask about. */
(function () {
  var KEY = 'fr-consent', VERSION = 1;
  function read() { try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.v === VERSION ? c : null; } catch (e) { return null; } }
  function save(analytics, marketing) {
    var c = { v: VERSION, analytics: !!analytics, marketing: !!marketing, at: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    window.frConsentState = c;
    try { window.dispatchEvent(new CustomEvent('fr-consent', { detail: c })); } catch (e) {}
    close();
  }
  var root = null;
  function legalHref() { var a = document.querySelector('a[href$="finrock-legal.html"]'); return (a ? a.getAttribute('href') : 'finrock-legal.html') + '#cookies'; }
  function close() { if (root) { root.remove(); root = null; } document.body.classList.remove('cc-open'); }
  function open(showSettings) {
    close();
    var c = read() || { analytics: false, marketing: false };
    root = document.createElement('div');
    root.className = 'cc'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-live', 'polite'); root.setAttribute('aria-label', 'Cookie choices');
    root.innerHTML =
      '<div class="cc-in">' +
        '<p class="cc-p">Essential cookies run this site. With your OK we’d also measure visits and which ads work, never tied to your financial data. <a href="' + legalHref() + '">Details</a></p>' +
        '<div class="cc-set"' + (showSettings ? '' : ' hidden') + '>' +
          '<label class="cc-row"><span><b>Essential</b><small>Sign-in, security, your choices here. Always on.</small></span><input type="checkbox" checked disabled></label>' +
          '<label class="cc-row"><span><b>Analytics</b><small>Google Analytics: which pages help and which confuse.</small></span><input type="checkbox" name="analytics"' + (c.analytics ? ' checked' : '') + '></label>' +
          '<label class="cc-row"><span><b>Advertising</b><small>Meta and Google Ads: whether an ad led to a sign-up.</small></span><input type="checkbox" name="marketing"' + (c.marketing ? ' checked' : '') + '></label>' +
        '</div>' +
        '<div class="cc-b">' +
          '<button type="button" class="btn cc-no" data-cc="all">Accept all</button>' +
          '<button type="button" class="btn cc-no" data-cc="none">Reject non-essential</button>' +
          '<button type="button" class="cc-link" data-cc="' + (showSettings ? 'save' : 'settings') + '">' + (showSettings ? 'Save my choices' : 'Choose') + '</button>' +
        '</div>' +
      '</div>';
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cc]'); if (!b) return;
      var k = b.getAttribute('data-cc');
      if (k === 'all') save(true, true);
      else if (k === 'none') save(false, false);
      else if (k === 'settings') open(true);
      else if (k === 'save') save(root.querySelector('[name=analytics]').checked, root.querySelector('[name=marketing]').checked);
    });
    document.body.appendChild(root);
    document.body.classList.add('cc-open');
  }
  window.frConsent = { get: read, open: function () { open(true); } };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-cookie-settings]'); if (a) { e.preventDefault(); open(true); } });
  if (!read() && window.FR_TRACKING) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { open(false); }); else open(false); }
})();

/* The chat: Finrock's own assistant, and the team behind it. Nobody waits live on the website: a visitor who wants a
   person leaves the team a message here, which lands on Finrock's Support desk with the conversation and is
   answered by email. Nothing is loaded from another company, so the chat sets no
   cookies of its own. */
(function () {
  var root = document.documentElement; root.classList.add('has-chat');
  var loaded = false, wantOpen = false, T, tawkAt = 0;
  /* Our own launcher: a pill in the site's colours with the Finrock mark. Tawk's default bubble stays hidden. */
  var me = document.querySelector('script[src*="fr.js"]'), icon = (me ? me.getAttribute('src').replace(/fr\.js.*$/, '') : 'assets/') + 'favicon.svg';
  /* The assistant's face is the Finrock mark itself, as the app's chat wears it: the three white peaks, the orange
     peak and the two gold sparkles on the navy tile the app icon is, drawn here so nothing is fetched. The peaks never
     move; the sparkles do the thinking. mood is still, greet (the sparkles pop in and twinkle as the panel opens) or
     thinking (they twinkle in turn, a gold glow breathes and a sheen crosses the tile while an answer is coming). */
  function mark(mood, cls) {
    return '<span class="fr-mk fr-mk-' + (mood || 'still') + (cls ? ' ' + cls : '') + '" aria-hidden="true"><svg viewBox="0 -19 84 75.2" xmlns="http://www.w3.org/2000/svg"><g transform="translate(-40.81 -146.87)"><g fill="#fff">' +
      '<path d="M62.57,203l24.78-40.52a2.06,2.06,0,0,1,.22.25q2.66,4.34,5.29,8.68a.69.69,0,0,1,0,.64c-2.85,4.7-5.72,9.38-8.64,14.16-1-1.55-1.88-3-2.85-4.64L79.87,184q-5.28,8.59-10.54,17.2c-.29.48-.56,1-.88,1.44a.67.67,0,0,1-.45.27C66.24,203,64.48,203,62.57,203Z"/>' +
      '<path d="M40.81,202.8l34-55.93,3.41,5.61c1.36,2.25,2.74,4.5,4.09,6.76a1,1,0,0,1,.08.82c-3.9,6.47-8.13,12.65-12.06,19.11,0,0,0,0-.15.13-1.27-2.09-2.24-3.86-3.56-6l-.6,1q-8.49,14-17,28a1.14,1.14,0,0,1-1.13.61C45.59,202.78,43.28,202.8,40.81,202.8Z"/>' +
      '<path d="M96.38,178.11c1.84,3,3.61,5.93,5.41,8.82a.86.86,0,0,1,0,1q-4.17,6.76-8.31,13.56c-.06.1-.14.2-.24.35l-2.84-4.62c-.78,1.29-1.53,2.51-2.28,3.73-.35.57-.69,1.15-1.06,1.7a.67.67,0,0,1-.46.27c-1.7,0-3.41,0-5.11,0a1.52,1.52,0,0,1-.27-.06Z"/></g>' +
      '<path fill="#f6921a" d="M99.82,203l5.58-9.09L111,203Z"/>' +
      '<path class="sp" fill="#e8a317" d="M108.55,128.8C108.55,137.3 112.55,141.3 121.05,141.3C112.55,141.3 108.55,145.3 108.55,153.8C108.55,145.3 104.55,141.3 96.05,141.3C104.55,141.3 108.55,137.3 108.55,128.8Z"/>' +
      '<path class="sp sp2" fill="#e8a317" d="M119.12,149.67C119.12,153.14 120.75,154.77 124.22,154.77C120.75,154.77 119.12,156.4 119.12,159.87C119.12,156.4 117.49,154.77 114.02,154.77C117.49,154.77 119.12,153.14 119.12,149.67Z"/>' +
      '</g></svg></span>';
  }
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fr-chat'; btn.setAttribute('data-chat', ''); btn.setAttribute('aria-label', 'Ask Finrock');
  btn.innerHTML = '<span class="fr-chat-mark">' + mark('still') + '</span><span class="fr-chat-label">Ask Finrock</span><span class="fr-chat-x" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></span><span class="fr-chat-close">Close</span><i></i>';
  function add() { document.body.appendChild(btn); } if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  /* The pill opens our own help panel first: start a chat, six common questions answered in place, or the contact form.
     Nothing is fetched from Tawk until Start conversation is pressed. */
  var QA = [
    ["What is Finrock and who is it for?", "Finrock is one app for your money, tax and life admin in the UK.\n\n**It's built for**\n- Employed people and landlords\n- Sole traders and partners\n- Owner-run limited companies\n\n**What it does**\n- Connects to your bank read-only and suggests a category for every transaction\n- Keeps a live Self Assessment or Corporation Tax estimate\n- Tracks renewals such as your MOT and insurance"],
    ["How do I get started with Finrock?", "It takes about three minutes:\n\n1. Press **Start free** at the top of the page. My Life is free for good, and the business plans start with a free trial. Neither needs a card.\n2. Answer a few questions about how you earn: a job, a trade, a let or a company.\n3. Connect your bank, and each transaction arrives with a suggested category for you to confirm."],
    ["How do I connect my bank?", "On a new account, Home leads with **Connect your bank**.\n\n1. Pick your bank.\n2. Approve access in your own banking app.\n3. New transactions appear in Activity within a few minutes.\n\nMost UK banks are supported. If an account can't be connected, you can import a statement instead."],
    ["Is bank access safe?", "Yes. The connection is read-only, through a regulated Open Banking provider.\n\n- Finrock can read your accounts, balances and transactions\n- It can never move, send or withdraw money\n- You approve access in your own banking app, and we never see your bank login"],
    ["Does Finrock file my tax return?", "Finrock prepares your Self Assessment, Making Tax Digital quarterly updates and VAT return from your books, ready to file.\n\n**Filing with HMRC**\nFinrock can’t send returns to HMRC itself yet. We’re working through HMRC’s software recognition process, and the app will tell you when direct filing is switched on.\n\n**Until then, you can:**\n- File the prepared figures yourself in your HMRC online account\n- Ask your own accountant to file them\n- Add our accountant for £10 a month on your own self-employment and lets: a qualified UK accountant checks every return against your books, queries anything odd, and files it for you wherever the rules let an accountant, and tells you when a return needs your own confirmation"],
    ["Can my accountant use it too?", "Yes. Invite your accountant from **Filing & deadlines**, under **Change who files**.\n\n- Choose **Business only** or **My whole tax return**\n- They get a portal of their own and see the same figures you do\n- They suggest changes for you to accept or decline\n- You can disconnect them at any time"]
  ];
  var TOUCH = !!(window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches);
  var panel = null, CH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function txt(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var CONTACT = 'https://app.gofinrock.com/api/public/contact';
  /* A message for the team, sent where the contact page's form sends. That endpoint answers with a redirect back to
     the contact page carrying the result, so it is posted into a hidden frame and the result read from where the
     frame lands; done hears 'sent', a reason the endpoint names, or 'error'. */
  function postContact(fields, done) {
    var name = 'frsup' + Date.now(), fr = document.createElement('iframe'); fr.name = name; fr.hidden = true; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; document.body.appendChild(fr);
    var f = document.createElement('form'); f.method = 'post'; f.action = CONTACT; f.target = name; f.hidden = true;
    Object.keys(fields).forEach(function (k) { var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = fields[k]; f.appendChild(i); });
    document.body.appendChild(f);
    var over = false, timer;
    function end(r) {
      if (over) return; over = true; clearTimeout(timer); setTimeout(function () { if (fr.parentNode) fr.parentNode.removeChild(fr); if (f.parentNode) f.parentNode.removeChild(f); }, 0);
      done(r);
    }
    fr.addEventListener('load', function () { var r; try { r = new URLSearchParams(fr.contentWindow.location.search).get('contact'); } catch (x) { r = 'error'; } if (r) end(r); });
    timer = setTimeout(function () { end('error'); }, 20000);
    f.submit();
  }
  /* Cloudflare Turnstile: the check that a person is there, usually invisible. The site key is public; the server holds
     the secret and decides whether to ask for the check at all. The script is fetched only when a form or the chat needs it. */
  var TS_KEY = '0x4AAAAAAF92mSnXNrDBme8C', tsWait = [], tsFail = [];
  /* fail is called instead of cb when Cloudflare's script cannot be fetched (a blocker, a network that refuses it), so
     a question waiting on the check is sent at once rather than after the longest wait. */
  function tsReady(cb, fail) {
    if (window.turnstile && window.turnstile.render) return cb();
    if (tsReady.broken) return fail && fail();
    tsWait.push(cb); if (fail) tsFail.push(fail);
    if (tsReady.asked) return; tsReady.asked = true;
    window.frTsReady = function () { tsFail = []; var w = tsWait; tsWait = []; w.forEach(function (f) { try { f(); } catch (e) {} }); };
    var sc = document.createElement('script'); sc.async = true; sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=frTsReady';
    sc.onerror = function () { tsReady.broken = true; tsWait = []; var f = tsFail; tsFail = []; f.forEach(function (g) { try { g(); } catch (e) {} }); };
    document.head.appendChild(sc);
  }
  /* A widget drawn in el; token() is its latest passed check, or '' while it has none. A check that errors is run once
     more by this page before it counts as failed: Cloudflare's first run in a panel that has only just opened can fail
     for a visitor who is plainly a person. Its own retry is off, so a failure is known the moment it happens. */
  function tsWidget(el) {
    var id = null, tok = '', failed = false, retried = false, asking = false, waiting = [];
    /* Cloudflare asks for a tick only when it is unsure of a browser. Then the visitor is told what the box is for,
       and a question waits for them however long they take; a check that fails for good is put out of sight, and
       the page's own words (Try again, or email the team) take its place. A check that passes is put out of sight
       a moment later however it ran: Cloudflare can draw its "Success!" without having asked for a tick, and that
       box would otherwise sit above the chat for the rest of the conversation. A later check that needs a tick
       brings it back. */
    var hint = document.createElement('p'); hint.className = 'fr-ts-hint'; hint.hidden = true;
    hint.textContent = 'Please tick the box below so we know you’re a person, not a bot.';
    if (el.parentNode) el.parentNode.insertBefore(hint, el);
    function ask(on) { asking = on; hint.hidden = !on; if (on) el.classList.remove('fr-ts-off'); }
    function settle() { var w = waiting; waiting = []; w.forEach(function (f) { f(tok); }); }
    function fail() { failed = true; ask(false); el.classList.add('fr-ts-off'); settle(); }
    function rerun() { tok = ''; failed = false; el.classList.remove('fr-ts-off'); try { if (id !== null) window.turnstile.reset(id); } catch (e) {} }
    tsReady(function () { try { id = window.turnstile.render(el, { sitekey: TS_KEY, appearance: 'interaction-only', theme: 'light', retry: 'never',
      callback: function (t) { tok = t; failed = false; ask(false); settle(); setTimeout(function () { if (tok && !asking) el.classList.add('fr-ts-off'); }, 1200); },
      'expired-callback': function () { tok = ''; },
      'before-interactive-callback': function () { ask(true); },
      'after-interactive-callback': function () { ask(false); },
      'error-callback': function () { tok = ''; if (!retried) { retried = true; setTimeout(rerun, 500); } else fail(); return true; } }); } catch (e) { fail(); } }, fail);
    /* A page the browser kept while the visitor was elsewhere (Back, on Safari above all) comes back with the check's
       frame frozen mid-run, and it then shows "Verification failed" for a check nobody failed. It is run again afresh. */
    window.addEventListener('pageshow', function (e) { if (e.persisted && id !== null) { retried = false; rerun(); } });
    return {
      token: function () { return tok; },
      reset: function () { retried = false; rerun(); },
      /* The token as soon as the check passes, or '' as soon as it has failed for good, and the server decides. A check
         that is still running is waited for, up to 20 seconds, and one waiting on the visitor's tick for as long as
         they take: a question sent without its token is refused even from a person. */
      wait: function (done) {
        if (tok || failed) return done(tok);
        var called = false, once = function (t) { if (!called) { called = true; done(t); } };
        waiting.push(once);
        (function cap(n) { setTimeout(function () { if (asking && n < 600) return cap(n + 1); once(tok); }, n ? 1000 : 20000); })(0);
      }
    };
  }
  /* The contact page's form posts to the app itself. It used to post the moment Send was pressed, so a press made
     while Cloudflare's check was still running, or just after the visitor ticked its box, carried no token, was
     refused, and had to be pressed again. Send now waits for the check, then posts: one press sends. A check that
     fails is said so on the page, with the message kept; with Cloudflare's script blocked the form posts as before
     and the app decides. */
  (function () {
    var cf = document.getElementById('contact-form'), el = cf && cf.querySelector('.fr-ts-form'); if (!el) return;
    var ts = tsWidget(el), go = cf.querySelector('button[type=submit]'), note = document.getElementById('contact-result'), label = '', held = false, was = null;
    /* say(text) puts a failed check where the page's other results go; say('') puts back what was there before. */
    function say(s) {
      if (!note) return;
      if (s) { if (!was) was = { t: note.textContent, c: note.style.color, w: note.style.fontWeight, r: note.getAttribute('role') }; note.textContent = s; note.style.color = '#b91c1c'; note.style.fontWeight = '600'; note.setAttribute('role', 'alert'); return; }
      if (!was) return; note.textContent = was.t; note.style.color = was.c; note.style.fontWeight = was.w; if (was.r) note.setAttribute('role', was.r); else note.removeAttribute('role'); was = null;
    }
    function ready() { held = false; go.disabled = false; if (label) go.innerHTML = label; }
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); if (held) return; held = true;
      say(''); label = go.innerHTML; go.disabled = true; go.textContent = 'Checking you’re not a robot…';
      ts.wait(function (tok) {
        if (!tok && window.turnstile) { ready(); ts.reset(); say('We couldn’t confirm you’re not a robot. Please try again, or email support@gofinrock.com.'); return; }
        var f = cf.querySelector('input[name="cf-turnstile-response"]');
        if (!f) { f = document.createElement('input'); f.type = 'hidden'; f.name = 'cf-turnstile-response'; cf.appendChild(f); }
        f.value = tok; go.textContent = 'Sending…';
        HTMLFormElement.prototype.submit.call(cf);
      });
    });
    /* Back to a page the browser kept shows the form ready again; the check itself is run afresh by tsWidget. */
    window.addEventListener('pageshow', function (e) { if (e.persisted) { ready(); say(''); } });
  })();
  /* Our own assistant answers in the panel, from the live app, and Tawk is loaded only to hand a visitor to the team.
     One browser can be pointed at a test server with ?ai=<address>, or back to Tawk alone with ?ai=off, kept for that
     browser; ?ai=live returns it to the live app. */
  var APP = 'https://app.gofinrock.com', AI = APP + '/api/public/help-chat', msgs = [], IDLE = 5 * 60 * 1000;
  try {
    var qa = new URLSearchParams(location.search).get('ai');
    if (qa === 'live') localStorage.removeItem('fr-ai'); else if (qa === 'off') localStorage.setItem('fr-ai', 'off'); else if (qa && /^(https:\/\/app\.gofinrock\.com|http:\/\/localhost(:\d+)?)\//.test(qa)) localStorage.setItem('fr-ai', qa);
    var kept = localStorage.getItem('fr-ai'); if (kept) AI = kept === 'off' ? '' : kept;
    if (AI) msgs = JSON.parse(sessionStorage.getItem('fr-ai-log') || '[]');
    if (AI && msgs.length && idleFor('fr-ai-at') > IDLE) { msgs = []; sessionStorage.removeItem('fr-ai-log'); sessionStorage.removeItem('fr-ai-at'); sessionStorage.removeItem('fr-chat-on'); }
  } catch (e) {}
  /* A soft chime as an answer lands and a quiet tick as a question goes, drawn in the browser so nothing is fetched.
     Browsers allow sound only after a tap or a key, so the player is made on the first question. */
  var snd = null;
  function tone(notes, vol) {
    try {
      if (!snd) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; snd = new A(); }
      if (snd.state === 'suspended') snd.resume();
      var t = snd.currentTime;
      notes.forEach(function (n) {
        var o = snd.createOscillator(), g = snd.createGain(); o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, t + n[1]); g.gain.linearRampToValueAtTime(vol, t + n[1] + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]);
        o.connect(g); g.connect(snd.destination); o.start(t + n[1]); o.stop(t + n[1] + n[2] + 0.05);
      });
    } catch (e) {}
  }
  function pop(from, to, len, vol) {
    try {
      if (!snd) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; snd = new A(); }
      if (snd.state === 'suspended') snd.resume();
      var t = snd.currentTime, o = snd.createOscillator(), g = snd.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(snd.destination); o.start(t); o.stop(t + len + 0.03);
    } catch (e) {}
  }
  function tick() { pop(520, 760, 0.07, 0.05); }
  function chime() { pop(380, 1040, 0.16, 0.16); setTimeout(function () { pop(620, 1480, 0.14, 0.09); }, 70); }
  /* An answer writes itself in over about a second, word by word, as if typed; links and bold are in place from the start. */
  /* A thinking row becomes the answer in the same place: the mark that thought beside the dots stays beside the bubble
     and greets the answer, its sparkles popping back in, as the app's chat hands over. */
  function settle(m) {
    if (!m || !m.classList || !m.classList.contains('wait')) return;
    m.classList.remove('wait', 'slow'); var k = m.querySelector('.fr-cp-wm'); if (k) k.className = k.className.replace('fr-mk-thinking', 'fr-mk-arrive');
  }
  function reveal(el, html, log) {
    settle(el.parentNode); el.innerHTML = html; el.__full = html;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { if (log && log.__follow) log.__follow(); return; }
    var nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, total = 0;
    while ((n = w.nextNode())) { nodes.push([n, n.nodeValue]); total += n.nodeValue.length; n.nodeValue = ''; }
    var shown = 0, step = Math.max(3, Math.ceil(total / 55));
    (function frame() {
      shown += step; var left = shown;
      nodes.forEach(function (x) { var k = Math.max(0, Math.min(x[1].length, left)); x[0].nodeValue = x[1].slice(0, k); left -= x[1].length; });
      if (log && log.__follow) log.__follow();
      if (shown < total) requestAnimationFrame(frame);
    })();
  }
  function save() { try { sessionStorage.setItem('fr-ai-log', JSON.stringify(msgs.slice(-20))); } catch (e) {} if (msgs.length) touch(); }
  /* Every chat closes itself after five minutes without a message, the assistant's and the team's alike, so no
     conversation is left open: the visitor starts a new one when they need it. The times are kept for the visit, so a
     conversation left on one page is closed on the next. */
  function touch(k) { try { sessionStorage.setItem(k || 'fr-ai-at', String(Date.now())); } catch (e) {} }
  function idleFor(k) { try { var at = +sessionStorage.getItem(k) || 0; return at ? Date.now() - at : 0; } catch (e) { return 0; } }
  /* An answer is the server's plain text: links, bold and list lines are drawn, everything else is escaped. An app page
     is named by its path, so a path becomes a link into the app. */
  function fmt(s) {
    function href(u) { return /^\//.test(u) ? APP + u : u; }
    function inline(t) {
      return txt(t).replace(/\[([^\]\n]{1,80})\]\(((?:https:\/\/|\/)[^\s)]{0,200})\)/g, function (m, l, u) { return '<a href="' + href(u) + '" target="_blank" rel="noopener">' + l + '</a>'; })
        .replace(/(^|[\s(])(https:\/\/[^\s<)]+[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
        .replace(/(^|[\s(])(\/[a-z][\w\-\/]*[\w\/])(?=[\s).,;:!?]|$)/g, '$1<a href="' + APP + '$2" target="_blank" rel="noopener">$2</a>')
        .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    }
    /* Blank lines part paragraphs and "- " lines make a list, so an answer reads as a support agent would set it out. */
    var out = [], para = [], list = null, kind = 'ul';
    function endPara() { if (para.length) out.push('<p>' + para.join('<br>') + '</p>'); para = []; }
    function endList() { if (list) out.push('<' + kind + '>' + list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</' + kind + '>'); list = null; }
    String(s).split('\n').forEach(function (line) {
      var t = line.trim();
      if (!t) { endPara(); endList(); return; }
      var b = t.match(/^([-*•]|\d+[.)])\s+(.*)$/), k = b && (/\d/.test(b[1]) ? 'ol' : 'ul');
      if (b) { endPara(); if (list && k !== kind) endList(); kind = k; (list = list || []).push(inline(b[2])); return; }
      endList(); para.push(inline(t));
    });
    endPara(); endList();
    return out.join('');
  }

  function build() {
    var base = icon.replace(/assets\/favicon\.svg$/, ''), BK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
    /* No green "online" dot beside it: that says a person is there, and this is the assistant. */
    var AV = '<span class="fr-cp-av">' + mark('still') + '</span>';
    var XX = '<button type="button" class="fr-cp-x" data-close aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    panel = document.createElement('div'); panel.className = 'fr-cp'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Finrock help'); panel.tabIndex = -1;
    panel.innerHTML = '<div class="fr-cp-home" data-v="home"><div class="fr-cp-hero">' + XX + '<span class="fr-cp-mark">' + mark('greet') + '</span><h2>Hi there 👋</h2>' +
      '<p class="fr-cp-in">Ask anything about Finrock: plans and prices, banking, tax, invoices or your account.</p></div>' +
      '<button type="button" class="fr-cp-askcard" data-chat><span><b>' + (AI ? 'Ask Finrock' : 'Chat with the team') + '</b><small>' + (AI ? 'Instant answers, any time of day' : 'A person from Finrock replies here') + '</small></span><i>' + CH + '</i></button>' +
      '<div class="fr-cp-card fr-cp-list"><h3>Popular questions</h3>' + QA.map(function (x, i) { return '<button type="button" class="fr-cp-q" data-q="' + i + '"><span>' + txt(x[0]) + '</span>' + CH + '</button>'; }).join('') + '</div>' +
      '<div class="fr-cp-card"><h3>Need a person?</h3><p>Send your question to the Finrock support team and we’ll reply by email.</p><button type="button" class="fr-cp-link" data-sup="home">Contact support ' + CH + '</button></div>' +
      '<p class="fr-cp-note">AI answers can be wrong.</p></div>' +
      '<div class="fr-cp-ans" data-v="chat" hidden><div class="fr-cp-head"><button type="button" class="fr-cp-back" data-to="home" aria-label="Back">' + BK + '</button>' + AV + '<div><b>Finrock Assistant</b><span>AI assistant · Replies instantly</span></div><button type="button" class="fr-cp-end" data-end hidden>End chat</button>' + XX + '</div>' +
      '<div class="fr-cp-log" aria-live="polite"></div>' +
      '<div class="fr-cp-foot">' + (AI ? '<div class="fr-cp-ts"></div><form class="fr-cp-box"><textarea rows="1" maxlength="1500" placeholder="Ask a question about Finrock…" aria-label="Your question"></textarea><button type="submit" class="fr-cp-go" aria-label="Send"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>'
        : '<button type="button" class="fr-cp-ask" data-chat><span>Ask a question about Finrock…</span><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></i></button>') +
      '<p class="fr-cp-note">AI answers can be wrong. <button type="button" class="fr-cp-a" data-sup="chat">Contact support</button></p></div></div>' +
      '<div class="fr-cp-ans fr-cp-sup" data-v="sup" hidden><div class="fr-cp-head"><button type="button" class="fr-cp-back" aria-label="Back">' + BK + '</button><div><b>Contact support</b><span>The Finrock support team replies by email</span></div>' + XX + '</div>' +
      '<form class="fr-cp-form" novalidate><p class="fr-cp-lead">Tell us what you need and the Finrock team will get back to you by email as soon as they can. The more detail you give, the quicker we can help.</p>' + '<label>Your email<input type="email" name="email" autocomplete="email" maxlength="254" required></label>' +
      '<label>Your question<textarea name="query" rows="5" maxlength="5000" required></textarea></label>' +
      '<div class="fr-cp-ts"></div><button type="submit" class="fr-cp-send">Send to support</button><p class="fr-cp-status" role="status"></p></form>' +
      '<div class="fr-cp-done" hidden><svg class="fr-cp-tick" viewBox="0 0 52 52" width="64" height="64" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none"/><path fill="none" d="M15 27l7.5 7.5L37.5 19"/></svg><h3>Message sent</h3><p>Thanks. Your message is with the Finrock team, and they’ll reply to you by email as soon as they can.</p><button type="button" class="fr-cp-send" data-to="home">Back to chat</button></div></div>';
    document.body.appendChild(panel);
    var log = panel.querySelector('.fr-cp-log'), endBtn = panel.querySelector('[data-end]'), sup = panel.querySelector('.fr-cp-sup'), form = sup.querySelector('form'), done = sup.querySelector('.fr-cp-done'), status = sup.querySelector('.fr-cp-status'), lastQ = '';
    /* A question just asked is lifted to the top of the log with the room under it left empty for its answer, as the
       app's chat does: the eye stays on what was asked and the answer writes itself downwards from there, rather than
       pushing the question up and out of sight. The room is made by a marker the log's ::after places one screen below
       the question (--fr-reach), so the log can always scroll the question to its top, and an answer growing, or a
       bubble emptied as it types itself in, never moves anything under the reader; once the answer runs past the
       marker the log simply grows. An answer longer than the panel is read from its top, and the round button takes
       the reader to its end. A question held at the top is put back there when the panel changes size (a phone's
       keyboard, a window resized) unless the reader has scrolled away from it. Anything else new keeps the log at its
       end, as before. */
    var GAP = 12, held = null, heldAt = null, logEnd = true, restoring = false;
    var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var jump = document.createElement('button'); jump.type = 'button'; jump.className = 'fr-cp-jump'; jump.hidden = true; jump.setAttribute('aria-label', 'Go to the end of the answer');
    jump.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>';
    panel.querySelector('[data-v="chat"] .fr-cp-foot').appendChild(jump);
    function reach() { if (held) log.style.setProperty('--fr-reach', (heldAt + log.clientHeight - 1) + 'px'); }
    function release() { held = null; heldAt = null; log.classList.remove('held'); log.style.removeProperty('--fr-reach'); }
    /* How much of the conversation itself is below the panel, leaving out the empty room under a held question: the
       button is offered for an answer that runs on, never for blank space. */
    function below() {
      var end = log.lastElementChild; if (!end) return 0;
      return end.offsetTop + end.offsetHeight - log.scrollTop - log.clientHeight;
    }
    function offer() { var show = below() > 160; if (jump.hidden === show) jump.hidden = !show; }
    function hold(q) {
      held = q; log.classList.add('held'); jump.hidden = true;
      heldAt = Math.max(0, q.offsetTop - GAP); reach();
      log.scrollTo({ top: heldAt, behavior: REDUCED ? 'auto' : 'smooth' });
    }
    /* After anything new: under a held question an element that must be seen (a form, a pair of buttons) is brought
       into view and the button is offered for what runs past the panel; otherwise the log stays at its end. */
    function follow(show) {
      if (!log.clientHeight) return;
      if (held) {
        if (!held.isConnected) { release(); log.scrollTop = log.scrollHeight; return; }
        /* Measured from where the question is being lifted to, not from where the smooth scroll has got to: the dots
           added straight after the question would otherwise stop the lift short and leave the answer below the panel. */
        if (show && show.nodeType === 1) { var b = show.offsetTop + show.offsetHeight + GAP - log.clientHeight; if (b > Math.max(log.scrollTop, heldAt) + 1) log.scrollTo({ top: b, behavior: REDUCED ? 'auto' : 'smooth' }); }
        offer(); return;
      }
      if (logEnd || show) log.scrollTop = log.scrollHeight;
    }
    log.__follow = function () { follow(); };
    jump.addEventListener('click', function () { release(); logEnd = true; jump.hidden = true; log.scrollTo({ top: log.scrollHeight, behavior: REDUCED ? 'auto' : 'smooth' }); });
    log.addEventListener('scroll', function () { if (!held) logEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 24; offer(); }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(function () {
      if (!log.clientHeight) return;
      if (held && held.isConnected) {
        var still = Math.abs(log.scrollTop - heldAt) <= 96;
        if (still) heldAt = Math.max(0, held.offsetTop - GAP);
        reach(); if (still) log.scrollTop = heldAt;
        offer();
      } else if (logEnd) log.scrollTop = log.scrollHeight;
    }).observe(log);
    function view(v) { [].forEach.call(panel.children, function (c) { c.hidden = c.getAttribute('data-v') !== v; }); if (v === 'home') panel.firstChild.scrollTop = 0; if (AI) keep(v === 'chat'); if (v === 'chat') { release(); logEnd = true; log.scrollTop = log.scrollHeight; } }
    function say(who, text) {
      var m = document.createElement('div'), wait = text === null; m.className = 'fr-cp-m ' + who + (wait ? ' wait' : '');
      /* Every answer stands beside the mark. While one is coming the mark thinks in that place beside the dots, with no
         bubble; a wait that runs on says what is happening, as the app does after a second and a half. */
      m.innerHTML = (who === 'bot' ? mark(wait ? 'thinking' : 'still', 'fr-cp-wm') : '') + '<div>' + (wait ? '<span class="fr-cp-dots"><i></i><i></i><i></i></span>' + (AI ? '<span class="fr-cp-think">Looking that up…</span>' : '') : who === 'bot' ? fmt(text) : txt(text)) + '</div>';
      log.appendChild(m); endBtn.hidden = !log.querySelector('.fr-cp-m.user');
      if (wait) setTimeout(function () { if (m.classList.contains('wait')) m.classList.add('slow'); }, 1500);
      if (who === 'user' && !restoring) hold(m); else follow(m);
      return m;
    }
    panel.__support = function (from) { support(from); };
    /* What the visitor has seen in the panel, bubble by bubble as it reads: the greeting, the exchanges the panel
       answered itself and a question that failed are all on screen and none is in the stored conversation, so the
       chat handed to the team is read from here. A bubble still thinking is left out; one still typing itself in is
       carried whole. */
    panel.__seen = function () {
      return [].filter.call(log.querySelectorAll('.fr-cp-m'), function (m) { return !m.querySelector('.fr-cp-dots'); }).slice(-30).map(function (m) {
        /* The words as plain text keep a list's items and a paragraph's end apart, as an email shows them. */
        var c = m.lastChild, full = c.__full != null ? c.__full : c.innerHTML, t = document.createElement('div');
        t.innerHTML = full.replace(/<li[^>]*>/gi, ' • ').replace(/<\/(p|li|ul|ol|h\d)>|<br\s*\/?>/gi, ' ');
        return { role: m.classList.contains('user') ? 'user' : 'assistant', html: full, content: t.textContent.replace(/\s+/g, ' ').trim() };
      });
    };
    var box = panel.querySelector('.fr-cp-box'), ta = box && box.querySelector('textarea'), go = box && box.querySelector('.fr-cp-go'), busy = false;
    /* An empty conversation opens with a greeting, typed in as the panel opens; it is the panel's, so it is never sent to the model. */
    function greet() {
      if (!AI || log.querySelector('.fr-cp-m')) return;
      var m = say('bot', null);
      setTimeout(function () { reveal(m.lastChild, txt('Hi, I’m the Finrock assistant. Ask me anything in your own words, and if I can’t help, I’ll pass you to the team.'), log); }, 450);
    }
    var chatTs = null;
    /* Focus never scrolls the page: on a phone that scroll fights the keyboard's own and the chat jumps. A box that
       is focused without a tap would raise the keyboard over an answer that has just landed, so a phone waits for one. */
    /* The check is drawn only for a conversation that has no pass yet: one that has a pass never sends a token, and a
       check drawn for nothing can only fail in sight of the visitor. */
    function chatCheck() { if (AI && !chatTs) chatTs = tsWidget(panel.querySelector('[data-v="chat"] .fr-cp-ts')); return chatTs; }
    function hasPass() { try { return !!sessionStorage.getItem('fr-ai-pass'); } catch (e) { return false; } }
    panel.__chat = function (focus) { view('chat'); greet(); if (!hasPass()) chatCheck(); if (focus && ta) ta.focus({ preventScroll: true }); };
    /* A chat that has ended is gone: the panel closes and the next one starts afresh with the greeting. */
    /* The team has written to a visitor who is with the assistant: said once in the chat, which is opened to show it,
       with the way into the team's chat. Nothing is sent for the visitor; they reply there in their own words. */
    panel.__agentSaid = function () {
      if (log.querySelector('.fr-cp-agent')) return;
      if (!panelOpen()) showPanel(); panel.__chat(false);
      var w = f0(); if (w) w.remove();
      var m = say('bot', null);
      setTimeout(function () {
        reveal(m.lastChild, 'Someone from the Finrock team has sent you a message.', log); chime();
        var b = document.createElement('div'); b.className = 'fr-cp-more fr-cp-acts fr-cp-agent';
        b.innerHTML = '<button type="button" class="fr-cp-a">Open chat with the team</button>';
        b.querySelector('button').addEventListener('click', function () { b.remove(); goLive(null, true); });
        log.appendChild(b); follow(b);
      }, 300);
      function f0() { return log.querySelector('.fr-cp-who'); }
    };
    panel.__ended = function () {
      try { sessionStorage.removeItem('fr-carry'); sessionStorage.removeItem('fr-kick'); sessionStorage.removeItem('fr-who'); } catch (e) {}
      msgs = []; save(); log.innerHTML = ''; release(); lastQ = ''; asking = false; endBtn.hidden = true;
      try { sessionStorage.removeItem('fr-live'); } catch (e) {}
      view('home'); hidePanel(false); btn.focus({ preventScroll: true });
    };
    /* A conversation left five minutes without a message is closed, so nothing is left open for anybody. A visitor
       looking at it is told in the chat, and the next question starts afresh. */
    panel.__idle = function () {
      msgs = []; save(); log.innerHTML = ''; release(); lastQ = ''; asking = false; endBtn.hidden = true;
      if (panelOpen() && !panel.querySelector('[data-v="chat"]').hidden) say('bot', 'This chat was closed after 5 minutes without a message. Ask a new question whenever you like.');
    };
    /* A conversation carried over from the last page opens at its end, with nothing held at the top. */
    restoring = true; msgs.forEach(function (m) { say(m.role === 'user' ? 'user' : 'bot', m.content); }); restoring = false;
    function grow() { box.classList.toggle('has', !!ta.value.trim()); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; }
    var HUMAN = /\b(human|humans|real person|actual person|someone real|live (chat|agent|person|support)|(spe+a?k|spk|sk|spek|spak|talk|tlk|chat)\s+(to|with|2)\s+(an?\s+|the\s+|your\s+|a\s+real\s+)?(someone|somebody|person|human|agent|advisor|adviser|support|team|staff|rep)|(to|with)\s+(an?\s+)?(agent|human|advisor|adviser)|customer (service|support)|operator)\b|^\s*(agent|advisor|adviser|human|person|support)\s*[?!.]*\s*$/i,
      YES = /^\s*(y|ye|yes|yea|yeah|yep|yup|ya|ok|okay|sure|please|yes please|ok please|go on|go ahead|do it|transfer( me)?|connect me|put me through)\s*[.!]*\s*$/i,
      NO = /^\s*(n|no|nope|nah|no thanks|no thank you|not now|not yet|later)\s*[.!]*\s*$/i, asking = false;
    var ASK = 'Would you like me to transfer you to someone on the team?';
    /* The transfer is asked in words first, and the details come once they have said yes. Tawk is fetched as soon as
       the team is offered, to learn whether anybody is there: with nobody online there is nothing to transfer to, so
       the visitor goes straight to leaving their details for an email reply. keepOff says whether what comes before
       the offer still reads without it (an answer the assistant could not give does; an offer to try first does not). */
    /* asked says the visitor asked for a person; otherwise the assistant is offering, and with nobody online the
       offer to leave a message is asked in words too, never put in front of them as a form. */
    function askTransfer(before, keepOff, asked) {
      var m = say('bot', null), n = 0, last = '', same = 0;
      /* Tawk says "online" for a moment as it connects, before the team's real status arrives, so an answer counts
         once it has held for a second. */
      setTimeout(function look() {
        var st = teamStatus(); same = st && st === last ? same + 1 : 0; last = st;
        if ((!st || same < 4) && ++n < 24) return setTimeout(look, 250);
        if (st === 'offline' || st === 'away') {
          if (!asked) { asking = true; reveal(m.lastChild, txt((before ? before + ' ' : '') + 'You can leave the team a message here, and they’ll reply by email. Would you like to?'), log); chime(); return; }
          if (before && keepOff) { reveal(m.lastChild, txt(before), log); chime(); } else m.remove();
          who(); return;
        }
        asking = true; reveal(m.lastChild, txt((before ? before + ' ' : '') + ASK), log); chime();
      }, 400);
    }
    /* Before the team is called: who they are talking to, and, if the visitor likes, an email to reply to once they
       have left and what it is about. The name is asked because a person answers; the rest is theirs to give. What
       they need starts as the last real question they asked, to keep or change. */
    function who() {
      var known = {}; try { known = JSON.parse(sessionStorage.getItem('fr-who') || '{}') || {}; } catch (e) {}
      var f = document.createElement('form'); f.className = 'fr-cp-offer fr-cp-who'; f.noValidate = true;
      f.innerHTML = '<p class="fr-cp-who-lead"></p>' +
        '<label><b>Your name</b><input name="n" autocomplete="name" maxlength="80"></label>' +
        '<label><b>Email <span class="fr-cp-who-opt"></span></b><input name="e" type="email" autocomplete="email" maxlength="120"></label>' +
        '<label><b><span class="fr-cp-who-ql">What do you need help with?</span> <span class="fr-cp-who-qo">· optional</span></b><textarea name="q" rows="3" maxlength="500"></textarea></label>' +
        '<div class="fr-cp-ts fr-cp-who-ts" hidden></div><p class="fr-cp-who-err" role="alert" hidden></p>' +
        '<div><button type="submit" class="fr-cp-yes"></button><button type="button" class="fr-cp-no">Not now</button></div>';
      var n = f.elements.n, e = f.elements.e, q = f.elements.q, err = f.querySelector('.fr-cp-who-err'), goBtn = f.querySelector('.fr-cp-yes'), off = null, offTs = null;
      n.value = known.name || ''; e.value = known.email || ''; q.value = realQuestion();
      /* With nobody online (Tawk says so for Away and outside the hours set in its scheduler) the visitor is not put
         through to an empty chat: the email becomes required and their message goes to the team by email. Until Tawk
         has said, the card reads as for a team that is there. */
      function mode(o) {
        if (o === off) return; off = o;
        f.querySelector('.fr-cp-who-lead').textContent = o ? 'Leave the team a message and they’ll get back to you by email as soon as they can. Your conversation with the assistant goes with it, so there’s no need to repeat anything.' : 'Before I put you through, who should the team ask for?';
        f.querySelector('.fr-cp-who-ql').textContent = o ? 'Your message' : 'What do you need help with?';
        f.querySelector('.fr-cp-who-qo').hidden = o;
        f.querySelector('.fr-cp-who-opt').textContent = o ? '' : '· optional, so we can reply if you leave';
        goBtn.textContent = o ? 'Send to the team' : 'Transfer me';
        var tsEl = f.querySelector('.fr-cp-who-ts'); tsEl.hidden = !o; if (o && !offTs) offTs = tsWidget(tsEl);
      }
      mode(teamStatus() === 'offline' || teamStatus() === 'away');
      var looks = 0, look = setInterval(function () { var st = teamStatus(); if (st) mode(st !== 'online'); if (++looks > 40 || !f.isConnected) clearInterval(look); }, 300);
      f.querySelector('.fr-cp-no').addEventListener('click', function () { clearInterval(look); f.remove(); if (ta) ta.focus({ preventScroll: true }); });
      f.addEventListener('input', function () { err.hidden = true; });
      f.addEventListener('submit', function (ev) {
        ev.preventDefault(); if (goBtn.disabled) return;
        var name = n.value.trim().replace(/\s+/g, ' '), email = e.value.trim(), need = q.value.trim();
        var bad = !name ? 'Please add your name so the team knows who they’re talking to.'
          : off && !email ? 'Please add your email so the team can reply.'
          : off && !need ? 'Please write a short message so the team knows how to help.'
          : email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ? (off ? 'That email doesn’t look right. Please check it.' : 'That email doesn’t look right. Check it, or leave it empty.') : '';
        if (bad) { err.textContent = bad; err.hidden = false; (name ? e : n).focus({ preventScroll: true }); return; }
        try { sessionStorage.setItem('fr-who', JSON.stringify({ name: name, email: email })); } catch (x) {}
        clearInterval(look);
        var first = name.split(' ')[0];
        if (!off) {
          f.remove(); tick();
          var m = say('bot', null);
          setTimeout(function () { reveal(m.lastChild, txt('Thanks, ' + first + '. Transferring you to the team now. They’ll see what you’ve asked me, so there’s no need to repeat it.'), log); chime(); }, 350);
          setTimeout(function () { goLive({ name: name, email: email, need: need }); }, 1700);
          return;
        }
        goBtn.disabled = true; goBtn.textContent = 'Sending…';
        offTs.wait(function (tok) {
          postContact({ 'cf-turnstile-response': tok, form: 'contact', website: '', name: name.slice(0, 100), email: email, topic: 'Something else', who: '',
            message: offlineMessage(need) + '\n\nSent from the chat on ' + location.href.split('?')[0] + '.' }, function (r) {
            if (r === 'sent' || r === 'ok') {
              f.remove(); tick(); var m = say('bot', null);
              setTimeout(function () { reveal(m.lastChild, txt('Thanks, ' + first + '. I’ve sent your message and our conversation to the team. They’ll reply to ' + email + ' by email.'), log); chime(); }, 350);
              return;
            }
            offTs.reset(); goBtn.disabled = false; goBtn.textContent = 'Send to the team';
            err.textContent = WHY[r] || 'That didn’t send. Please try again or email support@gofinrock.com.'; err.hidden = false;
          });
        });
      });
      log.appendChild(f); follow(f);
      if (!n.value) n.focus({ preventScroll: true });
    }
    /* The email the team reads when nobody was online: what the visitor needs, then the conversation they had with
       the assistant. Links are named rather than written out, since the endpoint turns away a message with many, and
       the oldest lines go first if it runs long. */
    function offlineMessage(need) {
      var lines = (panel.__seen ? panel.__seen() : []).map(function (m) { return (m.role === 'user' ? 'Visitor: ' : 'Assistant: ') + String(m.content).replace(/https?:\/\/\S+/g, '[link]').replace(/\s+/g, ' ').trim(); });
      var head = (need || realQuestion() || 'They asked to speak to someone on the team.').replace(/https?:\/\/\S+/g, '[link]'), body = lines.join('\n');
      if (body.length > 4000) body = '…' + body.slice(-4000);
      return head + (body ? '\n\nTheir conversation with the assistant:\n' + body : '');
    }
    function ask(q) {
      q = q.trim().slice(0, 1500); if (!q || busy) return;
      if (asking && (YES.test(q) || NO.test(q))) {
        asking = false; ta.value = ''; grow(); say('user', q); tick();
        if (YES.test(q)) { var y = say('bot', null); setTimeout(function () { reveal(y.lastChild, 'Great.', log); chime(); load(false); who(); }, 400); }
        else { var n = say('bot', null); setTimeout(function () { reveal(n.lastChild, 'No problem. What else can I help with?', log); chime(); }, 400); }
        return;
      }
      asking = false;
      if (HUMAN.test(q) && q.length < 160) {
        ta.value = ''; grow(); lastQ = ''; say('user', q); tick();
        askTransfer('Sure. I can also try to answer straight away if you tell me what it’s about.', false, true);
        return;
      } busy = true; go.disabled = true; lastQ = q; ta.value = ''; grow();
      msgs.push({ role: 'user', content: q }); save(); var ub = say('user', q); tick(); var w = say('bot', null);
      /* A conversation carries the pass the server gave its first checked question; without one, this question carries
         the page's Turnstile check, waited for a moment if it is still running. */
      var pass = ''; try { pass = sessionStorage.getItem('fr-ai-pass') || ''; } catch (e) {}
      if (pass || !AI) post(''); else chatCheck().wait(post);
      function post(tok) {
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
      /* Sent as plain text so the browser asks no permission first: the answer arrives in one round trip. */
      return fetch(AI, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ messages: msgs.slice(-10), pass: pass, turnstile: tok }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); })
        .then(function (j) {
          if (j.pass) try { sessionStorage.setItem('fr-ai-pass', j.pass); } catch (e) {}
          /* Cloudflare could not confirm a person. A bot must not reach an agent, so live chat is not offered: the check is
             drawn again for another try, and the email form (checked itself) carries the question to the team. */
          /* The refused question leaves the conversation, so it is never sent again as an earlier turn with no answer;
             Try again asks it afresh once the check has run again. */
          /* A pass holds for an hour, on the network it was given to, for so many questions; one that no longer
             holds is dropped and the question asked again once with a fresh check, so the visitor sees nothing. */
          if (j.check && pass) {
            pass = ''; try { sessionStorage.removeItem('fr-ai-pass'); } catch (e) {} if (chatTs) chatTs.reset();
            return new Promise(function (done) { chatCheck().wait(function (t) { clearTimeout(tm); post(t).then(done, done); }); });
          }
          if (j.check) {
            msgs.pop(); save(); try { sessionStorage.removeItem('fr-ai-pass'); } catch (e) {} if (chatTs) chatTs.reset(); else chatCheck();
            reveal(w.lastChild, 'I can’t answer that one here just now: Cloudflare’s security check couldn’t confirm this browser. If a box appears below, tick it, then try again. Or email your question to the team.', log); chime();
            var acts = document.createElement('div'); acts.className = 'fr-cp-more fr-cp-acts';
            acts.innerHTML = '<button type="button" class="fr-cp-a fr-cp-again">Try again</button><button type="button" class="fr-cp-a" data-sup="chat">Email the team</button>';
            acts.querySelector('.fr-cp-again').addEventListener('click', function () { if (busy) return; if (chatTs && !chatTs.token()) chatTs.reset(); ub.remove(); w.remove(); acts.remove(); ask(q); });
            log.appendChild(acts); follow(acts); return;
          }
          if (!j.answer && !j.handoff) throw j; if (j.answer) { msgs.push({ role: 'assistant', content: j.answer }); save(); } if (j.handoff) { w.remove(); askTransfer(j.answer, true, !j.answer); return; } reveal(w.lastChild, fmt(j.answer), log); chime(); })
        .catch(function (j) {
          msgs.pop(); save();
          reveal(w.lastChild, txt(j && j.status === 429 ? 'That’s a lot of questions in a short time. Please try again in a little while.' : 'Sorry, I couldn’t answer just now. Please try again in a moment.'), log); chime();
        })
        .then(function () { clearTimeout(tm); busy = false; go.disabled = false; follow(); });
      }
    }
    if (box) {
      box.addEventListener('submit', function (e) { e.preventDefault(); ask(ta.value); });
      ta.addEventListener('input', function () { grow(); if (msgs.length) touch(); });
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(ta.value); } });
    }
    function support(from) {
      sup.querySelector('.fr-cp-back').setAttribute('data-to', from); sup.querySelector('.fr-cp-back').hidden = false; form.hidden = false; done.hidden = true; status.textContent = ''; form.querySelector('.fr-cp-send').disabled = false;
      if (!form.elements.query.value && lastQ && lastQ.length > 12) form.elements.query.value = lastQ;
      view('sup'); form.elements.email.focus({ preventScroll: true });
      if (!supTs) supTs = tsWidget(form.querySelector('.fr-cp-ts'));
    }
    panel.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-close]')) { hidePanel(false); btn.focus({ preventScroll: true }); return; }
      if (e.target.closest && e.target.closest('[data-end]')) { panel.__ended(); return; }
      var t = e.target.closest && e.target.closest('.fr-cp-q,[data-sup],[data-to]'); if (!t) return;
      if (t.hasAttribute('data-sup')) return support(t.getAttribute('data-sup'));
      if (t.hasAttribute('data-to')) return view(t.getAttribute('data-to'));
      var x = QA[+t.getAttribute('data-q')]; lastQ = x[0]; view('chat'); say('user', x[0]); var w = say('bot', null);
      if (AI) { msgs.push({ role: 'user', content: x[0] }, { role: 'assistant', content: x[1] }); save(); tick(); setTimeout(function () { reveal(w.lastChild, fmt(x[1]), log); chime(); if (ta && !TOUCH) ta.focus({ preventScroll: true }); }, 450); return; }
      setTimeout(function () {
        settle(w); w.lastChild.innerHTML = fmt(x[1]); follow(); var more = document.createElement('button'); more.type = 'button'; more.className = 'fr-cp-a fr-cp-more'; more.setAttribute('data-sup', 'chat'); more.textContent = 'Didn’t answer my question?';
        log.appendChild(more); follow(more);
      }, 600);
      panel.querySelector('[data-v="chat"] .fr-cp-back').focus({ preventScroll: true });
    });
    /* The question goes to the same place as the contact page's form (postContact). */
    var supTs = null;
    var WHY = { check: 'We couldn’t confirm you’re not a robot. Please tick the box and send again.', missing: 'Please enter your email and your question.', email: 'That email address doesn’t look right. Please check it and send again.', long: 'That message is over 5,000 characters. Please shorten it and send again.', links: 'Please keep it to three links or fewer and send again.', busy: 'Too many messages just now. Please try again in a little while.', blocked: 'This form isn’t available here. Please email support@gofinrock.com.' };
    form.addEventListener('input', function () { status.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.elements.email.value.trim(), q = form.elements.query.value.trim(), sendBtn = form.querySelector('.fr-cp-send');
      if (!email || !q) { status.textContent = WHY.missing; return; }
      if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) { status.textContent = WHY.email; return; }
      sendBtn.disabled = true; status.textContent = 'Sending…';
      if (supTs && !e.frChecked) { supTs.wait(function () { var ev = new Event('submit', { cancelable: true }); ev.frChecked = true; sendBtn.disabled = false; form.dispatchEvent(ev); }); return; }
      var fields = { 'cf-turnstile-response': supTs ? supTs.token() : '', form: 'contact', website: '', name: email.split('@')[0].slice(0, 100), email: email, topic: 'Something else', who: '', message: q + '\n\nSent from the chat panel on ' + location.href.split('?')[0] };
      postContact(fields, function (r) {
        if (supTs) supTs.reset();
        if (r === 'sent' || r === 'ok') { form.hidden = true; form.reset(); done.hidden = false; sup.querySelector('.fr-cp-back').hidden = true; done.querySelector('button').focus({ preventScroll: true }); return; }
        sendBtn.disabled = false; status.textContent = WHY[r] || 'That didn’t send. Please try again or email support@gofinrock.com.';
      });
    });
  }
  function panelOpen() { return root.classList.contains('chat-panel'); }
  function showPanel() {
    if (!panel) build();
    [].forEach.call(panel.children, function (c) { c.hidden = c.getAttribute('data-v') !== 'home'; });
    var live = AI ? msgs.length > 0 : false; try { if (!AI) live = !!(T && T.isChatOngoing && T.isChatOngoing()); } catch (e) {}
    var go = panel.querySelector('.fr-cp-askcard b'); go.textContent = live ? 'Continue your conversation' : AI ? 'Ask Finrock' : 'Chat with the team';
    root.classList.toggle('chat-anim', !!showPanel.anim); showPanel.anim = false;
    root.classList.add('chat-panel', 'chat-open'); btn.classList.remove('new'); btn.setAttribute('aria-label', 'Close'); panel.querySelector('.fr-cp-home').scrollTop = 0; panel.focus({ preventScroll: true });
  }
  function hidePanel(keepOpen) { root.classList.remove('chat-panel'); if (AI && !keepOpen) keep(false); if (!keepOpen) { root.classList.remove('chat-open'); btn.setAttribute('aria-label', 'Ask Finrock'); } }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panelOpen()) { hidePanel(false); btn.focus({ preventScroll: true }); } });
  var clickAt2 = 0;
  function openChat() { clickAt2 = Date.now(); [].forEach.call(document.querySelectorAll('iframe[title="Chat widget"]'), function (f) { var r = f.getBoundingClientRect(); if (r.height > 200 || !r.height) f.style.setProperty('visibility', 'hidden', 'important'); }); if (!T || !T.maximize) return; if (T.showWidget) T.showWidget(); T.maximize(); opened(); }
  /* While the chat is open the pill is its Close button, as on a phone the window fills the screen. Tawk's own
     round minimise button is hidden under it, and a window that would sit under the pill is shortened to end above it. */
  /* The chat window is Tawk's, drawn in a same-origin frame, so it is given the same look as the panel: white bar,
     grey page, white answers, orange questions. Tawk names the assistant "Customer Support"; that is shown as Finrock Assistant. */
  var ICON = 'https://gofinrock.com/assets/favicon.svg';
  /* Ending is the visitor's: Tawk closes the conversation for the agent too, and the panel says so where they were.
     The screen changes first and Tawk is told after the next paint, so the button answers at once however long Tawk
     takes; Tawk's own end and minimise, which it reports back through onChatEnded and onChatMinimized, then find the
     chat already closed. */
  function endLive() {
    try { sessionStorage.removeItem('fr-team-at'); } catch (e) {}
    endedAt = Date.now(); wantChat = false; wantOpen = false; swapping = false;
    [].forEach.call(document.querySelectorAll('iframe[title="Chat widget"]'), function (f) { f.style.setProperty('visibility', 'hidden', 'important'); });
    closed();
    if (!panel) build();
    panel.__ended();
    var told = false, tell = function () {
      if (told) return; told = true;
      try { if (T && T.endChat) T.endChat(); } catch (e) {}
      try { if (T && T.minimize) T.minimize(); } catch (e) {}
    };
    requestAnimationFrame(function () { setTimeout(tell, 0); }); setTimeout(tell, 150);
  }
  /* The team chat's close on a phone, where the pill is hidden under a chat that fills the screen. The chat carries on
     at Tawk; only the window goes, at once, and Tawk is told after the next paint. */
  function closeLive() {
    wantChat = false; wantOpen = false; swapping = false;
    [].forEach.call(document.querySelectorAll('iframe[title="Chat widget"]'), function (f) { f.style.setProperty('visibility', 'hidden', 'important'); });
    closed(); btn.focus({ preventScroll: true });
    var told = false, tell = function () { if (told) return; told = true; try { if (T && T.minimize) T.minimize(); } catch (e) {} };
    requestAnimationFrame(function () { setTimeout(tell, 0); }); setTimeout(tell, 150);
  }
  var SKIN = '.fr-carry{display:flex;flex-direction:column;gap:8px;padding:14px 12px 6px}.fr-carry-lbl{margin:0 0 2px;text-align:center;font:500 11.5px/1.3 Inter,system-ui,sans-serif;color:#a1a1aa}.fr-carry-m{max-width:84%;padding:8px 12px;border-radius:14px;font:400 13.5px/1.45 Inter,system-ui,sans-serif;opacity:.85}.fr-carry-m.u{align-self:flex-end;background:#F6921A;color:#111;border-bottom-right-radius:4px}.fr-carry-m.b{align-self:flex-start;background:#fff;border:1px solid #e4e4e7;color:#18181b;border-bottom-left-radius:4px}.fr-carry-m p{margin:0}.fr-carry-m p+p,.fr-carry-m p+ul,.fr-carry-m ul+p{margin-top:6px}.fr-carry-m ul,.fr-carry-m ol{margin:0;padding-left:18px}.fr-carry-sep{display:flex;align-items:center;gap:10px;margin:8px 0 2px;font:600 12px/1.3 Inter,system-ui,sans-serif;color:#16a34a}.fr-carry-sep::before,.fr-carry-sep::after{content:"";flex:1;height:1px;background:#e4e4e7}.fr-carry-note{margin:0 0 4px;text-align:center;font:400 12px/1.4 Inter,system-ui,sans-serif;color:#71717a}.tawk-router-view:has(.fr-carry)::before{display:none!important}.tawk-max-content:has(>.tawk-router-view>.fr-carry),.tawk-router-view:has(>.fr-carry){min-height:0!important}.tawk-router-view:has(>.fr-carry){flex-direction:column!important;overflow:hidden!important}.tawk-router-view>.fr-carry{flex:1 1 auto;min-height:0;overflow-y:auto;width:100%;box-sizing:border-box}' +
    '.tawk-toolbar{position:relative}.tawk-toolbar:has(.fr-end){padding-right:100px!important}.tawk-toolbar-nav:has(.tawk-route-back)::before,.tawk-toolbar-nav:has(.tawk-route-back)::after{min-width:0;overflow:hidden;text-overflow:ellipsis}.fr-end{position:absolute;right:12px;top:50%;transform:translateY(-50%);height:30px;padding:0 12px;border:1px solid #e4e4e7;border-radius:9px;background:#fff;color:#18181b;font:600 13px/1 Inter,system-ui,sans-serif;cursor:pointer;z-index:2}.fr-end:hover{background:#fef2f2;border-color:#fecaca;color:#b91c1c}' +
    '.tawk-toolbar{background:#fff!important;background-image:none!important;box-shadow:none!important;border-bottom:1px solid #e4e4e7!important;padding:10px 14px!important}' +
    '.tawk-toolbar,.tawk-toolbar *{color:#18181b!important}.tawk-toolbar button.tawk-header-text svg,.tawk-toolbar button.tawk-header-text svg *{fill:#18181b!important}.tawk-button.tawk-custom-color{color:#111!important}' +
    '.tawk-toolbar-title,.tawk-toolbar-agent-name{font-weight:600!important;font-size:15px!important;line-height:1.3!important}' +
    '.tawk-toolbar-agent-avatars,.tawk-toolbar-agent-name,.tawk-toolbar button[aria-label="Minimize"]{display:none!important}' +
    '.tawk-toolbar-title{font-weight:600!important;font-size:15px!important;line-height:1.3!important}' +
    '.tawk-route-back:not(:has(.tawk-toolbar-title))::after{content:"";display:block!important;flex:none;width:36px;height:36px;margin-left:6px;border-radius:50%;background:#fff url(' + ICON + ') center/22px no-repeat;box-shadow:0 0 0 1px #e4e4e7}' +
    '.tawk-toolbar-nav:has(.tawk-route-back):not(:has(.tawk-toolbar-title)){display:grid!important;grid-template-columns:auto 1fr;grid-template-rows:auto auto;align-items:center;column-gap:10px}' +
    '.tawk-toolbar-nav:has(.tawk-route-back):not(:has(.tawk-toolbar-title)) .tawk-route-back{grid-row:1/3;margin:0!important;overflow:visible!important}' +
    '.tawk-toolbar-nav:has(.tawk-route-back):not(:has(.tawk-toolbar-title))::before{content:"Finrock team";grid-column:2;grid-row:1;align-self:end;font:600 15px/1.3 Inter,system-ui,sans-serif;color:#18181b;white-space:nowrap}' +
    '.tawk-toolbar-nav:has(.tawk-route-back):not(:has(.tawk-toolbar-title))::after{content:"Live chat with a person";grid-column:2;grid-row:2;align-self:start;font:400 12px/1.35 Inter,system-ui,sans-serif;color:#71717a;white-space:nowrap}' +
    '.tawk-max-container:has(.tawk-route-back):not(:has(.tawk-toolbar-title)):not(:has(.tawk-message-block)) .tawk-max-content>.tawk-router-view{position:relative}' +
    '.tawk-max-container:has(.tawk-route-back):not(:has(.tawk-toolbar-title)):not(:has(.tawk-message-block)) .tawk-max-content>.tawk-router-view:not(:has(.fr-carry))::before{content:"Hi! I\\2019m the Finrock AI assistant. Ask me anything about using Finrock: banking, tax, invoices, bills or your account.";display:block!important;position:absolute;z-index:2;left:50px;top:78px;max-width:calc(100% - 96px);padding:9px 13px;background:#fff;border:1px solid #e4e4e7;border-radius:16px 16px 16px 4px;font:400 14px/1.5 Inter,system-ui,sans-serif;color:#18181b;box-shadow:0 1px 2px rgba(24,24,27,.04);animation:frm .22s ease both}' +
    '.tawk-max-container:has(.tawk-route-back):not(:has(.tawk-toolbar-title)):not(:has(.tawk-message-block)) .tawk-max-content>.tawk-router-view:not(:has(.fr-carry))::after{content:"";display:block!important;position:absolute;z-index:2;left:14px;top:78px;width:28px;height:28px;border-radius:50%;background:#fff url(' + ICON + ') center/60% no-repeat;box-shadow:0 0 0 1px #e4e4e7}' +
    '.tawk-toolbar .tawk-margin-auto-left{display:none!important}' +
    '.tawk-footer .tawk-chatinput-action-buttons,.tawk-footer .tawk-chatinput-button{display:none!important}' +
    '.tawk-footer .tawk-chatinput{padding:6px 6px 6px 14px!important;border-radius:14px!important}' +
    '.tawk-footer .tawk-chatinput-wrap{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px}' +
    '.tawk-footer .tawk-chatinput-editor{flex:1;margin:0!important;min-height:34px!important;height:34px;box-sizing:border-box!important;padding:6px 0!important;font-size:14.5px!important;line-height:1.45!important}' +
    '.fr-send{flex:none;display:grid;place-items:center;width:34px;height:34px;border:0;border-radius:10px;background:#F6921A;color:#111;cursor:pointer;padding:0;transition:transform .15s}.fr-send:hover{transform:translateY(-1px)}' +
    '.fr-note{margin:8px 0 0;text-align:center;font:400 12px/1.4 Inter,system-ui,sans-serif;color:#71717a}.fr-note a,.fr-more a{color:#b45309;text-decoration:underline;cursor:pointer}' +
    '.fr-more{margin:-2px 0 6px 46px;font:400 12.5px/1.4 Inter,system-ui,sans-serif}' +
    'html body .tawk-overlay,html body .tawk-router-view,html body .tawk-main-panel,html body .tawk-chat-panel.tawk-chat-panel.tawk-chat-panel.tawk-chat-panel{background:#f4f4f6!important}' +
    '.tawk-home-view,.tawk-home-view~.tawk-bottom-navbar{visibility:hidden!important}' +
    '.tawk-agent-chat-bubble{background:#fff!important;color:#18181b!important;border:1px solid #e4e4e7!important;border-radius:16px 16px 16px 4px!important;padding:9px 13px!important}.tawk-agent-chat-bubble *{color:#18181b!important}.tawk-agent-chat-bubble a{color:#b45309!important}' +
    '.tawk-visitor-chat-bubble{background:#F6921A!important;color:#111!important;border-radius:16px 16px 4px 16px!important;padding:9px 13px!important}.tawk-visitor-chat-bubble *{color:#111!important}' +
    '.tawk-chat-name-margin{font-size:12px!important;color:#71717a!important}' +
    '.tawk-message-profile .tawk-avatar-image{background:#fff url(' + ICON + ') center/60% no-repeat!important;border-radius:50%!important;box-shadow:0 0 0 1px #e4e4e7}.tawk-message-profile img{opacity:0!important}' +
    '.tawk-footer{background:#f4f4f6!important;box-shadow:none!important}.tawk-footer .tawk-chatinput{background:#fff!important;border-radius:14px!important;box-shadow:0 0 0 1px #e4e4e7,0 1px 2px rgba(24,24,27,.04)!important;padding:6px 10px!important}' +
    '.tawk-footer .tawk-chatinput.tawk-chatinput-focused{box-shadow:0 0 0 1px #F6921A,0 0 0 4px rgba(246,146,26,.16)!important}.tawk-chatinput-editor{background:transparent!important;font-size:14px!important;color:#18181b!important}.tawk-chatinput-editor::placeholder{color:#a1a1aa!important}' +
    'body,body *:not([class*="icon"]){font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif!important;-webkit-font-smoothing:antialiased}' +
    '.tawk-agent-chat-bubble,.tawk-visitor-chat-bubble{font-size:14px!important;line-height:1.5!important}.tawk-agent-chat-bubble{box-shadow:0 1px 2px rgba(24,24,27,.04)!important}.tawk-chat-name-margin{font-weight:500!important}' +
    '.tawk-message-block{animation:frm .22s ease both}@keyframes frm{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.tawk-message-block{animation:none}}' +
    '@media(hover:none) and (pointer:coarse){.tawk-footer .tawk-chatinput-editor{font-size:16px!important;line-height:1.35!important}}' +
    /* On a phone (fr-phone, set by the page) the chat fills the screen, so its bar is one line: back, a small mark, the
       name, End chat and a close, each 44px to tap. While typing (fr-kb) the email note goes and tawk.to's credit, which
       stays, shrinks, so the room above the box is messages. */
    '.fr-x{display:none}.fr-phone .tawk-toolbar{padding:4px 2px!important;min-height:52px;box-sizing:border-box}.fr-phone .tawk-toolbar:has(.fr-end){padding-right:142px!important}' +
    '.fr-phone .tawk-toolbar-nav:has(.tawk-route-back):not(:has(.tawk-toolbar-title))::after{display:none!important}.fr-phone .tawk-toolbar-nav:has(.tawk-route-back):not(:has(.tawk-toolbar-title))::before{grid-row:1/3;align-self:center}' +
    '.fr-phone .tawk-route-back{display:flex!important;align-items:center}.fr-phone .tawk-route-back:not(:has(.tawk-toolbar-title))::after{width:28px;height:28px;margin-left:0;background-size:17px}.fr-phone .tawk-route-back button{min-width:44px;min-height:44px}' +
    '.fr-phone .tawk-toolbar .fr-end{right:46px;height:44px;padding:0 10px;border:0;background:none;color:#b91c1c!important;font-size:14px}' +
    '.fr-phone .fr-x{display:grid;place-items:center;position:absolute;right:2px;top:50%;transform:translateY(-50%);width:44px;height:44px;border:0;border-radius:10px;background:none;cursor:pointer;padding:0;z-index:2}' +
    '.fr-phone .tawk-main-panel .tawk-chat-panel .tawk-chat-panel-inner{padding-bottom:8px!important}' +
    '.fr-phone.fr-kb .fr-note{display:none}.fr-phone.fr-kb .tawk-padding-small:has(a[href*="tawk.to"]){padding:0 0 2px!important;opacity:.55}' +
    '.fr-phone.fr-kb .tawk-padding-small:has(a[href*="tawk.to"]) *{font-size:10px!important;line-height:1.2!important;color:#a1a1aa!important}.fr-phone.fr-kb .tawk-padding-small:has(a[href*="tawk.to"]) img{width:10px!important;height:auto!important}';
  /* Under the history, what happens next, so the visitor is never left looking at silence. It is a note and not the
     team's own words: their first reply should come after the visitor's message, not before it. */
  /* The visitor's request to the team, sent once as their first message when the team chat is ready. A message box
     still holding it after a moment was not taken, so it is sent once more. */
  function kick(tx, w) {
    var k = ''; try { k = sessionStorage.getItem('fr-kick') || ''; } catch (e) {}
    if (!k || tx.__frKick) return; tx.__frKick = true;
    function send() {
      try { Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(tx, k); } catch (e) { tx.value = k; }
      tx.dispatchEvent(new w.Event('input', { bubbles: true }));
      var o = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true };
      tx.dispatchEvent(new w.KeyboardEvent('keydown', o)); tx.dispatchEvent(new w.KeyboardEvent('keypress', o));
    }
    setTimeout(function () {
      try { sessionStorage.removeItem('fr-kick'); } catch (e) {}
      send(); setTimeout(function () { if (tx.value === k) send(); }, 1500);
    }, 800);
  }
  function teamHello() {
    return teamStatus() === 'online' ? '<p class="fr-carry-note">Someone from the team will reply here shortly.</p>' : '';
  }
  /* Nobody is ever live here: the team answers on its Support desk, by email, so every way to a person is a message. */
  function teamStatus() { return 'offline'; }
  function skin(f) {
    var d; try { d = f.contentDocument; } catch (e) { return; }
    if (!d || !d.head || !d.body || d.getElementById('fr-skin')) return;
    var ln = d.createElement('link'); ln.rel = 'stylesheet'; ln.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; d.head.appendChild(ln);
    var st = d.createElement('style'); st.id = 'fr-skin'; st.textContent = SKIN; d.head.appendChild(st);
    /* The greeting in an empty chat is the home message set in Tawk, read from Tawk's own Home screen. */
    var busy = 0, greet = '', gs = d.createElement('style'); d.head.appendChild(gs);
    function name() {
      busy = 0;
      var ci = [].filter.call(d.querySelectorAll('.tawk-footer .tawk-chatinput'), function (x) { return x.offsetWidth; })[0], nt = d.querySelector('.fr-note');
      var wr = ci && ci.querySelector('.tawk-chatinput-wrap');
      var tx = wr && wr.querySelector('textarea'); if (tx && tx.placeholder !== 'Message the Finrock team…') tx.placeholder = 'Message the Finrock team…';
      if (tx) kick(tx, d.defaultView);
      if (wr && !wr.querySelector('.fr-send')) {
        var sb = d.createElement('button'); sb.type = 'button'; sb.className = 'fr-send'; sb.setAttribute('aria-label', 'Send');
        sb.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        sb.addEventListener('click', function () { var ta = wr.querySelector('textarea'); if (!ta || !ta.value.trim()) { if (ta) ta.focus({ preventScroll: true }); return; } ta.focus({ preventScroll: true }); var w = d.defaultView, o = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }; ta.dispatchEvent(new w.KeyboardEvent('keydown', o)); ta.dispatchEvent(new w.KeyboardEvent('keypress', o)); });
        wr.appendChild(sb);
      }
      if (ci && (!nt || nt.previousSibling !== ci)) { if (!nt) { nt = d.createElement('p'); nt.className = 'fr-note'; nt.innerHTML = 'Prefer email? <a class="fr-sup" href="#">Contact support</a>'; } ci.parentNode.insertBefore(nt, ci.nextSibling); }
      var oldMore = d.querySelector('.fr-more'); if (oldMore) oldMore.parentNode.removeChild(oldMore);
      /* What the visitor asked the assistant comes with them, above the live chat, so it reads as one conversation. */
      var carry = []; try { carry = AI ? JSON.parse(sessionStorage.getItem('fr-carry') || '[]') : []; } catch (e) {}
      if (carry.length) {
        /* Tawk keeps a panel parked below its window, laid out at full width and out of sight, so a place counts only
           when it is on screen. A fresh visitor's empty chat is the view that holds Tawk's Home, which is folded away. */
        var shown = function (x) { var o = x.closest('.tawk-overlay'); return x.offsetWidth && (!o || o.getBoundingClientRect().top < d.defaultView.innerHeight); };
        var box = [].filter.call(d.querySelectorAll('.tawk-chat-message-container'), shown)[0]
          || [].filter.call(d.querySelectorAll('.tawk-max-content>.tawk-router-view'), function (x) { var mp = x.querySelector('.tawk-main-panel'); return shown(x) && (!mp || !mp.offsetHeight); })[0];
        [].forEach.call(d.querySelectorAll('.fr-carry'), function (x) { if (!box || x.parentNode !== box) x.parentNode.removeChild(x); });
        if (box && !box.querySelector(':scope > .fr-carry')) {
          var cv = d.createElement('div'); cv.className = 'fr-carry';
          cv.innerHTML = '<p class="fr-carry-lbl">Your conversation with the assistant</p>' + carry.map(function (m) {
            return '<div class="fr-carry-m ' + (m.role === 'user' ? 'u' : 'b') + '">' + (m.html != null ? m.html : m.role === 'user' ? txt(m.content) : fmt(m.content)) + '</div>';
          }).join('') + '<p class="fr-carry-sep"><span>You’re through to the Finrock team</span></p>' + teamHello();
          box.insertBefore(cv, box.firstChild);
          /* In the empty chat the history scrolls in its own area, opened at its end, and Tawk's window is put back
             to its top so its header with End chat stays in sight. */
          if (box.classList.contains('tawk-router-view')) { cv.scrollTop = cv.scrollHeight; var mc = box.closest('.tawk-max-container'); if (mc) mc.scrollTop = 0; }
        }
      }
      /* Tawk's own menu, which held End chat, is hidden, so the chat carries its own End chat beside the title. */
      var bar = [].filter.call(d.querySelectorAll('.tawk-toolbar'), function (x) { return x.offsetWidth; })[0];
      if (bar && !bar.querySelector('.fr-end')) {
        var eb = d.createElement('button'); eb.type = 'button'; eb.className = 'fr-end'; eb.textContent = 'End chat';
        eb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); endLive(); });
        bar.appendChild(eb);
        var xb = d.createElement('button'); xb.type = 'button'; xb.className = 'fr-x'; xb.setAttribute('aria-label', 'Close');
        xb.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
        xb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeLive(); });
        bar.appendChild(xb);
      }
      var hm = d.querySelectorAll('.tawk-home-view .tawk-header-text'), g = 'You’re through to the Finrock team. Send your message and we’ll reply here';
      if (g && g !== greet) { greet = g; gs.textContent = '.tawk-max-container:has(.tawk-route-back):not(:has(.tawk-toolbar-title)):not(:has(.tawk-message-block)) .tawk-max-content>.tawk-router-view:not(:has(.fr-carry))::before{content:' + JSON.stringify('Hi! ' + g) + '!important}'; } var w = d.createTreeWalker(d.body, 4, null), n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue && n.nodeValue.trim();
        if (v === 'Customer Support') n.nodeValue = 'Finrock team';
        else if (v === 'New messages' && n.parentElement && !n.parentElement.style.fontSize) n.parentElement.style.cssText += ';background:#f4f4f6;color:#71717a;font-size:12px;padding:0 0 0 8px';
      }
    }
    name(); f.__frName = function () { if (!busy) name(); };
    d.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.fr-sup')) { e.preventDefault(); e.stopPropagation(); f.style.setProperty('visibility', 'hidden', 'important'); showPanel(); if (panel && panel.__support) panel.__support('home'); if (T && T.minimize) T.minimize(); return; }
      var b = e.target.closest && e.target.closest('.tawk-route-back button, .tawk-route-back');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      f.style.setProperty('visibility', 'hidden', 'important'); showPanel(); if (T && T.minimize) T.minimize();
    }, true);
    try { new MutationObserver(function () { if (!busy) busy = setTimeout(name, 60); }).observe(d.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  var endAtTawk = false, swapReady = 0, swapping = false, fitting = 0, wantChat = false, homeTicks = 0, clickAt = 0, chatAt = 0, wantAt = 0, closedAt = 0, endedAt = 0;
  /* On a phone the chat fills the screen, and the screen is the visual viewport: a keyboard shrinks only that, leaving
     the page and anything fixed to its bottom full height behind the keys, and the browser pans to the focused box. So
     the chat is laid over exactly what is seen, read from window.visualViewport at most once a frame. */
  var VV = window.visualViewport, vvTop = 0, vvH = 0, kbOn = false, vvAsk = 0;
  function vvRead() {
    vvAsk = 0;
    var t = 0, h = 0, kb = false;
    if (VV && window.innerWidth < 760 && VV.scale < 1.05) { t = Math.round(VV.offsetTop); h = Math.round(VV.height); kb = document.documentElement.clientHeight - VV.height > 120; }
    if (t === vvTop && h === vvH && kb === kbOn) return;
    vvTop = t; vvH = h; kbOn = kb;
    if (h) { root.style.setProperty('--fr-vt', t + 'px'); root.style.setProperty('--fr-vh', h + 'px'); }
    else { root.style.removeProperty('--fr-vt'); root.style.removeProperty('--fr-vh'); }
    root.classList.toggle('fr-kb', kb);
    fit();
  }
  function vvLater() { if (!vvAsk) vvAsk = requestAnimationFrame(vvRead); }
  if (VV) { VV.addEventListener('resize', vvLater); VV.addEventListener('scroll', vvLater); }
  window.addEventListener('resize', vvLater); vvLater();
  /* A chat filling a phone's screen holds the page still behind it, so a swipe that reaches the end of the messages
     does not scroll the site; the page comes back where it was when the chat closes. */
  var lockY = null;
  function lockSync() {
    var want = window.innerWidth < 760 && root.classList.contains('chat-open');
    if (want === (lockY !== null) || !document.body) return;
    var b = document.body.style;
    if (want) { lockY = window.scrollY; b.position = 'fixed'; b.top = -lockY + 'px'; b.left = '0'; b.right = '0'; b.width = '100%'; return; }
    var y = lockY; lockY = null; b.position = b.top = b.left = b.right = b.width = '';
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); }
  }
  try { new MutationObserver(lockSync).observe(root, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  window.addEventListener('resize', lockSync);
  /* A frame made shorter keeps its scroll position, which leaves the newest message under the keyboard with Tawk's
     jump-to-latest arrow over it; this is the message list, so one that was at its end can be kept there. */
  function endOf(d) {
    var m = d.querySelectorAll('.tawk-message-block'), e = m.length ? m[m.length - 1] : d.querySelector('.tawk-chat-message-container');
    for (; e && e !== d.body; e = e.parentElement) { var o = d.defaultView.getComputedStyle(e).overflowY; if (o === 'auto' || o === 'scroll') return e; }
    return null;
  }
  function fit() {
    if (!root.classList.contains('chat-open') || (panelOpen() && !swapping)) return;
    var vh = window.innerHeight, wide = window.innerWidth >= 760;
    [].slice.call(document.querySelectorAll('iframe[title="Chat widget"]')).forEach(function (f) {
      var r = f.getBoundingClientRect(); if (!r.width || !r.height) return;
      if (r.width <= 100 && r.height <= 100) { f.classList.add('fr-tawk-min'); return; }
      f.classList.remove('fr-tawk-min');
      if (r.height <= 200) return;
      skin(f); if (f.__frName && ((fit.n = (fit.n || 0) + 1) % 6 === 0)) f.__frName();
      /* The window sits exactly where the panel was, so the two read as one widget. */
      var P = function (k, v) { if (f.style.getPropertyValue(k) !== v) f.style.setProperty(k, v, 'important'); };
      var room = wide ? 84 : 74, side = wide ? 18 : 14, h = Math.max(240, Math.min(640, vh - room - (wide ? 20 : 16)));
      /* On a phone the window fills what is seen, edge to edge, with the keyboard up or down. */
      if (!wide) h = vvH || window.innerHeight;
      var sc = null, atEnd = false;
      if (f.style.getPropertyValue('height') !== h + 'px') { try { sc = endOf(f.contentDocument); } catch (e) {} atEnd = !!sc && sc.scrollHeight - sc.scrollTop - sc.clientHeight < 80; }
      P('height', h + 'px'); P('max-height', h + 'px'); P('min-height', '0px');
      if (wide) { P('top', 'auto'); P('bottom', room + 'px'); P('right', side + 'px'); P('left', 'auto'); P('width', '384px'); P('min-width', '0px'); P('max-width', 'calc(100vw - 36px)'); }
      /* A frame given width:auto falls back to the browser's narrow default, so on a phone it is told the screen's width. */
      else { P('top', vvTop + 'px'); P('bottom', 'auto'); P('right', '0px'); P('left', '0px'); P('width', document.documentElement.clientWidth + 'px'); P('min-width', '0px'); P('max-width', 'none'); }
      if (atEnd) requestAnimationFrame(function () { sc.scrollTop = sc.scrollHeight; });
      /* The frame's own page cannot tell a phone from the desktop window, both narrow, so it is told. */
      try { var de = f.contentDocument.documentElement; if (de.classList.contains('fr-phone') === wide) de.classList.toggle('fr-phone', !wide); if (de.classList.contains('fr-kb') !== (!wide && kbOn)) de.classList.toggle('fr-kb', !wide && kbOn); } catch (e) {}
      /* Hidden until Tawk has drawn the chat, so reopening never shows an empty window. */
      if (!swapping && f.style.getPropertyValue('visibility') === 'hidden') { var dd; try { dd = f.contentDocument; } catch (e) {} var rb = dd && dd.querySelector('.tawk-route-back'); if (!dd || (rb && rb.offsetWidth) || Date.now() - clickAt2 > 2500) f.style.setProperty('visibility', 'visible', 'important'); }
      P('border-radius', wide ? '18px' : '0px'); P('box-shadow', wide ? '0 16px 48px rgba(0,0,0,.24)' : 'none');
      /* Tawk's own Home screen repeats our panel. Coming from Start conversation it is skipped; going back to it shows the panel. */
      var d; try { d = f.contentDocument; } catch (e) { return; }
      if (!d) return;
      var on = function (q) { var e = d.querySelector(q); return !!(e && e.offsetWidth); };
      var now = Date.now();
      /* A back arrow means a chat or Tawk's list of past chats is showing, not its Home. */
      if (on('.tawk-chat-view') || on('.tawk-route-back')) {
        /* The chat is drawn: it is given a moment to settle, dressed, and then the panel and the window cross-fade, so the
           visitor sees one window change rather than two swap. */
        if (swapping) {
          if (!swapReady) swapReady = now;
          if (now - swapReady < 150) return;
          swapping = false; swapReady = 0; if (f.__frName) f.__frName();
          /* The panel sits above Tawk's window, so the window settles unseen beneath it and the panel fades away from on
             top. Its opening animation holds its opacity, so that is lifted first. */
          f.style.setProperty('visibility', 'visible', 'important');
          if (panel) { panel.style.animation = 'none'; void panel.offsetWidth; panel.style.transition = 'opacity .24s ease'; panel.style.opacity = '0'; }
          setTimeout(function () { hidePanel(true); if (panel) { panel.style.transition = ''; panel.style.opacity = ''; panel.style.animation = ''; } }, 260);
        }
        wantChat = false; wantAt = 0; homeTicks = 0; chatAt = now; return;
      }
      if (!on('.tawk-home-view')) { homeTicks = 0; return; }
      if (wantChat) {
        /* After a chat has ended Tawk's Home has no chat card, so its Start New Chat is pressed; failing that, its Messages tab. */
        var c = d.querySelector('.tawk-home-card-chat') || [].filter.call(d.querySelectorAll('button'), function (x) { return /start new chat/i.test(x.textContent); })[0], nav = d.querySelector('.tawk-bottom-navbar');
        if (!c && nav && nav.lastElementChild) c = nav.lastElementChild.querySelector('button,[role="button"]') || nav.lastElementChild;
        if (!wantAt) wantAt = now; else if (now - wantAt > 5000) { wantChat = false; wantAt = 0; return; }
        if (c && now - clickAt > 1500) { clickAt = now; c.click(); }
        return;
      }
      /* Tawk shows Home for a moment while it changes screens, so it has to stay there before it counts as going back. */
      if (++homeTicks >= 2 && now - chatAt > 600) { homeTicks = 0; showPanel(); if (T && T.minimize) T.minimize(); }
    });
  }
  /* A chat left open carries on to the next page of the visit: the visitor asked for it once already. */
  function keep(on) { try { if (on) sessionStorage.setItem('fr-chat-on', '1'); else sessionStorage.removeItem('fr-chat-on'); } catch (e) {} }
  function opened() { keep(true); if (AI) try { sessionStorage.setItem('fr-live', '1'); } catch (e) {} root.classList.add('chat-open'); btn.classList.remove('new'); btn.setAttribute('aria-label', 'Close chat'); fit(); if (!fitting) fitting = setInterval(fit, 50); }
  function closed() { keep(false); try { sessionStorage.removeItem('fr-live'); } catch (e) {} closedAt = Date.now(); if (!panelOpen()) { root.classList.remove('chat-open'); btn.setAttribute('aria-label', 'Ask Finrock'); } if (fitting) { clearInterval(fitting); fitting = 0; } }
  /* Asked to open a chat with the team, the assistant's own panel is opened: that is where a message is left. */
  function load(open) { if (open && AI && !panelOpen()) showPanel(); }
  function allowed() { try { var c = JSON.parse(localStorage.getItem('fr-consent') || 'null'); return !!(c && (c.analytics || c.ads || c.all)); } catch (e) { return false; } }
  var again = false; try { again = sessionStorage.getItem('fr-chat-on') === '1'; } catch (e) {}
  /* Our own assistant needs nothing loaded: a conversation open on the last page is shown again as it was. */
  var liveOn = false; try { liveOn = sessionStorage.getItem('fr-live') === '1'; } catch (e) {}
  /* A team chat that went quiet on an earlier page is not opened again; idleCheck ends it at Tawk. */
  if (idleFor('fr-team-at') > IDLE) liveOn = false;
  if (AI && liveOn) { wantChat = true; load(true); }
  else if (AI) { if (again) { var reopen = function () { showPanel(); panel.__chat(false); }; if (document.body) reopen(); else document.addEventListener('DOMContentLoaded', reopen); } }
  else if (again) { wantChat = true; load(true); } else if (allowed()) load(false);
  window.addEventListener('fr-consent', function () { if (!AI && allowed()) load(false); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-chat]'); if (!b) return; e.preventDefault();
    if (b === btn) { if (panelOpen()) hidePanel(false); else if (root.classList.contains('chat-open')) { if (T && T.minimize) T.minimize(); } else { showPanel.anim = true; showPanel(); } return; }
    if (AI && !b.hasAttribute('data-live')) { if (!panelOpen()) showPanel(); panel.__chat(true); return; }
    goLive();
  });
  /* The panel stays on top until Tawk has drawn the chat underneath it, then the two swap in one frame. */
  /* The last real question the visitor asked: a greeting, thanks or one-word reply says nothing the team can start from. */
  function realQuestion() { return realQuestions()[0] || ''; }
  /* Every real question the visitor asked, newest first. */
  function realQuestions() {
    var SMALL = /^\s*(hi+|hiya|hello+|hey+|yo|hola|good (morning|afternoon|evening)|thanks?( you)?|thank u|ty|cheers|ok(ay)?|k|yes|yeah|yep|no|nope|cool|great|sure|test(ing)?|\?+)\s*[!.?]*\s*$/i, out = [];
    for (var i = msgs.length - 1; i >= 0; i--) { var c = String(msgs[i].content).trim(); if (msgs[i].role === 'user' && c.length > 3 && !SMALL.test(c) && out.indexOf(c) < 0) out.push(c); }
    return out;
  }
  /* Tawk's count of messages the visitor has not read: its badge, or the title it gives the page. */
  function tawkUnread() {
    var m = /(\d+)\s+new message/i.exec(document.title), n = m ? +m[1] : 0;
    [].forEach.call(document.querySelectorAll('iframe[title="Chat widget"]'), function (f) {
      try { var b = f.contentDocument && f.contentDocument.querySelector('[class*=unread], [class*=badge]'), v = b ? parseInt(b.textContent, 10) : 0; if (v > n) n = v; } catch (e) {}
    });
    return n;
  }
  /* Every way to the team is a message left in the assistant's panel. */
  function goLive() { if (!panelOpen()) showPanel(); if (panel && panel.__chat) panel.__chat(true); }
  /* The clock both chats close by. The team's chat is ended at Tawk too, on screen or not, so the team is not left
     with a conversation nobody is in. */
  function idleCheck() {
    if (AI && msgs.length && idleFor('fr-ai-at') > IDLE) { if (panel) panel.__idle(); else { msgs = []; save(); } try { sessionStorage.removeItem('fr-ai-at'); } catch (e) {} }
    if (idleFor('fr-team-at') > IDLE) {
      if (root.classList.contains('chat-open') && !panelOpen()) endLive();
      else { try { sessionStorage.removeItem('fr-team-at'); sessionStorage.removeItem('fr-live'); } catch (e) {} endAtTawk = true; if (T && T.endChat && tawkAt) { endAtTawk = false; try { T.endChat(); } catch (e) {} } else if (!loaded) load(false); }
    }
  }
  setInterval(idleCheck, 15000); idleCheck();
})();

/* Films marked data-lazy load and play only when scrolled into view, and pause when out of it. */
(function () {
  var vids = document.querySelectorAll('video[data-lazy]'); if (!vids.length) return;
  // Somebody who asked for less motion sees the cover and nothing moves.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { v.setAttribute('controls', ''); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () { v.setAttribute('controls', ''); }); } else v.pause(); }); }, { threshold: 0.35 });
  vids.forEach(function (v) { io.observe(v); });
})();

// The menu marks the page you are on, and counts the days to the next tax
// return's deadline, 31 January.
(function () {
  var here = location.pathname.replace(/index\.html$/, '');
  document.querySelectorAll('.sheet .mnu a').forEach(function (a) {
    var to = new URL(a.getAttribute('href'), location.href).pathname.replace(/index\.html$/, '');
    if (to === here) a.setAttribute('aria-current', 'page');
  });
  // The countdown is worked out from today's date, and its row stays hidden
  // unless that worked: no script, no number, no row.
  var d = document.querySelector('[data-days-to-return]'); if (!d) return;
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var due = new Date(now.getFullYear(), 0, 31); if (due < today) due = new Date(now.getFullYear() + 1, 0, 31);
  var n = Math.round((due - today) / 864e5);
  if (!(n >= 0 && n <= 366)) return;
  d.textContent = n === 0 ? 'Today' : n + (n === 1 ? ' day' : ' days');
  var row = d.closest('.tk'); if (row) row.hidden = false;
})();

// On a phone the tour is a pinned card that carries the step on show: its
// number, heading and opening words at the head of the card, over the phone,
// and a bar for each of the five. A step with a long paragraph gives its first
// sentences, as many as the card has room for; the whole of it is in the page.
// The step follows the page's own scroll and never holds it: a bar goes to its
// step when tapped, and Skip goes to whatever follows the tour.
// The small proof chips that float at a phone's edge, as on the home hero: one
// or two per step, written "First line · second line" and split with | between
// them. The old ones leave as the new ones arrive.
function frChips(host, spec, icon, c) {
  if (!host) return;
  [].forEach.call(host.querySelectorAll('.tchip'), function (o) { o.classList.remove('in'); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 320); });
  if (!spec) return;
  spec.split('|').forEach(function (t, k) {
    // "…@56" sets how far down the phone this chip stands, in per cent, where the usual place would sit on the screen's main figure.
    var at = t.match(/@(\d+)$/); if (at) t = t.slice(0, at.index);
    var i = t.lastIndexOf(' · '), a, b, el = document.createElement('div');
    if (i > 0) { a = t.slice(0, i); b = t.slice(i + 3); }
    else { var w = t.split(' '), h = 1, best = 1e9; for (var j = 1; j < w.length; j++) { var d = Math.abs(w.slice(0, j).join(' ').length - w.slice(j).join(' ').length); if (d < best) { best = d; h = j; } } a = w.slice(0, h).join(' '); b = w.slice(h).join(' '); }
    el.className = 'chip tchip ' + (k ? 'b' : 'a') + (i > 0 ? '' : ' one'); el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--c', c); if (at) el.style.top = at[1] + '%';
    el.innerHTML = '<i class="ic">' + (icon || '') + '</i><span><b></b><small></small></span>';
    el.querySelector('b').textContent = a; el.querySelector('small').textContent = b;
    host.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
  });
}
// A phone answers a change of step with a small hop, leaning the other way each time.
function frHop(ph, i) {
  if (!ph) return;
  ph.style.setProperty('--rot', (i % 2 ? .9 : -.9) + 'deg');
  ph.classList.remove('hop'); void ph.offsetWidth; ph.classList.add('hop');
}

// Any block built as a tour (.tour holding .stage and .steps) is run by this
// one script: the home page's five screens and My Life's eight areas alike.
[].forEach.call(document.querySelectorAll('.tour'), function (tour) {
  var stage = tour.querySelector('.stage');
  var steps = tour.querySelectorAll('.steps .step');
  if (!stage || !steps.length) return;
  var phone = matchMedia('(max-width:759px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  var pin = document.documentElement.classList.contains('pin');
  var pinned = function () { return pin && phone.matches; };
  var shots = stage.querySelectorAll('.screen img');
  var top = document.createElement('div'); top.className = 'thead';
  var bars = document.createElement('div'); bars.className = 'bars';
  var cap = document.createElement('div'); cap.className = 'cap'; cap.setAttribute('aria-hidden', 'true');
  var go = function (y) { scrollTo({ top: Math.round(y), behavior: calm.matches ? 'auto' : 'smooth' }); };
  var start = function () { return tour.getBoundingClientRect().top + scrollY - 60; };
  steps.forEach(function (s, j) {
    var b = document.createElement('button'), n = s.querySelector('.n');
    var h = s.querySelector('h3');
    b.type = 'button'; b.setAttribute('aria-label', (n ? n.textContent : 'Step ' + (j + 1)) + (h ? ', ' + h.textContent : ''));
    b.addEventListener('click', function () { go(start() + j * steps[0].offsetHeight); });
    bars.appendChild(b);
  });
  var skip = document.createElement('button'); skip.type = 'button'; skip.className = 'tskip'; skip.textContent = 'Skip';
  skip.setAttribute('aria-label', 'Skip the tour');
  skip.addEventListener('click', function () {
    var sec = tour.closest('section'), next = sec && sec.nextElementSibling;
    go(next ? next.getBoundingClientRect().top + scrollY - 60 : start() + tour.offsetHeight);
  });
  top.appendChild(bars); top.appendChild(skip);
  stage.insertBefore(cap, stage.firstChild); stage.insertBefore(top, cap);
  // The card now holds buttons, so it is the picture inside it that is kept from a screen reader, not the card.
  var syncAria = function () {
    var ph = stage.querySelector('.phone');
    if (pinned()) { stage.removeAttribute('aria-hidden'); if (ph) ph.setAttribute('aria-hidden', 'true'); }
    else { stage.setAttribute('aria-hidden', 'true'); if (ph) ph.removeAttribute('aria-hidden'); }
  };
  function lead(p) {
    // Sentences, cut after their full stop where a capital letter follows.
    var raw = p.innerHTML.split(/([.!?])\s+(?=[A-Z])/), parts = [], out = '', len = 0, t = document.createElement('i');
    for (var r = 0; r < raw.length; r += 2) parts.push(raw[r] + (raw[r + 1] || ''));
    for (var k = 0; k < parts.length; k++) {
      t.innerHTML = parts[k]; var l = t.textContent.length;
      if (k && len + l > 170) break;
      out += (k ? ' ' : '') + parts[k]; len += l + 1;
    }
    return out;
  }
  function fill(i) {
    var s = steps[i], n = s.querySelector('.n'), h = s.querySelector('h3'), p = s.querySelector('h3 + p');
    var si = s.querySelector('.si');
    cap.innerHTML = (si ? '<div class="chd"><i class="ic">' + si.innerHTML + '</i>' + (n ? '<p class="n">' + n.innerHTML + '</p>' : '') + '</div>' : n ? '<p class="n">' + n.innerHTML + '</p>' : '') + (h ? '<h3>' + h.innerHTML + '</h3>' : '') + (p ? '<p>' + lead(p) + '</p>' : '');
  }
  // A step may carry a colour of its own (data-c) and proof chips (data-chips):
  // the card's light and the bars take the colour, the chips float at the phone's edge.
  var hued = !!steps[0].dataset.c, phoneEl = stage.querySelector('.phone');
  if (hued) tour.classList.add('hued');
  function dress(i, first) {
    if (!hued) return;
    var s = steps[i], c = s.dataset.c, si = s.querySelector('.si');
    tour.style.setProperty('--tc', 'rgb(' + c + ')'); tour.style.setProperty('--c', c);
    frChips(phoneEl, s.dataset.chips, si ? si.innerHTML : '', c);
    if (!first && !calm.matches) frHop(phoneEl, i);
  }
  var shown = 0, t1; fill(0); dress(0, true);
  function show(i) {
    if (i === shown) return;
    cap.style.setProperty('--d', i > shown ? 1 : -1);
    shown = i; dress(i);
    steps.forEach(function (x, j) { x.classList.toggle('on', j === i); });
    shots.forEach(function (x, j) { x.classList.toggle('on', j === i); x.classList.toggle('up', j < i); });
    cap.classList.remove('pre'); cap.classList.add('out');
    clearTimeout(t1);
    t1 = setTimeout(function () {
      fill(shown); cap.classList.remove('out'); cap.classList.add('pre');
      void cap.offsetWidth; cap.classList.remove('pre');
    }, 180);
  }
  // The bars follow the scroll: the ones passed are full, the next fills as
  // the scroll walks toward it, and the step changes when it is half way.
  var tick = 0;
  function follow() {
    tick = 0;
    if (!pinned()) return;
    var h = steps[0].offsetHeight; if (!h) return;
    var p = (60 - tour.getBoundingClientRect().top) / h;
    [].forEach.call(bars.children, function (b, j) { b.style.setProperty('--f', Math.max(0, Math.min(1, p - j + 1)).toFixed(3)); });
    show(Math.max(0, Math.min(steps.length - 1, Math.round(p))));
  }
  addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(follow); }, { passive: true });
  addEventListener('resize', function () { syncAria(); follow(); });
  syncAria(); follow();
  // Beside the words on a wider screen, the phone shows the step that is passing the middle of the screen.
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || pinned()) return;
        var i = [].indexOf.call(steps, e.target);
        steps.forEach(function (x, j) { x.classList.toggle('on', j === i); });
        shots.forEach(function (x, j) { x.classList.toggle('on', j === i); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (el) { so.observe(el); });
  }
});

// My Life's Plus switch on its plan card: the card shows Free or Plus.
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.plus-sw');
  if (!b) return;
  var on = b.getAttribute('aria-checked') !== 'true';
  b.setAttribute('aria-checked', on);
  var card = b.closest('.plan');
  if (card) card.setAttribute('data-plus', on ? '1' : '0');
});

// What you'd pay: somebody picks what they have and reads one total a month. No price is written here. Each figure is
// read from the builder's own data-plan-price elements (#wyp-prices), which hold the fallback and are given the live
// list's prices by plans.js with every other price on the page, so the total is always the sum of what the page shows. A company beside a trade is the live list's
// combined plan, and each further company is another company at its own price.
(function () {
  var box = document.getElementById('builder'); if (!box) return;
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st = { kind: '', also: false, life: false, trade: false, ltd: false, plus: false, over: false, n: 1, vat: false, pay: 0, payrun: false, cis: 0 }, shown = null, raf = 0, drawn = '', seen = null;
  var $ = function (id) { return document.getElementById(id); };
  var totalEl = $('wyp-total'), rowsEl = $('wyp-rows'), incEl = $('wyp-inc'), src = $('wyp-prices') || document, go = $('wyp-go'), fine = $('wyp-fine'), mix = $('wyp-mix'), say = $('wyp-say'), per = $('wyp-per'), nEl = $('wyp-n'), out = box.querySelector('.wyp-out'), kEl = box.querySelector('.wyp-k');
  // A plan's price in pence, from the page. Null when the page does not hold it, and then no total is shown.
  function P(id) {
    var els = src.querySelectorAll('[data-plan-price="' + id + '"]');
    for (var i = 0; i < els.length; i++) {
      var m = /(\d+(?:[.,]\d+)?)/.exec(els[i].textContent.replace(/,(?=\d{3})/g, ''));
      if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 100);
    }
    return null;
  }
  function fmt(minor) { var v = minor / 100; return '£' + (Math.round(v) === v ? v : v.toFixed(2)); }
  function trial() { var t = src.querySelector('[data-plan-trial]'); return t ? t.textContent : ''; }
  // What each choice includes, as the plan cards listed it. 'h' is the small label, 'a' a line Plus would add.
  var FREE = ['1 bank account connected', 'Bills, subscriptions and price rises', 'Renewals and reminders: MOT, insurance, road tax', 'Documents vault, and 10 AI questions a month'];
  var PLUS = ['Every bank account and card', 'Ask Finrock without a limit', 'AI sorting', 'Receipts and documents read for you', 'Net worth', 'Tax view for PAYE, savings and dividends'];
  var TRADE = ['Self Assessment prepared, property pages included', 'Every trade and every property, one plan', 'Invoices, mileage, receipts'];
  var LTD = ['Accounts, CT600 and confirmation statement prepared', 'Payroll prepared, dividends, director’s loan', 'VAT return prepared'];
  function includes(acc) {
    var out = [], add = function (list, k) { list.forEach(function (x) { out.push([x, k || '']); }); };
    if (st.life) {
      if (st.plus) { add(['Everything in Free']); add(PLUS); } else { add(FREE); out.push(['Plus adds', 'h']); add(PLUS, 'a'); }
      return out;
    }
    if (acc) add([(st.ltd && !st.trade ? 'Year end checked' : 'Checked') + ' and filed by a qualified accountant where the rules allow']);
    if (st.ltd) add(LTD);
    if (st.trade) { add(TRADE); if (st.over) add([st.ltd ? 'Quarterly updates prepared' : 'Quarterly updates and VAT return prepared']); }
    if (st.ltd && !st.trade) add(['Your own My Life and Self Assessment for salary and dividends']);
    return out;
  }
  // One kind is chosen, or none yet. A company may also have the person's own trade or lets beside it.
  function sync() { st.life = st.kind === 'life'; st.ltd = st.kind === 'ltd'; st.trade = st.kind === 'trade' || (st.ltd && st.also); }
  function work() {
    if (!st.kind) {
      // Nothing tapped yet: no total and no guess. The cards above say where each kind starts; the prices are still
      // read, so a page that cannot read them shows nothing rather than an empty card.
      var a = P('individual'), b = P('sole_trader'), c = P('company_own'); if (a === null || b === null || c === null) return null;
      return { empty: true, total: null, rows: [], inc: [], plan: '', acc: null };
    }
    var acc = !root.classList.contains('acc-off'), trade = st.over ? 'self_employed' : 'sole_trader', tname = 'Sole trader & Landlord' + (st.over ? ' · MTD' : '');
    var rows = [], total, plan = '', own, ours, co = P('company_own'), coA = P('company_ours'), n = st.n;
    if (st.life) {
      total = st.plus ? P('individual') : 0; plan = st.plus ? 'individual' : '';
      // Free's line is what Plus would add, and Plus's lines are the free app and what it adds: the total is never said twice.
      var plus = P('individual'); if (plus === null) return null;
      if (st.plus) rows.push(['My Life', 'Free'], ['Plus', '+' + fmt(plus)]); else rows.push(['Every account, with Plus', '+' + fmt(plus)]);
      return { total: total, rows: rows, plan: plan, acc: null, inc: includes(false) };
    }
    if (st.ltd && st.trade) {
      own = P('company_own_and_' + trade); ours = P('company_ours_and_' + trade + '_filed'); var t = P(trade);
      if (own === null || ours === null || co === null || coA === null || t === null) return null;
      rows.push(['Limited company' + (n > 1 ? ' × ' + n : ''), fmt(co * n)], [tname, fmt(t)], ['Together, you save', '−' + fmt(co + t - own), 'save']);
      own += (n - 1) * co; ours += (n - 1) * coA; plan = 'company_own_and_' + trade;
    } else if (st.ltd) {
      if (co === null || coA === null) return null;
      own = co * n; ours = coA * n; plan = 'company_own';
      rows.push(['Limited company' + (n > 1 ? ' × ' + n : ''), fmt(own)]);
    } else {
      own = P(trade); ours = P(trade + '_filed'); plan = trade;
      if (own === null || ours === null) return null;
      rows.push([tname, fmt(own)]);
    }
    if (acc) rows.push(['Our accountant checks and files', '+' + fmt(ours - own)]);
    // The extras, from the one table plans.js keeps. Each is offered to the plans the comparison gives it to, and
    // payroll costs nothing while the person runs it themselves.
    var X = window.frExtras || {}, can = extras(), extra = 0, count = 0, add = function (label, minor) { extra += minor; count++; rows.push([label, '+' + fmt(minor)]); };
    if (can.vat && st.vat && X.vat) add('VAT returns filed by our accountant', X.vat);
    if (can.payroll && st.pay && st.payrun && X.payroll_person) add('Payroll, ' + st.pay + (st.pay === 1 ? ' person' : ' people'), st.pay * X.payroll_person);
    if (can.cis && st.cis && X.cis) add('CIS, ' + st.cis + (st.cis === 1 ? ' subcontractor' : ' subcontractors'), X.cis + Math.max(0, st.cis - (X.cis_included || 0)) * (X.cis_each || 0));
    rows.push(['My Life Plus', 'Included', 'inc']);
    return { total: (acc ? ours : own) + extra, rows: rows, plan: plan, acc: acc, inc: includes(acc), extra: extra, added: count, x: [st.vat, st.pay, st.payrun, st.cis] };
  }
  // Which extras the chosen plan can take: VAT filing inside MTD or for a company; payroll and CIS for any business.
  function extras() { var biz = !!st.kind && !st.life; return { vat: biz && (st.ltd || (st.trade && st.over)), payroll: biz, cis: biz }; }
  function count(to) {
    cancelAnimationFrame(raf);
    if (calm || shown === null || shown === to || !to) { shown = to; totalEl.textContent = to ? fmt(to) : 'Free'; return; }
    var from = shown, t0 = 0; shown = to;
    totalEl.parentNode.classList.remove('bump'); void totalEl.parentNode.offsetWidth; totalEl.parentNode.classList.add('bump');
    var step = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - k, 3);
      totalEl.textContent = k < 1 ? '£' + ((from + (to - from) * e) / 100).toFixed(2) : fmt(to);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function draw() {
    sync();
    [].forEach.call(box.querySelectorAll('.wyp-t'), function (b) { var on = b.getAttribute('data-w') === st.kind; b.setAttribute('aria-checked', on); b.tabIndex = on || !st.kind ? 0 : -1; });
    $('wyp-also').setAttribute('aria-checked', st.also);
    [].forEach.call(box.querySelectorAll('.wyp-q'), function (q) { q.hidden = !st[q.getAttribute('data-for')]; });
    [].forEach.call(box.querySelectorAll('[data-plus]'), function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-plus') === '1') === st.plus); });
    [].forEach.call(box.querySelectorAll('[data-over]'), function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-over') === '1') === st.over); });
    box.setAttribute('data-life', st.life ? '1' : '0');
    box.querySelector('.wyp-acc').hidden = st.life || !st.kind;
    nEl.textContent = st.n; box.querySelector('[data-step="-1"]').disabled = st.n <= 1; box.querySelector('[data-step="1"]').disabled = st.n >= 9;
    var can = extras(), xd = $('wyp-x'); xd.hidden = st.life || !st.kind;
    [].forEach.call(xd.querySelectorAll('.wyp-xr'), function (x) { x.hidden = !can[x.getAttribute('data-x')]; });
    $('wyp-vat').setAttribute('aria-checked', st.vat);
    $('wyp-pay').textContent = st.pay; $('wyp-cis').textContent = st.cis;
    [].forEach.call(xd.querySelectorAll('[data-xstep]'), function (b) { var k = b.getAttribute('data-xstep').split(':'); b.disabled = +k[1] < 0 ? st[k[0]] <= 0 : st[k[0]] >= 50; });
    [].forEach.call(xd.querySelectorAll('[data-payrun]'), function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-payrun') === '1') === st.payrun); });
    var X = window.frExtras || {};
    $('wyp-payrun').hidden = $('wyp-pay-h').hidden = !st.pay;
    $('wyp-pay-h').textContent = st.payrun ? fmt(X.payroll_person || 0) + ' per person a month. Our accountant sends every pay run to HMRC on time.' : 'Free in the app. You send each pay run to HMRC yourself.';
    var r = work(); if (!r || (r.total === null && !r.empty)) return;
    var xs = $('wyp-x-sum'); xs.hidden = !r.extra; xs.textContent = r.extra ? r.added + ' added · ' + fmt(r.extra) : '';
    // Drawn again only when the answer changed: the page's class changes as it scrolls, and the lines must not flicker.
    var sig = JSON.stringify([r, trial()]); if (sig === drawn) return; drawn = sig;
    // A line that was not on the card a moment ago eases in, so the eye finds what the tap added.
    var had = seen; seen = {};
    rowsEl.innerHTML = '';
    r.rows.forEach(function (row) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'), key = row[0].split(',')[0];
      seen[key] = 1; if (had && !had[key] && !calm) li.className = 'nw';
      a.textContent = row[0]; b.textContent = row[1]; if (row[2]) b.className = row[2];
      li.appendChild(a); li.appendChild(b); rowsEl.appendChild(li);
    });
    incEl.innerHTML = '';
    r.inc.forEach(function (x) { var li = document.createElement('li'); li.textContent = x[0]; if (x[1]) li.className = x[1]; incEl.appendChild(li); });
    out.setAttribute('data-empty', r.empty ? '1' : '0'); kEl.textContent = 'Your total';
    if (r.empty) { cancelAnimationFrame(raf); shown = null; totalEl.textContent = 'Shows here'; } else count(r.total);
    per.hidden = !r.total;
    say.textContent = r.empty ? 'Your total shows here' : r.total ? fmt(r.total) + ' a month' : 'Free';
    var tr = trial();
    go.textContent = r.empty ? 'Start free' : st.life ? (st.plus ? 'Start with Plus' : 'Start free') : (tr ? 'Try ' + tr + ' free' : 'Start free');
    go.href = go.href.split('?')[0] + (r.plan ? '?plan=' + r.plan + (r.acc === null ? '' : '&accountant=' + (r.acc ? 1 : 0)) : '');
    fine.textContent = r.empty ? 'Tap one, then add VAT, payroll or CIS. It adds up as you go.' : st.life ? (st.plus ? 'Nothing added at checkout. Cancel any time.' : 'Free for good. No card.') : 'Nothing added at checkout. No card to start' + (r.acc ? '; our accountant starts when you subscribe.' : '.');
    mix.hidden = !(st.ltd && st.trade);
    bar();
  }
  // On a phone the total is under the choices, so while they are on screen the bar at the foot of the screen carries
  // it, and its button takes the same plan to sign-up. There is no bar until something is tapped, none while the navy
  // card is on screen (its own button is there), and the Ask button steps aside while the builder is on screen, so
  // nothing stands on the card.
  var boxIo = null, mc = document.querySelector('.mcta'), mcP = mc && mc.querySelector('.p'), mcA = mc && mc.querySelector('a'), mcWas = mcP ? [mcP.innerHTML, mcA.href, mcA.textContent] : null, inBox = false, inCard = false;
  function bar() {
    root.classList.toggle('wyp-nobar', !st.kind || inCard); root.classList.toggle('wyp-in', inBox);
    if (!mcWas) return;
    var on = inBox && !!st.kind;
    if (!on) { if (mc.classList.contains('wyp-on')) { mc.classList.remove('wyp-on'); mcP.innerHTML = mcWas[0]; mcA.href = mcWas[1]; mcA.textContent = mcWas[2]; } return; }
    mc.classList.add('wyp-on'); mcP.textContent = ''; var b = document.createElement('b');
    b.textContent = say.textContent === 'Free' ? 'Free' : shown ? fmt(shown) + '/mo' : say.textContent;
    mcP.appendChild(b); mcP.appendChild(document.createTextNode('Your total')); mcA.href = go.href; mcA.textContent = go.textContent;
  }
  if ('IntersectionObserver' in window) {
    boxIo = new IntersectionObserver(function (es) { inBox = es[0].isIntersecting && isOpen(); bar(); }, { rootMargin: '-64px 0px 0px 0px' }); boxIo.observe(box);
    new IntersectionObserver(function (es) { inCard = es[0].isIntersecting; bar(); }, { rootMargin: '-64px 0px 0px 0px' }).observe(out);
  }
  // Most visitors have one plan and read its card above, so the builder stays folded under one line until somebody
  // opens it. Folded, it is inert and out of the reading order; opening slides it down and brings the line to the top
  // of the screen, so the tiles and the total arrive in view rather than below the fold.
  var fold = $('wyp-fold'), lead = $('wyp-lead'), foldIn = fold && fold.firstElementChild;
  function isOpen() { return !fold || fold.getAttribute('data-open') === '1'; }
  function openFold(on, scroll) {
    if (!fold || on === isOpen()) return;
    fold.setAttribute('data-open', on ? '1' : '0'); lead.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) foldIn.removeAttribute('inert'); else foldIn.setAttribute('inert', '');
    if (!on) { inBox = false; bar(); }
    // Watching again answers at once, so the bar and the Ask button learn the builder is now on screen.
    else if (boxIo) setTimeout(function () { boxIo.unobserve(box); boxIo.observe(box); }, calm ? 0 : 560);
    if (on && scroll) lead.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  // Under the cards one box holds the two things a card cannot say: the builder and the full comparison. Each row
  // opens its own panel in place, and opening one closes the other, so the page never stacks the two.
  var cFold = $('cmp-fold'), cLead = $('cmp-lead');
  function cmpOpen() { return !!cFold && cFold.getAttribute('data-open') === '1'; }
  function openCmp(on) {
    if (!cFold || on === cmpOpen()) return;
    cFold.setAttribute('data-open', on ? '1' : '0'); cLead.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) cFold.firstElementChild.removeAttribute('inert'); else cFold.firstElementChild.setAttribute('inert', '');
  }
  var group = lead && lead.parentNode;
  function toTop() { if (group) group.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
  if (lead) lead.addEventListener('click', function () { var on = !isOpen(); if (on) openCmp(false); openFold(on, false); if (on) toTop(); });
  if (cLead) cLead.addEventListener('click', function () { var on = !cmpOpen(); if (on) openFold(false, false); openCmp(on); if (on) toTop(); });
  if (location.hash === '#builder') openFold(true, false);
  function set(keys) { st.kind = keys.indexOf('ltd') >= 0 ? 'ltd' : keys[0]; st.also = st.kind === 'ltd' && keys.indexOf('trade') >= 0; draw(); }
  box.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('button'); if (!t) return;
    var w = t.getAttribute('data-w');
    if (w) st.kind = w;
    else if (t.id === 'wyp-also') st.also = !st.also;
    else if (t.hasAttribute('data-plus')) st.plus = t.getAttribute('data-plus') === '1';
    else if (t.hasAttribute('data-over')) st.over = t.getAttribute('data-over') === '1';
    else if (t.hasAttribute('data-step')) st.n = Math.max(1, Math.min(9, st.n + (+t.getAttribute('data-step'))));
    else if (t.id === 'wyp-vat') st.vat = !st.vat;
    else if (t.hasAttribute('data-payrun')) st.payrun = t.getAttribute('data-payrun') === '1';
    else if (t.classList.contains('wyp-i')) return;
    else if (t.hasAttribute('data-xstep')) { var k = t.getAttribute('data-xstep').split(':'); st[k[0]] = Math.max(0, Math.min(50, st[k[0]] + (+k[1]))); }
    else return;
    draw();
  });
  // The tiles are one choice: the arrow keys move it, as in any group of radio buttons.
  box.querySelector('.wyp-tiles').addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
    var ts = [].slice.call(box.querySelectorAll('.wyp-t')), i = ts.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); var n = ts[(i + d + ts.length) % ts.length]; st.kind = n.getAttribute('data-w'); draw(); n.focus();
  });
  // A link to the builder may say what to open it on: the company-and-trade line opens it on both.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wyp]'); if (!a) return;
    e.preventDefault(); openCmp(false); openFold(true, false); set(a.getAttribute('data-wyp').split(','));
    box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    var h = $('wyp-h'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
  });
  // An extra's (i) opens what it is, under its row.
  box.addEventListener('click', function (e) {
    var i = e.target.closest && e.target.closest('.wyp-i'); if (!i) return;
    var p = $(i.getAttribute('aria-controls')), open = i.getAttribute('aria-expanded') !== 'true';
    i.setAttribute('aria-expanded', open); if (p) p.hidden = !open;
  });
  // The link under the total opens the question that lists each mix of accountants.
  mix.addEventListener('click', function () { var d = document.getElementById('faq-both'); if (d) d.open = true; });
  // The accountant switch is the page's one switch, so the builder follows it wherever it is turned.
  if (window.MutationObserver) new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('frplans', function () { setTimeout(draw, 0); });
  addEventListener('load', draw);
  draw();
})();

// Your whole life, in one app (My Life). A tile picks the area and the phone's
// screen moves up to it. While the section is on the screen it walks through
// the areas by itself; the first tap, key or hover on a tile ends that for good.
// A tile brought into view is moved inside its own row, never by scrolling the page.
(function () {
  var sec = document.querySelector('.life'); if (!sec) return;
  var tabs = [].slice.call(sec.querySelectorAll('.lt')), imgs = sec.querySelectorAll('.life-stage img');
  var row = sec.querySelector('.life-tabs'), cap = null, stage = sec.querySelector('.life-stage');
  if (!tabs.length || tabs.length !== imgs.length) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, timer = 0, auto = !calm, dressed = false;
  function show(i) {
    cur = i;
    tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    imgs.forEach(function (im, j) { im.classList.toggle('on', j === i); im.classList.toggle('up', j < i); });
    var sm = tabs[i].querySelector('small'); if (cap && sm) cap.textContent = sm.textContent;
    if (stage) stage.setAttribute('aria-labelledby', tabs[i].id);
    var c = tabs[i].style.getPropertyValue('--c').trim(), ico = tabs[i].querySelector('.ic'), ph = stage && stage.querySelector('.phone');
    sec.style.setProperty('--tc', 'rgb(' + c + ')');
    if (row.offsetParent) { frChips(ph, tabs[i].dataset.chips, ico ? ico.innerHTML : '', c); if (!calm && dressed) frHop(ph, i); }
    dressed = true;
    if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: tabs[i].offsetLeft - (row.clientWidth - tabs[i].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  function stop() { auto = false; clearInterval(timer); sec.classList.remove('auto'); }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { stop(); show(i); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault(); stop();
      var n = (cur + d + tabs.length) % tabs.length; show(n); tabs[n].focus({ preventScroll: true });
    });
  });
  // The pictures are fetched as the section nears, so the first change has its screen ready.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { imgs.forEach(function (im) { im.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '600px 0px' }).observe(sec);
    new IntersectionObserver(function (es) {
      clearInterval(timer); sec.classList.remove('auto');
      if (es[0].isIntersecting && !dressed && row.offsetParent) show(cur);
      if (!auto || !es[0].isIntersecting || !row.offsetParent) return;
      sec.classList.add('auto');
      timer = setInterval(function () { show((cur + 1) % tabs.length); }, 3600);
    }, { threshold: .35 }).observe(sec);
  }
})();
