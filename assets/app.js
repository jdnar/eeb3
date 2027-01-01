(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved) root.setAttribute('data-theme', saved);

  var themeBtn = document.getElementById('themebtn');
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paint() { if (themeBtn) themeBtn.textContent = currentTheme() === 'dark' ? '\u2600 Light' : '\u263E Dark'; }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    paint();
  });
  paint();

  var menuBtn = document.getElementById('menubtn');
  if (menuBtn) menuBtn.addEventListener('click', function () { document.body.classList.toggle('menu-open'); });
  document.addEventListener('click', function (e) {
    if (document.body.classList.contains('menu-open') && !e.target.closest('.sidebar') && e.target.id !== 'menubtn') document.body.classList.remove('menu-open');
  });

  document.querySelectorAll('.codeblock').forEach(function (block) {
    var pre = block.querySelector('pre');
    if (!pre) return;
    var btn = document.createElement('button');
    btn.className = 'iconbtn copy'; btn.type = 'button'; btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var text = pre.innerText.replace(/^>>> ?/gm, '');
      function done() { btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = 'Copy'; }, 1400); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done);
      else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
    });
    block.appendChild(btn);
  });

  var active = document.querySelector('.sidebar a.active');
  if (active && active.scrollIntoView) active.scrollIntoView({ block: 'center' });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea/i.test((e.target.tagName || ''))) return;
    var sel = e.key === 'ArrowRight' ? 'a.next' : e.key === 'ArrowLeft' ? 'a.prev' : null;
    if (!sel) return;
    var a = document.querySelector('.pager ' + sel);
    if (a) window.location.href = a.href;
  });
})();

