/* ==========================================================================
   OYUN DURUMU (STATE) & LOCALSTORAGE YÖNETİMİ
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  const LEGACY_SAVE_KEY = 'sicak_yuva_save_v1';

  function getActiveSaveKey(usernameKeyOverride) {
    if (G.auth && G.auth.getSaveKey) {
      return G.auth.getSaveKey(usernameKeyOverride);
    }
    return LEGACY_SAVE_KEY;
  }

  // Türkçe karakter uyumlu küçük harf normalizasyonu
  function normalizeTR(str) {
    return (str || '')
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/\s+/g, ' ');
  }

  function createDailyShoppingList() {
    const pool = [...G.data.GROCERY_ITEMS];
    const list = [];
    for (let i = 0; i < 3; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const item = pool.splice(idx, 1)[0];
      list.push({
        id: item.id,
        name: item.name,
        emoji: item.emoji,
        target: 1 + Math.floor(Math.random() * 2), // 1 veya 2 adet
        bought: 0
      });
    }
    return list;
  }

  function createDailyQuests() {
    return [
      {
        id: 'q_room',
        title: 'Odada 3 farklı nesne bil ve topla',
        type: 'room_rounds',
        target: 3,
        progress: 0,
        rewardGold: 75,
        rewardMat: { wood: 2 },
        claimed: false
      },
      {
        id: 'q_harvest',
        title: 'Bahçeden 3 ürün hasat et',
        type: 'harvest',
        target: 3,
        progress: 0,
        rewardGold: 85,
        rewardMat: { fertilizer: 2 },
        claimed: false
      },
      {
        id: 'q_sell',
        title: 'Tezgahta 80 Altınlık satış yap',
        type: 'sell_gold',
        target: 80,
        progress: 0,
        rewardGold: 100,
        rewardMat: { brick: 2 },
        claimed: false
      }
    ];
  }

  function rollMarketMultipliers() {
    const mult = {};
    Object.keys(G.data.CROPS).forEach((k) => {
      // 0.85x - 1.35x arası günlük pazar fiyatı dalgalanması
      mult[k] = Number((0.85 + Math.random() * 0.5).toFixed(2));
    });
    return mult;
  }

  function createCustomerOrder() {
    const keys = Object.keys(G.data.CROPS);
    const cropId = keys[Math.floor(Math.random() * keys.length)];
    const qty = 2 + Math.floor(Math.random() * 2); // 2-3 adet
    const crop = G.data.CROPS[cropId];
    const bonusPrice = Math.round(crop.baseSell * qty * 1.35);
    const names = ['Ayşe Teyze', 'Fırıncı Mehmet', 'Ressam Deniz', 'Çiçekçi Zeynep', 'Komşu Kerem'];
    return {
      customer: names[Math.floor(Math.random() * names.length)],
      cropId,
      qty,
      rewardGold: bonusPrice
    };
  }

  const CEFR_ORDER = ['A1', 'A2', 'B1', 'B2'];
  const EN_WORDS_PER_TIER = 100;

  function getCefrTier(levelOrUnused) {
    if (G.state && G.state.cefrTier && CEFR_ORDER.includes(G.state.cefrTier)) {
      return G.state.cefrTier;
    }
    return 'A1';
  }

  function getNextCefrTier(tier) {
    const idx = CEFR_ORDER.indexOf(tier);
    if (idx >= 0 && idx < CEFR_ORDER.length - 1) return CEFR_ORDER[idx + 1];
    return null;
  }

  function getLevelTaskDefinitions(level) {
    if (level <= 1) {
      return [
        { id: 't_harvest', key: 'harvestCount', title: 'Bahçeden 3 ürün hasat et', icon: '🌱', target: 3 },
        { id: 't_sales', key: 'salesCount', title: 'Satış tezgahında 1 kez satış yap', icon: '🧺', target: 1 },
        { id: 't_cabinet', key: 'cabinetFinds', title: 'Kapalı bir dolabın içinden 1 gizli nesne bul', icon: '🚪', target: 1 }
      ];
    }
    if (level === 2) {
      return [
        { id: 't_harvest', key: 'harvestCount', title: 'Bahçeden 6 ürün hasat et', icon: '🌱', target: 6 },
        { id: 't_sales', key: 'salesCount', title: 'Satış tezgahında 3 kez satış yap', icon: '🧺', target: 3 },
        { id: 't_cabinet', key: 'cabinetFinds', title: 'Kapalı dolaplardan 3 gizli nesne bul', icon: '🚪', target: 3 },
        { id: 't_quiz', key: 'quizCorrect', title: '1 Sürpriz Soru doğru bil', icon: '💡', target: 1 }
      ];
    }
    if (level === 3) {
      return [
        { id: 't_harvest', key: 'harvestCount', title: 'Bahçeden 10 ürün hasat et', icon: '🌱', target: 10 },
        { id: 't_sales', key: 'salesCount', title: 'Satış tezgahında 5 kez satış yap', icon: '🧺', target: 5 },
        { id: 't_cabinet', key: 'cabinetFinds', title: 'Kapalı dolaplardan 5 gizli nesne bul', icon: '🚪', target: 5 },
        { id: 't_plot', key: 'plotsBuilt', title: '1 Arsa satın al veya bina inşa et', icon: '🏗️', target: 1 }
      ];
    }
    return [
      { id: 't_harvest', key: 'harvestCount', title: 'Bahçeden 12 ürün hasat et', icon: '🌱', target: 12 },
      { id: 't_sales', key: 'salesCount', title: 'Satış tezgahında 6 kez satış yap', icon: '🧺', target: 6 },
      { id: 't_cabinet', key: 'cabinetFinds', title: 'Kapalı dolaplardan 6 gizli nesne bul', icon: '🚪', target: 6 },
      { id: 't_quiz', key: 'quizCorrect', title: '2 Sürpriz Soru doğru bil', icon: '💡', target: 2 }
    ];
  }

  function getTrWordTargetForLevel(level) {
    if (level <= 1) return 5;
    if (level === 2) return 8;
    if (level === 3) return 12;
    return 15;
  }

  function createEmptyLevelStats() {
    return {
      uniqueTrWords: [],
      harvestCount: 0,
      salesCount: 0,
      cabinetFinds: 0,
      quizCorrect: 0,
      plotsBuilt: 0
    };
  }

  function createDefaultState() {
    return {
      progressionVersion: 2,
      gold: 140,
      day: 1,
      lang: 'tr', // 'tr' | 'en'
      level: 1,   // Sadece görev + kelime şartları tamamlanıp onaylanınca artar
      cefrTier: 'A1', // 'A1' | 'A2' | 'B1' | 'B2' (EN modunda 100 benzersiz kelime ile yükselir)
      masteredWords: {
        A1: [],
        A2: [],
        B1: [],
        B2: []
      },
      levelStats: createEmptyLevelStats(),
      soundEnabled: true,
      gifts: 0,
      hintsLeft: 3,
      materials: {
        wood: 3,
        brick: 1,
        glass: 0,
        tile: 0,
        fertilizer: 2
      },
      seeds: {
        havuc: 2,
        domates: 2,
        cilek: 1,
        aycicegi: 0,
        balkabagi: 0
      },
      harvested: {
        havuc: 0,
        domates: 0,
        cilek: 0,
        aycicegi: 0,
        balkabagi: 0
      },
      selectedSeed: 'havuc',
      gardenPlots: Array.from({ length: 6 }, (_, i) => ({
        index: i,
        cropId: null,
        plantedAt: 0,
        duration: 0,
        watered: false,
        fertilized: false
      })),
      marketMult: rollMarketMultipliers(),
      customerOrder: createCustomerOrder(),
      town: {
        plot1: { owned: false, level: 0, buildingType: null, windowStyle: 'panoramic', doorStyle: 'glass_sliding', floorPlan: 'open' },
        plot2: { owned: false, level: 0, buildingType: null, windowStyle: 'panoramic', doorStyle: 'glass_sliding', floorPlan: 'open' },
        plot3: { owned: false, level: 0, buildingType: null, windowStyle: 'panoramic', doorStyle: 'glass_sliding', floorPlan: 'open' }
      },
      placedDecor: [], // { uid, type, x, y, z, rotY }
      clearedZones: [], // { minX, maxX, minZ, maxZ } — temizlenen ağaç/çalı alanları localStorage kaydı
      room: {
        round: 1,
        targetId: null,
        guessed: false,
        hintRevealed: false,
        spawnedItems: [] // { id, x, y, collected }
      },
      daily: {
        shoppingList: createDailyShoppingList(),
        shoppingClaimed: false,
        quests: createDailyQuests()
      },
      quiz: {
        ready: true,
        cooldownSec: 0,
        answeredCount: 0
      }
    };
  }

  function mergeLoadedState(parsed) {
    const def = createDefaultState();
    if (!parsed || typeof parsed !== 'object') return def;
    // Eski otomatik seviye kayıtlarını v2 şartlı ilerleme sistemine güvenle taşı
    const isV2 = parsed.progressionVersion === 2;
    const mergedMastered = {
      A1: Array.isArray(parsed.masteredWords?.A1) ? [...new Set(parsed.masteredWords.A1)] : [],
      A2: Array.isArray(parsed.masteredWords?.A2) ? [...new Set(parsed.masteredWords.A2)] : [],
      B1: Array.isArray(parsed.masteredWords?.B1) ? [...new Set(parsed.masteredWords.B1)] : [],
      B2: Array.isArray(parsed.masteredWords?.B2) ? [...new Set(parsed.masteredWords.B2)] : []
    };
    const mergedStats = {
      ...createEmptyLevelStats(),
      ...(parsed.levelStats || {}),
      uniqueTrWords: Array.isArray(parsed.levelStats?.uniqueTrWords)
        ? [...new Set(parsed.levelStats.uniqueTrWords)]
        : []
    };
    // Eksik alanlar için güvenli birleştirme
    return {
      ...def,
      ...parsed,
      progressionVersion: 2,
      level: isV2 ? Math.max(1, Number(parsed.level) || 1) : 1,
      cefrTier: isV2 && CEFR_ORDER.includes(parsed.cefrTier) ? parsed.cefrTier : 'A1',
      masteredWords: mergedMastered,
      levelStats: isV2 ? mergedStats : createEmptyLevelStats(),
      materials: { ...def.materials, ...(parsed.materials || {}) },
      seeds: { ...def.seeds, ...(parsed.seeds || {}) },
      harvested: { ...def.harvested, ...(parsed.harvested || {}) },
      town: { ...def.town, ...(parsed.town || {}) },
      room: { ...def.room, ...(parsed.room || {}) },
      daily: { ...def.daily, ...(parsed.daily || {}) },
      quiz: { ...def.quiz, ...(parsed.quiz || {}) }
    };
  }

  function loadState(usernameKeyOverride, remoteStateOverride) {
    try {
      if (remoteStateOverride) {
        return mergeLoadedState(remoteStateOverride);
      }
      const key = getActiveSaveKey(usernameKeyOverride);
      // Aktif oturum yoksa başka kullanıcının kaydını yükleme; temiz varsayılan durum döndür
      if (!key) return createDefaultState();
      const raw = localStorage.getItem(key);
      if (!raw) return createDefaultState();
      return mergeLoadedState(JSON.parse(raw));
    } catch (e) {
      return createDefaultState();
    }
  }

  function loadUserState(usernameKey, remoteStateOverride) {
    G.state = loadState(usernameKey, remoteStateOverride);
    saveState();
    return G.state;
  }

  function saveState() {
    try {
      const key = getActiveSaveKey();
      if (!key) return; // Giriş yapılmamışsa kayıt yazma
      localStorage.setItem(key, JSON.stringify(G.state));
      if (G.auth && G.auth.syncStateToApi) {
        G.auth.syncStateToApi(G.state);
      }
    } catch (e) {
      // Depolama doluysa sessiz geç
    }
  }

  function resetState() {
    const key = getActiveSaveKey();
    if (key) localStorage.removeItem(key);
    G.state = createDefaultState();
    saveState();
  }

  // Binalardan gelen toplam pasif bonusları ve günlük kira gelirini hesapla
  function getPassiveBonuses() {
    let goldBonusPct = 0;
    let gardenSpeedPct = 0;
    let extraHints = 0;
    let dailyIncome = 0;
    Object.values(G.state.town).forEach((p) => {
      if (p.owned && p.buildingType && G.data.BUILDING_TYPES[p.buildingType]) {
        const bt = G.data.BUILDING_TYPES[p.buildingType];
        goldBonusPct += bt.goldBonusPct || 0;
        extraHints += bt.extraHints || 0;
        dailyIncome += bt.dailyIncome || 0;
        if (p.buildingType === 'villa') gardenSpeedPct += 10;
      } else if (p.owned && p.level > 0) {
        const lvl = G.data.HOUSE_LEVELS[p.level];
        if (lvl) {
          goldBonusPct += lvl.goldBonusPct;
          gardenSpeedPct += lvl.gardenSpeedPct;
          extraHints += lvl.extraHints;
        }
      }
    });
    return { goldBonusPct, gardenSpeedPct, extraHints, dailyIncome };
  }

  // Günlük görev ilerlemesi ekle
  function addQuestProgress(type, amount) {
    let changed = false;
    G.state.daily.quests.forEach((q) => {
      if (q.type === type && !q.claimed && q.progress < q.target) {
        q.progress = Math.min(q.target, q.progress + amount);
        changed = true;
      }
    });
    if (changed) {
      saveState();
      if (G.quests && G.quests.render) G.quests.render();
      if (G.ui && G.ui.updateBadges) G.ui.updateBadges();
    }
  }

  // Yeni gün başlat (Binalardan günlük pasif kira/işletme gelirini öde!)
  function startNewDay() {
    const bonuses = getPassiveBonuses();
    G.state.day += 1;
    G.state.hintsLeft = 3 + bonuses.extraHints;
    if (bonuses.dailyIncome > 0) {
      G.state.gold += bonuses.dailyIncome;
    }
    G.state.marketMult = rollMarketMultipliers();
    G.state.customerOrder = createCustomerOrder();
    G.state.daily = {
      shoppingList: createDailyShoppingList(),
      shoppingClaimed: false,
      quests: createDailyQuests()
    };
    G.state.quiz.ready = true;
    G.state.quiz.cooldownSec = 0;
    saveState();
  }

  // Seviye atlama görev ilerlemesini kaydet (kalıcı localStorage)
  function recordLevelProgress(statKey, amount = 1) {
    if (!G.state.levelStats) G.state.levelStats = createEmptyLevelStats();
    const prevReady = canLevelUp();
    if (typeof G.state.levelStats[statKey] === 'number') {
      G.state.levelStats[statKey] += amount;
    }
    saveState();
    const nowReady = canLevelUp();
    if (!prevReady && nowReady && G.ui && G.ui.toast) {
      G.ui.toast('🚀 Tüm seviye şartları tamamlandı! Üst bardaki "Seviye Atla!" butonuna tıkla!', 'success');
    }
    if (G.ui && G.ui.updateHUD) G.ui.updateHUD();
    if (G.ui && G.ui.updateBadges) G.ui.updateBadges();
    if (G.quests && G.quests.render) G.quests.render();
  }

  // Benzersiz kelime öğrenme kaydı (tekrar bilinen kelimeler sayacı artırmaz!)
  function recordMasteredWord(wordObj, isEnglishMode) {
    if (!wordObj || !wordObj.id) return { isNew: false, count: 0, target: 100 };
    if (!G.state.masteredWords) G.state.masteredWords = { A1: [], A2: [], B1: [], B2: [] };
    if (!G.state.levelStats) G.state.levelStats = createEmptyLevelStats();

    const prevReady = canLevelUp();
    let isNew = false;
    let count = 0;
    let target = EN_WORDS_PER_TIER;

    if (isEnglishMode) {
      const tier = wordObj.cefr && CEFR_ORDER.includes(wordObj.cefr) ? wordObj.cefr : getCefrTier();
      if (!Array.isArray(G.state.masteredWords[tier])) G.state.masteredWords[tier] = [];
      if (!G.state.masteredWords[tier].includes(wordObj.id)) {
        G.state.masteredWords[tier].push(wordObj.id);
        isNew = true;
      }
      count = G.state.masteredWords[tier].length;
      target = EN_WORDS_PER_TIER;
    } else {
      if (!Array.isArray(G.state.levelStats.uniqueTrWords)) G.state.levelStats.uniqueTrWords = [];
      if (!G.state.levelStats.uniqueTrWords.includes(wordObj.id)) {
        G.state.levelStats.uniqueTrWords.push(wordObj.id);
        isNew = true;
      }
      count = G.state.levelStats.uniqueTrWords.length;
      target = getTrWordTargetForLevel(G.state.level || 1);
    }

    saveState();
    const nowReady = canLevelUp();
    if (!prevReady && nowReady && G.ui && G.ui.toast) {
      G.ui.toast('🚀 Tüm seviye şartları tamamlandı! Üst bardaki "Seviye Atla!" butonuna tıkla!', 'success');
    }
    if (G.ui && G.ui.updateHUD) G.ui.updateHUD();
    if (G.ui && G.ui.updateBadges) G.ui.updateBadges();
    if (G.quests && G.quests.render) G.quests.render();
    return { isNew, count, target };
  }

  // Mevcut seviye ilerleme özetini hesapla (HUD, Görevler ve Seviye Modalı için)
  function getLevelRequirementsStatus() {
    const level = G.state.level || 1;
    const isEn = G.state.lang === 'en';
    const cefr = getCefrTier();
    const nextCefr = getNextCefrTier(cefr);
    const stats = G.state.levelStats || createEmptyLevelStats();
    const masteredEnList = (G.state.masteredWords && G.state.masteredWords[cefr]) || [];
    const masteredTrList = Array.isArray(stats.uniqueTrWords) ? stats.uniqueTrWords : [];

    const wordDone = isEn ? masteredEnList.length : masteredTrList.length;
    const wordTarget = isEn ? EN_WORDS_PER_TIER : getTrWordTargetForLevel(level);
    const wordsComplete = wordDone >= wordTarget;

    const tasks = getLevelTaskDefinitions(level).map((def) => {
      const current = Number(stats[def.key] || 0);
      const done = current >= def.target;
      return {
        ...def,
        current: Math.min(current, def.target),
        rawCurrent: current,
        done,
        pct: Math.min(100, Math.round((current / def.target) * 100))
      };
    });

    const completedTasksCount = tasks.filter((t) => t.done).length;
    const totalTasksCount = tasks.length;
    const tasksComplete = completedTasksCount >= totalTasksCount;
    const canAdvance = wordsComplete && tasksComplete;

    return {
      level,
      nextLevel: level + 1,
      isEn,
      cefr,
      nextCefr,
      wordDone,
      wordTarget,
      wordsRemaining: Math.max(0, wordTarget - wordDone),
      wordPct: Math.min(100, Math.round((wordDone / wordTarget) * 100)),
      wordsComplete,
      enTierDone: masteredEnList.length,
      enTierTarget: EN_WORDS_PER_TIER,
      tasks,
      completedTasksCount,
      totalTasksCount,
      tasksPct: totalTasksCount ? Math.min(100, Math.round((completedTasksCount / totalTasksCount) * 100)) : 100,
      tasksComplete,
      canAdvance
    };
  }

  function canLevelUp() {
    if (!G.state) return false;
    return getLevelRequirementsStatus().canAdvance;
  }

  // Oyuncu onaylı Seviye Atlama işlemi
  function performLevelUp() {
    const status = getLevelRequirementsStatus();
    if (!status.canAdvance) {
      return { ok: false, status };
    }

    const prevCefr = status.cefr;
    G.state.level = (G.state.level || 1) + 1;

    // İngilizce modunda 100 benzersiz kelime şartı sağlandıysa bir üst CEFR seviyesine (A1->A2->B1->B2) geç!
    let cefrPromoted = false;
    if (status.isEn && status.enTierDone >= EN_WORDS_PER_TIER && status.nextCefr) {
      G.state.cefrTier = status.nextCefr;
      cefrPromoted = true;
    }

    // Yeni seviye görev sayaçlarını sıfırla (masteredWords kalıcı olarak saklanır!)
    G.state.levelStats = createEmptyLevelStats();

    // Seviye atlama kutlama ödülü
    const bonusGold = 120 + G.state.level * 30;
    G.state.gold += bonusGold;
    G.state.gifts += 1;

    saveState();
    return {
      ok: true,
      newLevel: G.state.level,
      prevCefr,
      newCefr: G.state.cefrTier,
      cefrPromoted,
      bonusGold
    };
  }

  // API uyumlu kalıcı ilerleme veri paketi
  function exportProgressionPayload() {
    return {
      progressionVersion: 2,
      level: G.state.level,
      cefrTier: G.state.cefrTier,
      masteredWords: G.state.masteredWords,
      levelStats: G.state.levelStats,
      updatedAt: new Date().toISOString()
    };
  }

  G.utils = {
    normalizeTR,
    createCustomerOrder
  };

  G.state = loadState();
  G.loadUserState = loadUserState;
  G.save = saveState;
  G.reset = resetState;
  G.getCefrTier = getCefrTier;
  G.getNextCefrTier = getNextCefrTier;
  G.getPassiveBonuses = getPassiveBonuses;
  G.addQuestProgress = addQuestProgress;
  G.recordLevelProgress = recordLevelProgress;
  G.recordMasteredWord = recordMasteredWord;
  G.getLevelRequirementsStatus = getLevelRequirementsStatus;
  G.canLevelUp = canLevelUp;
  G.performLevelUp = performLevelUp;
  G.exportProgressionPayload = exportProgressionPayload;
  G.startNewDay = startNewDay;
})(window.YuvaGame);
