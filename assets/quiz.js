// EEB3 ICT — interactive multiple-choice exercises (4 options).
// Expected markup:
// <div class="quiz" data-quiz>
//   <p class="quiz-q"><strong>1.</strong> Question…</p>
//   <div class="quiz-options">
//     <button type="button" class="quiz-opt">Option A</button>
//     <button type="button" class="quiz-opt" data-correct="true">Option B</button>
//     … (exactly 4 buttons, 1 with data-correct="true")
//   </div>
//   <p class="quiz-feedback" aria-live="polite"></p>
//   <div class="quiz-explain" hidden><strong>Explanation:</strong> …</div>
// </div>
// A wrong choice is marked without revealing the right one, and the student
// can keep trying. The correct choice locks the exercise and shows the
// explanation.
(function () {
  'use strict';
  function initQuiz(quiz) {
    var options = Array.prototype.slice.call(quiz.querySelectorAll('.quiz-opt'));
    var feedback = quiz.querySelector('.quiz-feedback');
    var explain = quiz.querySelector('.quiz-explain');
    var solved = false;
    options.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (solved || btn.disabled) return;
        if (btn.getAttribute('data-correct') === 'true') {
          solved = true;
          btn.classList.add('correct');
          btn.setAttribute('aria-pressed', 'true');
          options.forEach(function (b) { b.disabled = true; });
          if (feedback) feedback.textContent = 'Correct! Well done.';
          if (explain) explain.hidden = false;
          quiz.classList.add('solved');
        } else {
          btn.classList.add('incorrect');
          btn.disabled = true;
          btn.setAttribute('aria-pressed', 'true');
          if (feedback) feedback.textContent = 'Not that one — try again.';
        }
      });
    });
  }
  function init() {
    document.querySelectorAll('[data-quiz]').forEach(initQuiz);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