// ict-improvements:start
// Adjustable text size, "Continue where I left off" and home-page subject
// search. See make_ict_improvements.py in the generators folder.
(function () {
  'use strict';
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var labels = {
    en: { group: 'Text size', smaller: 'Decrease text size', larger: 'Increase text size' },
    fr: { group: 'Taille du texte', smaller: 'Réduire la taille du texte', larger: 'Augmenter la taille du texte' },
    es: { group: 'Tamaño del texto', smaller: 'Reducir el tamaño del texto', larger: 'Aumentar el tamaño del texto' }
  }[lang] || { group: 'Text size', smaller: 'Decrease text size', larger: 'Increase text size' };

  // --- Adjustable text size (A- / A+) ---
  var SCALE_KEY = 'eeb3-font-scale', MIN = 0.85, MAX = 1.4, STEP = 0.1;
  var scale = 1;
  try {
    var savedScale = parseFloat(localStorage.getItem(SCALE_KEY));
    if (isFinite(savedScale)) scale = Math.min(MAX, Math.max(MIN, savedScale));
  } catch (e) {}
  var smallerBtn = null, largerBtn = null;
  function applyScale() {
    document.documentElement.style.setProperty('--font-scale', String(scale));
    if (smallerBtn) smallerBtn.disabled = scale <= MIN + 0.001;
    if (largerBtn) largerBtn.disabled = scale >= MAX - 0.001;
  }
  applyScale();
  var topbar = document.querySelector('.topbar');
  if (topbar && !topbar.querySelector('.fontsize-btns')) {
    var group = document.createElement('span');
    group.className = 'fontsize-btns';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', labels.group);
    smallerBtn = document.createElement('button');
    smallerBtn.type = 'button';
    smallerBtn.className = 'iconbtn fontsize-btn';
    smallerBtn.textContent = 'A\u2212';
    smallerBtn.setAttribute('aria-label', labels.smaller);
    largerBtn = document.createElement('button');
    largerBtn.type = 'button';
    largerBtn.className = 'iconbtn fontsize-btn';
    largerBtn.textContent = 'A+';
    largerBtn.setAttribute('aria-label', labels.larger);
    function change(delta) {
      scale = Math.round(Math.min(MAX, Math.max(MIN, scale + delta)) * 100) / 100;
      try { localStorage.setItem(SCALE_KEY, String(scale)); } catch (e) {}
      applyScale();
    }
    smallerBtn.addEventListener('click', function () { change(-STEP); });
    largerBtn.addEventListener('click', function () { change(STEP); });
    group.appendChild(smallerBtn);
    group.appendChild(largerBtn);
    var themeBtn = document.getElementById('themebtn');
    if (themeBtn && themeBtn.parentNode === topbar) topbar.insertBefore(group, themeBtn);
    else topbar.appendChild(group);
    applyScale();
  }

  // Path of this page relative to the site root (works in the /eeb3/
  // subfolder on GitHub Pages and from file://), derived from app.js itself.
  function siteRelPath() {
    var scripts = document.querySelectorAll('script[src]');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      if (/(^|\/)assets\/app\.js([?#].*)?$/.test(src)) {
        try {
          var scriptPath = new URL(src, window.location.href).pathname;
          var rootPath = scriptPath.replace(/assets\/app\.js$/, '');
          if (window.location.pathname.indexOf(rootPath) === 0) {
            return decodeURIComponent(window.location.pathname.slice(rootPath.length));
          }
        } catch (e) {}
      }
    }
    return '';
  }
  var rel = siteRelPath();

  // --- Remember the last subject page visited ---
  var CONTINUE_KEY = 'eeb3-last-subject';
  var courseName = document.querySelector('.sidebar .course-name');
  var yearMatch = rel.match(/^(s[1-7])\//);
  var isLangIndex = /^s[12]\/(en|fr|es)\/index\.html$/.test(rel);
  if (yearMatch && courseName && !isLangIndex) {
    try {
      localStorage.setItem(CONTINUE_KEY, JSON.stringify({
        path: rel,
        name: courseName.textContent.replace(/\s+/g, ' ').trim(),
        year: yearMatch[1].toUpperCase(),
        lang: lang
      }));
    } catch (e) {}
  }

  // --- Home page: "Continue: <subject>" link (only if one is stored) ---
  var continueWrap = document.getElementById('continue-wrap');
  var continueLink = document.getElementById('continue-link');
  if (continueWrap && continueLink) {
    var last = null;
    try { last = JSON.parse(localStorage.getItem(CONTINUE_KEY) || 'null'); } catch (e) {}
    if (last && typeof last.path === 'string' && typeof last.name === 'string' &&
        /^s[1-7]\/[A-Za-z0-9._\-\/]+$/.test(last.path) && last.path.indexOf('..') === -1) {
      continueLink.href = last.path;
      continueLink.textContent = 'Continue: ' + last.name +
        (last.year ? ' (' + last.year + ')' : '');
      continueWrap.hidden = false;
    }
  }

  // --- Home page: subject search over the static index ---
  var input = document.getElementById('subject-search');
  var results = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  if (!input || !results || !Array.isArray(window.EEB3_SEARCH_INDEX)) return;
  var langNames = { fr: 'Français', es: 'Español' };
  function normalize(text) {
    return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function clearSearch() {
    input.value = '';
    results.innerHTML = '';
    results.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    if (status) status.textContent = '';
  }
  function render() {
    var query = normalize(input.value).trim();
    results.innerHTML = '';
    if (!query) {
      results.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      if (status) status.textContent = '';
      return;
    }
    var tokens = query.split(/\s+/);
    var matches = window.EEB3_SEARCH_INDEX.filter(function (entry) {
      var haystack = normalize(entry.name + ' ' + entry.year + ' ' + (langNames[entry.lang] || ''));
      return tokens.every(function (token) { return haystack.indexOf(token) !== -1; });
    });
    matches.sort(function (a, b) {
      function score(entry) {
        var name = normalize(entry.name);
        return name.indexOf(query) === 0 ? 0 : (name.indexOf(query) !== -1 ? 1 : 2);
      }
      return score(a) - score(b);
    });
    matches = matches.slice(0, 20);
    if (!matches.length) {
      var none = document.createElement('li');
      none.className = 'search-none';
      none.textContent = 'No subjects found.';
      results.appendChild(none);
      if (status) status.textContent = 'No subjects found.';
    } else {
      matches.forEach(function (entry) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = entry.path;
        var name = document.createElement('span');
        name.textContent = entry.name;
        var meta = document.createElement('span');
        meta.className = 'meta';
        meta.textContent = entry.year + (langNames[entry.lang] ? ' \u00B7 ' + langNames[entry.lang] : '');
        a.appendChild(name);
        a.appendChild(meta);
        li.appendChild(a);
        results.appendChild(li);
      });
      if (status) status.textContent = matches.length + (matches.length === 1 ? ' subject found.' : ' subjects found.');
    }
    results.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  input.addEventListener('input', render);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { clearSearch(); }
    else if (e.key === 'ArrowDown') {
      var first = results.querySelector('a');
      if (first) { e.preventDefault(); first.focus(); }
    }
  });
  results.addEventListener('keydown', function (e) {
    var links = Array.prototype.slice.call(results.querySelectorAll('a'));
    var index = links.indexOf(document.activeElement);
    if (e.key === 'Escape') { clearSearch(); input.focus(); }
    else if (e.key === 'ArrowDown' && index > -1 && index < links.length - 1) {
      e.preventDefault(); links[index + 1].focus();
    } else if (e.key === 'ArrowUp' && index > -1) {
      e.preventDefault();
      if (index === 0) input.focus(); else links[index - 1].focus();
    }
  });
})();
// ict-improvements:end

// ict-progress-exam:start
// Saved exercise progress (all years) + discreet indicators. Storage is a map
// "<site-relative page path>#<quiz index>" -> 1 in localStorage only:
// no accounts, nothing is sent anywhere. See make_ict_progress_exam.py.
window.EEB3Progress = (function () {
  'use strict';
  var KEY = 'eeb3-progress-v1';
  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY) || '{}');
      return (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
    } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function announce(key) {
    try {
      document.dispatchEvent(new CustomEvent('eeb3-progress', { detail: { key: key || '' } }));
    } catch (e) {}
  }
  return {
    isDone: function (key) { return load()[key] === 1; },
    markDone: function (key) {
      if (!key) return;
      var data = load();
      if (data[key] !== 1) { data[key] = 1; save(data); }
      announce(key);
    },
    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      announce('');
    },
    // Done count overall, or under a site-relative prefix ("s6/networks/").
    count: function (prefix) {
      var data = load(), n = 0;
      Object.keys(data).forEach(function (key) {
        if (data[key] === 1 && (!prefix || key.indexOf(prefix) === 0)) n++;
      });
      return n;
    }
  };
})();

