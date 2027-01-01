// EEB3 ICT — exam mode (interactive exercises, S1–S7).
// Questions come from assets/exam-bank.js (window.EEB3_EXAM_BANK), generated
// from the real exercise pages by make_ict_progress_exam.py. One chance per
// question, no feedback until the end; correct answers are saved to the
// same localStorage progress as the subject pages (window.EEB3Progress).
// Nothing is sent anywhere.
(function () {
  'use strict';

  // --- Pure helpers (also used by the validation script) ---
  function shuffled(items, rand) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }
  // Random questions without repetition, options shuffled per question.
  function pickQuestions(pool, count, rand) {
    rand = rand || Math.random;
    return shuffled(pool, rand).slice(0, Math.min(count, pool.length))
      .map(function (entry) {
        var order = shuffled(entry.options.map(function (_opt, i) { return i; }), rand);
        return {
          entry: entry,
          options: order.map(function (i) { return entry.options[i]; }),
          correctPos: order.indexOf(entry.correct)
        };
      });
  }
  function poolForScope(bank, scope) {
    if (scope === 's7-prebac' || scope === 's7-bac') {  // ict-prebac + ict-index-examen: core S7 questions
      return bank.filter(function (entry) { return entry.year === 'S7' && entry.subjectKey !== 's7/data-protection-day-2027' && entry.subjectKey !== 's7/ict-olympics'; });
    }
    return bank.filter(function (entry) {
      var m = scope.match(/^(s[1-7])(?:-(en|fr|es))?$/);
      if (m) {
        return entry.year.toLowerCase() === m[1] &&
          (!m[2] || entry.lang === m[2]);
      }
      return entry.subjectKey === scope;
    });
  }
  window.EEB3ExamCore = {
    shuffled: shuffled,
    pickQuestions: pickQuestions,
    poolForScope: poolForScope
  };

  var bank = window.EEB3_EXAM_BANK;
  var setup = document.getElementById('exam-setup');
  if (!Array.isArray(bank) || !setup) return;

  var scopeSelect = document.getElementById('exam-scope');
  var poolNote = document.getElementById('exam-pool-note');
  var timerCheck = document.getElementById('exam-timer');
  var examSection = document.getElementById('exam-run');
  var statusEl = document.getElementById('exam-status');
  var timerEl = document.getElementById('exam-timer-display');
  var questionEl = document.getElementById('exam-question');
  var optionsEl = document.getElementById('exam-options');
  var nextBtn = document.getElementById('exam-next');
  var resultsSection = document.getElementById('exam-results');
  var scoreEl = document.getElementById('exam-score');
  var timeEl = document.getElementById('exam-time');
  var reviewEl = document.getElementById('exam-review');
  var againBtn = document.getElementById('exam-again');
  var changeBtn = document.getElementById('exam-change');

  var questions = [], answers = [], current = 0;
  var timerOn = false, startedAt = 0, timerId = null;

  function chosenCount() {
    var checked = setup.querySelector('input[name="exam-count"]:checked');
    return checked ? parseInt(checked.value, 10) : 10;
  }
  function refreshPoolNote() {
    var pool = poolForScope(bank, scopeSelect.value);
    var count = chosenCount();
    poolNote.textContent = pool.length + ' questions available' +
      (count > pool.length
        ? ' — your exam will have ' + pool.length + ' questions.'
        : '.');
  }
  scopeSelect.addEventListener('change', refreshPoolNote);
  setup.querySelectorAll('input[name="exam-count"]').forEach(function (radio) {
    radio.addEventListener('change', refreshPoolNote);
  });
  // ict-prebac:start
  // S7 Pre-Bac revision entries link here with URL parameters
  // (?scope=s7-prebac&count=20&timer=1) to preselect the set, the
  // number of questions and the timer. Any existing scope value works
  // the same way; unknown/missing values are ignored, so exam.html
  // without parameters is unchanged. See make_ict_prebac.py.
  var prebacNote = document.getElementById('prebac-note');
  function syncPrebacNote() {
    if (prebacNote) prebacNote.hidden = scopeSelect.value !== 's7-prebac';
  }
  (function applyUrlParams() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) { return; }
    var scope = params.get('scope');
    if (scope && Array.prototype.some.call(scopeSelect.options,
        function (option) { return option.value === scope; })) {
      scopeSelect.value = scope;
    }
    var count = params.get('count');
    if (count) {
      setup.querySelectorAll('input[name="exam-count"]').forEach(
        function (radio) { radio.checked = radio.value === count; });
      if (!setup.querySelector('input[name="exam-count"]:checked')) {
        setup.querySelector('input[name="exam-count"][value="10"]')
          .checked = true;
      }
    }
    if (timerCheck && params.get('timer') === '1') {
      timerCheck.checked = true;
    }
  })();
  scopeSelect.addEventListener('change', syncPrebacNote);
  syncPrebacNote();
  // ict-prebac:end
  // ict-index-examen:start
  // BAC scope (s7-bac): same core S7 bank as Pre-Bac, chosen from the
  // BAC button inside S7; its note shows only for that scope.
  var bacNote = document.getElementById('bac-note');
  function syncBacNote() {
    if (bacNote) bacNote.hidden = scopeSelect.value !== 's7-bac';
  }
  scopeSelect.addEventListener('change', syncBacNote);
  syncBacNote();
  // ict-index-examen:end
  refreshPoolNote();

  function formatTime(ms) {
    var seconds = Math.floor(ms / 1000);
    var minutes = Math.floor(seconds / 60);
    seconds = seconds % 60;
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }
  function stopTimer() {
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
  }
  function startTimer() {
    stopTimer();
    startedAt = Date.now();
    timerEl.hidden = !timerOn;
    if (!timerOn) return;
    timerEl.textContent = 'Time: 0:00';
    timerId = setInterval(function () {
      timerEl.textContent = 'Time: ' + formatTime(Date.now() - startedAt);
    }, 500);
  }

  function renderQuestion() {
    var item = questions[current];
    statusEl.textContent = 'Question ' + (current + 1) + ' of ' + questions.length +
      ' · ' + item.entry.subject + ' (' + item.entry.year + ')';
    questionEl.innerHTML = item.entry.question;
    optionsEl.innerHTML = '';
    item.options.forEach(function (optionHtml, pos) {
      var label = document.createElement('label');
      label.className = 'exam-option';
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'exam-answer';
      input.value = String(pos);
      input.addEventListener('change', function () { nextBtn.disabled = false; });
      var text = document.createElement('span');
      text.innerHTML = optionHtml;
      label.appendChild(input);
      label.appendChild(text);
      optionsEl.appendChild(label);
    });
    nextBtn.disabled = true;
    nextBtn.textContent = current === questions.length - 1 ? 'Finish exam' : 'Next question';
    questionEl.focus();
  }

  function startExam() {
    var pool = poolForScope(bank, scopeSelect.value);
    questions = pickQuestions(pool, chosenCount(), Math.random);
    answers = [];
    current = 0;
    timerOn = !!(timerCheck && timerCheck.checked);
    setup.hidden = true;
    resultsSection.hidden = true;
    examSection.hidden = false;
    startTimer();
    renderQuestion();
  }

  function finishExam() {
    stopTimer();
    var elapsed = Date.now() - startedAt;
    var correct = 0;
    questions.forEach(function (item, i) {
      var mistakeKey = item.entry.page + '#' + item.entry.index;  // ict-review
      if (answers[i] === item.correctPos) {
        correct++;
        if (window.EEB3Progress) {
          window.EEB3Progress.markDone(mistakeKey);
        }
        if (window.EEB3Mistakes) window.EEB3Mistakes.clear(mistakeKey);  // ict-review
      } else if (window.EEB3Mistakes) {
        window.EEB3Mistakes.record(mistakeKey);  // ict-review
      }
    });
    var percent = questions.length
      ? Math.round(100 * correct / questions.length) : 0;
    scoreEl.textContent = 'You scored ' + correct + ' out of ' +
      questions.length + ' (' + percent + '%).';
    timeEl.hidden = !timerOn;
    if (timerOn) timeEl.textContent = 'Time taken: ' + formatTime(elapsed) + '.';
    reviewEl.innerHTML = '';
    questions.forEach(function (item, i) {
      var li = document.createElement('li');
      var q = document.createElement('p');
      q.className = 'review-q';
      q.innerHTML = item.entry.question;
      li.appendChild(q);
      var yours = document.createElement('p');
      yours.className = 'review-answer';
      var yoursLabel = document.createElement('span');
      var wasCorrect = answers[i] === item.correctPos;
      yoursLabel.className = wasCorrect ? 'is-correct' : 'is-wrong';
      yoursLabel.textContent = wasCorrect ? '✓ Your answer: ' : '✗ Your answer: ';
      yours.appendChild(yoursLabel);
      var yoursText = document.createElement('span');
      yoursText.innerHTML = item.options[answers[i]];
      yours.appendChild(yoursText);
      li.appendChild(yours);
      if (!wasCorrect) {
        var right = document.createElement('p');
        right.className = 'review-answer';
        var rightLabel = document.createElement('span');
        rightLabel.className = 'is-correct';
        rightLabel.textContent = 'Correct answer: ';
        right.appendChild(rightLabel);
        var rightText = document.createElement('span');
        rightText.innerHTML = item.options[item.correctPos];
        right.appendChild(rightText);
        li.appendChild(right);
      }
      var explain = document.createElement('div');
      explain.className = 'review-explain';
      var explainLabel = document.createElement('strong');
      explainLabel.textContent = 'Explanation: ';
      explain.appendChild(explainLabel);
      var explainText = document.createElement('span');
      explainText.innerHTML = item.entry.explanation;
      explain.appendChild(explainText);
      li.appendChild(explain);
      var subject = document.createElement('p');
      subject.className = 'review-subject';
      var link = document.createElement('a');
      link.href = item.entry.page;
      link.textContent = 'Practise in ' + item.entry.subject +
        ' (' + item.entry.year + ') →';
      subject.appendChild(link);
      li.appendChild(subject);
      reviewEl.appendChild(li);
    });
    examSection.hidden = true;
    resultsSection.hidden = false;
    document.getElementById('exam-results-title').focus();
  }

  setup.addEventListener('submit', function (e) {
    e.preventDefault();
    startExam();
  });
  nextBtn.addEventListener('click', function () {
    var checked = optionsEl.querySelector('input[name="exam-answer"]:checked');
    if (!checked) return;
    answers[current] = parseInt(checked.value, 10);
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else {
      finishExam();
    }
  });
  againBtn.addEventListener('click', startExam);
  changeBtn.addEventListener('click', function () {
    resultsSection.hidden = true;
    setup.hidden = false;
    refreshPoolNote();
    scopeSelect.focus();
  });
})();
