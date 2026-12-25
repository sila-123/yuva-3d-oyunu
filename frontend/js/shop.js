/* ==========================================================================
   4. ÇARŞI & MARKET (BAKKALİYE, TOHUM, İNŞAAT MARKETİ)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let els = {};
  let currentCat = 'grocery';

  function setCategory(cat) {
    currentCat = cat;
    els.subtabs.querySelectorAll('.subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.shopCat === cat);
    });
    render();
  }

  function buyGrocery(itemId) {
    const item = G.data.GROCERY_ITEMS.find((i) => i.id === itemId);
    if (!item) return;
    if (G.state.gold < item.price) {
      G.ui.toast('Yetersiz Altın!', 'warn');
      return;
    }
    G.state.gold -= item.price;
    G.audio.coin();

    // Günlük alışveriş listesinde varsa ilerlet
    const listEntry = G.state.daily.shoppingList.find((s) => s.id === itemId && s.bought < s.target);
    if (listEntry) {
      listEntry.bought += 1;
      G.ui.toast(`🛍️ ${item.name} alındı! Alışveriş listesi güncellendi (${listEntry.bought}/${listEntry.target})`, 'success');
    } else {
      G.ui.toast(`🛒 ${item.name} satın alındı!`);
    }

    G.save();
    render();
    G.ui.updateHUD();
    if (G.quests && G.quests.render) G.quests.render();
    G.ui.updateBadges();
  }

  function buySeed(cropId) {
    const crop = G.data.CROPS[cropId];
    if (!crop) return;
    if (G.state.gold < crop.seedPrice) {
      G.ui.toast('Yetersiz Altın!', 'warn');
      return;
    }
    G.state.gold -= crop.seedPrice;
    G.state.seeds[cropId] = (G.state.seeds[cropId] || 0) + 1;
    G.audio.coin();
    G.ui.toast(`🌱 +1 ${crop.name} Tohumu alındı!`, 'success');
    G.save();
    render();
    G.ui.updateHUD();
    if (G.garden && G.garden.render) G.garden.render();
  }

  function buyFertilizer() {
    const price = 20;
    if (G.state.gold < price) {
      G.ui.toast('Yetersiz Altın!', 'warn');
      return;
    }
    G.state.gold -= price;
    G.state.materials.fertilizer += 1;
    G.audio.coin();
    G.ui.toast('✨ +1 Organik Gübre alındı!', 'success');
    G.save();
    render();
    G.ui.updateHUD();
  }

  function buyMaterial(matId) {
    const mat = G.data.BUILD_MATERIALS.find((m) => m.id === matId);
    if (!mat) return;
    if (G.state.gold < mat.price) {
      G.ui.toast('Yetersiz Altın!', 'warn');
      return;
    }
    G.state.gold -= mat.price;
    G.state.materials[matId] = (G.state.materials[matId] || 0) + 1;
    G.audio.coin();
    G.ui.toast(`${mat.emoji} +1 ${mat.name} alındı!`, 'success');
    G.save();
    render();
    G.ui.updateHUD();
    if (G.town && G.town.render) G.town.render();
  }

  function render() {
    // Alışveriş listesi hatırlatıcı bandı
    const pendingList = G.state.daily.shoppingList.filter((s) => s.bought < s.target);
    if (pendingList.length > 0) {
      const txt = pendingList.map((s) => `${s.emoji} ${s.name} (${s.bought}/${s.target})`).join('  •  ');
      els.reminder.innerHTML = `🛍️ <b>Bugünün Alışveriş Listesi:</b> ${txt}`;
      els.reminder.classList.remove('hidden');
    } else {
      els.reminder.innerHTML = `🎉 <b>Bugünün alışveriş listesi tamamlandı!</b> Günlük Görevler sekmesinden Hediye Sandığını açabilirsin.`;
      els.reminder.classList.remove('hidden');
    }

    if (currentCat === 'grocery') {
      els.grid.innerHTML = G.data.GROCERY_ITEMS.map((item) => {
        const listEntry = G.state.daily.shoppingList.find((s) => s.id === item.id && s.bought < s.target);
        return `
          <div class="shop-item-card ${listEntry ? 'needed-item' : ''}">
            ${listEntry ? `<span class="needed-ribbon">Listede (${listEntry.bought}/${listEntry.target})</span>` : ''}
            <div class="shop-item-top">
              <div class="shop-item-ico">${item.emoji}</div>
              <div>
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-owned">Bakkaliye</div>
              </div>
            </div>
            <p class="shop-item-desc">${item.desc}</p>
            <div class="shop-buy-row">
              <span class="price-tag">🪙 ${item.price}</span>
              <button class="btn-primary" data-buy-grocery="${item.id}" ${G.state.gold < item.price ? 'disabled' : ''}>Satın Al</button>
            </div>
          </div>
        `;
      }).join('');

      els.grid.querySelectorAll('[data-buy-grocery]').forEach((b) => {
        b.addEventListener('click', () => buyGrocery(b.dataset.buyGrocery));
      });
    } else if (currentCat === 'garden') {
      const cropCards = Object.values(G.data.CROPS).map((crop) => {
        const owned = G.state.seeds[crop.id] || 0;
        return `
          <div class="shop-item-card">
            <div class="shop-item-top">
              <div class="shop-item-ico">${crop.emoji}</div>
              <div>
                <div class="shop-item-name">${crop.name} Tohumu</div>
                <div class="shop-item-owned">Sende: ${owned} adet</div>
              </div>
            </div>
            <p class="shop-item-desc">Büyüme: ${crop.growSeconds}sn • Tahmini Satış: ~${crop.baseSell} 🪙</p>
            <div class="shop-buy-row">
              <span class="price-tag">🪙 ${crop.seedPrice}</span>
              <button class="btn-primary" data-buy-seed="${crop.id}" ${G.state.gold < crop.seedPrice ? 'disabled' : ''}>Satın Al</button>
            </div>
          </div>
        `;
      }).join('');

      const fertCard = `
        <div class="shop-item-card">
          <div class="shop-item-top">
            <div class="shop-item-ico">✨</div>
            <div>
              <div class="shop-item-name">Organik Gübre</div>
              <div class="shop-item-owned">Sende: ${G.state.materials.fertilizer} adet</div>
            </div>
          </div>
          <p class="shop-item-desc">Bitkiyi anında olgunlaştırır ve 2x hasat verir!</p>
          <div class="shop-buy-row">
            <span class="price-tag">🪙 20</span>
            <button class="btn-primary" id="btnBuyFert" ${G.state.gold < 20 ? 'disabled' : ''}>Satın Al</button>
          </div>
        </div>
      `;

      els.grid.innerHTML = cropCards + fertCard;
      els.grid.querySelectorAll('[data-buy-seed]').forEach((b) => {
        b.addEventListener('click', () => buySeed(b.dataset.buySeed));
      });
      const bf = document.getElementById('btnBuyFert');
      if (bf) bf.addEventListener('click', buyFertilizer);
    } else {
      els.grid.innerHTML = G.data.BUILD_MATERIALS.map((mat) => {
        const owned = G.state.materials[mat.id] || 0;
        return `
          <div class="shop-item-card">
            <div class="shop-item-top">
              <div class="shop-item-ico">${mat.emoji}</div>
              <div>
                <div class="shop-item-name">${mat.name}</div>
                <div class="shop-item-owned">Sende: ${owned} adet</div>
              </div>
            </div>
            <p class="shop-item-desc">${mat.desc}</p>
            <div class="shop-buy-row">
              <span class="price-tag">🪙 ${mat.price}</span>
              <button class="btn-primary" data-buy-mat="${mat.id}" ${G.state.gold < mat.price ? 'disabled' : ''}>Satın Al</button>
            </div>
          </div>
        `;
      }).join('');

      els.grid.querySelectorAll('[data-buy-mat]').forEach((b) => {
        b.addEventListener('click', () => buyMaterial(b.dataset.buyMat));
      });
    }
  }

  function openShop(cat = 'grocery') {
    G.audio.click();
    if (G.world3d && G.world3d.clearHint) G.world3d.clearHint('market');
    setCategory(cat);
    if (els.modal) els.modal.classList.remove('hidden');
  }

  function closeShop() {
    if (els.modal) els.modal.classList.add('hidden');
  }

  function init() {
    els = {
      modal: document.getElementById('shopModal'),
      btnClose: document.getElementById('btnCloseShopModal'),
      subtabs: document.getElementById('shopSubtabs'),
      reminder: document.getElementById('shopListReminder'),
      grid: document.getElementById('shopGrid')
    };

    els.subtabs.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        G.audio.click();
        setCategory(btn.dataset.shopCat);
      });
    });
    if (els.btnClose) els.btnClose.addEventListener('click', closeShop);
    if (els.modal) {
      els.modal.addEventListener('click', (e) => {
        if (e.target === els.modal) closeShop();
      });
    }

    render();
  }

  G.shop = { init, render, setCategory, openShop, closeShop };
})(window.YuvaGame);
