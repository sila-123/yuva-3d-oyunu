/* ==========================================================================
   1. ODA EKRANI — KELİME TAHMİNİ & GİZLİ NESNE AVI (CORE LOOP)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let els = {};

  function getTargetObj() {
    const id = G.state.room.targetId;
    if (id && G.data.ENGLISH_WORD_MAP && G.data.ENGLISH_WORD_MAP[id]) {
      return G.data.ENGLISH_WORD_MAP[id];
    }
    return G.data.ROOM_OBJECTS.find((o) => o.id === id) || G.data.ROOM_OBJECTS[0];
  }

  function pickNextTarget(excludeId) {
    const isEn = G.state.lang === 'en';
    const tier = G.getCefrTier(G.state.level || 1);
    let pool = [];

    if (isEn && G.data.ENGLISH_WORDS_BY_CEFR && G.data.ENGLISH_WORDS_BY_CEFR[tier]) {
      const allTier = G.data.ENGLISH_WORDS_BY_CEFR[tier];
      const mastered = (G.state.masteredWords && G.state.masteredWords[tier]) || [];
      // Öncelik: Henüz öğrenilmemiş (100'lük sayacı artıracak) kelimeler!
      const unmastered = allTier.filter((w) => !mastered.includes(w.id) && w.id !== excludeId);
      pool = unmastered.length > 0 ? unmastered : allTier.filter((w) => w.id !== excludeId);
    } else {
      const masteredTr = (G.state.levelStats && G.state.levelStats.uniqueTrWords) || [];
      const unmasteredTr = G.data.ROOM_OBJECTS.filter((o) => !masteredTr.includes(o.id) && o.id !== excludeId);
      pool = unmasteredTr.length > 0 ? unmasteredTr : G.data.ROOM_OBJECTS.filter((o) => o.id !== excludeId);
    }

    if (!pool.length) pool = G.data.ROOM_OBJECTS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    G.state.room.targetId = chosen.id;
    G.state.room.guessed = false;
    G.state.room.hintRevealed = false;
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint();
    // Nesneler kelime yazılmadan ÖNCE zaten 2 katlı dubleks evin içine ve kapalı dolaplara saklanmış olsun!
    spawnHiddenItems();
  }

  function spawnHiddenItems() {
    const count = 3 + Math.floor(Math.random() * 3); // 3 ila 5 adet
    const totalSpots = (G.world3d && G.world3d.SPOTS_COUNT) || 24;
    const cabCount = (G.world3d && G.world3d.CABINET_SPOT_COUNT) || 5;

    // En az 1-2 nesne mutlaka KAPALI DOLAPLARIN İÇ RAFLARINA saklansın!
    const cabIndices = Array.from({ length: cabCount }, (_, i) => i);
    const openIndices = Array.from({ length: totalSpots - cabCount }, (_, i) => i + cabCount);
    const inCabinetQty = Math.min(2, Math.max(1, Math.floor(count / 2)));

    const chosenSpots = [];
    for (let i = 0; i < inCabinetQty && cabIndices.length; i++) {
      const p = Math.floor(Math.random() * cabIndices.length);
      chosenSpots.push(cabIndices.splice(p, 1)[0]);
    }
    while (chosenSpots.length < count && openIndices.length) {
      const p = Math.floor(Math.random() * openIndices.length);
      chosenSpots.push(openIndices.splice(p, 1)[0]);
    }

    const spawned = chosenSpots.map((spotIndex, i) => ({
      uid: 'item_' + Date.now() + '_' + i,
      spotIndex,
      inCabinet: spotIndex < cabCount,
      collected: false
    }));
    G.state.room.spawnedItems = spawned;
    G.save();
  }

  function speakTargetWord() {
    if (!('speechSynthesis' in window)) {
      G.ui.toast('Tarayıcın sesli telaffuzu desteklemiyor.', 'warn');
      return;
    }
    const target = getTargetObj();
    const isEn = G.state.lang === 'en';
    const word = isEn ? target.enName : target.name;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = isEn ? 'en-US' : 'tr-TR';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  }

  function showFloatingFx(xPct, yPct, text) {
    const node = document.createElement('div');
    node.className = 'floating-fx';
    node.style.left = xPct + '%';
    node.style.top = yPct + '%';
    node.textContent = text;
    els.fxLayer.appendChild(node);
    setTimeout(() => node.remove(), 1100);
  }

  function handleGuess(e) {
    e.preventDefault();
    if (G.state.room.guessed) return;

    const val = G.utils.normalizeTR(els.guessInput.value);
    if (!val) return;

    const target = getTargetObj();
    const isEn = G.state.lang === 'en';
    const accepted = isEn
      ? [...(target.enAliases || []), target.enName].map((a) => (a || '').trim().toLowerCase())
      : [...(target.aliases || []), target.name].map((a) => G.utils.normalizeTR(a));

    const checkVal = isEn ? (els.guessInput.value || '').trim().toLowerCase().replace(/\s+/g, ' ') : val;

    if (accepted.includes(checkVal)) {
      G.audio.correct();
      G.state.room.guessed = true;
      // Benzersiz kelime öğrenme sayacını güncelle (aynı kelime tekrar sayılırsa artmaz!)
      const masterRes = G.recordMasteredWord(target, isEn);
      if (!G.state.room.spawnedItems || G.state.room.spawnedItems.length === 0) {
        spawnHiddenItems();
      } else {
        G.save();
      }
      const count = G.state.room.spawnedItems.length;
      const dispName = isEn ? target.enName : target.name;
      els.guessInput.value = '';
      closeWordModal();
      const masterNote = masterRes.isNew
        ? ` (${isEn ? target.cefr : 'Kelime'}: ${masterRes.count}/${masterRes.target} ✨)`
        : ` (Daha önce öğrenildi: ${masterRes.count}/${masterRes.target})`;
      G.ui.toast(`🎉 ${isEn ? 'Correct!' : 'Doğru Tahmin!'} ${count} adet ${dispName} bul!${masterNote}`, 'success');
      render();
    } else {
      G.audio.wrong();
      els.guessInput.classList.remove('shake');
      void els.guessInput.offsetWidth;
      els.guessInput.classList.add('shake');
      G.ui.toast(isEn ? 'Not quite! Try again or use Hint / Listen 🔊' : 'Hmm, bu değil gibi! Tekrar dene veya ipucu al.', 'warn');
    }
  }

  function handleHint() {
    if (G.state.room.guessed) return;
    if (G.state.room.hintRevealed) {
      G.ui.toast('Bu tur için ipucu zaten açık!');
      return;
    }
    if (G.state.hintsLeft <= 0) {
      G.ui.toast('Bugünkü ipucu hakkın bitti! Yeni gün başlat veya evini geliştir.', 'warn');
      return;
    }
    G.audio.click();
    G.state.hintsLeft -= 1;
    G.state.room.hintRevealed = true;
    G.save();
    render();
    G.ui.updateHUD();
  }

  function collectHiddenItem(uid, xPct = 50, yPct = 50) {
    if (!G.state.room.guessed) {
      G.audio.click();
      G.ui.toast('🔍 Bu nesneyi toplamak için önce yukarıdaki karttan adını tahmin et!', 'warn');
      return false;
    }
    const item = G.state.room.spawnedItems.find((it) => it.uid === uid);
    if (!item || item.collected) return false;

    item.collected = true;
    G.audio.pickup();
    const cabCount = (G.world3d && G.world3d.CABINET_SPOT_COUNT) || 5;
    const isFromCabinet = item.inCabinet || (typeof item.spotIndex === 'number' && item.spotIndex < cabCount);
    if (isFromCabinet) {
      G.recordLevelProgress('cabinetFinds', 1);
      showFloatingFx(xPct, yPct, '🚪 Dolaptan Bulundu!');
    } else {
      showFloatingFx(xPct, yPct, '✨ Bulundu!');
    }

    const remaining = G.state.room.spawnedItems.filter((it) => !it.collected).length;
    if (G.world3d && G.world3d.clearHint) {
      G.world3d.clearHint('hiddenItem', uid);
    }
    G.save();
    updateHuntProgressUI();

    if (remaining === 0) {
      setTimeout(completeRound, 420);
    }
    return true;
  }

  function completeRound() {
    const target = getTargetObj();
    const isEn = G.state.lang === 'en';
    const lvl = G.state.level || 1;
    const cefr = G.getCefrTier(lvl);
    const bonuses = G.getPassiveBonuses();
    // Ödüller seviye (A1 -> B2) ile orantılı artar!
    const levelMult = 1 + (lvl - 1) * 0.22;
    const baseGold = (32 + Math.floor(Math.random() * 24)) * levelMult;
    const totalGold = Math.round(baseGold * (1 + bonuses.goldBonusPct / 100));

    G.state.gold += totalGold;

    // Rastgele bahçe/inşaat malzemesi ödülü (yüksek seviyede daha fazla malzeme!)
    const matBonus = lvl >= 7 ? 2 : 1;
    const rewardRoll = Math.random();
    let rewardText = `+${totalGold} 🪙`;

    if (rewardRoll < 0.35) {
      const seedKeys = Object.keys(G.data.CROPS);
      const sKey = seedKeys[Math.floor(Math.random() * 3)];
      G.state.seeds[sKey] = (G.state.seeds[sKey] || 0) + matBonus;
      rewardText += `, +${matBonus} ${G.data.CROPS[sKey].emoji} ${G.data.CROPS[sKey].name} Tohumu`;
    } else if (rewardRoll < 0.65) {
      const amt = matBonus + Math.floor(Math.random() * 2);
      G.state.materials.wood += amt;
      rewardText += `, +${amt} 🪵 Odun`;
    } else if (rewardRoll < 0.85) {
      G.state.materials.brick += matBonus;
      rewardText += `, +${matBonus} 🧱 Tuğla`;
    } else {
      G.state.materials.fertilizer += matBonus;
      rewardText += `, +${matBonus} ✨ Gübre`;
    }

    if (Math.random() < 0.28) {
      G.state.gifts += 1;
      rewardText += `, +1 🎁 Hediye Kutusu!`;
    }

    G.audio.coin();
    const dispName = isEn ? target.enName : target.name;
    G.ui.toast(`🏆 [${cefr}] Tüm ${dispName} toplandı! Kazanç: ${rewardText}`, 'success');

    G.addQuestProgress('room_rounds', 1);

    // OTOMATİK SEVİYE ATLAMA KAPATILDI! Seviye yalnızca tüm görev & kelime şartları dolunca oyuncu onayıyla artar.
    G.state.room.round += 1;
    if (G.state.room.round % 2 === 1 && !G.state.quiz.ready) {
      G.state.quiz.ready = true;
      G.state.quiz.cooldownSec = 0;
    }

    pickNextTarget(target.id);
    render();
    G.ui.updateHUD();
    if (G.garden && G.garden.render) G.garden.render();
    if (G.town && G.town.render) G.town.render();
  }

  function updateHuntProgressUI() {
    const items = G.state.room.spawnedItems;
    const total = items.length;
    const found = items.filter((i) => i.collected).length;
    const target = getTargetObj();
    const isEn = G.state.lang === 'en';
    const dispName = isEn ? target.enName : target.name;
    if (els.huntHudText) els.huntHudText.textContent = `🔍 ${dispName}: ${found} / ${total}`;
    if (els.huntDots) {
      els.huntDots.innerHTML = items
        .map((i) => `<span class="hunt-dot ${i.collected ? 'found' : ''}"></span>`)
        .join('');
    }
  }

  function openWordModal() {
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('wordGuess');
    render();
    if (els.wordModal) {
      els.wordModal.classList.remove('hidden');
      if (!G.state.room.guessed && els.guessInput) {
        setTimeout(() => els.guessInput.focus(), 60);
      }
    }
  }

  function closeWordModal() {
    if (els.wordModal) els.wordModal.classList.add('hidden');
  }

  function render() {
    if (!G.state.room.targetId) {
      pickNextTarget(null);
    }
    const target = getTargetObj();
    const isEn = G.state.lang === 'en';
    const lvl = G.state.level || 1;
    const cefr = G.getCefrTier(lvl);
    const bonuses = G.getPassiveBonuses();
    const dispName = isEn ? target.enName : target.name;
    const prog = G.getLevelRequirementsStatus();

    if (els.targetSvgBox) els.targetSvgBox.innerHTML = target.svg;
    if (els.roomRoundBadge) els.roomRoundBadge.textContent = `${cefr} • Tur #${G.state.room.round}`;
    if (els.hintCount) els.hintCount.textContent = G.state.hintsLeft;
    if (els.wordCefrTag) {
      els.wordCefrTag.textContent = isEn
        ? `CEFR: ${cefr} (${prog.wordDone}/${prog.wordTarget} Kelime) • Lvl ${lvl}`
        : `Türkçe (${prog.wordDone}/${prog.wordTarget} Kelime) • Lvl ${lvl}`;
    }
    if (els.guessInput) els.guessInput.placeholder = isEn ? 'Type English word...' : 'Nesnenin adını yaz...';
    if (els.btnSpeakWord) els.btnSpeakWord.textContent = isEn ? '🔊 Listen' : '🔊 Dinle';
    if (els.roomBonusInfo) {
      els.roomBonusInfo.textContent = `🏡 Ev Bonusu: +%${bonuses.goldBonusPct} altın` +
        (bonuses.gardenSpeedPct > 0 ? ` • +%${bonuses.gardenSpeedPct} hızlı bahçe` : '');
    }

    if (!G.state.room.spawnedItems || G.state.room.spawnedItems.length === 0) {
      spawnHiddenItems();
    }
    G.state.room.spawnedItems.forEach((it, idx) => {
      if (typeof it.spotIndex !== 'number') it.spotIndex = idx;
    });
    if (G.world3d) G.world3d.syncHiddenItems(target.modelId || target.id, G.state.room.spawnedItems);

    if (!G.state.room.guessed) {
      if (els.targetPromptTitle) {
        els.targetPromptTitle.textContent = isEn ? 'What is this object in English?' : 'Bu nesnenin adı nedir?';
      }
      if (els.targetHintText) {
        if (G.state.room.hintRevealed) {
          const masked = dispName[0] + ' ' + '_ '.repeat(Math.max(1, dispName.length - 1)).trim();
          els.targetHintText.textContent = isEn
            ? `💡 Türkçe: "${target.name}" • Starts with: ${masked} (${dispName.length} letters)`
            : `💡 İpucu: "${target.hint}" (${target.name.length} harf: ${masked})`;
        } else {
          els.targetHintText.textContent = isEn
            ? `💡 Türkçe Anlamı: "${target.name}" (${target.category || 'Nesne'}) — İngilizce karşılığını yaz!`
            : 'Bu nesneler 2 katlı evde ve kapalı dolaplarda saklı! Adını bil ve toplamaya başla!';
        }
      }
      if (els.guessForm) els.guessForm.classList.remove('hidden');
      if (els.huntHudPill) els.huntHudPill.classList.add('hidden');
    } else {
      const count = G.state.room.spawnedItems.length;
      if (els.targetPromptTitle) els.targetPromptTitle.textContent = `${isEn ? 'Find' : 'Hedef'}: ${dispName}`;
      if (els.targetHintText) els.targetHintText.textContent = `1. ve 2. katta & kapalı dolapların içinde saklı ${count} adet ${dispName} topla!`;
      if (els.guessForm) els.guessForm.classList.add('hidden');
      if (els.huntHudPill) els.huntHudPill.classList.remove('hidden');
      updateHuntProgressUI();
    }
  }

  function init() {
    els = {
      wordModal: document.getElementById('wordModal'),
      btnCloseWordModal: document.getElementById('btnCloseWordModal'),
      targetSvgBox: document.getElementById('targetSvgBox'),
      roomRoundBadge: document.getElementById('roomRoundBadge'),
      targetPromptTitle: document.getElementById('targetPromptTitle'),
      targetHintText: document.getElementById('targetHintText'),
      guessForm: document.getElementById('guessForm'),
      guessInput: document.getElementById('guessInput'),
      btnHint: document.getElementById('btnHint'),
      btnSpeakWord: document.getElementById('btnSpeakWord'),
      wordCefrTag: document.getElementById('wordCefrTag'),
      hintCount: document.getElementById('hintCount'),
      huntHudPill: document.getElementById('huntHudPill'),
      huntHudText: document.getElementById('huntHudText'),
      huntDots: document.getElementById('huntDots'),
      fxLayer: document.getElementById('roomFxLayer'),
      roomBonusInfo: document.getElementById('roomBonusInfo')
    };

    if (els.guessForm) els.guessForm.addEventListener('submit', handleGuess);
    if (els.btnHint) els.btnHint.addEventListener('click', handleHint);
    if (els.btnSpeakWord) els.btnSpeakWord.addEventListener('click', speakTargetWord);
    if (els.btnCloseWordModal) els.btnCloseWordModal.addEventListener('click', closeWordModal);
    if (els.wordModal) {
      els.wordModal.addEventListener('click', (e) => {
        if (e.target === els.wordModal) closeWordModal();
      });
    }
    render();
  }

  G.room = { init, render, openWordModal, closeWordModal, pickNextTarget, collectFrom3D: collectHiddenItem };
})(window.YuvaGame);