(function () {
  'use strict';
  var SUBJECT_TOTALS = {"s1/word": 13, "s1/excel": 12, "s1/powerpoint": 12, "s1/outlook": 12, "s1/publisher": 12, "s1/digital-citizenship": 12, "s1/files-cloud": 12, "s1/computer-basics": 12, "s1/internet-research": 12, "s1/safer-internet-day-2027": 10, "s1/data-protection-day-2027": 10, "s1/ict-olympics": 9, "s1/fr/word": 13, "s1/fr/excel": 12, "s1/fr/powerpoint": 12, "s1/fr/outlook": 12, "s1/fr/publisher": 12, "s1/fr/digital-citizenship": 12, "s1/fr/files-cloud": 12, "s1/fr/computer-basics": 12, "s1/fr/internet-research": 12, "s1/fr/safer-internet-day-2027": 10, "s1/fr/data-protection-day-2027": 10, "s1/fr/ict-olympics": 9, "s1/es/word": 13, "s1/es/excel": 12, "s1/es/powerpoint": 12, "s1/es/outlook": 12, "s1/es/publisher": 12, "s1/es/digital-citizenship": 12, "s1/es/files-cloud": 12, "s1/es/computer-basics": 12, "s1/es/internet-research": 12, "s1/es/safer-internet-day-2027": 10, "s1/es/data-protection-day-2027": 10, "s1/es/ict-olympics": 9, "s2/word": 12, "s2/excel": 12, "s2/powerpoint": 12, "s2/outlook": 12, "s2/publisher": 12, "s2/video-editing": 12, "s2/cybersecurity": 12, "s2/audio-podcast": 12, "s2/safer-internet-day-2027": 10, "s2/data-protection-day-2027": 10, "s2/ict-olympics": 9, "s2/fr/word": 12, "s2/fr/excel": 12, "s2/fr/powerpoint": 12, "s2/fr/outlook": 12, "s2/fr/publisher": 12, "s2/fr/video-editing": 12, "s2/fr/cybersecurity": 12, "s2/fr/audio-podcast": 12, "s2/fr/safer-internet-day-2027": 10, "s2/fr/data-protection-day-2027": 10, "s2/fr/ict-olympics": 9, "s2/es/word": 12, "s2/es/excel": 12, "s2/es/powerpoint": 12, "s2/es/outlook": 12, "s2/es/publisher": 12, "s2/es/video-editing": 12, "s2/es/cybersecurity": 12, "s2/es/audio-podcast": 12, "s2/es/safer-internet-day-2027": 10, "s2/es/data-protection-day-2027": 10, "s2/es/ict-olympics": 9, "s3/scratch": 12, "s3/tinkercad": 12, "s3/lego-spike": 12, "s3/turtle": 12, "s3/excel": 12, "s3/access": 12, "s3/photoshop": 12, "s3/web-design": 12, "s3/microbit": 12, "s3/app-inventor": 12, "s3/game-design": 12, "s3/safer-internet-day-2027": 10, "s3/data-protection-day-2027": 10, "s3/ict-olympics": 9, "s4/html-css": 12, "s4/python": 12, "s4/arduino": 12, "s4/cybersecurity": 12, "s4/vector-graphics": 13, "s4/word-advanced": 12, "s4/safer-internet-day-2027": 10, "s4/data-protection-day-2027": 10, "s4/ict-olympics": 9, "s5/html-css": 12, "s5/sql": 12, "s5/python": 12, "s5/excel": 12, "s5/blender": 13, "s5/javascript": 12, "s5/networking": 12, "s5/ai-data-science": 12, "s5/git-github": 12, "s5/ux-ui-design": 12, "s5/apis-web-data": 12, "s5/safer-internet-day-2027": 10, "s5/data-protection-day-2027": 10, "s5/ict-olympics": 9, "s6/networks": 14, "s6/oop": 16, "s6/algorithms": 12, "s6/advanced-web": 14, "s6/advanced-databases": 13, "s6/cybersecurity-society": 12, "s6/data-protection-day-2027": 10, "s6/ict-olympics": 9, "s7/multimedia": 14, "s7/advanced-word": 12, "s7/advanced-spreadsheets": 14, "s7/computer-graphics": 13, "s7/ai-data": 12, "s7/final-project": 12, "s7/data-protection-day-2027": 10, "s7/ict-olympics": 9};
  var TOTAL = 1410;
  var progress = window.EEB3Progress;

  // Path of this page relative to the site root (works in the /eeb3/
  // subfolder on GitHub Pages and from file://), derived from app.js itself.
  function siteRelPath() {
    var scripts = document.querySelectorAll('script[src]');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      if (/(^|\/)assets\/app\.js([?#].*)?$/.test(src)) {
        try {
          var scriptPath = new URL(src, window.location.href).pathname;
          var rootPath = scriptPath.replace(/assets\/app\.js$/, '');
          if (window.location.pathname.indexOf(rootPath) === 0) {
            return decodeURIComponent(window.location.pathname.slice(rootPath.length));
          }
        } catch (e) {}
      }
    }
    return '';
  }
  var rel = siteRelPath();

  // --- Inside a subject: "Exercises done: X/Y" in the sidebar ---
  var subjectMatch = rel.match(/^(s[1-7]\/(?:(?:fr|es)\/)?[^\/]+)\//);
  var subjectKey = subjectMatch ? subjectMatch[1] : '';
  var subjectLine = null, subjectReset = null;
  var courseName = document.querySelector('.sidebar .course-name');
  if (subjectKey && SUBJECT_TOTALS[subjectKey] && courseName &&
      courseName.parentNode && !document.querySelector('.subject-progress')) {
    var wrap = document.createElement('p');
    wrap.className = 'subject-progress';
    subjectLine = document.createElement('span');
    subjectLine.setAttribute('aria-live', 'polite');
    subjectReset = document.createElement('button');
    subjectReset.type = 'button';
    subjectReset.className = 'reset-progress';
    subjectReset.textContent = 'Reset';
    subjectReset.setAttribute('data-reset-progress', '');
    subjectReset.setAttribute('aria-label', 'Reset saved exercise progress');
    wrap.appendChild(subjectLine);
    wrap.appendChild(document.createTextNode(' '));
    wrap.appendChild(subjectReset);
    courseName.parentNode.insertBefore(wrap, courseName.nextSibling);
  }

  // --- Year index: small counter on cards that have progress ---
  var yearMatch = rel.match(/^(s[1-7](?:\/(?:en|fr|es))?)\/index\.html$/);
  var cards = [];
  if (yearMatch) {
    document.querySelectorAll('a.subject-card').forEach(function (card) {
      var href = card.getAttribute('href') || '';
      var m = href.match(/^(?:\.\.\/)?([^\/]+)\/index\.html$/);
      if (!m) return;
      var base = yearMatch[1].replace(/\/en$/, '');
      var key = base + '/' + m[1];
      if (SUBJECT_TOTALS[key]) cards.push({ card: card, key: key, badge: null });
    });
  }

  function render() {
    var total = progress.count('');
    document.querySelectorAll('[data-progress-summary]').forEach(function (el) {
      el.textContent = 'Exercises done: ' + total + '/' + TOTAL;
    });
    document.querySelectorAll('[data-progress-summary-wrap]').forEach(function (el) {
      el.hidden = total === 0;
    });
    if (subjectLine) {
      var done = progress.count(subjectKey + '/');
      var doneLabel = subjectKey.indexOf('/fr/') > -1 ? 'Exercices faits : '
        : subjectKey.indexOf('/es/') > -1 ? 'Ejercicios hechos: '
        : 'Exercises done: ';
      subjectLine.textContent =
        doneLabel + done + '/' + SUBJECT_TOTALS[subjectKey];
      if (subjectReset) subjectReset.hidden = done === 0;
    }
    cards.forEach(function (entry) {
      var done = progress.count(entry.key + '/');
      if (done > 0) {
        if (!entry.badge) {
          entry.badge = document.createElement('span');
          entry.badge.className = 'card-progress';
          entry.card.appendChild(entry.badge);
        }
        entry.badge.textContent =
          done + '/' + SUBJECT_TOTALS[entry.key] + ' done';
      } else if (entry.badge) {
        entry.badge.remove();
        entry.badge = null;
      }
    });
  }

  // Reset buttons (home summary, subject sidebar, exam page). Delegated so
  // the sidebar button injected above is covered too.
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest
      ? e.target.closest('[data-reset-progress]') : null;
    if (!btn) return;
    if (!window.confirm('Reset all saved exercise progress? This cannot be undone.')) return;
    progress.reset();
    // Clear "Done" badges on this page; already-solved exercises stay locked
    // until the page is reloaded, when they can be tried again from scratch.
    document.querySelectorAll('.quiz-done-badge').forEach(function (badge) {
      badge.remove();
    });
    document.querySelectorAll('.quiz.done').forEach(function (quiz) {
      quiz.classList.remove('done');
    });
    render();
  });

  document.addEventListener('eeb3-progress', render);
  render();
})();
// ict-progress-exam:end

