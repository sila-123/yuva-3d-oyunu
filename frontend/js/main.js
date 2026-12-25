/* ==========================================================================
   ANA BAŞLATICI, SEKME YÖNETİMİ, HUD, HEDİYE KUTUSU VE TOAST SİSTEMİ
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  function toast(message, type = '') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function updateHUD() {
    document.getElementById('hudGold').textContent = G.state.gold;
    document.getElementById('hudDay').textContent = G.state.day;
    document.getElementById('hudWood').textContent = G.state.materials.wood;
    document.getElementById('hudBrick').textContent = G.state.materials.brick;
    document.getElementById('hudGlass').textContent = G.state.materials.glass;
    document.getElementById('hudTile').textContent = G.state.materials.tile;
    document.getElementById('hudFertilizer').textContent = G.state.materials.fertilizer;

    const lvlEl = document.getElementById('hudLevel');
    const cefrEl = document.getElementById('hudCefr');
    const cefrBadge = document.getElementById('hudCefrBadge');
    const btnLevelUp = document.getElementById('btnHudLevelUp');
    if (lvlEl) lvlEl.textContent = G.state.level || 1;
    if (cefrEl) cefrEl.textContent = G.getCefrTier(G.state.level || 1);

    const readyToLevel = G.canLevelUp ? G.canLevelUp() : false;
    if (btnLevelUp) btnLevelUp.classList.toggle('hidden', !readyToLevel);
    if (cefrBadge) cefrBadge.classList.toggle('ready-to-level', readyToLevel);

    const langBtn = document.getElementById('btnToggleLang');
    if (langBtn) langBtn.textContent = G.state.lang === 'en' ? '🌐 EN' : '🌐 TR';

    const giftBtn = document.getElementById('hudGiftBtn');
    const giftVal = document.getElementById('hudGifts');
    giftVal.textContent = G.state.gifts;
    giftBtn.classList.toggle('hidden', G.state.gifts <= 0);

    const quizBtn = document.getElementById('btnSurpriseQuiz');
    quizBtn.classList.toggle('quiz-ready', G.state.quiz.ready);

    const soundBtn = document.getElementById('btnSoundToggle');
    soundBtn.textContent = G.state.soundEnabled ? '🔊' : '🔇';
  }

  function updateBadges() {
    const claimQuests = G.quests && G.quests.getClaimableCount ? G.quests.getClaimableCount() : 0;
    const badgeQuests = document.getElementById('badgeQuests');
    if (badgeQuests) {
      if (claimQuests > 0) {
        badgeQuests.textContent = claimQuests;
        badgeQuests.classList.remove('hidden');
      } else {
        badgeQuests.classList.add('hidden');
      }
    }
  }

  function switchTab(tabName) {
    if (tabName === 'shop' && G.shop) G.shop.openShop('grocery');
    if (tabName === 'quests' && G.quests) G.quests.openQuests();
  }

  function openGiftBox() {
    if (G.state.gifts <= 0) return;
    G.state.gifts -= 1;

    const gold = 55 + Math.floor(Math.random() * 45);
    const wood = 2 + Math.floor(Math.random() * 2);
    const brick = 1 + Math.floor(Math.random() * 2);
    const fert = 1;
    const seedKeys = Object.keys(G.data.CROPS);
    const randomSeed = seedKeys[Math.floor(Math.random() * seedKeys.length)];

    G.state.gold += gold;
    G.state.materials.wood += wood;
    G.state.materials.brick += brick;
    G.state.materials.fertilizer += fert;
    G.state.seeds[randomSeed] = (G.state.seeds[randomSeed] || 0) + 2;

    G.audio.gift();
    G.save();
    updateHUD();

    const list = document.getElementById('giftRewardsList');
    list.innerHTML = `
      <span class="gift-reward-pill">+${gold} 🪙 Altın</span>
      <span class="gift-reward-pill">+${wood} 🪵 Odun</span>
      <span class="gift-reward-pill">+${brick} 🧱 Tuğla</span>
      <span class="gift-reward-pill">+${fert} ✨ Gübre</span>
      <span class="gift-reward-pill">+2 ${G.data.CROPS[randomSeed].emoji} ${G.data.CROPS[randomSeed].name} Tohumu</span>
    `;
    document.getElementById('giftModal').classList.remove('hidden');

    if (G.garden) G.garden.render();
    if (G.town) G.town.render();
    if (G.shop) G.shop.render();
  }

  function renderLevelModal() {
    const body = document.getElementById('levelModalBody');
    const titleEl = document.getElementById('levelModalTitle');
    const badgeEl = document.getElementById('levelModalTierBadge');
    const footerHint = document.getElementById('levelModalFooterHint');
    const btnConfirm = document.getElementById('btnConfirmLevelUp');
    if (!body || !G.getLevelRequirementsStatus) return;

    const st = G.getLevelRequirementsStatus();
    const mw = G.state.masteredWords || { A1: [], A2: [], B1: [], B2: [] };

    if (titleEl) {
      titleEl.textContent = st.isEn
        ? `⭐ Seviye ${st.level} → ${st.nextLevel} • CEFR ${st.cefr}${st.nextCefr ? ' → ' + st.nextCefr : ' (Usta)'}`
        : `⭐ Seviye ${st.level} → ${st.nextLevel} İlerleme Şartları`;
    }
    if (badgeEl) badgeEl.textContent = `Lvl ${st.level} • CEFR ${st.cefr} (${st.isEn ? 'English' : 'Türkçe'})`;

    const tasksHtml = st.tasks
      .map(
        (t) => `
        <div class="level-task-row ${t.done ? 'done' : ''}">
          <div class="level-task-top">
            <span>${t.done ? '✅' : '⬜'} ${t.icon} ${t.title}</span>
            <b>${t.current} / ${t.target}</b>
          </div>
          <div class="quest-bar-track">
            <div class="quest-bar-fill ${t.done ? 'bar-done' : ''}" style="width:${t.pct}%"></div>
          </div>
        </div>
      `
      )
      .join('');

    const cefrPillsHtml = ['A1', 'A2', 'B1', 'B2']
      .map((tier) => {
        const cnt = (mw[tier] || []).length;
        const active = tier === st.cefr ? 'active' : '';
        const done = cnt >= 100 ? 'completed' : '';
        return `<div class="cefr-tier-pill ${active} ${done}"><b>${tier}</b><span>${cnt} / 100</span></div>`;
      })
      .join('');

    body.innerHTML = `
      <div class="level-prog-section">
        <div class="level-prog-box">
          <div class="level-prog-top">
            <span>📖 Doğru Bilinen Benzersiz Kelime${st.isEn ? ` (CEFR ${st.cefr})` : ' (Bu Seviye)'}</span>
            <b>${st.wordDone} / ${st.wordTarget}</b>
          </div>
          <div class="quest-bar-track">
            <div class="quest-bar-fill ${st.wordsComplete ? 'bar-done' : ''}" style="width:${st.wordPct}%"></div>
          </div>
          <div class="small muted">
            ${
              st.wordsComplete
                ? '✅ Kelime şartı tamamlandı!'
                : `Kalan: <b>${st.wordsRemaining}</b> benzersiz kelime. (Aynı kelimeyi tekrar bilmek sayacı artırmaz.)`
            }
          </div>
        </div>

        <div class="level-prog-box">
          <div class="level-prog-top">
            <span>🎯 Tamamlanan Seviye Görevleri</span>
            <b>${st.completedTasksCount} / ${st.totalTasksCount}</b>
          </div>
          <div class="quest-bar-track">
            <div class="quest-bar-fill ${st.tasksComplete ? 'bar-done' : ''}" style="width:${st.tasksPct}%"></div>
          </div>
          <div class="small muted">
            ${st.tasksComplete ? '✅ Tüm görevler tamamlandı!' : `Kalan: <b>${st.totalTasksCount - st.completedTasksCount}</b> görev`}
          </div>
        </div>
      </div>

      <div class="level-tasks-list">
        <h4>📋 Gerekli Seviye Görevleri</h4>
        ${tasksHtml}
      </div>

      <div class="cefr-overview-box">
        <h4>🌐 İngilizce CEFR Kelime Havuzu İlerlemesi (Her Seviye 100 Kelime)</h4>
        <div class="cefr-tier-pills">${cefrPillsHtml}</div>
      </div>
    `;

    if (btnConfirm) {
      btnConfirm.disabled = !st.canAdvance;
      btnConfirm.textContent = st.canAdvance
        ? `🚀 Seviye ${st.nextLevel}'e Atla!`
        : `🔒 Şartlar Eksik (${st.wordsRemaining} kelime, ${st.totalTasksCount - st.completedTasksCount} görev)`;
    }
    if (footerHint) {
      footerHint.textContent = st.canAdvance
        ? '🎉 Harika! Tüm şartlar tamamlandı, şimdi yeni seviyeye geçebilirsin (+Altın & Hediye Sandığı)!'
        : 'Seviye otomatik artmaz; tüm görev ve benzersiz kelime şartlarını tamamlamalısın.';
    }
  }

  function openLevelModal() {
    G.audio.click();
    renderLevelModal();
    const modal = document.getElementById('levelModal');
    if (modal) modal.classList.remove('hidden');
  }

  function closeLevelModal() {
    const modal = document.getElementById('levelModal');
    if (modal) modal.classList.add('hidden');
  }

  function triggerLevelUp() {
    const res = G.performLevelUp();
    if (!res.ok) {
      G.audio.wrong();
      openLevelModal();
      toast('🔒 Seviye atlamak için tüm kelime ve görev şartlarını tamamlamalısın!', 'warn');
      return;
    }
    G.audio.gift();
    closeLevelModal();
    if (G.room) {
      G.room.pickNextTarget(null);
      G.room.render();
    }
    if (G.quests) G.quests.render();
    updateHUD();
    updateBadges();

    // Kullanıcı Girişi & Kalıcı Oturum Kontrolünü Başlat
    if (G.auth && G.auth.init) {
      G.auth.init();
    }
    const cefrMsg = res.cefrPromoted ? ` • CEFR ${res.prevCefr} → ${res.newCefr}!` : '';
    toast(`🎉 Tebrikler! Seviye ${res.newLevel} oldun!${cefrMsg} Ödül: +${res.bonusGold} 🪙 & +1 🎁`, 'success');
  }

  function refreshAllModules() {
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint();
    if (G.room && G.room.render) G.room.render();
    if (G.garden && G.garden.render) G.garden.render();
    if (G.town && G.town.render) G.town.render();
    if (G.world3d && G.world3d.syncPlacedDecor) G.world3d.syncPlacedDecor();
    if (G.shop && G.shop.render) G.shop.render();
    if (G.quests && G.quests.render) G.quests.render();
    updateHUD();
    updateBadges();
  }

  G.ui = {
    toast,
    updateHUD,
    updateBadges,
    switchTab,
    openGiftBox,
    openLevelModal,
    closeLevelModal,
    renderLevelModal,
    triggerLevelUp,
    refreshAllModules
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Sekme geçişleri
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        G.audio.click();
        switchTab(btn.dataset.tab);
      });
    });

    // Üst Bar: Kelime Tahmin Et Butonu (Her yerden anında erişim!)
    const btnHudWord = document.getElementById('btnHudWordGuess');
    if (btnHudWord) {
      btnHudWord.addEventListener('click', () => {
        G.audio.click();
        if (G.room && G.room.openWordModal) G.room.openWordModal();
      });
    }

    // Üst Bar: Tıklanabilir Hızlı Konum Menüsü (Fast Travel Dropdown)
    const zoneBtn = document.getElementById('worldZoneBadge');
    const travelMenu = document.getElementById('fastTravelMenu');

    function renderFastTravelMenu() {
      if (!travelMenu) return;
      const baseItems = [
        { id: 'room', label: '🏠 Sıcak Ev – 1. Kat (Salon & Mutfak)' },
        { id: 'room2', label: '🛏️ Sıcak Ev – 2. Kat (Yatak Odası & Banyo)' },
        { id: 'garden', label: '🌱 Bahçe & Satış Tezgahı' },
        { id: 'shop', label: '🛒 Çarşı & Alışveriş Marketi' },
        { id: 'town', label: '🏗️ Kasaba Arsaları & İnşaat Alanı' }
      ];

      const dynamicBuildings = [];
      G.data.TOWN_PLOTS.forEach((pDef) => {
        const st = G.state.town[pDef.id];
        if (st && st.owned && st.buildingType && G.data.BUILDING_TYPES[st.buildingType]) {
          const bt = G.data.BUILDING_TYPES[st.buildingType];
          dynamicBuildings.push({
            id: pDef.id,
            label: `${bt.emoji} ${bt.name} (${pDef.name})`
          });
        }
      });

      let html = baseItems
        .map((it) => `<button type="button" class="fast-travel-item" data-travel="${it.id}">${it.label}</button>`)
        .join('');

      if (dynamicBuildings.length > 0) {
        html += `<div class="fast-travel-divider"></div>` +
          dynamicBuildings
            .map((it) => `<button type="button" class="fast-travel-item" data-travel="${it.id}">${it.label}</button>`)
            .join('');
      }

      travelMenu.innerHTML = html;
      travelMenu.querySelectorAll('[data-travel]').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          G.audio.click();
          if (G.world3d && G.world3d.teleportToZone) {
            G.world3d.teleportToZone(b.dataset.travel);
          }
          travelMenu.classList.add('hidden');
          toast(`🧭 Işınlandın: ${b.textContent}`);
        });
      });
    }

    if (zoneBtn && travelMenu) {
      zoneBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        G.audio.click();
        const willOpen = travelMenu.classList.contains('hidden');
        if (willOpen) renderFastTravelMenu();
        travelMenu.classList.toggle('hidden');
      });
      document.addEventListener('click', (e) => {
        if (!travelMenu.classList.contains('hidden') && !zoneBtn.contains(e.target) && !travelMenu.contains(e.target)) {
          travelMenu.classList.add('hidden');
        }
      });
    }

    // Dil Seçici (Türkçe / English)
    const btnLang = document.getElementById('btnToggleLang');
    if (btnLang) {
      btnLang.addEventListener('click', () => {
        G.state.lang = G.state.lang === 'en' ? 'tr' : 'en';
        G.save();
        // Henüz tahmin edilmediyse yeni dilin kelime havuzundan hemen taze kelime seç
        if (G.room && !G.state.room.guessed) {
          G.room.pickNextTarget(null);
        }
        updateHUD();
        updateBadges();
        if (G.room) G.room.render();
        if (G.quests) G.quests.render();
        G.audio.click();
        const cefr = G.getCefrTier();
        const masteredCnt = (G.state.masteredWords?.[cefr] || []).length;
        toast(
          G.state.lang === 'en'
            ? `🌐 English mode (${cefr}: ${masteredCnt}/100 unique words + Speech 🔊)`
            : '🌐 Türkçe oyun modu aktif!',
          'success'
        );
      });
    }

    // Üst Bar Lvl / CEFR Rozeti -> Seviye İlerlemesi & Şartlar Modalını Aç (otomatik/hızlı atlama yok!)
    const cefrBadge = document.getElementById('hudCefrBadge');
    if (cefrBadge) {
      cefrBadge.addEventListener('click', openLevelModal);
    }

    const btnHudLevelUp = document.getElementById('btnHudLevelUp');
    if (btnHudLevelUp) {
      btnHudLevelUp.addEventListener('click', openLevelModal);
    }

    const levelModal = document.getElementById('levelModal');
    const btnCloseLevelModal = document.getElementById('btnCloseLevelModal');
    const btnConfirmLevelUp = document.getElementById('btnConfirmLevelUp');
    if (btnCloseLevelModal) btnCloseLevelModal.addEventListener('click', closeLevelModal);
    if (btnConfirmLevelUp) btnConfirmLevelUp.addEventListener('click', triggerLevelUp);
    if (levelModal) {
      levelModal.addEventListener('click', (e) => {
        if (e.target === levelModal) closeLevelModal();
      });
    }

    // Ses aç/kapat
    document.getElementById('btnSoundToggle').addEventListener('click', () => {
      G.state.soundEnabled = !G.state.soundEnabled;
      G.save();
      updateHUD();
      if (G.state.soundEnabled) G.audio.click();
    });

    // Hediye kutusu açma
    document.getElementById('hudGiftBtn').addEventListener('click', openGiftBox);
    document.getElementById('btnCloseGift').addEventListener('click', () => {
      document.getElementById('giftModal').classList.add('hidden');
    });

    // Sıfırlama modalı
    const resetModal = document.getElementById('resetModal');
    document.getElementById('btnResetGame').addEventListener('click', () => {
      G.audio.click();
      resetModal.classList.remove('hidden');
    });
    document.getElementById('btnCancelReset').addEventListener('click', () => {
      resetModal.classList.add('hidden');
    });
    document.getElementById('btnConfirmReset').addEventListener('click', () => {
      G.reset();
      resetModal.classList.add('hidden');
      refreshAllModules();
      toast('🔄 Hesabının oyun verileri başlangıç durumuna sıfırlandı!');
    });

    // Modülleri başlat (DOM elementlerini bağla)
    G.room.init();
    G.garden.init();
    G.town.init();
    G.shop.init();
    G.quests.init();
    G.quiz.init();

    // Birleşik 3D Tam Ekran Dünyayı ve Proximity Etkileşimlerini başlat
    if (G.world3d) {
      G.world3d.init({
        onCollectItem: (uid, xPct, yPct) => G.room && G.room.collectFrom3D(uid, xPct, yPct),
        onOpenWordGuess: () => G.room && G.room.openWordModal(),
        onPlotClick: (idx) => G.garden && G.garden.interactPlot(idx),
        onFertilizePlot: (idx) => G.garden && G.garden.fertilizePlot(idx),
        onCycleSeed: () => G.garden && G.garden.cycleSeed(),
        onStallClick: () => G.garden && G.garden.openStall(),
        onMarketClick: (cat) => G.shop && G.shop.openShop(cat),
        onTownPlotClick: (plotId) => G.town && G.town.buyOrUpgradePlot(plotId),
        onBuyOrUpgradePlot: (plotId) => G.town && G.town.buyOrUpgradePlot(plotId)
      });
      G.room.render();
      G.garden.render();
      G.town.render();
    }

    updateHUD();
    updateBadges();

    // Kullanıcı Girişi & Kalıcı Oturum Kontrolünü Başlat
    if (G.auth && G.auth.init) {
      G.auth.init();
    }

    // 1 saniyelik ana oyun döngüsü (Bahçe büyüme & Sürpriz Soru zamanlayıcısı)
    setInterval(() => {
      G.garden.tick();
      G.quiz.tick();
    }, 1000);
  });
})(window.YuvaGame);
