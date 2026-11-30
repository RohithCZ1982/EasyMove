/* Science Bench shared helpers. Exposes window.Lab. */
(function () {
  'use strict';

  var PREFIX = 'sciencebench:';

  /** Per-viewer storage. Every call is safe when storage is blocked; reads then return null. */
  var store = {
    get: function (k) { try { return window.localStorage.getItem(PREFIX + k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(PREFIX + k, v); } catch (e) { /* storage unavailable */ } },
    getJSON: function (k, fallback) {
      var raw = store.get(k);
      if (!raw) return fallback;
      try { var v = JSON.parse(raw); return v == null ? fallback : v; } catch (e) { return fallback; }
    },
    setJSON: function (k, v) { store.set(k, JSON.stringify(v)); }
  };

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(id) { return document.getElementById(id); }

  /** Escape text for safe insertion into HTML. */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /** Format to n significant figures without scientific notation for everyday magnitudes. */
  function sig(v, n) {
    if (!isFinite(v)) return '∞';
    if (v === 0) return '0';
    var d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
    return v.toFixed(Math.min(d, 6));
  }

  /** Format a number as a × 10ⁿ with Unicode superscripts. */
  function sci(v, digits) {
    if (v === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(v)));
    var m = v / Math.pow(10, e);
    if (Math.abs(m) >= 9.995) { m /= 10; e += 1; }
    var sup = String(e).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c); }).join('');
    return m.toFixed(digits == null ? 2 : digits) + ' × 10' + sup;
  }

  /** Convert a pointer event to the SVG's own coordinate system. */
  function svgPoint(svg, ev) {
    var pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }

  /**
   * Wire a range input to its <output> (id + "Out") and a callback.
   * @param {string} id  input id
   * @param {(v:number)=>string} format  text for the output element
   * @param {(v:number)=>void} onChange
   * @returns {{set:(v:number)=>void}}
   */
  function range(id, format, onChange) {
    var el = $(id), out = $(id + 'Out');
    function show() { if (out) out.textContent = format(Number(el.value)); }
    el.addEventListener('input', function () { show(); onChange(Number(el.value)); });
    show();
    return { set: function (v) { el.value = v; show(); } };
  }

  /**
   * Make a row of buttons behave as a single-choice group via aria-pressed.
   * Buttons carry data-value. Returns a setter that updates the pressed state.
   */
  function choiceGroup(host, onPick) {
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-value]');
      if (b && host.contains(b)) onPick(b.getAttribute('data-value'));
    });
    return function (value) {
      Array.prototype.forEach.call(host.querySelectorAll('[data-value]'), function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-value') === String(value)));
      });
    };
  }

  /**
   * Render a multiple-choice quiz with instant feedback.
   * @param {HTMLElement} host
   * @param {Array<{q:string, options:string[], answer:number, why:string}>} items  answer is a zero-based index
   * @param {string} key  storage key for this quiz's saved answers
   */
  function quiz(host, items, key) {
    var saved = store.getJSON('quiz:' + key, {});
    if (typeof saved !== 'object' || Array.isArray(saved)) saved = {};

    function score() {
      var right = 0, answered = 0;
      items.forEach(function (it, i) {
        if (saved[i] != null) { answered++; if (saved[i] === it.answer) right++; }
      });
      return { right: right, answered: answered };
    }

    function render() {
      var s = score();
      store.setJSON('quizscore:' + key, { right: s.right, answered: s.answered, total: items.length });
      var html = '<div class="quiz-head"><h2 id="quizTitle">Check yourself</h2>' +
        '<span class="row"><span class="score" aria-live="polite">' + s.right + ' of ' + items.length + ' correct' +
        (s.answered < items.length ? ' · ' + (items.length - s.answered) + ' to go' : '') + '</span>' +
        (s.answered ? '<button type="button" class="link-btn" data-reset>Try again</button>' : '') + '</span></div><div class="qs">';
      items.forEach(function (it, i) {
        var picked = saved[i];
        var done = picked != null;
        html += '<fieldset class="q"><legend><span class="qn">Q' + (i + 1) + '</span>' + it.q + '</legend><div class="opts">';
        it.options.forEach(function (o, j) {
          var cls = 'opt';
          if (done && j === it.answer) cls += ' right';
          else if (done && j === picked) cls += ' wrong';
          html += '<button type="button" class="' + cls + '" data-q="' + i + '" data-o="' + j + '"' + (done ? ' disabled' : '') +
            (done && j === picked ? ' aria-pressed="true"' : '') + '><span class="k">' + 'ABCD'[j] + '</span><span>' + o + '</span></button>';
        });
        html += '</div>';
        if (done) {
          html += '<p class="why" role="status"><b>' + (picked === it.answer ? 'Correct.' : 'Not quite.') + '</b> ' + it.why + '</p>';
        }
        html += '</fieldset>';
      });
      html += '</div>';
      host.innerHTML = html;
    }

    host.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset]')) {
        saved = {}; store.setJSON('quiz:' + key, saved); render(); return;
      }
      var b = e.target.closest('[data-q]');
      if (!b || b.disabled) return;
      var qi = Number(b.getAttribute('data-q')), oi = Number(b.getAttribute('data-o'));
      if (saved[qi] != null) return;
      saved[qi] = oi;
      store.setJSON('quiz:' + key, saved);
      render();
      var fs = host.querySelectorAll('.q')[qi];
      var why = fs && fs.querySelector('.why');
      if (why) { why.setAttribute('tabindex', '-1'); why.focus({ preventScroll: true }); }
    });
    render();
  }

  /** Read a saved quiz score (written whenever a quiz renders) for the hub page. Null if never opened. */
  function quizScore(key) {
    var s = store.getJSON('quizscore:' + key, null);
    if (!s || typeof s.right !== 'number' || typeof s.total !== 'number') return null;
    return s;
  }

  window.Lab = {
    store: store,
    reduceMotion: reduceMotion,
    $: $,
    esc: esc,
    clamp: clamp,
    sig: sig,
    sci: sci,
    svgPoint: svgPoint,
    range: range,
    choiceGroup: choiceGroup,
    quiz: quiz,
    quizScore: quizScore
  };
})();