// ict-review:start
// Review your mistakes: exercises answered wrongly (subject pages, exam
// mode, review page) are remembered in localStorage only -- no accounts,
// nothing is sent anywhere. Storage is a map from the same stable key the
// saved progress uses ("<site-relative page path>#<quiz index>", so it
// works under /eeb3/ and from file://) to {count, first, last}: how many
// times it was missed and the first/last miss timestamps. Answering it
// correctly anywhere removes it. See make_ict_review.py.
window.EEB3Mistakes = (function () {
  'use strict';
  var KEY = 'eeb3-mistakes-v1';
  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
      var clean = {};
      Object.keys(data).forEach(function (key) {
        var entry = data[key];
        if (entry && typeof entry === 'object' &&
            isFinite(entry.count) && entry.count > 0) {
          clean[key] = {
            count: Math.floor(entry.count),
            first: isFinite(entry.first) ? entry.first : 0,
            last: isFinite(entry.last) ? entry.last : 0
          };
        }
      });
      return clean;
    } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function announce(key, action) {
    try {
      document.dispatchEvent(new CustomEvent('eeb3-mistakes',
        { detail: { key: key || '', action: action || '' } }));
    } catch (e) {}
  }
  return {
    // A wrong answer: remember it (or count one more miss).
    record: function (key) {
      if (!key) return;
      var data = load(), now = Date.now();
      if (data[key]) {
        data[key].count += 1;
        data[key].last = now;
      } else {
        data[key] = { count: 1, first: now, last: now };
      }
      save(data);
      announce(key, 'record');
    },
    // A correct answer anywhere: it leaves the list.
    clear: function (key) {
      if (!key) return;
      var data = load();
      if (data[key]) { delete data[key]; save(data); }
      announce(key, 'clear');
    },
    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      announce('', 'reset');
    },
    has: function (key) { return !!load()[key]; },
    count: function () { return Object.keys(load()).length; },
    // Most-missed first; ties go to the oldest first miss.
    list: function () {
      var data = load();
      return Object.keys(data).map(function (key) {
        return { key: key, count: data[key].count,
                 first: data[key].first, last: data[key].last };
      }).sort(function (a, b) {
        return b.count - a.count || a.first - b.first ||
          (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
      });
    }
  };
})();

(function () {
  'use strict';
  var mistakes = window.EEB3Mistakes;

  // Home page: discreet "Review your mistakes (N)", only when N > 0.
  function render() {
    var n = mistakes.count();
    document.querySelectorAll('[data-review-wrap]').forEach(function (el) {
      el.hidden = n === 0;
    });
    document.querySelectorAll('[data-review-link]').forEach(function (el) {
      el.textContent = 'Review your mistakes (' + n + ') \u2192';
    });
  }

  // "Clear mistakes" buttons (review page). Delegated, with confirmation.
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest
      ? e.target.closest('[data-clear-mistakes]') : null;
    if (!btn) return;
    if (!window.confirm(
        'Clear your list of mistakes? This cannot be undone.')) return;
    mistakes.reset();
    render();
  });

  document.addEventListener('eeb3-mistakes', render);
  render();
})();
// ict-review:end
