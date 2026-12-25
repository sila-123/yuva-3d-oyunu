/* ==========================================================================
   3D ODA SAHNESİ — COZY 3D OTURMA ODASI DİORAMASI & RAYCASTING
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let mountEl = null;
  let scene, camera, renderer, orbit;
  let hiddenGroup = null;
  let hiddenMeshes = []; // { uid, group, baseY, phase }
  let particles = [];
  let fireLight = null;
  let fireMesh = null;
  let hoveredUid = null;
  let onCollectCb = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  // 16 Doğal 3D Saklanma Noktası (x, y, z)
  const SPOTS_3D = [
    { x: -3.2, y: 2.38, z: -3.15, label: 'Kitaplık üst rafı' },
    { x: -3.2, y: 1.48, z: -3.15, label: 'Kitaplık orta rafı' },
    { x: -1.35, y: 1.52, z: -3.35, label: 'Pencere pervazı' },
    { x: 1.15, y: 2.24, z: -3.15, label: 'Şömine rafı' },
    { x: 2.25, y: 2.24, z: -3.15, label: 'Şömine sağ rafı' },
    { x: -0.25, y: 0.72, z: 0.45, label: 'Sehpa üstü' },
    { x: 0.55, y: 0.72, z: 0.25, label: 'Sehpa kenarı' },
    { x: -2.25, y: 0.72, z: 0.15, label: 'Koltuk minderi' },
    { x: -2.55, y: 0.06, z: 1.85, label: 'Koltuk önü' },
    { x: 2.45, y: 0.54, z: 1.15, label: 'Puf üstü' },
    { x: 0.1, y: 0.06, z: 2.35, label: 'Halı ön kenarı' },
    { x: 1.55, y: 0.06, z: 1.95, label: 'Halı sağ kenarı' },
    { x: -1.2, y: 0.06, z: -1.65, label: 'Halı arka kenarı' },
    { x: 3.15, y: 0.06, z: -1.45, label: 'Lambader yanı' },
    { x: 3.2, y: 0.06, z: 2.45, label: 'Saksı yanı' },
    { x: -3.35, y: 0.92, z: -0.95, label: 'Yan sehpa üstü' }
  ];

  function buildCozyRoom() {
    const { mat, addMesh } = G.models3d;
    const room = new THREE.Group();

    // Zemin (Sıcak meşe parke)
    addMesh(room, new THREE.BoxGeometry(8.4, 0.24, 7.6), mat(0xc78f58, 0.8), [0, -0.12, 0], [0, 0, 0], false);
    // Parke çıta detayları
    for (let z = -3.2; z <= 3.2; z += 0.9) {
      addMesh(room, new THREE.BoxGeometry(8.2, 0.01, 0.03), mat(0xa36e3b, 0.9), [0, 0.005, z], [0, 0, 0], false);
    }

    // Arka ve Sol Duvar (Diorama açık kesit)
    addMesh(room, new THREE.BoxGeometry(8.4, 4.2, 0.24), mat(0xf6e3c5, 0.9), [0, 2.1, -3.8], [0, 0, 0], false);
    addMesh(room, new THREE.BoxGeometry(0.24, 4.2, 7.6), mat(0xefdab8, 0.9), [-4.2, 2.1, 0], [0, 0, 0], false);
    // Süpürgelikler
    addMesh(room, new THREE.BoxGeometry(8.2, 0.22, 0.08), mat(0xd4b28a), [0, 0.11, -3.65], [0, 0, 0], false);
    addMesh(room, new THREE.BoxGeometry(0.08, 0.22, 7.5), mat(0xd4b28a), [-4.05, 0.11, 0], [0, 0, 0], false);

    // Pencere (Arka duvar sol-orta)
    const win = new THREE.Group();
    win.position.set(-1.35, 2.45, -3.64);
    addMesh(win, new THREE.BoxGeometry(1.9, 1.8, 0.12), mat(0x9bd6f2, 0.2, 0, { emissive: 0x7bc7eb, emissiveIntensity: 0.35 }), [0, 0, 0], [0, 0, 0], false);
    addMesh(win, new THREE.BoxGeometry(2.05, 0.14, 0.22), mat(0x8b5e3c), [0, -0.92, 0.12]); // Pervaz
    addMesh(win, new THREE.BoxGeometry(2.05, 0.12, 0.16), mat(0x8b5e3c), [0, 0.92, 0.06]);
    addMesh(win, new THREE.BoxGeometry(0.12, 1.9, 0.16), mat(0x8b5e3c), [-0.96, 0, 0.06]);
    addMesh(win, new THREE.BoxGeometry(0.12, 1.9, 0.16), mat(0x8b5e3c), [0.96, 0, 0.06]);
    addMesh(win, new THREE.BoxGeometry(0.08, 1.8, 0.12), mat(0x8b5e3c), [0, 0, 0.06]);
    addMesh(win, new THREE.BoxGeometry(1.9, 0.08, 0.12), mat(0x8b5e3c), [0, 0, 0.06]);
    // Perdeler
    addMesh(win, new THREE.BoxGeometry(0.32, 2.25, 0.18), mat(0xd97b66, 0.85), [-1.14, -0.05, 0.14]);
    addMesh(win, new THREE.BoxGeometry(0.32, 2.25, 0.18), mat(0xd97b66, 0.85), [1.14, -0.05, 0.14]);
    room.add(win);

    // Kitaplık (Sol arka köşe)
    const shelf = new THREE.Group();
    shelf.position.set(-3.2, 0, -3.22);
    addMesh(shelf, new THREE.BoxGeometry(1.4, 2.8, 0.65), mat(0x8c5832, 0.8), [0, 1.4, 0]);
    // Raflar (oyuk görünümü)
    [0.52, 1.4, 2.28].forEach((y) => {
      addMesh(shelf, new THREE.BoxGeometry(1.22, 0.68, 0.56), mat(0x6b4022, 0.9), [0, y, 0.07]);
    });
    // Renkli dekoratif kitaplar
    const bookColors = [0xd96b43, 0x5d9b6b, 0x4f83b0, 0xe8a838, 0xb86b8a];
    bookColors.forEach((col, i) => {
      addMesh(shelf, new THREE.BoxGeometry(0.14, 0.42 + (i % 2) * 0.08, 0.36), mat(col), [-0.45 + i * 0.16, 0.42, 0.14]);
    });
    room.add(shelf);

    // Şömine (Arka duvar sağ-orta)
    const fp = new THREE.Group();
    fp.position.set(1.7, 0, -3.25);
    addMesh(fp, new THREE.BoxGeometry(2.1, 2.15, 0.85), mat(0xe3d5c3, 0.85), [0, 1.08, 0]);
    addMesh(fp, new THREE.BoxGeometry(2.35, 0.18, 1.0), mat(0x8c5832, 0.75), [0, 2.16, 0.04]); // Şömine rafı
    addMesh(fp, new THREE.BoxGeometry(1.1, 1.1, 0.5), mat(0x3a2c26, 0.95), [0, 0.55, 0.22]);
    // Alev
    fireMesh = addMesh(
      fp,
      new THREE.ConeGeometry(0.28, 0.65, 8),
      mat(0xff8c24, 0.2, 0, { emissive: 0xff6a00, emissiveIntensity: 1.2 }),
      [0, 0.42, 0.26],
      [0, 0, 0],
      false
    );
    fireLight = new THREE.PointLight(0xffa447, 1.1, 7);
    fireLight.position.set(1.7, 0.9, -2.5);
    room.add(fireLight);
    room.add(fp);

    // Şömine üstü tablo
    const painting = new THREE.Group();
    painting.position.set(1.7, 3.15, -3.62);
    addMesh(painting, new THREE.BoxGeometry(1.45, 1.0, 0.08), mat(0x8c5832), [0, 0, 0]);
    addMesh(painting, new THREE.BoxGeometry(1.25, 0.8, 0.09), mat(0xbfe4f5), [0, 0, 0.01]);
    addMesh(painting, new THREE.CircleGeometry(0.14, 14), mat(0xf7c85c, 0.5), [0.32, 0.18, 0.06], [0, 0, 0], false);
    room.add(painting);

    // Sıcak Desenli Halı (Orta zemin)
    const rug1 = addMesh(room, new THREE.CylinderGeometry(2.45, 2.45, 0.04, 32), mat(0xd97b66, 0.95), [0.25, 0.02, 0.7], [0, 0, 0], false);
    rug1.scale.set(1.25, 1, 0.88);
    const rug2 = addMesh(room, new THREE.CylinderGeometry(1.95, 1.95, 0.045, 32), mat(0xf3c98b, 0.95), [0.25, 0.024, 0.7], [0, 0, 0], false);
    rug2.scale.set(1.25, 1, 0.88);

    // Rahat Yeşil Koltuk (Sol)
    const chair = new THREE.Group();
    chair.position.set(-2.3, 0, 0.25);
    chair.rotation.y = Math.PI / 2.2;
    addMesh(chair, new THREE.BoxGeometry(1.65, 0.52, 1.35), mat(0x5d9b6b, 0.85), [0, 0.42, 0]); // Oturma
    addMesh(chair, new THREE.BoxGeometry(1.65, 0.95, 0.34), mat(0x4f8a5c, 0.85), [0, 0.95, -0.52]); // Sırt
    addMesh(chair, new THREE.BoxGeometry(0.28, 0.65, 1.35), mat(0x4f8a5c, 0.85), [-0.74, 0.65, 0]);
    addMesh(chair, new THREE.BoxGeometry(0.28, 0.65, 1.35), mat(0x4f8a5c, 0.85), [0.74, 0.65, 0]);
    [[-0.65, -0.5], [0.65, -0.5], [-0.65, 0.5], [0.65, 0.5]].forEach(([lx, lz]) => {
      addMesh(chair, new THREE.CylinderGeometry(0.06, 0.05, 0.24, 8), mat(0x6b4423), [lx, 0.12, lz]);
    });
    room.add(chair);

    // Yan Sehpa (Koltuk arkası/yanı)
    const sideTbl = new THREE.Group();
    sideTbl.position.set(-3.35, 0, -0.95);
    addMesh(sideTbl, new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16), mat(0xa86d3d), [0, 0.86, 0]);
    addMesh(sideTbl, new THREE.CylinderGeometry(0.06, 0.08, 0.86, 10), mat(0x7c4f2b), [0, 0.43, 0]);
    addMesh(sideTbl, new THREE.CylinderGeometry(0.28, 0.3, 0.06, 14), mat(0x7c4f2b), [0, 0.03, 0]);
    room.add(sideTbl);

    // Orta Sehpa
    const table = new THREE.Group();
    table.position.set(0.15, 0, 0.35);
    addMesh(table, new THREE.BoxGeometry(1.9, 0.12, 1.15), mat(0xa86d3d, 0.7), [0, 0.64, 0]);
    [[-0.78, -0.44], [0.78, -0.44], [-0.78, 0.44], [0.78, 0.44]].forEach(([lx, lz]) => {
      addMesh(table, new THREE.BoxGeometry(0.1, 0.62, 0.1), mat(0x7c4f2b), [lx, 0.31, lz]);
    });
    room.add(table);

    // Puf (Sağ)
    const puff = new THREE.Group();
    puff.position.set(2.45, 0, 1.15);
    addMesh(puff, new THREE.CylinderGeometry(0.62, 0.66, 0.48, 18), mat(0xe8a838, 0.85), [0, 0.24, 0]);
    addMesh(puff, new THREE.CylinderGeometry(0.56, 0.6, 0.08, 18), mat(0xf5c35b, 0.85), [0, 0.49, 0]);
    room.add(puff);

    // Lambader (Sağ arka)
    const lamp = new THREE.Group();
    lamp.position.set(3.35, 0, -2.55);
    addMesh(lamp, new THREE.CylinderGeometry(0.32, 0.36, 0.08, 14), mat(0x6b4423), [0, 0.04, 0]);
    addMesh(lamp, new THREE.CylinderGeometry(0.05, 0.05, 2.35, 10), mat(0x7c4f2b), [0, 1.2, 0]);
    addMesh(lamp, new THREE.CylinderGeometry(0.28, 0.48, 0.58, 16), mat(0xfbe09c, 0.4, 0, { emissive: 0xe8b548, emissiveIntensity: 0.45 }), [0, 2.48, 0]);
    room.add(lamp);

    // Büyük Salon Bitkisi (Sağ ön köşe)
    const plant = new THREE.Group();
    plant.position.set(3.45, 0, 1.75);
    addMesh(plant, new THREE.CylinderGeometry(0.38, 0.26, 0.58, 14), mat(0xd97248), [0, 0.29, 0]);
    addMesh(plant, new THREE.SphereGeometry(0.38, 12, 10), mat(0x5da666), [0, 0.88, 0]);
    addMesh(plant, new THREE.SphereGeometry(0.28, 10, 8), mat(0x70bd79), [0.22, 1.15, 0.12]);
    addMesh(plant, new THREE.SphereGeometry(0.26, 10, 8), mat(0x4f9458), [-0.22, 1.08, -0.1]);
    room.add(plant);

    scene.add(room);
  }

  function syncHiddenItems(targetId, spawnedItems) {
    if (!hiddenGroup) return;
    // Öncekileri temizle
    while (hiddenGroup.children.length > 0) {
      hiddenGroup.remove(hiddenGroup.children[0]);
    }
    hiddenMeshes = [];

    if (!spawnedItems || !spawnedItems.length) return;

    spawnedItems.forEach((item, idx) => {
      if (item.collected) return;
      const spot = SPOTS_3D[item.spotIndex % SPOTS_3D.length];
      const meshGroup = G.models3d.createObject3D(targetId);
      meshGroup.position.set(spot.x, spot.y, spot.z);
      meshGroup.scale.setScalar(1.25);
      meshGroup.userData.uid = item.uid;
      meshGroup.traverse((child) => {
        if (child.isMesh) child.userData.uid = item.uid;
      });
      hiddenGroup.add(meshGroup);
      hiddenMeshes.push({
        uid: item.uid,
        group: meshGroup,
        baseY: spot.y,
        phase: idx * 1.4
      });
    });
  }

  function removeCollectedMesh(uid) {
    const idx = hiddenMeshes.findIndex((h) => h.uid === uid);
    if (idx === -1) return;
    const entry = hiddenMeshes[idx];
    G.models3d.spawnBurst3D(scene, particles, entry.group.position.clone().add(new THREE.Vector3(0, 0.3, 0)), 0xffd65c);
    hiddenGroup.remove(entry.group);
    hiddenMeshes.splice(idx, 1);
  }

  function getHitUid(clientX, clientY) {
    if (!renderer || !hiddenMeshes.length) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hiddenGroup.children, true);
    if (hits.length > 0) {
      return hits[0].object.userData.uid || null;
    }
    return null;
  }

  function onResize() {
    if (!mountEl || !renderer || !camera) return;
    const w = mountEl.clientWidth || 800;
    const h = mountEl.clientHeight || 450;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function animate(t) {
    requestAnimationFrame(animate);
    const panel = document.getElementById('panel-room');
    if (!panel || !panel.classList.contains('active')) return;

    const sec = t * 0.001;

    // Şömine alevi yumuşak titreme
    if (fireLight && fireMesh) {
      fireLight.intensity = 1.05 + Math.sin(sec * 9) * 0.14;
      fireMesh.scale.y = 0.92 + Math.sin(sec * 11) * 0.1;
    }

    // Gizli nesneler tatlıca süzülüp dönsün
    hiddenMeshes.forEach((h) => {
      h.group.position.y = h.baseY + Math.sin(sec * 2.6 + h.phase) * 0.06;
      h.group.rotation.y = sec * 0.9 + h.phase;
      const isHov = h.uid === hoveredUid;
      const targetScale = isHov ? 1.52 : 1.25;
      h.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.16);
    });

    G.models3d.updateParticles(scene, particles);
    renderer.render(scene, camera);
  }

  function init(collectCallback) {
    onCollectCb = collectCallback;
    mountEl = document.getElementById('room3dMount');
    if (!mountEl || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4e4cb);

    const w = mountEl.clientWidth || 800;
    const h = mountEl.clientHeight || 450;
    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    // Sıcak Cozy Işıklandırma
    const hemi = new THREE.HemisphereLight(0xfff5e4, 0xc7a37e, 0.78);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 0.85);
    sun.position.set(5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 25;
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    scene.add(sun);

    buildCozyRoom();

    hiddenGroup = new THREE.Group();
    scene.add(hiddenGroup);

    const target = new THREE.Vector3(0, 1.15, -0.3);
    orbit = G.models3d.attachOrbitControls(renderer.domElement, camera, target, {
      theta: 0.56,
      phi: 1.06,
      radius: 10.8,
      minTheta: -0.25,
      maxTheta: 1.38,
      minPhi: 0.55,
      maxPhi: 1.28,
      minRadius: 6.5,
      maxRadius: 14.5
    });

    const resetBtn = document.getElementById('btnResetRoomCam');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        G.audio.click();
        orbit.reset();
      });
    }

    renderer.domElement.addEventListener('pointermove', (e) => {
      const uid = getHitUid(e.clientX, e.clientY);
      hoveredUid = uid;
      mountEl.classList.toggle('pointer-hover', Boolean(uid));
    });

    renderer.domElement.addEventListener('click', (e) => {
      if (orbit.wasDrag()) return;
      const uid = getHitUid(e.clientX, e.clientY);
      if (uid && onCollectCb) {
        const rect = renderer.domElement.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        removeCollectedMesh(uid);
        onCollectCb(uid, xPct, yPct);
      }
    });

    window.addEventListener('resize', onResize);
    requestAnimationFrame(animate);
  }

  G.scene3dRoom = {
    init,
    syncHiddenItems,
    onResize,
    SPOTS_COUNT: SPOTS_3D.length
  };
})(window.YuvaGame);
