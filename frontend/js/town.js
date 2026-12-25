/* ==========================================================================
   3. ARSA SATIN ALMA, GENİŞ TEMEL & YAPI GELİŞTİRME SİHİRBAZI
   (Modern Villa, Butik Otel, Şehir Hastanesi, AVM + Cam/Kapı/Plan Seçimi)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let els = {};
  let activePlotId = null;
  let selType = 'villa';
  let selWindow = 'panoramic';
  let selDoor = 'glass_sliding';
  let selPlan = 'open';

  function buyPlot(plotId) {
    const plotDef = G.data.TOWN_PLOTS.find((p) => p.id === plotId);
    const statePlot = G.state.town[plotId];
    if (!plotDef || statePlot.owned) return;

    if (G.state.gold < plotDef.buyPrice) {
      G.ui.toast(`Yetersiz Altın! ${plotDef.buyPrice} Altın gerekiyor.`, 'warn');
      return;
    }
    G.state.gold -= plotDef.buyPrice;
    statePlot.owned = true;
    statePlot.level = 0;
    statePlot.buildingType = null;
    G.audio.build();
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('townPlot', plotId);
    G.ui.toast(`🏗️ ${plotDef.name} satın alındı ve geniş beton temel atıldı! Şimdi bina türünü seçebilirsin!`, 'success');
    if (G.recordLevelProgress) G.recordLevelProgress('plotsBuilt', 1);
    G.save();
    render(plotId);
    G.ui.updateHUD();
    // Temel atıldıktan hemen sonra Yapı İnşa Sihirbazını aç!
    setTimeout(() => openWizard(plotId), 260);
  }

  function getBuildCost(statePlot, chosenType) {
    const bt = G.data.BUILDING_TYPES[chosenType];
    if (!bt) return { gold: 0, wood: 0, brick: 0, glass: 0, tile: 0 };
    // Aynı bina türünde sadece cam/kapı/plan tadilatı yapılıyorsa uygun tadilat ücreti
    if (statePlot.buildingType === chosenType) {
      return { gold: 40, wood: 0, brick: 0, glass: 0, tile: 0, isRenovation: true };
    }
    return { ...bt.cost, isRenovation: false };
  }

  function canAfford(cost) {
    const m = G.state.materials;
    return (
      G.state.gold >= (cost.gold || 0) &&
      m.wood >= (cost.wood || 0) &&
      m.brick >= (cost.brick || 0) &&
      m.glass >= (cost.glass || 0) &&
      m.tile >= (cost.tile || 0)
    );
  }

  function openWizard(plotId) {
    const plotDef = G.data.TOWN_PLOTS.find((p) => p.id === plotId);
    const st = G.state.town[plotId];
    if (!plotDef || !st || !st.owned) return;
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('townPlot', plotId);

    activePlotId = plotId;
    selType = st.buildingType || 'villa';
    selWindow = st.windowStyle || 'panoramic';
    selDoor = st.doorStyle || 'glass_sliding';
    selPlan = st.floorPlan || 'open';

    if (els.title) els.title.textContent = `🏗️ ${plotDef.name} — Yapı Sihirbazı`;
    if (els.status) {
      els.status.textContent = st.buildingType
        ? `Mevcut: ${G.data.BUILDING_TYPES[st.buildingType].name}`
        : 'Geniş Beton Temel & İskele Hazır';
    }
    renderWizard();
    if (els.modal) els.modal.classList.remove('hidden');
  }

  function closeWizard() {
    if (els.modal) els.modal.classList.add('hidden');
    activePlotId = null;
  }

  function renderWizard() {
    if (!activePlotId) return;
    const st = G.state.town[activePlotId];

    // 1. Bina Türleri
    els.typeGrid.innerHTML = Object.values(G.data.BUILDING_TYPES)
      .map((bt) => {
        const selected = selType === bt.id ? 'selected' : '';
        const costTxt = [
          `🪙 ${bt.cost.gold}`,
          bt.cost.wood ? `🪵 ${bt.cost.wood}` : '',
          bt.cost.brick ? `🧱 ${bt.cost.brick}` : '',
          bt.cost.glass ? `🪟 ${bt.cost.glass}` : '',
          bt.cost.tile ? `🏠 ${bt.cost.tile}` : ''
        ].filter(Boolean).join(' • ');
        return `
          <button type="button" class="wizard-type-card ${selected}" data-btype="${bt.id}">
            <div class="wizard-type-title">${bt.emoji} ${bt.name}</div>
            <div class="wizard-type-meta">${bt.tierLabel} • ${costTxt}</div>
            <div class="wizard-type-bonus">💰 +${bt.dailyIncome} 🪙/gün • +%${bt.goldBonusPct} Oda Altını</div>
          </button>
        `;
      })
      .join('');
    els.typeGrid.querySelectorAll('[data-btype]').forEach((b) => {
      b.addEventListener('click', () => {
        G.audio.click();
        selType = b.dataset.btype;
        renderWizard();
      });
    });

    // 2. Cam Tipi
    els.winOpts.innerHTML = G.data.BUILDING_OPTIONS.windows
      .map((o) => `<button type="button" class="wizard-opt-btn ${selWindow === o.id ? 'selected' : ''}" data-win="${o.id}">${o.label}</button>`)
      .join('');
    els.winOpts.querySelectorAll('[data-win]').forEach((b) => {
      b.addEventListener('click', () => {
        G.audio.click();
        selWindow = b.dataset.win;
        renderWizard();
      });
    });

    // 3. Kapı Tipi
    els.doorOpts.innerHTML = G.data.BUILDING_OPTIONS.doors
      .map((o) => `<button type="button" class="wizard-opt-btn ${selDoor === o.id ? 'selected' : ''}" data-door="${o.id}">${o.label}</button>`)
      .join('');
    els.doorOpts.querySelectorAll('[data-door]').forEach((b) => {
      b.addEventListener('click', () => {
        G.audio.click();
        selDoor = b.dataset.door;
        renderWizard();
      });
    });

    // 4. Oda Planı
    els.planOpts.innerHTML = G.data.BUILDING_OPTIONS.plans
      .map((o) => `<button type="button" class="wizard-opt-btn ${selPlan === o.id ? 'selected' : ''}" data-plan="${o.id}">${o.label}</button>`)
      .join('');
    els.planOpts.querySelectorAll('[data-plan]').forEach((b) => {
      b.addEventListener('click', () => {
        G.audio.click();
        selPlan = b.dataset.plan;
        renderWizard();
      });
    });

    // Maliyet Özeti & Onay Butonu
    const cost = getBuildCost(st, selType);
    const ok = canAfford(cost);
    const pill = (ico, lbl, need, have) =>
      need ? `<span class="req-pill ${have >= need ? 'enough' : 'short'}">${ico} ${lbl}: ${have}/${need}</span>` : '';

    els.costSummary.innerHTML =
      (cost.isRenovation ? `<span class="pill-soft">🎨 Tasarım Tadilatı</span>` : '') +
      pill('🪙', 'Altın', cost.gold, G.state.gold) +
      pill('🪵', 'Odun', cost.wood, G.state.materials.wood) +
      pill('🧱', 'Tuğla', cost.brick, G.state.materials.brick) +
      pill('🪟', 'Cam', cost.glass, G.state.materials.glass) +
      pill('🏠', 'Kiremit', cost.tile, G.state.materials.tile);

    els.btnConfirm.disabled = !ok;
    els.btnConfirm.textContent = cost.isRenovation
      ? '🎨 Tasarımı Uygula (40 🪙)'
      : `🏗️ ${G.data.BUILDING_TYPES[selType].name} İnşa Et!`;
  }

  function confirmBuild() {
    if (!activePlotId) return;
    const st = G.state.town[activePlotId];
    const cost = getBuildCost(st, selType);
    if (!canAfford(cost)) {
      G.ui.toast('Yetersiz altın veya inşaat malzemesi! Çarşı → İnşaat Marketinden alabilirsin.', 'warn');
      return;
    }

    G.state.gold -= cost.gold || 0;
    G.state.materials.wood -= cost.wood || 0;
    G.state.materials.brick -= cost.brick || 0;
    G.state.materials.glass -= cost.glass || 0;
    G.state.materials.tile -= cost.tile || 0;

    st.buildingType = selType;
    st.level = selType === 'villa' ? 1 : selType === 'hotel' ? 2 : 3;
    st.windowStyle = selWindow;
    st.doorStyle = selDoor;
    st.floorPlan = selPlan;

    const plotToBurst = activePlotId;
    const bt = G.data.BUILDING_TYPES[selType];
    G.audio.build();
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('townPlot', plotId);
    if (G.recordLevelProgress) G.recordLevelProgress('plotsBuilt', 1);
    G.save();
    closeWizard();
    render(plotToBurst);
    G.ui.updateHUD();
    if (G.room && G.room.render) G.room.render();
    G.ui.toast(`🎉 ${bt.emoji} ${bt.name} inşa edildi! İçine yürüyüp Dekorasyon Modu ile döşeyebilirsin!`, 'success');
  }

  function buyOrUpgradePlot(plotId) {
    const st = G.state.town[plotId];
    if (!st) return;
    if (!st.owned) buyPlot(plotId);
    else openWizard(plotId);
  }

  function render(burstPlotId = null) {
    if (G.world3d) {
      G.world3d.syncTown(G.state.town, burstPlotId);
    }
  }

  function init() {
    els = {
      modal: document.getElementById('buildWizardModal'),
      btnClose: document.getElementById('btnCloseBuildWizard'),
      title: document.getElementById('wizardPlotTitle'),
      status: document.getElementById('wizardPlotStatus'),
      typeGrid: document.getElementById('wizardTypeGrid'),
      winOpts: document.getElementById('wizardWindowOpts'),
      doorOpts: document.getElementById('wizardDoorOpts'),
      planOpts: document.getElementById('wizardPlanOpts'),
      costSummary: document.getElementById('wizardCostSummary'),
      btnConfirm: document.getElementById('btnConfirmBuild')
    };

    if (els.btnClose) els.btnClose.addEventListener('click', closeWizard);
    if (els.btnConfirm) els.btnConfirm.addEventListener('click', confirmBuild);
    if (els.modal) {
      els.modal.addEventListener('click', (e) => {
        if (e.target === els.modal) closeWizard();
      });
    }
    render();
  }

  G.town = { init, render, buyOrUpgradePlot, openWizard };
})(window.YuvaGame);
