/* ==========================================================================
   3D BAHÇE & SATIŞ TEZGAHI SAHNESİ (THREE.JS)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let mountEl = null;
  let scene, camera, renderer, orbit;
  let plotGroups = []; // 6 toprak yatağı
  let plantGroups = []; // 6 bitki tutucu
  let stallGroup = null;
  let clouds = [];
  let particles = [];
  let onPlotClickCb = null;
  let onStallClickCb = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const PLOT_COORDS = [
    [-2.4, -1.2], [0.0, -1.2], [2.4, -1.2],
    [-2.4, 1.3], [0.0, 1.3], [2.4, 1.3]
  ];

  function buildEnvironment() {
    const { mat, addMesh } = G.models3d;

    // Yeşil çim zemin
    addMesh(scene, new THREE.BoxGeometry(14, 0.4, 10), mat(0x7ec264, 0.9), [0, -0.2, 0], [0, 0, 0], false);
    // Patika taşları
    for (let i = 0; i < 5; i++) {
      addMesh(scene, new THREE.CylinderGeometry(0.32, 0.35, 0.05, 10), mat(0xd9cbb8, 0.9), [4.3, 0.02, -2 + i * 0.95], [0, 0, 0], false);
    }

    // Ahşap Çitler (Arka ve sol)
    for (let x = -6.2; x <= 6.2; x += 0.9) {
      addMesh(scene, new THREE.BoxGeometry(0.14, 1.0, 0.14), mat(0xb57c45), [x, 0.5, -4.4]);
    }
    addMesh(scene, new THREE.BoxGeometry(12.6, 0.12, 0.08), mat(0xc48b54), [0, 0.72, -4.4]);
    addMesh(scene, new THREE.BoxGeometry(12.6, 0.12, 0.08), mat(0xc48b54), [0, 0.34, -4.4]);

    // Dekoratif 3D Ağaçlar (Arka köşeler)
    [[-5.5, -3.4], [5.8, -3.5], [-5.8, 2.8]].forEach(([tx, tz]) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      addMesh(tree, new THREE.CylinderGeometry(0.18, 0.26, 1.4, 8), mat(0x7c4f2b), [0, 0.7, 0]);
      addMesh(tree, new THREE.SphereGeometry(0.95, 10, 8), mat(0x529e4c), [0, 1.85, 0]);
      addMesh(tree, new THREE.SphereGeometry(0.7, 10, 8), mat(0x68b861), [0.35, 2.25, 0.2]);
      scene.add(tree);
    });

    // Yüzen 3D Bulutlar
    [[-4, 5.2, -5.5], [2.5, 5.8, -6.2], [5.5, 4.9, -4.8]].forEach(([cx, cy, cz], idx) => {
      const c = new THREE.Group();
      c.position.set(cx, cy, cz);
      addMesh(c, new THREE.SphereGeometry(0.6, 10, 8), mat(0xffffff, 0.95), [0, 0, 0], [0, 0, 0], false);
      addMesh(c, new THREE.SphereGeometry(0.46, 10, 8), mat(0xffffff, 0.95), [0.55, -0.05, 0], [0, 0, 0], false);
      addMesh(c, new THREE.SphereGeometry(0.45, 10, 8), mat(0xffffff, 0.95), [-0.5, -0.08, 0], [0, 0, 0], false);
      scene.add(c);
      clouds.push({ group: c, speed: 0.12 + idx * 0.04, startX: cx });
    });

    // 6 Yükseltilmiş Ahşap Toprak Parseli
    PLOT_COORDS.forEach(([px, pz], idx) => {
      const pg = new THREE.Group();
      pg.position.set(px, 0, pz);

      // Ahşap çerçeve
      addMesh(pg, new THREE.BoxGeometry(1.9, 0.28, 1.7), mat(0x9e683a, 0.85), [0, 0.14, 0]);
      // Toprak içi
      const soil = addMesh(pg, new THREE.BoxGeometry(1.68, 0.3, 1.48), mat(0x6e4626, 0.95), [0, 0.16, 0]);
      soil.name = 'soilMesh';

      pg.traverse((child) => {
        if (child.isMesh) child.userData.plotIndex = idx;
      });

      const plantHolder = new THREE.Group();
      plantHolder.position.y = 0.31;
      pg.add(plantHolder);

      scene.add(pg);
      plotGroups.push(pg);
      plantGroups.push(plantHolder);
    });

    // 3D Satış Tezgahı (Sağ tarafta)
    stallGroup = new THREE.Group();
    stallGroup.position.set(5.2, 0, 0.5);
    stallGroup.rotation.y = -Math.PI / 5;

    // Tezgah gövdesi
    addMesh(stallGroup, new THREE.BoxGeometry(2.0, 0.95, 1.15), mat(0xc78a52, 0.8), [0, 0.48, 0]);
    addMesh(stallGroup, new THREE.BoxGeometry(2.15, 0.12, 1.3), mat(0x9e6331, 0.75), [0, 0.98, 0]);
    // Direkler
    [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]].forEach(([sx, sz]) => {
      addMesh(stallGroup, new THREE.BoxGeometry(0.1, 1.45, 0.1), mat(0x7c4f2b), [sx, 1.65, sz]);
    });
    // Kırmızı-Beyaz Çizgili Tente
    for (let i = 0; i < 6; i++) {
      const col = i % 2 === 0 ? 0xd95b43 : 0xfff7eb;
      addMesh(stallGroup, new THREE.BoxGeometry(0.38, 0.1, 1.55), mat(col, 0.6), [-0.95 + i * 0.38, 2.38, 0.05], [0.22, 0, 0]);
    }
    // Tezgah üstü meyve kasaları
    addMesh(stallGroup, new THREE.BoxGeometry(0.45, 0.22, 0.4), mat(0x8c5832), [-0.55, 1.15, 0.1]);
    addMesh(stallGroup, new THREE.SphereGeometry(0.12, 10, 8), mat(0xe04848), [-0.55, 1.28, 0.1]);
    addMesh(stallGroup, new THREE.BoxGeometry(0.45, 0.22, 0.4), mat(0x8c5832), [0.05, 1.15, 0.1]);
    addMesh(stallGroup, new THREE.SphereGeometry(0.12, 10, 8), mat(0xeb7a34), [0.05, 1.28, 0.1]);
    addMesh(stallGroup, new THREE.BoxGeometry(0.45, 0.22, 0.4), mat(0x8c5832), [0.62, 1.15, 0.1]);
    addMesh(stallGroup, new THREE.SphereGeometry(0.12, 10, 8), mat(0xf2b830), [0.62, 1.28, 0.1]);

    stallGroup.traverse((child) => {
      if (child.isMesh) child.userData.isStall = true;
    });
    scene.add(stallGroup);
  }

  // Bahçe durumunu 3D parsellere yansıt
  function syncPlots(plots, getPlotStatusFn) {
    if (!plantGroups.length) return;
    plots.forEach((plot, idx) => {
      const holder = plantGroups[idx];
      const pg = plotGroups[idx];
      const soilMesh = pg.getObjectByName('soilMesh');
      if (soilMesh) {
        soilMesh.material.color.setHex(plot.watered ? 0x4b2e17 : 0x6e4626);
      }

      const st = getPlotStatusFn(plot);
      const key = st.empty ? 'empty' : `${plot.cropId}_${st.stage}`;
      if (holder.userData.renderKey === key) return;
      holder.userData.renderKey = key;

      while (holder.children.length > 0) holder.remove(holder.children[0]);

      if (!st.empty) {
        const plant3d = G.models3d.createPlant3D(plot.cropId, st.stage);
        plant3d.traverse((c) => {
          if (c.isMesh) c.userData.plotIndex = idx;
        });
        holder.add(plant3d);
      }
    });
  }

  function burstAtPlot(idx, color = 0xffd65c) {
    if (!plotGroups[idx] || !scene) return;
    const p = plotGroups[idx].position.clone().add(new THREE.Vector3(0, 0.7, 0));
    G.models3d.spawnBurst3D(scene, particles, p, color);
  }

  function getHitTarget(clientX, clientY) {
    if (!renderer) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [...plotGroups, stallGroup].filter(Boolean);
    const hits = raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      const ud = hits[0].object.userData;
      if (ud.isStall) return { type: 'stall' };
      if (typeof ud.plotIndex === 'number') return { type: 'plot', index: ud.plotIndex };
    }
    return null;
  }

  function onResize() {
    if (!mountEl || !renderer || !camera) return;
    const w = mountEl.clientWidth || 800;
    const h = mountEl.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function animate(t) {
    requestAnimationFrame(animate);
    const panel = document.getElementById('panel-garden');
    if (!panel || !panel.classList.contains('active')) return;

    const sec = t * 0.001;
    // Bulutlar yavaşça süzülsün
    clouds.forEach((c) => {
      c.group.position.x = c.startX + Math.sin(sec * c.speed) * 1.6;
    });

    // Olgun bitkilerin parıltı halkaları hafifçe dönsün
    plantGroups.forEach((holder) => {
      const ring = holder.getObjectByName('readyRing');
      if (ring) {
        ring.rotation.z = sec * 1.4;
        ring.scale.setScalar(1 + Math.sin(sec * 4) * 0.06);
      }
    });

    G.models3d.updateParticles(scene, particles);
    renderer.render(scene, camera);
  }

  function init(plotClickCb, stallClickCb) {
    onPlotClickCb = plotClickCb;
    onStallClickCb = stallClickCb;
    mountEl = document.getElementById('garden3dMount');
    if (!mountEl || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbce4f7);

    const w = mountEl.clientWidth || 800;
    const h = mountEl.clientHeight || 360;
    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xfffbe6, 0x6ea854, 0.78));
    const sun = new THREE.DirectionalLight(0xfff4d1, 0.92);
    sun.position.set(7, 11, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -8;
    scene.add(sun);

    buildEnvironment();

    const target = new THREE.Vector3(0.8, 0.4, 0.2);
    orbit = G.models3d.attachOrbitControls(renderer.domElement, camera, target, {
      theta: 0.18,
      phi: 0.98,
      radius: 11.4,
      minTheta: -1.1,
      maxTheta: 1.25,
      minPhi: 0.45,
      maxPhi: 1.28,
      minRadius: 6.5,
      maxRadius: 16
    });

    const resetBtn = document.getElementById('btnResetGardenCam');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        G.audio.click();
        orbit.reset();
      });
    }

    renderer.domElement.addEventListener('pointermove', (e) => {
      const hit = getHitTarget(e.clientX, e.clientY);
      mountEl.classList.toggle('pointer-hover', Boolean(hit));
    });

    renderer.domElement.addEventListener('click', (e) => {
      if (orbit.wasDrag()) return;
      const hit = getHitTarget(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.type === 'stall' && onStallClickCb) onStallClickCb();
      if (hit.type === 'plot' && onPlotClickCb) onPlotClickCb(hit.index);
    });

    window.addEventListener('resize', onResize);
    requestAnimationFrame(animate);
  }

  G.scene3dGarden = { init, syncPlots, burstAtPlot, onResize };
})(window.YuvaGame);
