/* Transfer Kharkiv — промокод на знижку: поле у формах, перевірка через API бота, ?promo=КОД в адресі.
   Від дати не залежить. Код перевіряє сервер (/promo/validate); у заявку йде promo_code, знижку рахує бот.
   Сам код на сайті не показуємо — його видає Telegram-бот (кнопка «Замовити поїздку» → /?promo=КОД#booking). */
(function () {
  'use strict';
  var API = 'https://web-production-a94ea.up.railway.app';
  var KEY = 'tk_promo', PENDING = 'tk_promo_pending';
  var MSG_BAD = 'Такого промокоду немає. Перевірте написання — заявку можна надіслати і без нього';
  var MSG_NET = 'Не вдалося перевірити промокод. Надішліть заявку — оператор застосує знижку';
  var GIFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v10H4z M3 7h18v4H3z M12 7v14 M12 7C9 7 7.5 5.6 7.5 4.3 7.5 3 9 2.5 10 3.2 11 4 12 7 12 7zm0 0c3 0 4.5-1.4 4.5-2.7 0-1.3-1.5-1.8-2.5-1.1C13 4 12 7 12 7z"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var ss = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  function norm(s) { return String(s || '').replace(/[\s\-_]+/g, '').toUpperCase().slice(0, 32); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

  var state = null;   // {code, percent} — перевірений сервером код
  try { state = JSON.parse(ss.get(KEY) || 'null'); } catch (e) { state = null; }
  if (!state || !state.code || !(state.percent > 0 && state.percent < 100)) state = null;

  var P = window.TKPromo = {
    code: function () { return state ? state.code : ''; },
    percent: function () { return state ? state.percent : 0; },
    apply: function (price) { return state && price ? Math.round(price * (100 - state.percent) / 100) : price; },
    // поле promo_code для заявки: перевірений код, інакше те, що введено в поле цієї форми (сервер перевірить сам)
    payload: function (form) {
      var v = state ? state.code : '';
      if (!v && form) { var i = form.querySelector('.tk-promo input'); v = i ? norm(i.value) : ''; }
      return v ? { promo_code: v } : {};
    },
    use: use
  };

  function boxes() { return [].slice.call(document.querySelectorAll('.tk-promo')); }

  function render() {
    boxes().forEach(function (b) {
      var inp = b.querySelector('input'), btn = b.querySelector('.tk-promo-btn'), msg = b.querySelector('.tk-promo-msg');
      b.classList.toggle('ok', !!state);
      b.classList.remove('bad', 'busy');
      if (state) {
        inp.value = state.code;
        btn.textContent = 'Скасувати';
        msg.innerHTML = OK + '<span>Промокод ' + state.code + ' застосовано: −' + state.percent + '%</span>';
      } else {
        btn.textContent = 'Застосувати';
        if (!b.classList.contains('keep')) msg.textContent = '';
      }
    });
    priceBig();
    try { document.dispatchEvent(new CustomEvent('tk:promo', { detail: state })); } catch (e) {}
  }

  function fail(text) {
    boxes().forEach(function (b) {
      var msg = b.querySelector('.tk-promo-msg');
      b.classList.remove('ok', 'busy'); b.classList.add('bad');
      b.querySelector('.tk-promo-btn').textContent = 'Застосувати';
      msg.textContent = text;
    });
  }

  var reqN = 0;
  function use(raw) {
    var code = norm(raw);
    boxes().forEach(function (b) { b.querySelector('input').value = code; });
    if (!code) { clear(); return Promise.resolve(false); }
    var n = ++reqN;
    boxes().forEach(function (b) { b.classList.add('busy'); b.querySelector('.tk-promo-btn').textContent = 'Перевіряємо…'; });
    return fetch(API + '/promo/validate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code })
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (d) {
      if (n !== reqN) return false;
      if (d && d.valid && d.percent > 0 && d.percent < 100) {
        state = { code: d.code || code, percent: d.percent };
        ss.set(KEY, JSON.stringify(state)); render(); return true;
      }
      state = null; ss.del(KEY); priceBig(); fail(MSG_BAD); emit(); return false;
    }, function () {
      if (n !== reqN) return false;
      state = null; ss.del(KEY); priceBig(); fail(MSG_NET); emit(); return false;
    });
  }
  function emit() { try { document.dispatchEvent(new CustomEvent('tk:promo', { detail: null })); } catch (e) {} }

  function clear() {
    state = null; ss.del(KEY);
    boxes().forEach(function (b) { b.querySelector('input').value = ''; b.querySelector('.tk-promo-msg').textContent = ''; });
    render();
  }

  /* ---------- поле у формі обратного звонка (#cbForm) — модалка прихована, тож вставка не зсуває сторінку ---------- */
  function fieldHTML(id) {
    return '<label for="' + id + '">Промокод на знижку</label><div class="tk-promo-row"><span class="tk-promo-inp">' + GIFT +
      '<input id="' + id + '" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="Код з Telegram-бота" enterkeyhint="done"></span>' +
      '<button type="button" class="tk-promo-btn">Застосувати</button></div><span class="tk-promo-msg" role="status" aria-live="polite"></span>';
  }
  var cb = document.getElementById('cbForm');
  if (cb && !cb.querySelector('.tk-promo')) {
    var box = document.createElement('div');
    box.className = 'field tk-promo sm';
    box.innerHTML = fieldHTML('cb-promo');
    var btn = document.getElementById('cbBtn');
    if (btn && btn.parentNode === cb) cb.insertBefore(box, btn); else cb.appendChild(box);
  }
  // статичне поле на головній: іконка подарунка
  boxes().forEach(function (b) {
    var w = b.querySelector('.tk-promo-inp');
    if (w && !w.querySelector('svg')) w.insertAdjacentHTML('afterbegin', GIFT);
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.tk-promo-btn');
    if (btn) {
      e.preventDefault();
      var b = btn.closest('.tk-promo');
      if (state) clear(); else use(b.querySelector('input').value);
      return;
    }
    var a = e.target.closest && e.target.closest('[data-promo]');
    if (a) {
      e.preventDefault();
      var code = a.getAttribute('data-promo');
      var bf = document.getElementById('bookingForm');
      if (bf) {
        use(code);
        var t = document.getElementById('booking');
        if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } else {
        // сторінки маршрутів: код чекає на головній, маршрут передає go() — одразу форма з маршрутом і знижкою
        ss.set(PENDING, norm(code));
        if (typeof window.go === 'function') window.go(); else location.href = '/#booking';
      }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target.closest || !e.target.closest('.tk-promo input')) return;
    e.preventDefault();
    if (!state || norm(e.target.value) !== state.code) use(e.target.value);
  });
  document.addEventListener('input', function (e) {
    if (!e.target.closest || !e.target.closest('.tk-promo input')) return;
    var b = e.target.closest('.tk-promo');
    if (state && norm(e.target.value) !== state.code) { state = null; ss.del(KEY); render(); }
    b.classList.remove('bad'); if (!state) b.querySelector('.tk-promo-msg').textContent = '';
    // однакове значення в усіх полях сторінки (форма бронювання + зворотний зв'язок)
    boxes().forEach(function (o) { if (o !== b) o.querySelector('input').value = e.target.value; });
  });

  /* ---------- ціна на сторінці маршруту: стара закреслена, нова зі знижкою ---------- */
  function priceBig() {
    [].forEach.call(document.querySelectorAll('.price-big'), function (el) {
      var t = el.firstChild;
      if (!t || t.nodeType !== 3) return;
      if (!el.hasAttribute('data-base')) {
        var base = parseInt(t.nodeValue.replace(/\D/g, ''), 10);
        if (!base) return;
        el.setAttribute('data-base', base);
      }
      var p = +el.getAttribute('data-base'), old = el.previousElementSibling;
      if (!old || !old.classList.contains('tk-old')) {
        old = document.createElement('div'); old.className = 'tk-old'; old.hidden = true;
        el.parentNode.insertBefore(old, el);
      }
      if (state) {
        old.innerHTML = '<s>' + fmt(p) + ' грн</s><span class="tk-chip">−' + state.percent + '% · ' + state.code + '</span>';
        old.hidden = false;
        t.nodeValue = fmt(P.apply(p)) + ' ';
      } else {
        old.hidden = true;
        t.nodeValue = fmt(p) + ' ';
      }
    });
  }

  // ?promo=КОД (посилання з бота): підставити й перевірити, з адреси прибрати (якір #booking лишається)
  var fromUrl = '';
  try {
    var q = new URLSearchParams(location.search);
    fromUrl = norm(q.get('promo'));
    if (q.has('promo') && history.replaceState) {
      q.delete('promo');
      var rest = q.toString();
      history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    }
  } catch (e) {}

  var pending = fromUrl || ss.get(PENDING);
  if (pending) {
    ss.del(PENDING);
    if (fromUrl && !document.getElementById('bookingForm')) { ss.set(PENDING, fromUrl); location.replace('/#booking'); }
    else use(pending);
  }
  else if (state) render();
})();
