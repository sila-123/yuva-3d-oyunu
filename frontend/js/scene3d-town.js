/* ==========================================================================
   3D KASABA & ARSA / EV İNŞAAT SAHNESİ (THREE.JS)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let mountEl = null;
  let scene, camera, renderer, orbit;
  let houseHolders = {};
  let particles = [];
  let clouds = [];

  const PLOT_POSITIONS = {
    plot1: { x: -4.2, y: 0.0, z: 0.4 },   // Yeşil Vadi
    plot2: { x: 0.0, y: 0.0, z: -0.6 },   // Göl Kenarı
    plot3: { x: 4.3, y: 0.55, z: 0.2 }    // Tepe Başı
  };

  function buildVillageTerrain() {
    const { mat, addMesh } = G.models3d;

    // Ana yeşil kasaba adası
    addMesh(scene, new THREE.BoxGeometry(15.5, 0.7, 9.5), mat(0x7ec264, 0.9), [0, -0.35, 0], [0, 0, 0], false);
    // Toprak yol
    addMesh(scene, new THREE.BoxGeometry(12.2, 0.06, 1.05), mat(0xd4b68c, 0.95), [0, 0.03, 2.5], [0, 0, 0], false);

    // Plot 2 önünde mavi göl
    addMesh(scene, new THREE.CylinderGeometry(1.75, 1.75, 0.06, 24), mat(0x66b8e0, 0.2, 0.1), [0.1, 0.03, -3.1], [0, 0, 0], false);

    // Plot 3 için yükseltilmiş tepe
    addMesh(scene, new THREE.CylinderGeometry(2.3, 2.8, 0.55, 20), mat(0x6fb555, 0.9), [4.3, 0.275, 0.2], [0, 0, 0], false);

    // Dekoratif Çam ve Meşe Ağaçları
    [[-6.4, -2.5], [-6.1, 2.2], [-2.1, -2.9], [2.4, -2.8], [6.6, -2.2], [6.5, 2.4]].forEach(([tx, tz]) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      addMesh(tree, new THREE.CylinderGeometry(0.14, 0.22, 1.0, 8), mat(0x7c4f2b), [0, 0.5, 0]);
      addMesh(tree, new THREE.ConeGeometry(0.75, 1.5, 8), mat(0x4b8f48), [0, 1.45, 0]);
      scene.add(tree);
    });

    // Yüzen bulutlar
    [[-5, 5.2, -4.5], [0.5, 5.8, -5.2], [5.5, 5.0, -4.0]].forEach(([cx, cy, cz], idx) => {
      const c = new THREE.Group();
      c.position.set(cx, cy, cz);
      addMesh(c, new THREE.SphereGeometry(0.6, 10, 8), mat(0xffffff, 0.95), [0, 0, 0], [0, 0, 0], false);
      addMesh(c, new THREE.SphereGeometry(0.45, 10, 8), mat(0xffffff, 0.95), [0.5, -0.05, 0], [0, 0, 0], false);
      scene.add(c);
      clouds.push({ group: c, speed: 0.1 + idx * 0.05, startX: cx });
    });

    // 3 Arsa tutucusu
    Object.entries(PLOT_POSITIONS).forEach(([plotId, pos]) => {
      const holder = new THREE.Group();
      holder.position.set(pos.x, pos.y, pos.z);
      scene.add(holder);
      houseHolders[plotId] = holder;
    });
  }

  function syncTown(townState, burstPlotId = null) {
    if (!scene) return;
    Object.entries(PLOT_POSITIONS).forEach(([plotId, pos]) => {
      const holder = houseHolders[plotId];
      const st = townState[plotId];
      if (!holder || !st) return;

      const key = `${st.owned}_${st.level}`;
      if (holder.userData.renderKey === key) return;
      holder.userData.renderKey = key;

      while (holder.children.length > 0) holder.remove(holder.children[0]);
      const house3d = G.models3d.createHouse3D(st.owned, st.level);
      holder.add(house3d);

      if (burstPlotId === plotId) {
        G.models3d.spawnBurst3D(scene, particles, new THREE.Vector3(pos.x, pos.y + 1.2, pos.z), 0xffd65c);
      }
    });
  }

  function onResize() {
    if (!mountEl || !renderer || !camera) return;
    const w = mountEl.clientWidth || 800;
    const h = mountEl.clientHeight || 340;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function animate(t) {
    requestAnimationFrame(animate);
    const panel = document.getElementById('panel-town');
    if (!panel || !panel.classList.contains('active')) return;

    const sec = t * 0.001;
    clouds.forEach((c) => {
      c.group.position.x = c.startX + Math.sin(sec * c.speed) * 1.5;
    });

    G.models3d.updateParticles(scene, particles);
    renderer.render(scene, camera);
  }

  function init() {
    mountEl = document.getElementById('town3dMount');
    if (!mountEl || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbce4f7);

    const w = mountEl.clientWidth || 800;
    const h = mountEl.clientHeight || 340;
    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 90);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xfffbe6, 0x6ea854, 0.8));
    const sun = new THREE.DirectionalLight(0xfff4d1, 0.92);
    sun.position.set(8, 12, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -8;
    scene.add(sun);

    buildVillageTerrain();

    const target = new THREE.Vector3(0, 0.6, 0);
    orbit = G.models3d.attachOrbitControls(renderer.domElement, camera, target, {
      theta: 0.08,
      phi: 1.02,
      radius: 13.5,
      minTheta: -Math.PI,
      maxTheta: Math.PI,
      minPhi: 0.45,
      maxPhi: 1.28,
      minRadius: 7.5,
      maxRadius: 20
    });

    const resetBtn = document.getElementById('btnResetTownCam');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        G.audio.click();
        orbit.reset();
      });
    }

    window.addEventListener('resize', onResize);
    requestAnimationFrame(animate);
  }

  G.scene3dTown = { init, syncTown, onResize };
})(window.YuvaGame);
