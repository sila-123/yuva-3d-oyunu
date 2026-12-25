/* ==========================================================================
   2. BAHÇE EKİM-DİKİM & SATIŞ TEZGAHI SİSTEMİ
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let els = {};

  function getPlotStatus(plot) {
    if (!plot.cropId) return { empty: true };
    const elapsed = (Date.now() - plot.plantedAt) / 1000;
    const pct = Math.min(100, Math.max(0, (elapsed / plot.duration) * 100));
    const remaining = Math.max(0, Math.ceil(plot.duration - elapsed));
    const stage = pct >= 100 ? 2 : pct >= 38 ? 1 : 0;
    return { empty: false, pct, remaining, stage, ready: pct >= 100 };
  }

  function getTotalHarvestedCount() {
    return Object.values(G.state.harvested).reduce((a, b) => a + b, 0);
  }

  function getReadyPlotCount() {
    return G.state.gardenPlots.filter((p) => {
      const s = getPlotStatus(p);
      return !s.empty && s.ready;
    }).length;
  }

  function plantPlot(index) {
    const plot = G.state.gardenPlots[index];
    if (plot.cropId) return;

    const seedId = G.state.selectedSeed;
    const count = G.state.seeds[seedId] || 0;
    if (count <= 0) {
      G.ui.toast('Seçili tohumdan kalmadı! Çarşı → Bahçe & Tohum sekmesinden alabilirsin.', 'warn');
      return;
    }

    const crop = G.data.CROPS[seedId];
    const bonuses = G.getPassiveBonuses();
    const speedFactor = Math.max(0.5, 1 - bonuses.gardenSpeedPct / 100);

    G.state.seeds[seedId] -= 1;
    plot.cropId = seedId;
    plot.plantedAt = Date.now();
    plot.duration = Math.max(5, Math.round(crop.growSeconds * speedFactor));
    plot.watered = false;
    plot.fertilized = false;

    G.audio.plant();
    if (G.world3d) {
      G.world3d.burstAtPlot(index, 0x74c26d);
      if (G.world3d.clearHint) G.world3d.clearHint('plot', index);
    }
    G.save();
    render();
    G.ui.updateHUD();
  }

  function waterPlot(index) {
    const plot = G.state.gardenPlots[index];
    const st = getPlotStatus(plot);
    if (st.empty || st.ready) return;
    if (plot.watered) {
      G.ui.toast('Bu parsel zaten sulandı! 💧');
      return;
    }
    plot.watered = true;
    plot.plantedAt -= 10000; // 10 saniye hızlandır
    G.audio.water();
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('plot', index);
    G.save();
    render();
  }

  function fertilizePlot(index) {
    const plot = G.state.gardenPlots[index];
    const st = getPlotStatus(plot);
    if (st.empty || st.ready) return;
    if (plot.fertilized) {
      G.ui.toast('Bu parsel zaten gübrelendi! ✨');
      return;
    }
    if (G.state.materials.fertilizer <= 0) {
      G.ui.toast('Gübre kalmadı! Odadan kazanabilir veya Çarşıdan alabilirsin.', 'warn');
      return;
    }
    G.state.materials.fertilizer -= 1;
    plot.fertilized = true;
    plot.plantedAt -= plot.duration * 1000; // Anında olgunlaştır
    G.audio.harvest();
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('plot', index);
    G.ui.toast('✨ Gübre uygulandı! Bitki anında olgunlaştı!', 'success');
    G.save();
    render();
    G.ui.updateHUD();
  }

  function harvestPlot(index) {
    const plot = G.state.gardenPlots[index];
    const st = getPlotStatus(plot);
    if (st.empty || !st.ready) return;

    const crop = G.data.CROPS[plot.cropId];
    const yieldAmt = plot.fertilized ? 2 : 1;
    G.state.harvested[plot.cropId] = (G.state.harvested[plot.cropId] || 0) + yieldAmt;

    plot.cropId = null;
    plot.plantedAt = 0;
    plot.duration = 0;
    plot.watered = false;
    plot.fertilized = false;

    G.audio.harvest();
    if (G.world3d) {
      G.world3d.burstAtPlot(index, 0xffd65c);
      if (G.world3d.clearHint) G.world3d.clearHint('plot', index);
    }
    G.ui.toast(`🧺 +${yieldAmt} ${crop.emoji} ${crop.name} hasat edildi!`, 'success');
    G.addQuestProgress('harvest', yieldAmt);
    if (G.recordLevelProgress) G.recordLevelProgress('harvestCount', yieldAmt);
    G.save();
    render();
    G.ui.updateHUD();
    G.ui.updateBadges();
  }

  function waterAll() {
    let wateredCount = 0;
    G.state.gardenPlots.forEach((p) => {
      const st = getPlotStatus(p);
      if (!st.empty && !st.ready && !p.watered) {
        p.watered = true;
        p.plantedAt -= 10000;
        wateredCount++;
      }
    });
    if (wateredCount > 0) {
      G.audio.water();
      G.ui.toast(`💧 ${wateredCount} bitki sulandı ve 10sn hızlandı!`, 'success');
      G.save();
      render();
    } else {
      G.ui.toast('Sulanacak bekleyen bitki yok.');
    }
  }

  // Satış Tezgahı Modalı
  function openStall() {
    G.audio.click();
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('stall');
    renderStallModal();
    els.stallModal.classList.remove('hidden');
  }

  function closeStall() {
    els.stallModal.classList.add('hidden');
  }

  function sellCrop(cropId, qty) {
    const have = G.state.harvested[cropId] || 0;
    if (have < qty || qty <= 0) return;
    const crop = G.data.CROPS[cropId];
    const unitPrice = Math.round(crop.baseSell * (G.state.marketMult[cropId] || 1));
    const total = unitPrice * qty;

    G.state.harvested[cropId] -= qty;
    G.state.gold += total;
    G.audio.coin();
    G.ui.toast(`🪙 ${qty} ${crop.name} satıldı! +${total} Altın`, 'success');
    G.addQuestProgress('sell_gold', total);
    if (G.recordLevelProgress) G.recordLevelProgress('salesCount', 1);
    G.save();
    renderStallModal();
    render();
    G.ui.updateHUD();
  }

  function fulfillCustomerOrder() {
    const ord = G.state.customerOrder;
    const have = G.state.harvested[ord.cropId] || 0;
    if (have < ord.qty) {
      G.ui.toast('Bu sipariş için yeterli ürünün yok!', 'warn');
      return;
    }
    G.state.harvested[ord.cropId] -= ord.qty;
    G.state.gold += ord.rewardGold;
    G.audio.coin();
    G.ui.toast(`🎉 ${ord.customer} çok mutlu oldu! +${ord.rewardGold} Altın`, 'success');
    G.addQuestProgress('sell_gold', ord.rewardGold);
    if (G.recordLevelProgress) G.recordLevelProgress('salesCount', 1);
    G.state.customerOrder = G.utils.createCustomerOrder();
    G.save();
    renderStallModal();
    render();
    G.ui.updateHUD();
  }

  function sellAllCrops() {
    let totalGold = 0;
    let totalItems = 0;
    Object.keys(G.data.CROPS).forEach((k) => {
      const qty = G.state.harvested[k] || 0;
      if (qty > 0) {
        const unitPrice = Math.round(G.data.CROPS[k].baseSell * (G.state.marketMult[k] || 1));
        totalGold += unitPrice * qty;
        totalItems += qty;
        G.state.harvested[k] = 0;
      }
    });
    if (totalItems === 0) {
      G.ui.toast('Satılacak hasat edilmiş ürün yok!', 'warn');
      return;
    }
    G.state.gold += totalGold;
    G.audio.coin();
    G.ui.toast(`💰 ${totalItems} ürün tezgahta satıldı! +${totalGold} Altın`, 'success');
    G.addQuestProgress('sell_gold', totalGold);
    if (G.recordLevelProgress) G.recordLevelProgress('salesCount', 1);
    G.save();
    renderStallModal();
    render();
    G.ui.updateHUD();
  }

  function renderStallModal() {
    const ord = G.state.customerOrder;
    const ordCrop = G.data.CROPS[ord.cropId];
    const haveOrd = G.state.harvested[ord.cropId] || 0;
    const canFulfill = haveOrd >= ord.qty;

    els.stallCustomerBox.innerHTML = `
      <div>
        <div style="font-weight:800;font-size:0.95rem;">🧑‍🌾 Özel Müşteri: ${ord.customer}</div>
        <div class="small muted">İstediği: <b>${ord.qty}x ${ordCrop.emoji} ${ordCrop.name}</b> (Sende: ${haveOrd})</div>
      </div>
      <button class="btn-primary" id="btnFulfillOrder" ${canFulfill ? '' : 'disabled'}>
        Teslim Et (+${ord.rewardGold} 🪙)
      </button>
    `;
    const btnFulfill = document.getElementById('btnFulfillOrder');
    if (btnFulfill) btnFulfill.addEventListener('click', fulfillCustomerOrder);

    els.stallProductsList.innerHTML = Object.values(G.data.CROPS)
      .map((crop) => {
        const qty = G.state.harvested[crop.id] || 0;
        const mult = G.state.marketMult[crop.id] || 1;
        const price = Math.round(crop.baseSell * mult);
        const trend = mult >= 1.15 ? '🔥 Yüksek Fiyat' : mult <= 0.92 ? '📉 Düşük' : '📊 Normal';
        return `
          <div class="stall-row">
            <div>
              <div style="font-weight:800;">${crop.emoji} ${crop.name} <span class="muted small">(Stok: ${qty})</span></div>
              <div class="small muted">Anlık Pazar Fiyatı: <b>${price} 🪙</b> • ${trend}</div>
            </div>
            <button class="btn-secondary" data-sell-one="${crop.id}" ${qty <= 0 ? 'disabled' : ''}>
              1 Sat (+${price} 🪙)
            </button>
          </div>
        `;
      })
      .join('');

    els.stallProductsList.querySelectorAll('[data-sell-one]').forEach((btn) => {
      btn.addEventListener('click', () => sellCrop(btn.dataset.sellOne, 1));
    });
  }

  function cycleSeed() {
    const keys = Object.keys(G.data.CROPS);
    const curIdx = keys.indexOf(G.state.selectedSeed);
    G.state.selectedSeed = keys[(curIdx + 1) % keys.length];
    const crop = G.data.CROPS[G.state.selectedSeed];
    G.audio.click();
    G.ui.toast(`🌱 Seçili tohum: ${crop.emoji} ${crop.name} (${G.state.seeds[G.state.selectedSeed] || 0} adet)`);
    G.save();
  }

  function render() {
    if (G.world3d) {
      G.world3d.syncPlots(G.state.gardenPlots, getPlotStatus);
    }
  }

  function tick() {
    const hasActive = G.state.gardenPlots.some((p) => p.cropId);
    if (hasActive) {
      render();
    }
  }

  function init() {
    els = {
      stallModal: document.getElementById('stallModal'),
      btnCloseStall: document.getElementById('btnCloseStall'),
      stallCustomerBox: document.getElementById('stallCustomerBox'),
      stallProductsList: document.getElementById('stallProductsList'),
      btnSellAllCrops: document.getElementById('btnSellAllCrops')
    };

    if (els.btnCloseStall) els.btnCloseStall.addEventListener('click', closeStall);
    if (els.btnSellAllCrops) els.btnSellAllCrops.addEventListener('click', sellAllCrops);
    if (els.stallModal) {
      els.stallModal.addEventListener('click', (e) => {
        if (e.target === els.stallModal) closeStall();
      });
    }

    render();
  }

  function interactPlot(idx) {
    const st = getPlotStatus(G.state.gardenPlots[idx]);
    if (st.empty) plantPlot(idx);
    else if (st.ready) harvestPlot(idx);
    else waterPlot(idx);
  }

  G.garden = { init, render, tick, getPlotStatus, getReadyPlotCount, interactPlot, fertilizePlot, cycleSeed, openStall };
})(window.YuvaGame);
