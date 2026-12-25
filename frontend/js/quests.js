/* ==========================================================================
   5. GÜNLÜK ALIŞVERİŞ LİSTESİ & GÜNLÜK GÖREVLER
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let els = {};

  function isShoppingComplete() {
    return G.state.daily.shoppingList.every((item) => item.bought >= item.target);
  }

  function getClaimableCount() {
    let count = 0;
    if (isShoppingComplete() && !G.state.daily.shoppingClaimed) count++;
    G.state.daily.quests.forEach((q) => {
      if (!q.claimed && q.progress >= q.target) count++;
    });
    if (G.canLevelUp && G.canLevelUp()) count++;
    return count;
  }

  function claimShoppingReward() {
    if (!isShoppingComplete() || G.state.daily.shoppingClaimed) return;
    G.state.daily.shoppingClaimed = true;
    G.state.gold += 80;
    G.state.gifts += 1;
    G.save();
    render();
    G.ui.updateHUD();
    G.ui.updateBadges();
    G.ui.openGiftBox();
  }

  function claimQuest(questId) {
    const q = G.state.daily.quests.find((x) => x.id === questId);
    if (!q || q.claimed || q.progress < q.target) return;

    q.claimed = true;
    G.state.gold += q.rewardGold;
    const extras = [];
    if (q.rewardMat) {
      Object.entries(q.rewardMat).forEach(([k, v]) => {
        G.state.materials[k] = (G.state.materials[k] || 0) + v;
        extras.push(`+${v} ${k === 'wood' ? '🪵 Odun' : k === 'brick' ? '🧱 Tuğla' : '✨ Gübre'}`);
      });
    }
    G.audio.coin();
    G.ui.toast(`⭐ Görev ödülü alındı: +${q.rewardGold} 🪙 ${extras.join(', ')}`, 'success');
    G.save();
    render();
    G.ui.updateHUD();
    G.ui.updateBadges();
    if (G.town && G.town.render) G.town.render();
  }

  function handleNewDay() {
    G.audio.correct();
    G.startNewDay();
    G.ui.toast(`🌅 Gün ${G.state.day} başladı! Yeni alışveriş listesi, görevler ve pazar fiyatları yenilendi!`, 'success');
    render();
    G.ui.updateHUD();
    G.ui.updateBadges();
    if (G.room && G.room.render) G.room.render();
    if (G.shop && G.shop.render) G.shop.render();
    if (G.garden && G.garden.render) G.garden.render();
  }

  function renderLevelSummaryCard() {
    if (!els.levelSummary || !G.getLevelRequirementsStatus) return;
    const st = G.getLevelRequirementsStatus();
    const missingTasks = st.tasks.filter((t) => !t.done);
    const tierNextTxt = st.isEn && st.nextCefr ? ` (${st.cefr} → ${st.nextCefr})` : '';

    els.levelSummary.innerHTML = `
      <div class="level-summary-head">
        <div>
          <h4 style="margin:0;">⭐ Seviye ${st.level} → Seviye ${st.nextLevel}${tierNextTxt} Şartları</h4>
          <span class="small muted">${st.isEn ? `İngilizce Modu: ${st.cefr} seviyesinde 100 benzersiz kelime + görevler` : `Türkçe Modu: Benzersiz kelime + oyun içi görevler`}</span>
        </div>
        ${
          st.canAdvance
            ? `<button type="button" class="btn-primary btn-levelup-inline" id="btnQuestsLevelUp">🚀 Seviye Atla!</button>`
            : `<button type="button" class="btn-secondary" id="btnQuestsOpenLevelModal">📊 Detaylı Gör</button>`
        }
      </div>
      <div class="level-summary-bars">
        <div class="level-prog-box">
          <div class="level-prog-top">
            <span>📖 Doğru Bilinen Benzersiz Kelime${st.isEn ? ` (${st.cefr})` : ''}</span>
            <b>${st.wordDone} / ${st.wordTarget}</b>
          </div>
          <div class="quest-bar-track"><div class="quest-bar-fill ${st.wordsComplete ? 'bar-done' : ''}" style="width:${st.wordPct}%"></div></div>
          <div class="small muted">${st.wordsComplete ? '✅ Kelime şartı tamamlandı!' : `Kalan: ${st.wordsRemaining} benzersiz kelime`}</div>
        </div>
        <div class="level-prog-box">
          <div class="level-prog-top">
            <span>🎯 Tamamlanan Seviye Görevleri</span>
            <b>${st.completedTasksCount} / ${st.totalTasksCount}</b>
          </div>
          <div class="quest-bar-track"><div class="quest-bar-fill ${st.tasksComplete ? 'bar-done' : ''}" style="width:${st.tasksPct}%"></div></div>
          <div class="small muted">${
            missingTasks.length === 0
              ? '✅ Tüm seviye görevleri tamamlandı!'
              : 'Eksik: ' + missingTasks.map((t) => `${t.icon} ${t.title} (${t.current}/${t.target})`).join(' • ')
          }</div>
        </div>
      </div>
    `;

    const btnUp = document.getElementById('btnQuestsLevelUp');
    if (btnUp) {
      btnUp.addEventListener('click', () => {
        if (G.ui && G.ui.triggerLevelUp) G.ui.triggerLevelUp();
      });
    }
    const btnDet = document.getElementById('btnQuestsOpenLevelModal');
    if (btnDet) {
      btnDet.addEventListener('click', () => {
        closeQuests();
        if (G.ui && G.ui.openLevelModal) G.ui.openLevelModal();
      });
    }
  }

  function render() {
    renderLevelSummaryCard();
    // 1. Günlük Alışveriş Listesi
    const shopDone = isShoppingComplete();
    els.shoppingStatusPill.textContent = G.state.daily.shoppingClaimed
      ? 'Ödül Alındı ✅'
      : shopDone
        ? 'Sandık Hazır! 🎁'
        : 'Devam Ediyor';

    els.shoppingList.innerHTML = G.state.daily.shoppingList
      .map((item) => {
        const done = item.bought >= item.target;
        return `
          <li class="shopping-row ${done ? 'done' : ''}">
            <span>${done ? '✅' : '⬜'} ${item.emoji} ${item.name}</span>
            <span>${item.bought} / ${item.target}</span>
          </li>
        `;
      })
      .join('');

    if (shopDone && !G.state.daily.shoppingClaimed) {
      els.btnClaimShopping.classList.remove('hidden');
    } else {
      els.btnClaimShopping.classList.add('hidden');
    }

    // 2. Günlük Görevler
    const completedQ = G.state.daily.quests.filter((q) => q.claimed).length;
    els.questsStatusPill.textContent = `${completedQ} / ${G.state.daily.quests.length}`;

    els.questsList.innerHTML = G.state.daily.quests
      .map((q) => {
        const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
        const canClaim = !q.claimed && q.progress >= q.target;
        return `
          <div class="quest-item">
            <div class="quest-top">
              <span class="quest-title">${q.title}</span>
              <span class="quest-reward-badge">+${q.rewardGold} 🪙</span>
            </div>
            <div class="quest-bar-track">
              <div class="quest-bar-fill" style="width:${pct}%"></div>
            </div>
            <div class="quest-bottom">
              <span>İlerleme: ${q.progress} / ${q.target}</span>
              ${
                q.claimed
                  ? `<span style="color:#2f6e3f;">✅ Alındı</span>`
                  : canClaim
                    ? `<button class="btn-primary" style="padding:5px 12px;font-size:0.82rem;" data-claim-quest="${q.id}">Ödülü Al!</button>`
                    : `<span>Devam ediyor...</span>`
              }
            </div>
          </div>
        `;
      })
      .join('');

    els.questsList.querySelectorAll('[data-claim-quest]').forEach((b) => {
      b.addEventListener('click', () => claimQuest(b.dataset.claimQuest));
    });
  }

  function openQuests() {
    G.audio.click();
    render();
    if (els.modal) els.modal.classList.remove('hidden');
  }

  function closeQuests() {
    if (els.modal) els.modal.classList.add('hidden');
  }

  function init() {
    els = {
      modal: document.getElementById('questsModal'),
      btnOpen: document.getElementById('btnOpenQuests'),
      btnClose: document.getElementById('btnCloseQuestsModal'),
      shoppingStatusPill: document.getElementById('shoppingStatusPill'),
      shoppingList: document.getElementById('dailyShoppingList'),
      btnClaimShopping: document.getElementById('btnClaimShopping'),
      questsStatusPill: document.getElementById('questsStatusPill'),
      questsList: document.getElementById('dailyQuestsList'),
      levelSummary: document.getElementById('questsLevelSummary'),
      btnNewDay: document.getElementById('btnNewDay')
    };

    if (els.btnOpen) els.btnOpen.addEventListener('click', openQuests);
    if (els.btnClose) els.btnClose.addEventListener('click', closeQuests);
    if (els.modal) {
      els.modal.addEventListener('click', (e) => {
        if (e.target === els.modal) closeQuests();
      });
    }
    els.btnClaimShopping.addEventListener('click', claimShoppingReward);
    els.btnNewDay.addEventListener('click', handleNewDay);
    render();
  }

  G.quests = { init, render, getClaimableCount, openQuests, closeQuests };
})(window.YuvaGame);
