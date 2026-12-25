/* ==========================================================================
   4. MİNİ BİLGİ YARIŞMASI (TATLI SORULAR)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let els = {};
  let currentQuestion = null;
  let answered = false;

  function openQuiz() {
    if (!G.state.quiz.ready) {
      G.ui.toast(`Sürpriz soru ${G.state.quiz.cooldownSec} saniye sonra hazır olacak! 💡`);
      return;
    }
    G.audio.click();
    answered = false;
    const pool = G.data.QUIZ_QUESTIONS;
    currentQuestion = pool[Math.floor(Math.random() * pool.length)];

    els.question.textContent = currentQuestion.q;
    els.feedback.classList.add('hidden');
    els.options.innerHTML = currentQuestion.opts
      .map((opt, idx) => `<button type="button" class="quiz-option-btn" data-opt="${idx}">${['A', 'B', 'C'][idx]}) ${opt}</button>`)
      .join('');

    els.options.querySelectorAll('.quiz-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectOption(Number(btn.dataset.opt), btn));
    });

    els.modal.classList.remove('hidden');
  }

  function selectOption(idx, clickedBtn) {
    if (answered) return;
    answered = true;

    const btns = els.options.querySelectorAll('.quiz-option-btn');
    btns.forEach((b) => (b.disabled = true));

    if (idx === currentQuestion.ans) {
      clickedBtn.classList.add('correct');
      G.audio.correct();
      const giveGift = Math.random() < 0.35;
      if (giveGift) {
        G.state.gifts += 1;
        els.feedback.textContent = '🎉 Harika! Doğru bildin! +1 🎁 Hediye Kutusu kazandın!';
      } else {
        const gold = 45 + Math.floor(Math.random() * 25);
        G.state.gold += gold;
        els.feedback.textContent = `🎉 Harika! Doğru bildin! +${gold} 🪙 Altın kazandın!`;
      }
      els.feedback.className = 'quiz-feedback ok';
      G.state.quiz.answeredCount += 1;
      if (G.recordLevelProgress) G.recordLevelProgress('quizCorrect', 1);
    } else {
      clickedBtn.classList.add('wrong');
      btns[currentQuestion.ans].classList.add('correct');
      G.audio.wrong();
      els.feedback.textContent = `Olsun! Doğru cevap: "${currentQuestion.opts[currentQuestion.ans]}" (+10 🪙 teselli ödülü)`;
      els.feedback.className = 'quiz-feedback no';
      G.state.gold += 10;
    }

    // Bir sonraki sürpriz soru için 65 saniye bekleme (veya 2 oda turu)
    G.state.quiz.ready = false;
    G.state.quiz.cooldownSec = 65;
    G.save();
    G.ui.updateHUD();
  }

  function closeQuiz() {
    els.modal.classList.add('hidden');
  }

  function tick() {
    if (!G.state.quiz.ready && G.state.quiz.cooldownSec > 0) {
      G.state.quiz.cooldownSec -= 1;
      if (G.state.quiz.cooldownSec <= 0) {
        G.state.quiz.ready = true;
        G.save();
        G.ui.updateHUD();
        G.ui.toast('💡 Yeni bir Tatlı Soru hazır! Sağ üstteki butona tıkla!');
      }
    }
  }

  function init() {
    els = {
      modal: document.getElementById('quizModal'),
      btnOpen: document.getElementById('btnSurpriseQuiz'),
      btnClose: document.getElementById('btnCloseQuiz'),
      question: document.getElementById('quizTitle'),
      options: document.getElementById('quizOptions'),
      feedback: document.getElementById('quizFeedback')
    };

    els.btnOpen.addEventListener('click', openQuiz);
    els.btnClose.addEventListener('click', closeQuiz);
    els.modal.addEventListener('click', (e) => {
      if (e.target === els.modal) closeQuiz();
    });
  }

  G.quiz = { init, tick };
})(window.YuvaGame);
