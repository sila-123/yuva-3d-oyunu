/* ==========================================================================
   BİRLEŞİK 3D AÇIK DÜNYA (2 KATLI BÜYÜK EV ↔ BAHÇE ↔ ÇARŞI ↔ KASABA)
   Oynanabilir 3D İnsan + Omuz (3. Şahıs) & Gözünden (1. Şahıs) Kamera
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let mountEl = null;
  let scene, camera, renderer;
  let player = null;
  let hiddenGroup = null;
  let hiddenMeshes = [];
  let plotGroups = [];
  let plantGroups = [];
  let houseHolders = {};
  let interactiveRoots = [];
  let particles = [];
  let clouds = [];
  let fireLight = null;
  let fireMesh = null;

  // Ana 2 Katlı Ev Yatay Genişletme Katsayısı (1.32x genişlik & derinlik -> 1.74x daha büyük oda alanları!)
  const HS = 1.32;

  // Karakter ve Kamera Durumu (Geniş ön girişte engelsiz başlangıç!)
  const pos = new THREE.Vector3(0.85 * HS, 0.08, 4.45 * HS);
  let velY = 0;
  let isGrounded = true;
  let yaw = 0;       // 0 = Kuzey (-Z, Ev içi), Math.PI = Güney (+Z, Bahçe)
  let pitch = -0.08;
  let camMode = 'shoulder'; // 'shoulder' (Omuz) | 'first' (Gözünden)
  let walkCycle = 0;
  let currentZone = 'room';
  let currentFloor = 1;

  const PLAYER_RADIUS = 0.28;
  const PLAYER_HEIGHT = 1.68;
  const GRAVITY = 19.5;
  const JUMP_SPEED = 7.3;

  // Katı Mobilya Çarpışma Kutuları (Genişletilmiş 16.6m x 12m Ev + Ayrı Mutfak + Hobi Odası)
  const FURNITURE_BOXES = [
    // --- 1. KAT MOBİLYALARI ---
    { minX: 0.1, maxX: 3.3, minZ: -5.55, maxZ: -4.55, minY: 0.08, maxY: 2.5 },      // Şömine & TV Ünitesi
    { minX: -3.2, maxX: -1.9, minZ: -3.0, maxZ: -0.1, minY: 0.08, maxY: 0.68 },     // L-Koltuk uzun kanat
    { minX: -2.0, maxX: -0.4, minZ: -3.0, maxZ: -1.9, minY: 0.08, maxY: 0.68 },     // L-Koltuk kısa kanat
    { minX: -0.65, maxX: 1.25, minZ: -1.65, maxZ: -0.55, minY: 0.08, maxY: 0.72 },  // Koyu Meşe Orta Sehpa
    { minX: -2.25, maxX: 0.15, minZ: 2.25, maxZ: 3.55, minY: 0.08, maxY: 0.90 },    // 6 Kişilik Koyu Meşe Yemek Masası
    { minX: -6.05, maxX: -4.8, minZ: 0.25, maxZ: 3.0, minY: 0.08, maxY: 1.08 },     // Beyaz Mermer Mutfak Adası
    { minX: -8.1, maxX: -6.9, minZ: -3.8, maxZ: 5.4, minY: 0.08, maxY: 1.04 },      // Mutfak Arka Tezgah & Dolaplar
    { minX: 6.4, maxX: 7.7, minZ: 3.5, maxZ: 4.8, minY: 0.08, maxY: 0.72 },         // Hobi Odası Berjer
    { minX: 5.0, maxX: 6.1, minZ: 3.9, maxZ: 4.9, minY: 0.08, maxY: 0.64 },         // Hobi Odası Sehpa
    { minX: 6.95, maxX: 7.95, minZ: 1.85, maxZ: 3.15, minY: 0.08, maxY: 0.96 },     // Koltuk Yanı Açılır Komidin/Şifonyer

    // --- 2. KAT MOBİLYALARI (y: 3.68+) ---
    { minX: -7.2, maxX: -4.8, minZ: -5.4, maxZ: -2.8, minY: 3.68, maxY: 4.38 },     // Çift Kişilik Yatak
    { minX: -4.5, maxX: -3.6, minZ: -5.4, maxZ: -4.6, minY: 3.68, maxY: 4.35 },     // Açılır Komidin
    { minX: -8.0, maxX: -6.9, minZ: -1.4, maxZ: 1.0, minY: 3.68, maxY: 5.95 },      // Çift Kapaklı Gardırop
    { minX: -7.1, maxX: -5.1, minZ: 3.8, maxZ: 4.9, minY: 3.68, maxY: 4.53 },       // Çalışma Masası
    { minX: -4.8, maxX: -3.7, minZ: 3.8, maxZ: 4.8, minY: 3.68, maxY: 4.55 },       // Çalışma Odası Dolabı
    { minX: -2.8, maxX: 0.6, minZ: 4.95, maxZ: 5.7, minY: 3.68, maxY: 6.5 },        // 2. Kat Büyük Dolu Kitaplık
    { minX: 0.2, maxX: 2.1, minZ: -4.9, maxZ: -3.5, minY: 3.68, maxY: 4.42 },       // 2. Kat Sola Kaydırılmış Okuma Koltuğu & Sehpa
    { minX: 3.6, maxX: 7.8, minZ: 4.7, maxZ: 5.7, minY: 3.68, maxY: 4.55 },         // 2. Kat Güney-Doğu Banyo Lavabo & Duşakabin

    // --- DIŞ MEKAN ÇEŞME & SATIŞ TEZGAHI ---
    { minX: 18.0, maxX: 20.4, minZ: 10.6, maxZ: 13.0, minY: 0.0, maxY: 0.60 },      // Çarşı Çeşmesi
    { minX: 3.65, maxX: 5.95, minZ: 17.52, maxZ: 18.80, minY: 0.0, maxY: 1.05 }     // Çite Yaslı Satış Tezgahı
  ];

  // Klavye & Fare
  const keys = {};
  let dragging = false;
  let movedDist = 0;
  let lastX = 0;
  let lastY = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const callbacks = {
    onCollectItem: null,
    onPlotClick: null,
    onStallClick: null,
    onMarketClick: null,
    onTownPlotClick: null,
    onZoneChange: null,
    onOpenWordGuess: null,
    onBuyOrUpgradePlot: null,
    onFertilizePlot: null,
    onCycleSeed: null
  };

  let activeProximity = null;
  let lastProximityKey = '';
  let cabinets = []; // { id, label, worldPos, isOpen, pivots, floor }
  let environmentObjects = []; // { id, mesh, x, z, radius } — otomatik temizlenebilir doğa objeleri
  let hintBeacon = null; // 3D parlak işaretçi (ok + halka + ışık huzmesi)
  let activeHint = null; // { type, uid?, plotIndex?, plotId?, category?, expectedPhase?, worldPos, text }

  // Serbest İç Dekorasyon Modu Durumu (Ücretli + Renk Özelleştirme + %50 İade)
  let decorMode = false;
  let decorDeleteMode = false;
  let decorPaintMode = false;
  let decorPlacementValid = false;
  let selectedDecorType = 'plant';
  let selectedDecorColorId = 'default';
  let repaintTargetUid = null;
  let decorRotY = 0;
  let decorGroup = null;
  let decorGhost = null;
  let decorMeshes = []; // { uid, group }
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // 28 Saklanma Noktası (İlk 10 nokta KAPALI DOLAPLARIN İÇ RAFLARINDA!)
  const ROOM_SPOTS_3D = [
    // --- KAPALI DOLAP İÇİ RAFLAR (Kapağı açmadan görünmez ve alınamaz!) ---
    { x: -7.42, y: 0.52, z: 0.5, floor: 1, cabinetId: 'cab_kitchen_1', area: '1. Kat • Mutfak', hint: 'Mutfak Alt Dolap #1 içinde (kapağı E ile aç)' },
    { x: -7.42, y: 0.52, z: 2.4, floor: 1, cabinetId: 'cab_kitchen_2', area: '1. Kat • Mutfak', hint: 'Mutfak Alt Dolap #2 içinde (kapağı E ile aç)' },
    { x: -7.58, y: 2.15, z: 0.5, floor: 1, cabinetId: 'cab_kitchen_upper_1', area: '1. Kat • Mutfak', hint: 'Mutfak Üst Dolap #1 içinde (üst kapağı aç)' },
    { x: -7.58, y: 2.15, z: 2.4, floor: 1, cabinetId: 'cab_kitchen_upper_2', area: '1. Kat • Mutfak', hint: 'Mutfak Üst Dolap #2 içinde (üst kapağı aç)' },
    { x: 2.1, y: 0.48, z: -4.95, floor: 1, cabinetId: 'cab_tv_1', area: '1. Kat • Salon', hint: 'Şömine yanındaki TV Ünitesi dolabının içinde' },
    { x: 7.42, y: 0.54, z: 2.5, floor: 1, cabinetId: 'cab_hobby', area: '1. Kat • Hobi Odası', hint: 'Koltuk yanındaki şifonyer dolabının içinde' },
    { x: -7.35, y: 4.58, z: -0.2, floor: 2, cabinetId: 'cab_wardrobe', area: '2. Kat • Yatak Odası', hint: 'Çift kapaklı Gardırobun içinde' },
    { x: -4.25, y: 4.12, z: 4.3, floor: 2, cabinetId: 'cab_study', area: '2. Kat • Çalışma Odası', hint: 'Çalışma Odası dolabının içinde' },
    { x: -4.05, y: 4.04, z: -5.0, floor: 2, cabinetId: 'cab_nightstand', area: '2. Kat • Yatak Odası', hint: 'Yatak yanındaki komidinin içinde' },
    { x: 4.7, y: 4.12, z: 5.17, floor: 2, cabinetId: 'cab_bath_vanity', area: '2. Kat • Banyo', hint: 'Banyo lavabo dolabının içinde' },

    // --- 1. KAT AÇIK MEKAN SAKLANMA NOKTALARI ---
    { x: -5.4, y: 1.12, z: 1.6, floor: 1, area: '1. Kat • Mutfak', hint: 'Beyaz mermer mutfak adasının üzerinde' },
    { x: -7.3, y: 1.06, z: -1.4, floor: 1, area: '1. Kat • Mutfak', hint: 'Mutfak yan tezgahının üzerinde' },
    { x: -1.8, y: 1.62, z: -5.55, floor: 1, area: '1. Kat • Salon', hint: 'Yüksek pencere pervazının üzerinde' },
    { x: 1.7, y: 2.42, z: -4.9, floor: 1, area: '1. Kat • Salon', hint: 'Şöminenin üst rafında' },
    { x: 0.1, y: 0.12, z: -1.1, floor: 1, area: '1. Kat • Salon', hint: 'Koyu meşe orta sehpanın altında' },
    { x: 0.7, y: 0.72, z: -1.2, floor: 1, area: '1. Kat • Salon', hint: 'Koyu meşe orta sehpanın üzerinde' },
    { x: -2.4, y: 0.74, z: -1.4, floor: 1, area: '1. Kat • Salon', hint: 'Açık gri L-koltuğun köşesinde' },
    { x: -1.0, y: 0.90, z: 2.9, floor: 1, area: '1. Kat • Yemek Alanı', hint: '6 kişilik yemek masasının üzerinde' },
    { x: 5.55, y: 0.66, z: 4.4, floor: 1, area: '1. Kat • Hobi Odası', hint: 'Hobi odası yan sehpasının üzerinde' },
    { x: 7.05, y: 0.74, z: 4.15, floor: 1, area: '1. Kat • Hobi Odası', hint: 'Hobi odası yeşil berjer koltuğun üzerinde' },

    // --- 2. KAT (ASMA KAT) SAKLANMA NOKTALARI ---
    { x: -6.0, y: 4.38, z: -4.1, floor: 2, area: '2. Kat • Yatak Odası', hint: 'Çift kişilik yatağın yastıkları yanında' },
    { x: -4.05, y: 4.36, z: -5.0, floor: 2, area: '2. Kat • Yatak Odası', hint: 'Yatak yanı komodinin üzerinde' },
    { x: 4.6, y: 4.58, z: 5.1, floor: 2, area: '2. Kat • Banyo', hint: 'Banyo mermer lavabo tezgahının üzerinde' },
    { x: -6.1, y: 4.54, z: 4.3, floor: 2, area: '2. Kat • Çalışma Odası', hint: 'Çalışma masasının üzerinde' },
    { x: -1.8, y: 4.55, z: 5.25, floor: 2, area: '2. Kat • Kitaplık', hint: 'Büyük ahşap kitaplığın alt rafında' },
    { x: -0.4, y: 5.25, z: 5.25, floor: 2, area: '2. Kat • Kitaplık', hint: 'Büyük ahşap kitaplığın orta rafında' },
    { x: 0.1, y: 5.95, z: 5.25, floor: 2, area: '2. Kat • Kitaplık', hint: 'Büyük ahşap kitaplığın üst rafında' },
    { x: 2.0, y: 4.34, z: -4.1, floor: 2, area: '2. Kat • Okuma Köşesi', hint: 'Okuma köşesindeki yan sehpanın üzerinde' }
  ];

  // Bahçe 6 Parsel Koordinatları (Genişletilmiş ev z=7.92 olduğu için bahçe z=11.0..17.6)
  const GARDEN_PLOT_COORDS = [
    [-4.2, 11.2], [4.2, 11.2],
    [-4.2, 14.4], [4.2, 14.4],
    [-4.2, 17.6], [4.2, 17.6]
  ];

  // Kasaba 3 Geniş Arsa Koordinatları (2.1x büyük içine girilebilir binalar için ferah aralıklar!)
  const TOWN_PLOT_POS = {
    plot1: { x: -24.5, y: 0.0, z: 5.0 },
    plot2: { x: -42.5, y: 0.0, z: 14.0 },
    plot3: { x: -24.5, y: 0.0, z: 23.0 }
  };

  // Bölge Işınlanma (Fast Travel güvenli giriş noktaları)
  const ZONE_SPAWNS = {
    room: { x: 0.85 * HS, y: 0.08, z: 4.45 * HS, yaw: 0 },
    room2: { x: 0, y: 3.68, z: 0.2, yaw: 0 },
    garden: { x: 0, y: 0, z: 10.2, yaw: Math.PI },
    shop: { x: 14.2, y: 0, z: 11.8, yaw: -Math.PI / 2 },
    town: { x: -16.0, y: 0, z: 14.0, yaw: Math.PI / 2 }
  };

  // Menteşeli Açılabilir 3D Dolap Oluşturucu (Mutfak için dolu tabak/kupa/kavanoz destekli!)
  function createCabinet3D(parent, id, label, posArr, sizeArr, rotY, doorHex, floor, isDouble = false, stockKitchen = false) {
    const { mat, addMesh } = G.models3d;
    const [w, h, d] = sizeArr;
    const grp = new THREE.Group();
    grp.position.set(posArr[0], posArr[1], posArr[2]);
    grp.rotation.y = rotY;

    const bodyMat = mat(0x2c3e50, 0.5, 0.12);
    const shelfMat = mat(0xf8fafc, 0.55, 0.05);
    const doorMat = mat(doorHex, 0.45, 0.15);
    const handleMat = mat(0xf1c40f, 0.25, 0.7);

    // İçi boş dolap gövdesi + iç raf
    const t = 0.06;
    addMesh(grp, new THREE.BoxGeometry(w, h, t), bodyMat, [0, h / 2, -d / 2 + t / 2]);
    addMesh(grp, new THREE.BoxGeometry(t, h, d), bodyMat, [-w / 2 + t / 2, h / 2, 0]);
    addMesh(grp, new THREE.BoxGeometry(t, h, d), bodyMat, [w / 2 - t / 2, h / 2, 0]);
    addMesh(grp, new THREE.BoxGeometry(w, t, d), bodyMat, [0, h - t / 2, 0]);
    addMesh(grp, new THREE.BoxGeometry(w, t, d), bodyMat, [0, t / 2, 0]);
    addMesh(grp, new THREE.BoxGeometry(w - t * 2, 0.05, d - t * 2), shelfMat, [0, h * 0.48, 0]);

    // Mutfak alt & üst dolap içlerini boş bırakma: tabaklar, kupalar, kavanozlar, baharatlıklar!
    if (stockKitchen) {
      const shelfY = h * 0.48 + 0.03;
      const botY = t + 0.01;
      // Üst rafta: üst üste beyaz porselen tabaklar + renkli kupalar
      for (let p = 0; p < 3; p++) {
        addMesh(grp, new THREE.CylinderGeometry(0.14, 0.12, 0.025, 14), mat(0xffffff, 0.2), [-w * 0.26, shelfY + 0.02 + p * 0.032, -0.04]);
      }
      addMesh(grp, new THREE.CylinderGeometry(0.06, 0.055, 0.12, 12), mat(0x38bdf8, 0.3), [w * 0.24, shelfY + 0.06, -0.06]);
      addMesh(grp, new THREE.CylinderGeometry(0.06, 0.055, 0.12, 12), mat(0xf1c40f, 0.3), [w * 0.06, shelfY + 0.06, 0.06]);
      // Alt rafta: cam kavanozlar & renkli baharatlıklar
      addMesh(grp, new THREE.CylinderGeometry(0.075, 0.075, 0.2, 12), mat(0xbae6fd, 0.15, 0.1, { transparent: true, opacity: 0.72 }), [-w * 0.28, botY + 0.1, 0.02]);
      addMesh(grp, new THREE.CylinderGeometry(0.078, 0.078, 0.04, 12), mat(0xd9822b), [-w * 0.28, botY + 0.21, 0.02]);
      [0xe74c3c, 0x2ecc71, 0xf39c12].forEach((scol, si) => {
        addMesh(grp, new THREE.CylinderGeometry(0.04, 0.04, 0.13, 10), mat(scol, 0.35), [w * 0.06 + si * 0.11, botY + 0.07, -0.05]);
      });
    }

    const pivots = [];
    if (isDouble) {
      const halfW = (w - 0.04) / 2;
      const pL = new THREE.Group();
      pL.position.set(-w / 2 + 0.02, h / 2, d / 2);
      addMesh(pL, new THREE.BoxGeometry(halfW, h - 0.06, 0.05), doorMat, [halfW / 2, 0, 0]);
      addMesh(pL, new THREE.BoxGeometry(0.03, 0.22, 0.05), handleMat, [halfW - 0.08, 0, 0.04]);
      grp.add(pL);
      pivots.push({ pivot: pL, openAngle: -Math.PI * 0.52 });

      const pR = new THREE.Group();
      pR.position.set(w / 2 - 0.02, h / 2, d / 2);
      addMesh(pR, new THREE.BoxGeometry(halfW, h - 0.06, 0.05), doorMat, [-halfW / 2, 0, 0]);
      addMesh(pR, new THREE.BoxGeometry(0.03, 0.22, 0.05), handleMat, [-halfW + 0.08, 0, 0.04]);
      grp.add(pR);
      pivots.push({ pivot: pR, openAngle: Math.PI * 0.52 });
    } else {
      const pL = new THREE.Group();
      pL.position.set(-w / 2 + 0.02, h / 2, d / 2);
      addMesh(pL, new THREE.BoxGeometry(w - 0.04, h - 0.06, 0.05), doorMat, [(w - 0.04) / 2, 0, 0]);
      addMesh(pL, new THREE.BoxGeometry(0.03, 0.18, 0.05), handleMat, [w - 0.14, 0, 0.04]);
      grp.add(pL);
      pivots.push({ pivot: pL, openAngle: -Math.PI * 0.52 });
    }

    grp.traverse((c) => {
      if (c.isMesh) c.userData = { interactType: 'cabinet', cabinetId: id, label: `🚪 ${label}` };
    });

    parent.add(grp);
    interactiveRoots.push(grp);

    const worldPos = new THREE.Vector3(posArr[0] * HS, posArr[1], posArr[2] * HS);
    cabinets.push({ id, label, worldPos, isOpen: false, pivots, floor });
  }

  // Banyo ve Mutfak için Prosedürel Fayans Dokusu
  function createTileTexture(c1 = '#f8fafc', c2 = '#e2e8f0', repeat = 6) {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 64, 64);
    ctx.strokeRect(64, 0, 64, 64);
    ctx.strokeRect(0, 64, 64, 64);
    ctx.strokeRect(64, 64, 64, 64);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function toggleCabinet(cabinetId) {
    const cab = cabinets.find((c) => c.id === cabinetId);
    if (!cab) return;
    cab.isOpen = !cab.isOpen;
    if (G.audio) G.audio.click();
    updateCabinetHiddenVisibility();
    if (G.ui) {
      G.ui.toast(cab.isOpen ? `🚪 ${cab.label} açıldı!` : `🚪 ${cab.label} kapatıldı.`);
    }
  }

  function updateCabinetHiddenVisibility() {
    hiddenMeshes.forEach((h) => {
      if (h.cabinetId) {
        const cab = cabinets.find((c) => c.id === h.cabinetId);
        h.group.visible = cab ? cab.isOpen : true;
      } else {
        h.group.visible = true;
      }
    });
  }

  function buildTwoStoryHouse() {
    const { mat, addMesh } = G.models3d;
    const house = new THREE.Group();

    const wallWhite = mat(0xf8fafc, 0.55, 0.04);    // Kırık beyaz duvar
    const wallSoft = mat(0xf1f5f9, 0.55, 0.04);     // Yan duvar
    const anthracite = mat(0x2c3e50, 0.48, 0.12);   // Modern antrasit gri (#2C3E50)
    const darkWalnut = mat(0x4e342e, 0.52, 0.08);   // Koyu ceviz (#4E342E) — zeminle net kontrast!
    const darkOak = mat(0x5d4037, 0.52, 0.08);      // Koyu meşe (#5D4037) — yemek masası & sehpa
    const woodFloor = mat(0xd9822b, 0.52, 0.06);    // Sıcak ahşap parke zemin
    const navyChair = mat(0x1e3a8a, 0.65, 0.05);    // Lacivert sandalyeler (#1E3A8A)
    const emeraldFabric = mat(0x2e7d32, 0.68, 0.04);// Pastel zümrüt yeşili (#2E7D32)
    const glassMat = mat(0xbae6fd, 0.1, 0.15, { transparent: true, opacity: 0.34 });
    const marbleMat = mat(0xffffff, 0.22, 0.12);    // Beyaz mermer tezgah
    const chromeMat = mat(0xe2e8f0, 0.18, 0.85);    // Krom musluk & duş başlığı
    const lightGrey = mat(0xd6dce5, 0.72, 0.04);    // Açık gri L-koltuk
    const amberWin = mat(0xf1c40f, 0.2, 0.05, { emissive: 0xf1c40f, emissiveIntensity: 1.4, transparent: true, opacity: 0.82 });

    // ========================================================================
    // GENİŞLETİLMİŞ 2 KATLI KESİT DUBLEKS VİLLA (16.6m x 12.0m, H=7.4m)
    // ========================================================================
    // 1. Kat Ana Parke Zemin
    addMesh(house, new THREE.BoxGeometry(16.6, 0.16, 12.0), woodFloor, [0, 0.0, 0], [0, 0, 0], false);

    // Dış Duvarlar (Kuzey, Batı, Doğu, Güney Sürgülü Cam Kapılı)
    addMesh(house, new THREE.BoxGeometry(16.6, 7.4, 0.3), wallWhite, [0, 3.7, -5.95], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.3, 7.4, 12.0), wallSoft, [-8.25, 3.7, 0], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.3, 7.4, 4.4), wallSoft, [8.25, 3.7, -3.8], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.3, 7.4, 3.6), wallSoft, [8.25, 3.7, 4.2], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.1, 6.8, 4.0), glassMat, [8.25, 3.6, 0.4], [0, 0, 0], false);

    // Güney Ön Cephe (Sürgülü Cam Kapılar + Panoramik 2. Kat)
    addMesh(house, new THREE.BoxGeometry(5.8, 3.7, 0.28), wallWhite, [-5.4, 1.85, 5.95]);
    addMesh(house, new THREE.BoxGeometry(5.8, 3.7, 0.28), wallWhite, [5.4, 1.85, 5.95]);
    addMesh(house, new THREE.BoxGeometry(5.0, 0.65, 0.28), anthracite, [0, 3.38, 5.95]);
    addMesh(house, new THREE.BoxGeometry(1.1, 2.95, 0.08), glassMat, [-1.95, 1.55, 5.95], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(1.1, 2.95, 0.08), glassMat, [1.95, 1.55, 5.95], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.14, 3.0, 0.34), anthracite, [-1.42, 1.55, 5.95]);
    addMesh(house, new THREE.BoxGeometry(0.14, 3.0, 0.34), anthracite, [1.42, 1.55, 5.95]);

    addMesh(house, new THREE.BoxGeometry(4.8, 3.7, 0.28), anthracite, [-5.9, 5.55, 5.95]);
    addMesh(house, new THREE.BoxGeometry(4.8, 3.7, 0.28), anthracite, [5.9, 5.55, 5.95]);
    addMesh(house, new THREE.BoxGeometry(7.0, 2.5, 0.08), amberWin, [0, 5.55, 5.95], [0, 0, 0], false);
    const winGlowOut = new THREE.PointLight(0xf1c40f, 1.1, 13);
    winGlowOut.position.set(0, 5.6, 7.2);
    house.add(winGlowOut);

    // 2. KAT (ASMA KAT) DÖŞEMESİ (y = 3.68) — GENİŞ ÜST SAHANLIK & GERİ ÇEKİLMİŞ MERDİVEN BOŞLUĞU
    // Ana sol döşeme (x: -8.2..5.05)
    addMesh(house, new THREE.BoxGeometry(13.25, 0.18, 11.8), woodFloor, [-1.575, 3.59, 0], [0, 0, 0], false);
    // Üst kat Kuzey iniş/çıkış sahanlığı (x: 5.05..8.15, z: -5.9..-4.0 -> 1.9m geniş açık giriş!)
    addMesh(house, new THREE.BoxGeometry(3.1, 0.18, 1.9), woodFloor, [6.6, 3.59, -4.95], [0, 0, 0], false);
    // Güney-Doğu (Banyo altı) döşeme (z: +1.5..+5.9 -> merdiven boşluğu 1.5m daha ferah!)
    addMesh(house, new THREE.BoxGeometry(3.1, 0.18, 4.4), woodFloor, [6.6, 3.59, 3.7], [0, 0, 0], false);

    // KISALTILMIŞ CAM KORKULUKLAR (Sadece boşluk boyunca: z: -3.95..+1.5 -> Üst iniş ağzı TAMAMEN AÇIK!)
    addMesh(house, new THREE.BoxGeometry(0.06, 0.95, 5.45), glassMat, [5.05, 4.15, -1.225], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.12, 0.08, 5.5), anthracite, [5.05, 4.64, -1.225]);
    addMesh(house, new THREE.BoxGeometry(3.1, 0.95, 0.06), glassMat, [6.6, 4.15, 1.5], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(3.14, 0.08, 0.12), anthracite, [6.6, 4.64, 1.5]);

    // YEŞİL ÇİM KAPLI ÇATI TERASI (#388E3C)
    addMesh(house, new THREE.BoxGeometry(17.2, 0.28, 12.6), anthracite, [0, 7.45, 0], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(16.2, 0.14, 11.6), mat(0x388e3c, 0.65, 0.05), [0, 7.64, 0], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(16.6, 0.65, 0.08), glassMat, [0, 7.95, 6.0], [0, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(16.7, 0.08, 0.14), anthracite, [0, 8.3, 6.0], [0, 0, 0], false);

    // İç Mekan Işıkları
    const light1 = new THREE.PointLight(0xfff5e4, 0.55, 18);
    light1.position.set(0, 3.2, 0);
    house.add(light1);
    const light2 = new THREE.PointLight(0xfff5e4, 0.58, 18);
    light2.position.set(-1.0, 6.8, 0);
    house.add(light2);

    // 1.5x GENİŞLETİLMİŞ CAM KORKULUKLU AHŞAP MERDİVEN (x: 5.1..8.05, z: +1.0 → -4.0, genişlik 2.85m)
    for (let i = 0; i < 14; i++) {
      const frac = (i + 0.5) / 14;
      const sz = 1.0 - frac * 5.0;
      const sy = 0.08 + frac * 3.6;
      addMesh(house, new THREE.BoxGeometry(2.85, 0.22, 0.4), darkOak, [6.58, sy - 0.11, sz]);
    }
    addMesh(house, new THREE.BoxGeometry(0.06, 0.85, 6.0), glassMat, [5.1, 2.25, -1.5], [0.62, 0, 0], false);
    addMesh(house, new THREE.BoxGeometry(0.1, 0.08, 6.1), anthracite, [5.1, 2.68, -1.5], [0.62, 0, 0]);

    // ========================================================================
    // 1. KAT — MÜSTAKİL AYRI MUTFAK ODASI (Batı Kanadı: x: -8.1..-3.6)
    // ========================================================================
    // Mutfak karo fayans zemini
    const kTileMat = new THREE.MeshStandardMaterial({ map: createTileTexture('#f8fafc', '#e2e8f0', 8), roughness: 0.45, metalness: 0.05 });
    addMesh(house, new THREE.BoxGeometry(4.5, 0.02, 11.4), kTileMat, [-5.85, 0.09, 0], [0, 0, 0], false);

    // Mutfak - Salon ara bölme duvarı (ortada geniş kapı geçişi z: -1.6..1.6 açık!)
    addMesh(house, new THREE.BoxGeometry(0.2, 3.55, 4.2), wallWhite, [-3.6, 1.85, -3.7]);
    addMesh(house, new THREE.BoxGeometry(0.2, 3.55, 4.2), wallWhite, [-3.6, 1.85, 3.7]);
    addMesh(house, new THREE.BoxGeometry(0.24, 0.75, 3.2), anthracite, [-3.6, 3.25, 0]);

    // Mutfak Alt Açılır Antrasit Dolaplar (İçi tabak/kupa/kavanoz dolu!)
    createCabinet3D(house, 'cab_kitchen_1', 'Mutfak Alt Dolap #1', [-7.48, 0.08, 0.5], [1.25, 0.94, 0.95], Math.PI / 2, 0x2c3e50, 1, false, true);
    createCabinet3D(house, 'cab_kitchen_2', 'Mutfak Alt Dolap #2', [-7.48, 0.08, 2.4], [1.25, 0.94, 0.95], Math.PI / 2, 0x2c3e50, 1, false, true);
    // Mutfak ÜST Açılır Antrasit Dolaplar (Menteşeli, 90° açılır, içi tabak/kupa/baharatlık dolu!)
    createCabinet3D(house, 'cab_kitchen_upper_1', 'Mutfak Üst Dolap #1', [-7.65, 1.75, 0.5], [1.25, 0.92, 0.62], Math.PI / 2, 0x34495e, 1, false, true);
    createCabinet3D(house, 'cab_kitchen_upper_2', 'Mutfak Üst Dolap #2', [-7.65, 1.75, 2.4], [1.25, 0.92, 0.62], Math.PI / 2, 0x34495e, 1, false, true);

    // Mutfak yan tezgah + evye + modern buzdolabı
    addMesh(house, new THREE.BoxGeometry(1.0, 0.94, 2.5), anthracite, [-7.48, 0.55, -1.6]);
    addMesh(house, new THREE.BoxGeometry(1.08, 0.08, 2.58), marbleMat, [-7.48, 1.04, -1.6]);
    addMesh(house, new THREE.BoxGeometry(1.0, 2.2, 1.05), mat(0x37474f, 0.25, 0.5), [-7.45, 1.18, 4.7]);

    // Beyaz Mermer Mutfak Adası
    addMesh(house, new THREE.BoxGeometry(1.1, 0.94, 2.65), anthracite, [-5.4, 0.55, 1.6]);
    addMesh(house, new THREE.BoxGeometry(1.28, 0.1, 2.85), marbleMat, [-5.4, 1.04, 1.6]);

    // ========================================================================
    // 1. KAT — GENİŞ SALON & 6 KİŞİLİK YEMEK ALANI (Orta: x: -3.5..3.7)
    // ========================================================================
    // Yüksek Pencere
    const win = new THREE.Group();
    win.position.set(-1.8, 2.0, -5.75);
    addMesh(win, new THREE.BoxGeometry(2.6, 2.6, 0.12), amberWin, [0, 0, 0], [0, 0, 0], false);
    addMesh(win, new THREE.BoxGeometry(2.75, 0.14, 0.28), anthracite, [0, -1.32, 0.12]);
    house.add(win);

    // Duvar İçi Şömine & TV Ünitesi
    const fp = new THREE.Group();
    fp.position.set(1.7, 0.08, -5.25);
    addMesh(fp, new THREE.BoxGeometry(3.2, 2.4, 0.72), anthracite, [0, 1.2, 0]);
    addMesh(fp, new THREE.BoxGeometry(1.4, 0.85, 0.42), mat(0x141b24), [-0.6, 0.65, 0.22]);
    fireMesh = addMesh(fp, new THREE.ConeGeometry(0.28, 0.6, 8), mat(0xff8c24, 0.2, 0, { emissive: 0xff6a00, emissiveIntensity: 1.4 }), [-0.6, 0.45, 0.26], [0, 0, 0], false);
    addMesh(fp, new THREE.BoxGeometry(1.55, 0.92, 0.08), mat(0x0f172a, 0.2, 0.4), [0.55, 1.62, 0.38]);
    fireLight = new THREE.PointLight(0xffa447, 1.0, 8);
    fireLight.position.set(1.1, 0.9, -4.3);
    house.add(fireLight);
    house.add(fp);

    createCabinet3D(house, 'cab_tv_1', 'TV Ünitesi Dolabı', [2.1, 0.08, -4.95], [1.15, 0.82, 0.65], 0, 0x34495e, 1, false);

    // Açık Gri L-Koltuk + Koyu Meşe Orta Sehpa (#5D4037)
    addMesh(house, new THREE.BoxGeometry(4.4, 0.03, 3.4), mat(0xe2e8f0, 0.9), [-0.4, 0.095, -1.2], [0, 0, 0], false);
    const lSofa = new THREE.Group();
    lSofa.position.set(-2.5, 0.08, -1.45);
    addMesh(lSofa, new THREE.BoxGeometry(1.15, 0.48, 2.7), lightGrey, [0, 0.32, 0]);
    addMesh(lSofa, new THREE.BoxGeometry(0.28, 0.86, 2.7), mat(0xbec7d4), [-0.46, 0.68, 0]);
    addMesh(lSofa, new THREE.BoxGeometry(2.15, 0.48, 1.05), lightGrey, [0.95, 0.32, -0.82]);
    addMesh(lSofa, new THREE.BoxGeometry(2.15, 0.86, 0.28), mat(0xbec7d4), [0.95, 0.68, -1.24]);
    addMesh(lSofa, new THREE.BoxGeometry(0.36, 0.34, 0.16), mat(0xf1c40f), [0.1, 0.68, -0.7], [0.15, 0.4, 0]);
    addMesh(lSofa, new THREE.BoxGeometry(0.36, 0.34, 0.16), emeraldFabric, [0.1, 0.68, 0.6], [0.15, 1.3, 0]);
    house.add(lSofa);

    const table = new THREE.Group();
    table.position.set(0.3, 0.08, -1.1);
    addMesh(table, new THREE.BoxGeometry(1.9, 0.1, 1.1), darkOak, [0, 0.6, 0]);
    [[-0.78, -0.42], [0.78, -0.42], [-0.78, 0.42], [0.78, 0.42]].forEach(([lx, lz]) => {
      addMesh(table, new THREE.BoxGeometry(0.08, 0.58, 0.08), anthracite, [lx, 0.29, lz]);
    });
    house.add(table);

    // 6 KİŞİLİK KOYU MEŞE YEMEK MASASI (#5D4037) + LACİVERT SANDALYELER (#1E3A8A)
    const dining = new THREE.Group();
    dining.position.set(-1.05, 0.08, 2.9);
    addMesh(dining, new THREE.BoxGeometry(2.4, 0.1, 1.3), darkOak, [0, 0.78, 0]);
    [[-1.02, -0.5], [1.02, -0.5], [-1.02, 0.5], [1.02, 0.5]].forEach(([lx, lz]) => {
      addMesh(dining, new THREE.BoxGeometry(0.09, 0.76, 0.09), darkWalnut, [lx, 0.38, lz]);
    });
    [-0.78, 0, 0.78].forEach((cx) => {
      [[-0.84, 0], [0.84, Math.PI]].forEach(([cz, ry]) => {
        const ch = new THREE.Group();
        ch.position.set(cx, 0, cz);
        ch.rotation.y = ry;
        addMesh(ch, new THREE.BoxGeometry(0.44, 0.08, 0.44), navyChair, [0, 0.44, 0]);
        addMesh(ch, new THREE.BoxGeometry(0.44, 0.48, 0.08), navyChair, [0, 0.7, -0.19]);
        addMesh(ch, new THREE.BoxGeometry(0.05, 0.44, 0.05), darkWalnut, [-0.17, 0.22, -0.17]);
        addMesh(ch, new THREE.BoxGeometry(0.05, 0.44, 0.05), darkWalnut, [0.17, 0.22, -0.17]);
        addMesh(ch, new THREE.BoxGeometry(0.05, 0.44, 0.05), darkWalnut, [-0.17, 0.22, 0.17]);
        addMesh(ch, new THREE.BoxGeometry(0.05, 0.44, 0.05), darkWalnut, [0.17, 0.22, 0.17]);
        dining.add(ch);
      });
    });
    house.add(dining);

    // ========================================================================
    // 1. KAT — FERAH HOBİ / DİNLENME KÖŞESİ (Merdiven önündeki duvar kaldırıldı!)
    // ========================================================================
    addMesh(house, new THREE.CylinderGeometry(1.55, 1.55, 0.03, 24), mat(0x38bdf8, 0.8), [6.0, 0.095, 3.8], [0, 0, 0], false);
    const berjer = new THREE.Group();
    berjer.position.set(7.05, 0.08, 4.15);
    berjer.rotation.y = -Math.PI * 0.72;
    addMesh(berjer, new THREE.BoxGeometry(1.1, 0.46, 1.05), emeraldFabric, [0, 0.34, 0]);
    addMesh(berjer, new THREE.BoxGeometry(1.1, 0.86, 0.26), mat(0x1b5e20), [0, 0.82, -0.4]);
    addMesh(berjer, new THREE.BoxGeometry(0.2, 0.56, 1.05), mat(0x1b5e20), [-0.48, 0.56, 0]);
    addMesh(berjer, new THREE.BoxGeometry(0.2, 0.56, 1.05), mat(0x1b5e20), [0.48, 0.56, 0]);
    house.add(berjer);
    // Yan sehpa
    addMesh(house, new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16), darkOak, [5.55, 0.62, 4.4]);
    addMesh(house, new THREE.CylinderGeometry(0.06, 0.08, 0.54, 10), anthracite, [5.55, 0.35, 4.4]);
    // Sarı çerçeveli tablo -> 1. kat koltuğun arkasındaki ana Doğu duvarına taşındı!
    addMesh(house, new THREE.BoxGeometry(0.07, 0.95, 1.35), darkWalnut, [8.06, 2.15, 4.15]);
    addMesh(house, new THREE.BoxGeometry(0.08, 0.78, 1.18), mat(0xf1c40f), [8.05, 2.15, 4.15]);
    // Açılır Komidin/Şifonyer -> 1. kat koltuğun hemen yanına (Doğu duvarına yaslı) taşındı!
    createCabinet3D(house, 'cab_hobby', 'Koltuk Yanı Komidini', [7.45, 0.08, 2.5], [1.15, 0.88, 0.72], -Math.PI / 2, 0x4e342e, 1, false);

    // ========================================================================
    // 2. KAT (ASMA KAT) — YATAK ODASI, BANYO, ÇALIŞMA & DOLU KİTAPLIK (y = 3.68)
    // ========================================================================
    const f2 = 3.68;

    // YATAK ODASI: Koyu Ceviz (#4E342E) & Beyaz-Krem (#F8FAFC) Kontrastlı Yatak + Komodin
    const bed = new THREE.Group();
    bed.position.set(-6.0, f2, -4.1);
    addMesh(bed, new THREE.BoxGeometry(2.35, 0.42, 2.55), darkWalnut, [0, 0.21, 0]);
    addMesh(bed, new THREE.BoxGeometry(2.2, 0.28, 2.4), mat(0xf8fafc), [0, 0.52, 0]);
    addMesh(bed, new THREE.BoxGeometry(2.25, 0.3, 1.58), navyChair, [0, 0.55, 0.4]); // Lacivert yorgan
    addMesh(bed, new THREE.BoxGeometry(2.42, 1.2, 0.18), darkWalnut, [0, 0.66, -1.24]); // Koyu ceviz başlık
    addMesh(bed, new THREE.BoxGeometry(2.1, 0.7, 0.06), mat(0xf8fafc), [0, 0.82, -1.13]); // Krem başlık minderi
    addMesh(bed, new THREE.BoxGeometry(0.75, 0.2, 0.45), mat(0xffffff), [-0.5, 0.72, -0.82]);
    addMesh(bed, new THREE.BoxGeometry(0.75, 0.2, 0.45), mat(0xffffff), [0.5, 0.72, -0.82]);
    house.add(bed);

    // AÇILIR YATAK YANI KOMİDİNİ (Menteşeli 90° açılır kapak + üstünde sıcak abajur)
    createCabinet3D(house, 'cab_nightstand', 'Yatak Odası Komidini', [-4.05, f2, -5.0], [0.84, 0.66, 0.72], 0, 0xf8fafc, 2, false);
    addMesh(house, new THREE.CylinderGeometry(0.12, 0.2, 0.24, 12), mat(0xf1c40f, 0.3, 0, { emissive: 0xf1c40f, emissiveIntensity: 0.9 }), [-3.9, f2 + 0.82, -5.0]);

    // 2. Kat Gardırop (Çift Kapaklı Açılır)
    createCabinet3D(house, 'cab_wardrobe', 'Yatak Odası Gardırobu', [-7.42, f2, -0.2], [2.1, 2.25, 0.95], Math.PI / 2, 0x2c3e50, 2, true);

    // ========================================================================
    // 2. KAT OKUMA & DİNLENME KÖŞESİ (Sola kaydırıldı: x = 1.15 -> Merdiven ağzı geniş!)
    // ========================================================================
    const lounge = new THREE.Group();
    lounge.position.set(1.15, f2, -4.2);
    // Yumuşak yuvarlak halı
    addMesh(lounge, new THREE.CylinderGeometry(1.65, 1.65, 0.03, 24), mat(0xe2e8f0, 0.85), [0, 0.02, 0.2], [0, 0, 0], false);
    addMesh(lounge, new THREE.CylinderGeometry(1.3, 1.3, 0.035, 24), mat(0x38bdf8, 0.85), [0, 0.025, 0.2], [0, 0, 0], false);
    // Rahat Okuma Koltuğu (Zümrüt Yeşili + sarı kırlent)
    const readChair = new THREE.Group();
    readChair.position.set(0.45, 0, -0.15);
    readChair.rotation.y = -0.45;
    addMesh(readChair, new THREE.BoxGeometry(1.15, 0.44, 1.05), emeraldFabric, [0, 0.32, 0]);
    addMesh(readChair, new THREE.BoxGeometry(1.15, 0.88, 0.26), mat(0x1b5e20), [0, 0.82, -0.4]);
    addMesh(readChair, new THREE.BoxGeometry(0.22, 0.56, 1.05), mat(0x1b5e20), [-0.48, 0.56, 0]);
    addMesh(readChair, new THREE.BoxGeometry(0.22, 0.56, 1.05), mat(0x1b5e20), [0.48, 0.56, 0]);
    addMesh(readChair, new THREE.BoxGeometry(0.36, 0.32, 0.14), mat(0xf1c40f), [0, 0.68, -0.18], [0.2, 0.1, 0]);
    lounge.add(readChair);
    // Küçük Koyu Meşe Yan Sehpa
    addMesh(lounge, new THREE.CylinderGeometry(0.42, 0.42, 0.07, 16), darkOak, [-0.8, 0.62, 0.1]);
    addMesh(lounge, new THREE.CylinderGeometry(0.05, 0.07, 0.58, 10), anthracite, [-0.8, 0.31, 0.1]);
    // Kuzey duvarda şık çerçeveli tablo + köşe bitkisi
    addMesh(lounge, new THREE.BoxGeometry(1.65, 1.1, 0.07), darkWalnut, [0.1, 1.85, -1.55]);
    addMesh(lounge, new THREE.BoxGeometry(1.48, 0.92, 0.08), mat(0xfef3c7), [0.1, 1.85, -1.54]);
    addMesh(lounge, new THREE.CircleGeometry(0.22, 16), mat(0xf59e0b), [0.42, 2.02, -1.49], [0, 0, 0], false);
    addMesh(lounge, new THREE.CylinderGeometry(0.28, 0.2, 0.44, 12), mat(0xd9822b), [-1.45, 0.22, -0.9]);
    addMesh(lounge, new THREE.SphereGeometry(0.34, 10, 8), mat(0x1e8449), [-1.45, 0.72, -0.9]);
    house.add(lounge);

    // ========================================================================
    // YENİ MODERN BANYO (2. Kat Güney-Doğu Köşesi: Koyu duvar + Beyaz duvar köşesi)
    // ========================================================================
    const bath = new THREE.Group();
    bath.position.set(5.65, f2, 3.85);
    const frameMat = mat(0x1e293b, 0.35, 0.65); // Koyu antrasit/siyah metal çerçeve (#1E293B)
    const showerGlassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x7dd3fc).convertSRGBToLinear(),
      transparent: true,
      opacity: 0.45,
      roughness: 0.18,
      metalness: 0.1
    });

    // Belirgin Damalı Seramik Banyo Zemini (#94A3B8 & #F1F5F9)
    const bTileMat = new THREE.MeshStandardMaterial({ map: createTileTexture('#f1f5f9', '#94a3b8', 7), roughness: 0.38, metalness: 0.06 });
    addMesh(bath, new THREE.BoxGeometry(4.5, 0.04, 3.6), bTileMat, [0, 0.02, 0], [0, 0, 0], false);

    // Köşe Banyo Duvarları: Açık Gri / Taş Rengi Kontrast (#CBD5E1)
    const stoneWallMat = mat(0xcbd5e1, 0.72, 0.04);
    addMesh(bath, new THREE.BoxGeometry(4.5, 2.95, 0.12), stoneWallMat, [0, 1.48, 1.82], [0, 0, 0], false); // Güney taş duvar
    addMesh(bath, new THREE.BoxGeometry(0.12, 2.95, 3.6), stoneWallMat, [2.28, 1.48, 0], [0, 0, 0], false); // Doğu taş duvar

    // Çerçeveli Cam Banyo Bölmesi (Batı tarafı — #1E293B metal çerçeve + #7DD3FC buzlu cam)
    const addFramedGlass = (w, h, d, posArr) => {
      addMesh(bath, new THREE.BoxGeometry(w, h, d), showerGlassMat, posArr, [0, 0, 0], false);
      const isXPanel = w > d;
      const bar = 0.06;
      if (isXPanel) {
        addMesh(bath, new THREE.BoxGeometry(w + bar, bar, bar), frameMat, [posArr[0], posArr[1] + h / 2, posArr[2]]);
        addMesh(bath, new THREE.BoxGeometry(w + bar, bar, bar), frameMat, [posArr[0], posArr[1] - h / 2, posArr[2]]);
        addMesh(bath, new THREE.BoxGeometry(bar, h, bar), frameMat, [posArr[0] - w / 2, posArr[1], posArr[2]]);
        addMesh(bath, new THREE.BoxGeometry(bar, h, bar), frameMat, [posArr[0] + w / 2, posArr[1], posArr[2]]);
      } else {
        addMesh(bath, new THREE.BoxGeometry(bar, bar, d + bar), frameMat, [posArr[0], posArr[1] + h / 2, posArr[2]]);
        addMesh(bath, new THREE.BoxGeometry(bar, bar, d + bar), frameMat, [posArr[0], posArr[1] - h / 2, posArr[2]]);
        addMesh(bath, new THREE.BoxGeometry(bar, h, bar), frameMat, [posArr[0], posArr[1], posArr[2] - d / 2]);
        addMesh(bath, new THREE.BoxGeometry(bar, h, bar), frameMat, [posArr[0], posArr[1], posArr[2] + d / 2]);
      }
    };
    addFramedGlass(0.05, 2.5, 3.55, [-2.22, 1.28, 0]); // Banyo batı cam bölmesi

    // DUŞAKABİN (Güney-Doğu İç Köşe: siyah/antrasit #1E293B metal profilli + #7DD3FC buzlu turkuaz cam!)
    addMesh(bath, new THREE.BoxGeometry(1.55, 0.1, 1.5), marbleMat, [1.42, 0.07, 1.0]); // Duş teknesi
    addFramedGlass(0.05, 2.25, 1.5, [0.64, 1.22, 1.0]);  // Duşakabin sol cam paneli
    addFramedGlass(0.95, 2.25, 0.05, [1.12, 1.22, 0.25]); // Duşakabin ön cam paneli (giriş boşluklu)
    // Krom duş başlığı, batarya, köşe rafı: şampuan, duş jeli & banyo süngeri!
    addMesh(bath, new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), chromeMat, [2.15, 1.18, 1.0]);
    addMesh(bath, new THREE.CylinderGeometry(0.16, 0.12, 0.05, 14), chromeMat, [1.92, 2.1, 1.0]);
    addMesh(bath, new THREE.BoxGeometry(0.1, 0.08, 0.24), chromeMat, [2.12, 1.12, 1.0]);
    addMesh(bath, new THREE.BoxGeometry(0.22, 0.04, 0.56), chromeMat, [2.06, 0.96, 1.44]);
    addMesh(bath, new THREE.CylinderGeometry(0.042, 0.042, 0.19, 10), mat(0x38bdf8), [2.06, 1.08, 1.28]); // Şampuan
    addMesh(bath, new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10), mat(0x2ecc71), [2.06, 1.07, 1.44]);  // Duş jeli
    addMesh(bath, new THREE.SphereGeometry(0.06, 10, 8), mat(0xf1c40f, 0.9), [2.06, 1.04, 1.6]);          // Sarı banyo süngeri!
    // Duşakabin yanında krom havlu askısı & banyo havlusu
    addMesh(bath, new THREE.CylinderGeometry(0.02, 0.02, 0.65, 8), chromeMat, [2.16, 1.3, -0.65], [Math.PI / 2, 0, 0]);
    addMesh(bath, new THREE.BoxGeometry(0.09, 0.48, 0.48), mat(0x38bdf8, 0.85), [2.13, 1.06, -0.65]);

    // AÇILIR BANYO LAVABO DOLABI (Menteşeli çift kapak!) + Mermer Tezgah + Banyo Eşyaları + Ayna
    createCabinet3D(house, 'cab_bath_vanity', 'Banyo Lavabo Dolabı', [4.7, f2, 5.17], [1.65, 0.82, 0.72], Math.PI, 0x2c3e50, 2, true);
    addMesh(bath, new THREE.BoxGeometry(1.72, 0.08, 0.78), marbleMat, [-0.95, 0.86, 1.32]);
    addMesh(bath, new THREE.CylinderGeometry(0.26, 0.22, 0.08, 16), mat(0xe2e8f0), [-0.95, 0.91, 1.28]);
    addMesh(bath, new THREE.CylinderGeometry(0.022, 0.025, 0.24, 8), chromeMat, [-0.95, 1.02, 1.54]);
    addMesh(bath, new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), chromeMat, [-0.95, 1.12, 1.46], [Math.PI / 2, 0, 0]);
    // Lavabo üstü banyo eşyaları: Sıvı sabunluk, diş fırçası bardağı, katlanmış el havluları!
    addMesh(bath, new THREE.CylinderGeometry(0.045, 0.05, 0.14, 10), mat(0xffffff, 0.3), [-0.45, 0.97, 1.35]); // Sıvı sabunluk
    addMesh(bath, new THREE.CylinderGeometry(0.012, 0.012, 0.06, 6), chromeMat, [-0.45, 1.06, 1.35]);
    addMesh(bath, new THREE.CylinderGeometry(0.042, 0.036, 0.11, 10), mat(0x38bdf8, 0.3), [-0.3, 0.95, 1.3]);  // Diş fırçası bardağı
    addMesh(bath, new THREE.BoxGeometry(0.015, 0.14, 0.015), mat(0xff4d6d), [-0.31, 1.04, 1.3], [0, 0, 0.18]); // Diş fırçası 1
    addMesh(bath, new THREE.BoxGeometry(0.015, 0.14, 0.015), mat(0x2ecc71), [-0.28, 1.04, 1.3], [0, 0, -0.18]);// Diş fırçası 2
    addMesh(bath, new THREE.BoxGeometry(0.32, 0.06, 0.24), mat(0xf8fafc, 0.9), [-1.52, 0.93, 1.32]);           // Katlı el havlusu 1
    addMesh(bath, new THREE.BoxGeometry(0.3, 0.06, 0.22), mat(0x7dd3fc, 0.9), [-1.52, 0.99, 1.32]);            // Katlı el havlusu 2
    addMesh(bath, new THREE.BoxGeometry(1.25, 1.05, 0.06), frameMat, [-0.95, 1.74, 1.72]);
    addMesh(bath, new THREE.BoxGeometry(1.1, 0.92, 0.07), mat(0xbae6fd, 0.05, 0.85), [-0.95, 1.74, 1.7]);
    house.add(bath);

    // 2. KAT ÇALIŞMA MASASI & AÇILIR DOLAP
    const desk = new THREE.Group();
    desk.position.set(-6.1, f2, 4.3);
    addMesh(desk, new THREE.BoxGeometry(1.9, 0.1, 1.05), darkOak, [0, 0.8, 0]);
    [[-0.84, -0.42], [0.84, -0.42], [-0.84, 0.42], [0.84, 0.42]].forEach(([lx, lz]) => {
      addMesh(desk, new THREE.BoxGeometry(0.08, 0.78, 0.08), anthracite, [lx, 0.39, lz]);
    });
    addMesh(desk, new THREE.BoxGeometry(0.72, 0.46, 0.06), mat(0x1e293b), [0.2, 1.14, 0.2]);
    house.add(desk);

    createCabinet3D(house, 'cab_study', 'Çalışma Odası Dolabı', [-4.25, f2, 4.3], [0.95, 0.85, 0.78], Math.PI, 0x2c3e50, 2, false);

    // 2. KAT KARŞIDAKİ BÜYÜK DOLU AHŞAP KİTAPLIK (Düz koyu blok yerine çok raflı, kitap/bitki/küre/kutu dolu!)
    const bigShelf = new THREE.Group();
    bigShelf.position.set(-1.1, f2, 5.25);
    // İçi boş arka + yan çerçeveler + 4 raf (koyu ceviz #4E342E)
    addMesh(bigShelf, new THREE.BoxGeometry(3.3, 2.75, 0.08), darkWalnut, [0, 1.38, 0.3]);
    addMesh(bigShelf, new THREE.BoxGeometry(0.1, 2.75, 0.65), darkWalnut, [-1.6, 1.38, 0]);
    addMesh(bigShelf, new THREE.BoxGeometry(0.1, 2.75, 0.65), darkWalnut, [1.6, 1.38, 0]);
    addMesh(bigShelf, new THREE.BoxGeometry(3.3, 0.1, 0.65), darkWalnut, [0, 2.72, 0]);
    const shelfHeights = [0.15, 0.82, 1.48, 2.15];
    shelfHeights.forEach((sy) => {
      addMesh(bigShelf, new THREE.BoxGeometry(3.12, 0.07, 0.6), darkOak, [0, sy, 0]);
    });
    // Rafları doldur: Rengarenk dik & yatay kitaplar, küçük saksı bitkileri, 3D Dünya Küresi ve dekoratif kutular!
    const bCols = [0xe74c3c, 0x2ecc71, 0x3498db, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xff7f50];
    // Alt raf: dekoratif kutular & yatay kitap yığını
    addMesh(bigShelf, new THREE.BoxGeometry(0.45, 0.34, 0.4), mat(0xf8fafc), [-1.15, 0.35, 0]);
    addMesh(bigShelf, new THREE.BoxGeometry(0.45, 0.34, 0.4), mat(0x38bdf8), [-0.62, 0.35, 0]);
    addMesh(bigShelf, new THREE.BoxGeometry(0.48, 0.1, 0.34), mat(0xe74c3c), [0.85, 0.24, 0]);
    addMesh(bigShelf, new THREE.BoxGeometry(0.44, 0.1, 0.32), mat(0xf1c40f), [0.85, 0.34, 0]);
    // 2. Raf: Dik renkli kitap dizisi + küçük saksı bitkisi
    bCols.forEach((col, bi) => {
      addMesh(bigShelf, new THREE.BoxGeometry(0.12, 0.38 + (bi % 3) * 0.06, 0.34), mat(col), [-1.35 + bi * 0.15, 1.05, 0]);
    });
    addMesh(bigShelf, new THREE.CylinderGeometry(0.12, 0.09, 0.16, 10), mat(0xffffff), [1.15, 0.94, 0]);
    addMesh(bigShelf, new THREE.SphereGeometry(0.16, 10, 8), mat(0x2ecc71), [1.15, 1.12, 0]);
    // 3. Raf: 3D Dünya Küresi + kitaplar + kutu
    addMesh(bigShelf, new THREE.CylinderGeometry(0.08, 0.1, 0.04, 10), mat(0xf1c40f), [0.55, 1.54, 0]);
    addMesh(bigShelf, new THREE.SphereGeometry(0.18, 14, 12), mat(0x2980ff, 0.35), [0.55, 1.74, 0]);
    addMesh(bigShelf, new THREE.TorusGeometry(0.21, 0.015, 8, 16, Math.PI), mat(0xf1c40f), [0.55, 1.74, 0], [0, 0, -0.4]);
    [0, 1, 2, 3].forEach((bi) => {
      addMesh(bigShelf, new THREE.BoxGeometry(0.13, 0.4, 0.34), mat(bCols[(bi + 2) % bCols.length]), [-1.25 + bi * 0.16, 1.72, 0]);
    });
    // 4. Raf (Üst): küçük bitki + yatay kitaplar + kutu
    addMesh(bigShelf, new THREE.BoxGeometry(0.42, 0.28, 0.36), mat(0x2e7d32), [-1.05, 2.33, 0]);
    addMesh(bigShelf, new THREE.CylinderGeometry(0.11, 0.08, 0.15, 10), mat(0xd9822b), [1.1, 2.26, 0]);
    addMesh(bigShelf, new THREE.SphereGeometry(0.15, 10, 8), mat(0x27ae60), [1.1, 2.44, 0]);
    house.add(bigShelf);

    // 2. Kat Orta Halı (#43A047)
    addMesh(house, new THREE.CylinderGeometry(1.9, 1.9, 0.03, 24), mat(0x43a047, 0.72), [-1.2, f2 + 0.02, 0.5], [0, 0, 0], false);

    // Tüm ev odalarını 1.74x daha geniş ve ferah yap (HS = 1.32)
    house.scale.set(HS, 1, HS);
    scene.add(house);
  }

  function buildWorldGeometry() {
    const { mat, addMesh } = G.models3d;

    // 1. GENİŞ ÇİMEN YEŞİLİ ÇAYIR ZEMİN (#388E3C)
    addMesh(scene, new THREE.BoxGeometry(165, 0.5, 118), mat(0x388e3c, 0.72, 0.05), [-12, -0.25, 12], [0, 0, 0], false);

    // 2. MODERN ANTRASİT GRİ TAŞ DÖŞEME YÜRÜME YOLLARI (#37474F)
    const stonePath = mat(0x37474f, 0.82, 0.08);
    addMesh(scene, new THREE.BoxGeometry(3.2, 0.05, 16.0), stonePath, [0, 0.025, 15.2], [0, 0, 0], false);
    addMesh(scene, new THREE.BoxGeometry(58.0, 0.05, 2.8), stonePath, [-6, 0.025, 22.4], [0, 0, 0], false);
    addMesh(scene, new THREE.BoxGeometry(2.6, 0.05, 11.5), stonePath, [18.5, 0.025, 16.8], [0, 0, 0], false);
    addMesh(scene, new THREE.BoxGeometry(2.6, 0.05, 11.5), stonePath, [-16.5, 0.025, 16.8], [0, 0, 0], false);
    addMesh(scene, new THREE.CylinderGeometry(6.8, 7.0, 0.06, 28), stonePath, [19.8, 0.03, 11.8], [0, 0, 0], false);
    for (let z = 8.6; z <= 21.0; z += 1.5) {
      addMesh(scene, new THREE.BoxGeometry(2.8, 0.06, 0.14), mat(0x455a64, 0.85), [0, 0.032, z], [0, 0, 0], false);
    }

    // 3. 2 KATLI BÜYÜK EV
    buildTwoStoryHouse();

    // 4. BAHÇE & SATIŞ TEZGAHI
    GARDEN_PLOT_COORDS.forEach(([px, pz], idx) => {
      const pg = new THREE.Group();
      pg.position.set(px, 0, pz);
      addMesh(pg, new THREE.BoxGeometry(2.1, 0.28, 1.8), mat(0x9e683a, 0.85), [0, 0.14, 0]);
      const soil = addMesh(pg, new THREE.BoxGeometry(1.88, 0.3, 1.58), mat(0x6e4626, 0.95), [0, 0.16, 0]);
      soil.name = 'soilMesh';
      pg.traverse((c) => {
        if (c.isMesh) c.userData = { interactType: 'plot', index: idx, label: `Toprak Parseli #${idx + 1}` };
      });
      const holder = new THREE.Group();
      holder.position.y = 0.31;
      pg.add(holder);
      scene.add(pg);
      plotGroups.push(pg);
      plantGroups.push(holder);
      interactiveRoots.push(pg);
    });

    // ========================================================================
    // 3D BAHÇE ÇİTİ (Evin ön sağ/sol dış duvarlarına sıfır bağlantılı dikdörtgen avlu!)
    // ========================================================================
    const fenceWood = mat(0x8d6e63, 0.65, 0.06);   // Sıcak ahşap çit (#8D6E63)
    const fenceRail = mat(0xa1887f, 0.62, 0.06);   // Yatay bağlantı çıtaları (#A1887F)
    const pillarStone = mat(0x37474f, 0.72, 0.1);  // Taş baba direkleri
    const lanternGlow = mat(0xf1c40f, 0.2, 0, { emissive: 0xf1c40f, emissiveIntensity: 1.4 });

    const addFenceSegment = (x1, z1, x2, z2) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const seg = new THREE.Group();
      seg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      seg.rotation.y = angle;
      // İki yatay bağlantı çıtası
      addMesh(seg, new THREE.BoxGeometry(0.08, 0.09, len), fenceRail, [0, 0.34, 0]);
      addMesh(seg, new THREE.BoxGeometry(0.08, 0.09, len), fenceRail, [0, 0.82, 0]);
      // Dikey çit kazıkları
      const step = 0.42;
      const count = Math.max(2, Math.floor(len / step));
      for (let i = 0; i <= count; i++) {
        const zOff = -len / 2 + (i / count) * len;
        addMesh(seg, new THREE.BoxGeometry(0.09, 1.05, 0.12), fenceWood, [0, 0.52, zOff]);
      }
      // Köşe / destek direkleri
      addMesh(seg, new THREE.BoxGeometry(0.18, 1.18, 0.18), fenceWood, [0, 0.59, -len / 2]);
      addMesh(seg, new THREE.BoxGeometry(0.18, 1.18, 0.18), fenceWood, [0, 0.59, len / 2]);
      scene.add(seg);
    };

    // Sol yan çit: Genişletilmiş evin ön sol dış duvarından (-10.89, 7.92) ileri (-10.89, 20.4)
    const fx = 8.25 * HS;
    const fzStart = 6.0 * HS;
    const fzEnd = 20.4;
    addFenceSegment(-fx, fzStart, -fx, fzEnd);
    addFenceSegment(fx, fzStart, fx, fzEnd);
    addFenceSegment(-fx, fzEnd, -2.1, fzEnd);
    addFenceSegment(2.1, fzEnd, fx, fzEnd);

    // Ön Bahçe Kapısı Baba Direkleri + Fenerler (x = ±2.1, z = 20.4)
    [-2.1, 2.1].forEach((gx) => {
      const pillar = new THREE.Group();
      pillar.position.set(gx, 0, fzEnd);
      addMesh(pillar, new THREE.BoxGeometry(0.46, 1.38, 0.46), pillarStone, [0, 0.69, 0]);
      addMesh(pillar, new THREE.BoxGeometry(0.54, 0.12, 0.54), fenceWood, [0, 1.42, 0]);
      addMesh(pillar, new THREE.BoxGeometry(0.24, 0.26, 0.24), lanternGlow, [0, 1.61, 0]);
      addMesh(pillar, new THREE.ConeGeometry(0.22, 0.14, 4), pillarStone, [0, 1.8, 0], [0, Math.PI / 4, 0]);
      scene.add(pillar);
    });

    // Satış Tezgahı (Ön bahçe çitinin dış yüzeyine sıfır noktada yaslı, z = 21.05)
    const stall = buildStallMesh(0xd95b43, 0xfff7eb);
    stall.position.set(5.4, 0, 21.05);
    stall.rotation.y = 0;
    stall.traverse((c) => {
      if (c.isMesh) c.userData = { interactType: 'stall', label: '🧺 Satış Tezgahını Aç' };
    });
    scene.add(stall);
    interactiveRoots.push(stall);

    // 5. ÇARŞI & MARKET MEYDANI (Doğu — Canlı Tenteler)
    [
      { cat: 'grocery', x: 15.8, z: 7.4, rot: 0.25, c1: 0xffb703, c2: 0xffffff, label: '🥖 Bakkaliye Tezgahı' },
      { cat: 'garden', x: 21.6, z: 11.8, rot: -Math.PI / 2, c1: 0x4caf50, c2: 0xf7f9fa, label: '🌱 Bahçe & Tohum Tezgahı' },
      { cat: 'build', x: 15.8, z: 16.2, rot: Math.PI - 0.25, c1: 0xff523b, c2: 0xffffff, label: '🧱 İnşaat Marketi' }
    ].forEach((mDef) => {
      const mStall = buildStallMesh(mDef.c1, mDef.c2);
      mStall.position.set(mDef.x, 0, mDef.z);
      mStall.rotation.y = mDef.rot;
      mStall.traverse((c) => {
        if (c.isMesh) c.userData = { interactType: 'market', cat: mDef.cat, label: mDef.label };
      });
      scene.add(mStall);
      interactiveRoots.push(mStall);
    });

    const fountain = new THREE.Group();
    fountain.position.set(17.4, 0, 11.8);
    addMesh(fountain, new THREE.CylinderGeometry(1.15, 1.25, 0.55, 16), mat(0xcbc2b6), [0, 0.28, 0]);
    addMesh(fountain, new THREE.CylinderGeometry(0.95, 0.95, 0.58, 16), mat(0x66b8e0, 0.2, 0.1), [0, 0.3, 0]);
    addMesh(fountain, new THREE.CylinderGeometry(0.22, 0.28, 1.15, 10), mat(0xb5aba0), [0, 0.72, 0]);
    scene.add(fountain);

    // 6. KASABA ARSALARI & BÜYÜK ÖLÇEKLİ BİNALAR (Batı)
    addMesh(scene, new THREE.CylinderGeometry(2.8, 2.8, 0.06, 24), mat(0x66b8e0, 0.2, 0.1), [-31.0, 0.03, 3.8], [0, 0, 0], false);

    Object.entries(TOWN_PLOT_POS).forEach(([plotId, p]) => {
      const holder = new THREE.Group();
      holder.position.set(p.x, p.y, p.z);
      scene.add(holder);
      houseHolders[plotId] = holder;
      interactiveRoots.push(holder);
    });

    // ========================================================================
    // DOĞA OBJELERİ (environmentObjects: ağaçlar, çalılar, çim kümeleri & taşlar)
    // ========================================================================
    environmentObjects = [];
    const registerEnvObj = (id, mesh, x, z, radius) => {
      mesh.position.set(x, 0, z);
      scene.add(mesh);
      environmentObjects.push({ id, mesh, x, z, radius });
    };

    // Katmanlı Çam Ağaçları
    [
      [-15.5, -4.5, 1.2], [15.5, -4.5, 1.15],
      [25.2, 5.5, 1.25], [25.2, 17.5, 1.18], [16.0, 22.8, 1.15],
      [-27.5, 6.2, 1.3], [-27.5, 16.5, 1.2], [-21.5, 22.5, 1.18], [-13.5, 23.2, 1.15],
      [-18.0, 4.8, 1.05], [-30.5, 12.0, 1.1], [-18.2, 19.2, 1.05] // Boş arsalarda doğal ağaçlar — temel atılınca otomatik silinir!
    ].forEach(([tx, tz, sc], i) => {
      const tree = G.models3d.createPineTree3D(sc);
      registerEnvObj(`pine_${i}`, tree, tx, tz, 1.1 * sc);
    });

    // Yuvarlak Çalı Kümeleri
    [
      [13.5, 4.5, 0.95], [24.0, 12.0, 1.0], [13.5, 22.0, 0.95],
      [-13.5, 4.5, 0.95], [-19.5, 4.5, 0.9], [-25.5, 11.5, 1.05], [-13.5, 22.2, 0.95],
      [-19.2, 6.2, 0.85], [-31.8, 13.4, 0.9], [-17.5, 20.4, 0.85] // Arsa içi çalılar — inşaatta otomatik temizlenir!
    ].forEach(([bx, bz, sc], i) => {
      const bush = G.models3d.createBushCluster3D(sc);
      registerEnvObj(`bush_${i}`, bush, bx, bz, 0.75 * sc);
    });

    // Dekoratif Taş & Çim Kümeleri
    [
      [-14.2, 8.2], [-24.5, 16.8], [13.2, 18.2], [22.8, 20.5], [-16.8, 18.6]
    ].forEach(([rx, rz], i) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mat(0x64748b, 0.85));
      rock.position.y = 0.22;
      rock.castShadow = true;
      const g = new THREE.Group();
      g.add(rock);
      registerEnvObj(`rock_${i}`, g, rx, rz, 0.5);
    });

    // Mevcut yapı, bahçe, yollar ve localStorage'daki temizlenmiş bölgeleri hemen uygula!
    applyAllPermanentClearings();

    [[-12, 14, -7], [2, 15.5, -9], [17, 14.5, -6], [-4, 15, 23]].forEach(([cx, cy, cz], idx) => {
      const c = new THREE.Group();
      c.position.set(cx, cy, cz);
      addMesh(c, new THREE.SphereGeometry(1.1, 10, 8), mat(0xffffff, 0.95), [0, 0, 0], [0, 0, 0], false);
      addMesh(c, new THREE.SphereGeometry(0.85, 10, 8), mat(0xffffff, 0.95), [0.9, -0.1, 0], [0, 0, 0], false);
      scene.add(c);
      clouds.push({ group: c, speed: 0.08 + idx * 0.03, startX: cx });
    });
  }

  function buildStallMesh(c1, c2) {
    const { mat, addMesh } = G.models3d;
    const g = new THREE.Group();
    addMesh(g, new THREE.BoxGeometry(2.2, 0.95, 1.2), mat(0xc78a52), [0, 0.48, 0]);
    addMesh(g, new THREE.BoxGeometry(2.35, 0.12, 1.35), mat(0x9e6331), [0, 0.98, 0]);
    [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]].forEach(([sx, sz]) => {
      addMesh(g, new THREE.BoxGeometry(0.1, 1.5, 0.1), mat(0x7c4f2b), [sx, 1.7, sz]);
    });
    for (let i = 0; i < 6; i++) {
      addMesh(g, new THREE.BoxGeometry(0.4, 0.1, 1.6), mat(i % 2 === 0 ? c1 : c2), [-1.0 + i * 0.4, 2.45, 0.05], [0.22, 0, 0]);
    }
    addMesh(g, new THREE.BoxGeometry(0.48, 0.22, 0.42), mat(0x8c5832), [-0.55, 1.15, 0.1]);
    addMesh(g, new THREE.SphereGeometry(0.13, 10, 8), mat(c1), [-0.55, 1.3, 0.1]);
    addMesh(g, new THREE.BoxGeometry(0.48, 0.22, 0.42), mat(0x8c5832), [0.55, 1.15, 0.1]);
    addMesh(g, new THREE.SphereGeometry(0.13, 10, 8), mat(0xf2b830), [0.55, 1.3, 0.1]);
    return g;
  }

  // ==========================================================================
  // DÜNYA SENKRONİZASYONU (Gizli nesneler ZATEN odada doğal şekilde durur!)
  // ==========================================================================
  function syncHiddenItems(targetId, spawnedItems) {
    if (!hiddenGroup) return;
    while (hiddenGroup.children.length > 0) hiddenGroup.remove(hiddenGroup.children[0]);
    hiddenMeshes = [];
    if (!spawnedItems || !spawnedItems.length) return;

    spawnedItems.forEach((item, idx) => {
      if (item.collected) return;
      const spot = ROOM_SPOTS_3D[(item.spotIndex || idx) % ROOM_SPOTS_3D.length];
      const meshGroup = G.models3d.createObject3D(targetId);
      meshGroup.position.set(spot.x * HS, spot.y, spot.z * HS);
      meshGroup.scale.setScalar(0.95);
      meshGroup.rotation.y = (idx * 1.17) % (Math.PI * 2);
      meshGroup.traverse((c) => {
        if (c.isMesh) c.userData = { interactType: 'hiddenItem', uid: item.uid, cabinetId: spot.cabinetId || null, label: '🔍 Nesneyi İncele / Topla' };
      });
      hiddenGroup.add(meshGroup);
      hiddenMeshes.push({ uid: item.uid, group: meshGroup, cabinetId: spot.cabinetId || null });
    });
    updateCabinetHiddenVisibility();
  }

  function removeCollectedMesh(uid) {
    const idx = hiddenMeshes.findIndex((h) => h.uid === uid);
    if (idx === -1) return;
    const entry = hiddenMeshes[idx];
    G.models3d.spawnBurst3D(scene, particles, entry.group.position.clone().add(new THREE.Vector3(0, 0.25, 0)), 0xffd65c);
    hiddenGroup.remove(entry.group);
    hiddenMeshes.splice(idx, 1);
    if (activeHint && activeHint.type === 'hiddenItem' && activeHint.uid === uid) {
      clearHint();
    }
  }

  // ==========================================================================
  // 3D İPUCU İŞARETÇİSİ (BEACON) VE YAZILI YÖNLENDİRME MOTORU
  // ==========================================================================
  function ensureHintBeacon() {
    if (hintBeacon || !scene) return hintBeacon;
    const g = new THREE.Group();

    const pointerGroup = new THREE.Group();
    pointerGroup.name = 'beaconPointer';
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 12), arrowMat);
    cone.rotation.x = Math.PI;
    cone.position.y = 0.95;
    pointerGroup.add(cone);

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    gem.position.y = 1.42;
    pointerGroup.add(gem);
    g.add(pointerGroup);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.05, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92 })
    );
    ring.name = 'beaconRing';
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.14;
    g.add(ring);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.24, 1.75, 14),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, depthWrite: false })
    );
    beam.name = 'beaconBeam';
    beam.position.y = 0.95;
    g.add(beam);

    const beaconLight = new THREE.PointLight(0xfde047, 1.4, 5.5);
    beaconLight.position.set(0, 1.2, 0);
    g.add(beaconLight);

    g.visible = false;
    scene.add(g);
    hintBeacon = g;
    return hintBeacon;
  }

  function setHintBanner(text) {
    const banner = document.getElementById('hintBanner');
    const textEl = document.getElementById('hintBannerText');
    const hudBtn = document.getElementById('btnHudHint');
    if (textEl) textEl.textContent = text || '';
    if (banner) banner.classList.toggle('hidden', !text);
    if (hudBtn) hudBtn.classList.toggle('active', Boolean(text));
  }

  function clearHint(matchType, matchId) {
    if (matchType && activeHint) {
      if (activeHint.type !== matchType) return;
      if (matchId !== undefined) {
        if (matchType === 'hiddenItem' && activeHint.uid !== matchId) return;
        if (matchType === 'plot' && activeHint.plotIndex !== matchId) return;
        if (matchType === 'townPlot' && activeHint.plotId !== matchId) return;
      }
    }
    activeHint = null;
    if (hintBeacon) hintBeacon.visible = false;
    setHintBanner('');
  }

  function findBestRoomHiddenHint() {
    if (!G.state || !G.state.room || !G.state.room.guessed) return null;
    const uncollected = (G.state.room.spawnedItems || []).filter((it) => !it.collected);
    if (!uncollected.length) return null;

    let bestItem = null;
    let bestSpot = null;
    let bestDist = Infinity;

    uncollected.forEach((it, idx) => {
      const spot = ROOM_SPOTS_3D[(it.spotIndex || idx) % ROOM_SPOTS_3D.length];
      const wx = spot.x * HS;
      const wz = spot.z * HS;
      const d = Math.hypot(pos.x - wx, pos.z - wz) + Math.abs(pos.y - spot.y) * 1.5;
      if (d < bestDist) {
        bestDist = d;
        bestItem = it;
        bestSpot = spot;
      }
    });

    if (!bestItem || !bestSpot) return null;
    const targetId = G.state.room.targetId;
    const targetObj = (G.data.ENGLISH_WORD_MAP && G.data.ENGLISH_WORD_MAP[targetId])
      || G.data.ROOM_OBJECTS.find((o) => o.id === targetId);
    const dispName = targetObj
      ? (G.state.lang === 'en' ? targetObj.enName : targetObj.name)
      : 'Nesne';

    let bx = bestSpot.x * HS;
    let by = bestSpot.y + 0.1;
    const bz = bestSpot.z * HS;

    if (bestSpot.cabinetId) {
      const cab = cabinets.find((c) => c.id === bestSpot.cabinetId);
      if (cab && !cab.isOpen) {
        if (bestSpot.cabinetId.startsWith('cab_kitchen_upper_')) {
          bx += 0.55;
          by = bestSpot.y + 0.15;
        } else {
          by = bestSpot.y + 0.65;
        }
      }
    }

    return {
      type: 'hiddenItem',
      uid: bestItem.uid,
      worldPos: new THREE.Vector3(bx, by, bz),
      text: `💡 İpucu (${dispName}): ${bestSpot.area} — ${bestSpot.hint}!`
    };
  }

  function findGardenHint() {
    if (!G.state || !G.garden) return null;
    const plots = G.state.gardenPlots || [];

    for (let i = 0; i < plots.length; i++) {
      const st = G.garden.getPlotStatus(plots[i]);
      if (!st.empty && st.ready) {
        const crop = G.data.CROPS[plots[i].cropId];
        const gp = GARDEN_PLOT_COORDS[i];
        return {
          type: 'plot',
          plotIndex: i,
          expectedPhase: 'ready',
          worldPos: new THREE.Vector3(gp[0], 0.45, gp[1]),
          text: `💡 İpucu (Bahçe): ${crop.emoji} ${crop.name} hasada hazır! Bahçedeki Parsel #${i + 1} yanına gidip E tuşuna bas.`
        };
      }
    }

    for (let i = 0; i < plots.length; i++) {
      const st = G.garden.getPlotStatus(plots[i]);
      if (!st.empty && !st.ready && !plots[i].watered) {
        const crop = G.data.CROPS[plots[i].cropId];
        const gp = GARDEN_PLOT_COORDS[i];
        return {
          type: 'plot',
          plotIndex: i,
          expectedPhase: 'water',
          worldPos: new THREE.Vector3(gp[0], 0.4, gp[1]),
          text: `💡 İpucu (Bahçe): ${crop.emoji} ${crop.name} sulama bekliyor! Bahçedeki Parsel #${i + 1} üzerine yaklaşıp sula.`
        };
      }
    }

    const totalHarvested = Object.values(G.state.harvested || {}).reduce((a, b) => a + b, 0);
    if (totalHarvested > 0) {
      return {
        type: 'stall',
        worldPos: new THREE.Vector3(4.8, 1.05, 18.2),
        text: '💡 İpucu (Bahçe): Hasat ettiğin taze ürünleri ön bahçe çitindeki Satış Tezgahında satabilirsin!'
      };
    }

    const totalSeeds = Object.values(G.state.seeds || {}).reduce((a, b) => a + b, 0);
    if (totalSeeds > 0) {
      const emptyIdx = plots.findIndex((p) => !p.cropId);
      if (emptyIdx >= 0) {
        const gp = GARDEN_PLOT_COORDS[emptyIdx];
        return {
          type: 'plot',
          plotIndex: emptyIdx,
          expectedPhase: 'empty',
          worldPos: new THREE.Vector3(gp[0], 0.35, gp[1]),
          text: `💡 İpucu (Bahçe): Boş olan Parsel #${emptyIdx + 1} yanına giderek elindeki tohumlardan ekebilirsin!`
        };
      }
    }

    return null;
  }

  function findTownHint() {
    if (!G.state || !G.data || !G.data.TOWN_PLOTS) return null;
    for (const pDef of G.data.TOWN_PLOTS) {
      const st = G.state.town[pDef.id];
      if (!st || !st.owned || !st.buildingType) {
        const tp = TOWN_PLOT_POS[pDef.id];
        return {
          type: 'townPlot',
          plotId: pDef.id,
          worldPos: new THREE.Vector3(tp.x, 0.9, tp.z + 6.0),
          text: !st || !st.owned
            ? `💡 İpucu (Kasaba): ${pDef.name} önündeki arsa tabelasına yaklaşıp arsayı satın alabilirsin (${pDef.buyPrice} Altın).`
            : `💡 İpucu (Kasaba): ${pDef.name} temeli hazır! Tabelaya yaklaşıp bina inşa edebilirsin.`
        };
      }
    }
    return null;
  }

  function findShopHint() {
    if (!G.state || !G.state.daily || !Array.isArray(G.state.daily.shoppingList)) return null;
    const nextItem = G.state.daily.shoppingList.find((it) => it.bought < it.target);
    if (!nextItem) return null;

    const isGrocery = (G.data.GROCERY_ITEMS || []).some((g) => g.id === nextItem.id);
    const stallPos = isGrocery
      ? new THREE.Vector3(15.8, 1.0, 7.4)
      : new THREE.Vector3(21.6, 1.0, 11.8);

    return {
      type: 'market',
      category: isGrocery ? 'grocery' : 'garden',
      worldPos: stallPos,
      text: `💡 İpucu (Çarşı): Günlük listedeki ${nextItem.emoji} ${nextItem.name} için Çarşı tezgahına uğra!`
    };
  }

  function findRoomWordGuessHint() {
    if (!G.state || !G.state.room || G.state.room.guessed) return null;
    const onSecondFloor = pos.y > 2.0;
    const stationPos = onSecondFloor
      ? new THREE.Vector3(-6.1 * HS, 4.54, 4.3 * HS)
      : new THREE.Vector3(0.3 * HS, 0.72, -1.1 * HS);
    const placeLabel = onSecondFloor
      ? '2. Kat Çalışma Masası üzerindeki'
      : '1. Kat Salon Orta Sehpa üzerindeki';

    return {
      type: 'wordGuess',
      worldPos: stationPos,
      text: `💡 İpucu (Oda): Yeni nesne avını başlatmak için ${placeLabel} işaretçiye yaklaş ve E tuşuna bas (veya 🔍 Kelime Tahmin Et'i aç)!`
    };
  }

  function resolveHintTarget(preferHiddenRoom) {
    if (preferHiddenRoom) {
      return findBestRoomHiddenHint() || findRoomWordGuessHint();
    }

    if (currentZone === 'garden') {
      return findGardenHint() || findBestRoomHiddenHint() || findTownHint() || findShopHint() || findRoomWordGuessHint();
    }
    if (currentZone === 'town') {
      return findTownHint() || findBestRoomHiddenHint() || findGardenHint() || findShopHint() || findRoomWordGuessHint();
    }
    if (currentZone === 'shop') {
      return findShopHint() || findBestRoomHiddenHint() || findGardenHint() || findTownHint() || findRoomWordGuessHint();
    }

    return findBestRoomHiddenHint() || findRoomWordGuessHint() || findGardenHint() || findTownHint() || findShopHint();
  }

  function activateHint(options = {}) {
    ensureHintBeacon();
    const target = resolveHintTarget(Boolean(options.preferHiddenRoom));
    if (!target) {
      clearHint();
      if (G.ui) G.ui.toast('✨ Şu an tüm aktif hedefler tamamlanmış görünüyor!');
      return null;
    }

    activeHint = target;
    if (hintBeacon) {
      hintBeacon.position.copy(target.worldPos);
      hintBeacon.visible = true;
    }
    setHintBanner(target.text);
    if (G.audio) G.audio.click();
    return target;
  }

  function syncPlots(plots, getPlotStatusFn) {
    if (!plantGroups.length) return;
    plots.forEach((plot, idx) => {
      const holder = plantGroups[idx];
      const soilMesh = plotGroups[idx].getObjectByName('soilMesh');
      if (soilMesh) soilMesh.material.color.setHex(plot.watered ? 0x4b2e17 : 0x6e4626);

      const st = getPlotStatusFn(plot);
      const key = st.empty ? 'empty' : `${plot.cropId}_${st.stage}`;
      if (holder.userData.renderKey === key) return;
      holder.userData.renderKey = key;

      while (holder.children.length > 0) holder.remove(holder.children[0]);
      if (!st.empty) {
        const plant3d = G.models3d.createPlant3D(plot.cropId, st.stage);
        plant3d.traverse((c) => {
          if (c.isMesh) c.userData = { interactType: 'plot', index: idx, label: st.ready ? '🧺 Hasat Et!' : '💧 Bitkiyi Sula' };
        });
        holder.add(plant3d);
      }
    });
  }

  function burstAtPlot(idx, color = 0xffd65c) {
    if (!plotGroups[idx] || !scene) return;
    G.models3d.spawnBurst3D(scene, particles, plotGroups[idx].position.clone().add(new THREE.Vector3(0, 0.7, 0)), color);
  }

  // ==========================================================================
  // OTOMATİK DOĞA TEMİZLİĞİ (BOUNDING BOX ÇAKIŞMA + LOCALSTORAGE KALICILIK)
  // ==========================================================================
  function clearEnvironmentInBounds(minX, maxX, minZ, maxZ, margin = 1.5, persist = true) {
    const bx1 = minX - margin;
    const bx2 = maxX + margin;
    const bz1 = minZ - margin;
    const bz2 = maxZ + margin;

    let removedCount = 0;
    for (let i = environmentObjects.length - 1; i >= 0; i--) {
      const obj = environmentObjects[i];
      const overlaps =
        obj.x + obj.radius >= bx1 &&
        obj.x - obj.radius <= bx2 &&
        obj.z + obj.radius >= bz1 &&
        obj.z - obj.radius <= bz2;

      if (overlaps) {
        if (scene && obj.mesh) scene.remove(obj.mesh);
        // Varsa ilişkili collider'ı da temizle
        for (let c = FURNITURE_BOXES.length - 1; c >= 0; c--) {
          if (FURNITURE_BOXES[c].envId === obj.id) FURNITURE_BOXES.splice(c, 1);
        }
        environmentObjects.splice(i, 1);
        removedCount++;
      }
    }

    if (persist && G.state) {
      G.state.clearedZones = G.state.clearedZones || [];
      const exists = G.state.clearedZones.some(
        (z) =>
          Math.abs(z.minX - bx1) < 0.2 &&
          Math.abs(z.maxX - bx2) < 0.2 &&
          Math.abs(z.minZ - bz1) < 0.2 &&
          Math.abs(z.maxZ - bz2) < 0.2
      );
      if (!exists) {
        G.state.clearedZones.push({ minX: bx1, maxX: bx2, minZ: bz1, maxZ: bz2 });
        G.save();
      }
    }
    return removedCount;
  }

  function applyAllPermanentClearings() {
    clearEnvironmentInBounds(-8.3 * HS, 8.3 * HS, -6.0 * HS, 21.6, 1.5, false);
    clearEnvironmentInBounds(-30.0, 24.0, 21.0, 24.0, 0.6, false);
    clearEnvironmentInBounds(12.5, 26.5, 5.0, 18.6, 0.8, false);

    if (G.state && Array.isArray(G.state.clearedZones)) {
      G.state.clearedZones.forEach((z) => {
        clearEnvironmentInBounds(z.minX, z.maxX, z.minZ, z.maxZ, 0, false);
      });
    }

    if (G.state && G.state.town) {
      Object.entries(TOWN_PLOT_POS).forEach(([plotId, p]) => {
        const st = G.state.town[plotId];
        if (st && st.owned) {
          clearEnvironmentInBounds(p.x - 7.4, p.x + 7.4, p.z - 6.5, p.z + 6.5, 1.5, false);
        }
      });
    }
  }

  function syncTown(townState, burstPlotId = null) {
    if (!scene) return;
    Object.entries(TOWN_PLOT_POS).forEach(([plotId, p]) => {
      const holder = houseHolders[plotId];
      const st = townState[plotId];
      if (!holder || !st) return;

      if (st.owned) {
        clearEnvironmentInBounds(p.x - 7.4, p.x + 7.4, p.z - 6.5, p.z + 6.5, 1.5, true);
      }

      const key = `${st.owned}_${st.buildingType || 'none'}_${st.windowStyle || ''}_${st.doorStyle || ''}_${st.floorPlan || ''}`;
      if (holder.userData.renderKey === key) return;
      holder.userData.renderKey = key;

      while (holder.children.length > 0) holder.remove(holder.children[0]);
      const building3d = G.models3d.createCustomBuilding3D(st);
      building3d.traverse((c) => {
        if (c.isMesh) c.userData = { interactType: 'townPlot', plotId, label: '🏗️ Yapı Yönetimi' };
      });
      holder.add(building3d);

      if (burstPlotId === plotId) {
        G.models3d.spawnBurst3D(scene, particles, new THREE.Vector3(p.x, p.y + 2.4, p.z), 0xffd65c);
      }
    });
  }

  function getInsideBuildingInfo() {
    if (pos.x >= -8.3 * HS && pos.x <= 8.3 * HS && pos.z >= -6.0 * HS && pos.z <= 6.0 * HS) {
      return { id: 'home', name: 'Sıcak Ev', floorY: pos.y > 2.0 ? 3.68 : 0.08 };
    }
    if (G.state && G.state.town) {
      for (const [plotId, p] of Object.entries(TOWN_PLOT_POS)) {
        const st = G.state.town[plotId];
        if (st && st.owned && st.buildingType) {
          if (Math.abs(pos.x - p.x) < 6.9 && Math.abs(pos.z - p.z) < 6.0) {
            const bt = G.data.BUILDING_TYPES[st.buildingType];
            return { id: plotId, name: bt ? bt.name : 'Bina', floorY: 0.30 };
          }
        }
      }
    }
    return null;
  }

  // ==========================================================================
  // ÜCRETLİ SERBEST İÇ DEKORASYON MODU + RENK PALETİ + %50 SATIŞ İADESİ
  // ==========================================================================
  function getDecorColorDef(colorId) {
    return (G.data.DECOR_COLORS || []).find((c) => c.id === colorId) || G.data.DECOR_COLORS[0];
  }

  function getDecorItemDef(typeId) {
    return (G.data.DECOR_CATALOG || []).find((d) => d.id === typeId) || G.data.DECOR_CATALOG[0];
  }

  function syncPlacedDecor() {
    if (!decorGroup || !G.state) return;
    while (decorGroup.children.length > 0) decorGroup.remove(decorGroup.children[0]);
    decorMeshes = [];
    (G.state.placedDecor || []).forEach((item) => {
      const colDef = getDecorColorDef(item.colorId || 'default');
      const m = G.models3d.createDecorItem3D(item.type, colDef.hex);
      m.position.set(item.x, item.y, item.z);
      m.rotation.y = item.rotY || 0;
      m.traverse((c) => {
        if (c.isMesh) c.userData = { interactType: 'placedDecor', uid: item.uid, label: '🛋️ Dekor Eşyası' };
      });
      decorGroup.add(m);
      decorMeshes.push({ uid: item.uid, group: m });
    });
  }

  // Eşya taban yarıçapları (bina duvarlarından dışarı taşma kontrolü için)
  const DECOR_FOOTPRINT_RADIUS = {
    plant: 0.42,
    lamp: 0.38,
    armchair: 0.55,
    chandelier: 0.6,
    bookshelf: 0.8,
    dining_table: 1.0,
    shop_rack: 0.95,
    hospital_bed: 1.1,
    bed: 1.15,
    l_sofa: 1.15,
    reception: 1.25
  };

  // Geçerli Bina İçi Yerleştirme Kontrolü (isValidIndoorPlacement)
  function isValidIndoorPlacement(x, y, z, itemType) {
    const r = DECOR_FOOTPRINT_RADIUS[itemType] || 0.7;

    // 1. Ana 2 Katlı Ev İç Sınırları (1. Kat: y=0.08, 2. Kat: y=3.68)
    const maxHX = 8.1 * HS - r;
    const maxHZ = 5.8 * HS - r;
    if (x >= -maxHX && x <= maxHX && z >= -maxHZ && z <= maxHZ) {
      if (y > 2.0) {
        // 2. Katta merdiven boşluğunun üstüne eşya konulamasın!
        const inStairHole = x > 5.0 * HS - r && z > -4.0 * HS - r && z < 1.5 * HS + r;
        if (inStairHole) return false;
        return true;
      }
      return true;
    }

    // 2. İnşa Edilmiş Kasaba Binaları (Villa, Otel, Hastane, AVM — Boş arsa & temel HARİÇ!)
    if (G.state && G.state.town) {
      for (const [plotId, p] of Object.entries(TOWN_PLOT_POS)) {
        const st = G.state.town[plotId];
        if (st && st.owned && st.buildingType) {
          const halfW = 4.55 * 1.45 - r;
          const halfD = 3.95 * 1.45 - r;
          if (Math.abs(x - p.x) <= halfW && Math.abs(z - p.z) <= halfD) {
            return true;
          }
        }
      }
    }

    return false;
  }

  function setGhostTint(hex) {
    if (!decorGhost) return;
    const col = new THREE.Color(hex).convertSRGBToLinear();
    decorGhost.traverse((c) => {
      if (c.isMesh && c.material) {
        c.material.color.copy(col);
        if (c.material.emissive) c.material.emissive.copy(col);
      }
    });
  }

  function updateDecorHeaderTitle() {
    const tEl = document.getElementById('decorBarTitle');
    if (!tEl) return;
    if (decorDeleteMode) {
      tEl.innerHTML = '🗑️ <b>Satış Modu</b> — Kaldırmak istediğin eşyaya tıkla (%50 Altın iade edilir!)';
    } else if (decorPaintMode) {
      tEl.innerHTML = '🎨 <b>Boya Modu</b> — Rengini değiştirmek istediğin yerleşik eşyaya tıkla!';
    } else if (decorGhost && !decorPlacementValid) {
      tEl.innerHTML = '<span style="color:#fca5a5;">🚫 <b>Eşyalar yalnızca inşa edilen binaların içine yerleştirilebilir!</b></span>';
    } else {
      const item = getDecorItemDef(selectedDecorType);
      const col = getDecorColorDef(selectedDecorColorId);
      const total = item.price + col.extraPrice;
      tEl.innerHTML = `🛋️ <b>${item.name}</b> (${col.name}) • Toplam: <b>${total} 🪙</b> — Zemine Tıkla: Satın Al &amp; Yerleştir • <b>R</b>: Döndür`;
    }
  }

  function rebuildDecorGhost() {
    if (decorGhost) {
      scene.remove(decorGhost);
      decorGhost = null;
    }
    decorPlacementValid = true;
    updateDecorHeaderTitle();
    if (!decorMode || decorDeleteMode || decorPaintMode) return;
    const col = getDecorColorDef(selectedDecorColorId);
    decorGhost = G.models3d.createDecorItem3D(selectedDecorType, col.hex);
    decorGhost.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = false;
        c.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(0x22c55e).convertSRGBToLinear(),
          transparent: true,
          opacity: 0.56,
          emissive: new THREE.Color(0x22c55e).convertSRGBToLinear(),
          emissiveIntensity: 0.35
        });
      }
    });
    decorGhost.rotation.y = decorRotY;
    scene.add(decorGhost);
  }

  function closeRepaintPopover() {
    repaintTargetUid = null;
    document.getElementById('decorRepaintPopover')?.classList.add('hidden');
  }

  function openRepaintPopover(uid) {
    const entry = (G.state.placedDecor || []).find((d) => d.uid === uid);
    if (!entry) return;
    repaintTargetUid = uid;
    const itemDef = getDecorItemDef(entry.type);
    const titleEl = document.getElementById('repaintItemTitle');
    const swEl = document.getElementById('repaintSwatches');
    if (titleEl) titleEl.textContent = `🎨 ${itemDef.emoji} ${itemDef.name} — Renk Seç`;
    if (swEl) {
      swEl.innerHTML = G.data.DECOR_COLORS.map((c) => {
        const fee = c.extraPrice;
        const isCur = (entry.colorId || 'default') === c.id;
        return `
          <button type="button" class="swatch-chip ${isCur ? 'selected' : ''}" data-repaint-col="${c.id}">
            <span class="swatch-dot" style="background:${c.css}"></span>
            <span>${c.name} ${fee > 0 ? `(+${fee} 🪙)` : '(Ücretsiz)'}</span>
          </button>
        `;
      }).join('');
      swEl.querySelectorAll('[data-repaint-col]').forEach((btn) => {
        btn.addEventListener('click', () => applyRepaintColor(uid, btn.dataset.repaintCol));
      });
    }
    document.getElementById('decorRepaintPopover')?.classList.remove('hidden');
  }

  function applyRepaintColor(uid, colorId) {
    const entry = (G.state.placedDecor || []).find((d) => d.uid === uid);
    if (!entry) return;
    const colDef = getDecorColorDef(colorId);
    const fee = colDef.extraPrice;
    if (G.state.gold < fee) {
      G.audio.wrong();
      G.ui.toast(`⚠️ Yetersiz Altın! Bu renk için ${fee} 🪙 gerekiyor.`, 'warn');
      return;
    }
    if (fee > 0) {
      G.state.gold -= fee;
      entry.paidTotal = (entry.paidTotal || getDecorItemDef(entry.type).price) + fee;
    }
    entry.colorId = colorId;
    G.save();
    syncPlacedDecor();
    G.ui.updateHUD();
    G.audio.coin();
    G.models3d.spawnBurst3D(scene, particles, new THREE.Vector3(entry.x, entry.y + 0.6, entry.z), colDef.hex || 0xfde047);
    G.ui.toast(`🎨 Eşya "${colDef.name}" rengine boyandı!${fee > 0 ? ` (-${fee} 🪙)` : ''}`, 'success');
    closeRepaintPopover();
  }

  function toggleDecorMode(forceVal) {
    decorMode = typeof forceVal === 'boolean' ? forceVal : !decorMode;
    decorDeleteMode = false;
    decorPaintMode = false;
    closeRepaintPopover();
    const btn = document.getElementById('btnToggleDecorMode');
    const bar = document.getElementById('decorBar');
    document.getElementById('btnDecorDeleteMode')?.classList.remove('active');
    document.getElementById('btnDecorPaintMode')?.classList.remove('paint-active');
    if (btn) btn.classList.toggle('active', decorMode);
    if (bar) bar.classList.toggle('hidden', !decorMode);
    rebuildDecorGhost();
    if (G.audio) G.audio.click();
    if (G.ui && decorMode) {
      G.ui.toast('🛋️ Ücretli Dekorasyon Mağazası açıldı! Eşya ve renk seçip zemine tıkla!');
    }
  }

  function initDecorUI() {
    // Renk Paleti (Swatch) Satırı
    const swRow = document.getElementById('decorSwatchRow');
    if (swRow && G.data.DECOR_COLORS) {
      swRow.innerHTML = `<span style="font-size:0.75rem;font-weight:800;color:#cbd5e1;margin-right:4px;">🎨 Renk:</span>` +
        G.data.DECOR_COLORS.map((c) => `
          <button type="button" class="swatch-chip ${c.id === selectedDecorColorId ? 'selected' : ''}" data-sw-col="${c.id}">
            <span class="swatch-dot" style="background:${c.css}"></span>
            <span>${c.name}${c.extraPrice > 0 ? ` +${c.extraPrice}🪙` : ''}</span>
          </button>
        `).join('');
      swRow.querySelectorAll('[data-sw-col]').forEach((b) => {
        b.addEventListener('click', () => {
          G.audio.click();
          selectedDecorColorId = b.dataset.swCol;
          swRow.querySelectorAll('[data-sw-col]').forEach((x) => x.classList.toggle('selected', x === b));
          rebuildDecorGhost();
        });
      });
    }

    // Fiyat Etiketli Mobilya Kataloğu
    const catEl = document.getElementById('decorCatalog');
    if (catEl && G.data.DECOR_CATALOG) {
      catEl.innerHTML = G.data.DECOR_CATALOG.map((d) => `
        <button type="button" class="decor-item-btn ${d.id === selectedDecorType ? 'selected' : ''}" data-decor-type="${d.id}">
          <span class="decor-item-ico">${d.emoji}</span>
          <span>${d.name}</span>
          <span class="decor-price-tag">${d.price} 🪙</span>
        </button>
      `).join('');
      catEl.querySelectorAll('[data-decor-type]').forEach((b) => {
        b.addEventListener('click', () => {
          G.audio.click();
          selectedDecorType = b.dataset.decorType;
          decorDeleteMode = false;
          decorPaintMode = false;
          closeRepaintPopover();
          document.getElementById('btnDecorDeleteMode')?.classList.remove('active');
          document.getElementById('btnDecorPaintMode')?.classList.remove('paint-active');
          catEl.querySelectorAll('.decor-item-btn').forEach((x) => x.classList.toggle('selected', x === b));
          rebuildDecorGhost();
        });
      });
    }

    document.getElementById('btnToggleDecorMode')?.addEventListener('click', () => toggleDecorMode());
    document.getElementById('btnCloseDecorMode')?.addEventListener('click', () => toggleDecorMode(false));
    document.getElementById('btnCloseRepaint')?.addEventListener('click', closeRepaintPopover);
    document.getElementById('btnDecorRotate')?.addEventListener('click', () => {
      decorRotY += Math.PI / 4;
      if (decorGhost) decorGhost.rotation.y = decorRotY;
      G.audio.click();
    });
    document.getElementById('btnDecorPaintMode')?.addEventListener('click', (e) => {
      decorPaintMode = !decorPaintMode;
      decorDeleteMode = false;
      closeRepaintPopover();
      document.getElementById('btnDecorDeleteMode')?.classList.remove('active');
      e.currentTarget.classList.toggle('paint-active', decorPaintMode);
      rebuildDecorGhost();
      G.audio.click();
      G.ui.toast(decorPaintMode ? '🎨 Boya Modu: Rengini değiştirmek istediğin eşyaya tıkla!' : '🛋️ Yerleştirme Moduna dönüldü.');
    });
    document.getElementById('btnDecorDeleteMode')?.addEventListener('click', (e) => {
      decorDeleteMode = !decorDeleteMode;
      decorPaintMode = false;
      closeRepaintPopover();
      document.getElementById('btnDecorPaintMode')?.classList.remove('paint-active');
      e.currentTarget.classList.toggle('active', decorDeleteMode);
      rebuildDecorGhost();
      G.audio.click();
      G.ui.toast(decorDeleteMode ? '🗑️ Satış Modu: Kaldıracağın eşyaya tıkla (%50 Altın iade)!' : '🛋️ Yerleştirme Moduna dönüldü.');
    });
  }

  // ==========================================================================
  // BÖLGE, 2. KAT MERDİVEN YÜKSEKLİĞİ & ÇARPIŞMA (GENİŞLETİLMİŞ 16.6m x 12m EV)
  // ==========================================================================
  function updateDecorGhostFromPointer(clientX, clientY) {
    if (!decorMode || decorDeleteMode || decorPaintMode || !decorGhost || !renderer) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const inside = getInsideBuildingInfo();
    const targetY = inside ? inside.floorY : 0.04;
    floorPlane.constant = -targetY;
    const hitPt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
      decorGhost.position.set(hitPt.x, targetY, hitPt.z);
      decorGhost.rotation.y = decorRotY;

      const valid = isValidIndoorPlacement(hitPt.x, targetY, hitPt.z, selectedDecorType);
      if (valid !== decorPlacementValid) {
        decorPlacementValid = valid;
        setGhostTint(valid ? 0x22c55e : 0xef4444);
        updateDecorHeaderTitle();
      }
    }
  }

  function detectZone() {
    if (pos.x >= -8.3 * HS && pos.x <= 8.3 * HS && pos.z >= -6.0 * HS && pos.z <= 6.05 * HS) return 'room';
    if (pos.x > 13.0) return 'shop';
    if (pos.x < -13.0) return 'town';
    return 'garden';
  }

  function updateZoneUI(force = false) {
    const z = detectZone();
    const fl = pos.y > 2.0 ? 2 : 1;
    if (z !== currentZone || fl !== currentFloor || force) {
      const zoneChanged = z !== currentZone;
      currentZone = z;
      currentFloor = fl;
      const labels = {
        room: `📍 Şu An: Sıcak Ev — ${fl}. Kat`,
        garden: '📍 Şu An: Bahçe & Satış Tezgahı',
        shop: '📍 Şu An: Çarşı & Market Meydanı',
        town: '📍 Şu An: Kasaba Arsaları & Evler'
      };
      const badgeText = document.getElementById('worldZoneText');
      if (badgeText) badgeText.textContent = labels[z];
      else {
        const badge = document.getElementById('worldZoneBadge');
        if (badge) badge.textContent = labels[z];
      }
      if ((zoneChanged || force) && callbacks.onZoneChange) callbacks.onZoneChange(z);
    }
  }

  function getTargetGroundY(x, z, curY) {
    const inHouse = x >= -8.2 * HS && x <= 8.2 * HS && z >= -5.9 * HS && z <= 5.9 * HS;
    if (inHouse) {
      if (x >= 5.1 * HS && x <= 8.05 * HS && z >= -4.05 * HS && z <= 1.05 * HS) {
        const t = Math.max(0, Math.min(1, (1.0 * HS - z) / (5.0 * HS)));
        return 0.08 + t * 3.6;
      }
      return curY > 2.1 ? 3.68 : 0.08;
    }
    if (G.state && G.state.town) {
      for (const [plotId, p] of Object.entries(TOWN_PLOT_POS)) {
        const st = G.state.town[plotId];
        if (st && st.owned && Math.abs(x - p.x) < 7.2 && Math.abs(z - p.z) < 6.4) {
          return st.buildingType ? 0.30 : 0.22;
        }
      }
    }
    return 0;
  }

  function getSupportY(x, z, curY) {
    let supportY = getTargetGroundY(x, z, curY);
    const r = PLAYER_RADIUS * 0.9;
    for (let i = 0; i < FURNITURE_BOXES.length; i++) {
      const b = FURNITURE_BOXES[i];
      const sc = b.minY >= 0.07 ? HS : 1;
      if (x + r > b.minX * sc && x - r < b.maxX * sc && z + r > b.minZ * sc && z - r < b.maxZ * sc) {
        if (curY >= b.maxY - 0.22) {
          if (b.maxY > supportY) supportY = b.maxY;
        }
      }
    }
    return supportY;
  }

  function canWalkTo(nx, nz) {
    if (nx < -54.0 || nx > 30.0 || nz < -8.5 || nz > 34.0) return false;

    const onSecondFloor = pos.y > 2.2;
    const inHouseX = nx > -8.35 * HS && nx < 8.35 * HS;
    const inHouseZ = nz > -6.0 * HS && nz < 6.0 * HS;

    if (onSecondFloor) {
      if (nx < -7.9 * HS || nx > 7.9 * HS || nz < -5.55 * HS || nz > 5.55 * HS) return false;
      const railX = 5.05 * HS;
      const crossingSideRail = (pos.x < railX && nx >= railX - 0.25) || (pos.x >= railX && nx < railX + 0.2);
      if (crossingSideRail && nz > -3.92 * HS && nz < 1.55 * HS) return false;
      const railZ = 1.5 * HS;
      const crossingSouthRail = (pos.z > railZ && nz <= railZ + 0.22) || (pos.z <= railZ && nz > railZ - 0.22);
      if (crossingSouthRail && nx > 4.95 * HS) return false;
    } else {
      const nearSouthWall = nz > 5.55 * HS && nz < 6.3 * HS;
      if (inHouseX && nearSouthWall && Math.abs(nx) > 1.35 * HS) return false;
      const nearNorthWall = nz < -5.55 * HS && nz > -6.3 * HS;
      if (inHouseX && nearNorthWall) return false;
      if (inHouseZ && ((nx > -8.45 * HS && nx < -7.85 * HS) || (nx < 8.45 * HS && nx > 7.85 * HS))) return false;

      if (inHouseZ && nx > -3.85 * HS && nx < -3.35 * HS && (nz < -1.5 * HS || nz > 1.5 * HS)) return false;

      // Genişletilmiş Bahçe Çiti Çarpışması (x = ±10.89, z: 7.92..20.4, orta kapı x: -1.8..+1.8 açık!)
      const fx = 8.25 * HS;
      const inFenceZ = nz >= 5.95 * HS && nz <= 20.75;
      if (inFenceZ && ((nx > -fx - 0.35 && nx < -fx + 0.35) || (nx > fx - 0.35 && nx < fx + 0.35))) return false;
      const nearFrontFence = nz > 20.02 && nz < 20.78;
      if (nearFrontFence && nx >= -fx - 0.2 && nx <= fx + 0.2 && Math.abs(nx) > 1.8) return false;
    }

    const r = PLAYER_RADIUS;
    for (let i = 0; i < FURNITURE_BOXES.length; i++) {
      const b = FURNITURE_BOXES[i];
      const sc = b.minY >= 0.07 ? HS : 1;
      if (nx + r > b.minX * sc && nx - r < b.maxX * sc && nz + r > b.minZ * sc && nz - r < b.maxZ * sc) {
        if (pos.y >= b.maxY - 0.16) continue;
        if (pos.y + PLAYER_HEIGHT <= b.minY + 0.05) continue;
        return false;
      }
    }

    return true;
  }

  function toggleCameraMode() {
    camMode = camMode === 'shoulder' ? 'first' : 'shoulder';
    const btn = document.getElementById('btnToggleCamMode');
    if (btn) {
      btn.textContent = camMode === 'shoulder' ? '🎥 Omuz' : '👁️ Gözünden';
    }
    if (player) player.root.visible = camMode === 'shoulder';
    if (G.audio) G.audio.click();
    if (G.ui) {
      G.ui.toast(camMode === 'shoulder' ? '🎥 Omuz hizası (3. şahıs) kamerasına geçildi!' : '👁️ İnsan gözünden (1. şahıs) kamerasına geçildi!');
    }
  }

  function teleportToZone(zoneName) {
    // Dinamik inşa edilmiş kasaba binalarına (plot1 / plot2 / plot3) ışınlanma!
    if (TOWN_PLOT_POS[zoneName]) {
      const tp = TOWN_PLOT_POS[zoneName];
      pos.set(tp.x, 0, tp.z + 7.2);
      velY = 0;
      isGrounded = true;
      yaw = 0; // Doğrudan binanın giriş kapısına bak!
      pitch = -0.06;
      updateZoneUI(true);
      return;
    }
    const sp = ZONE_SPAWNS[zoneName];
    if (!sp) return;
    pos.set(sp.x, sp.y || 0, sp.z);
    velY = 0;
    isGrounded = true;
    yaw = sp.yaw;
    pitch = -0.08;
    updateZoneUI(true);
  }

  function triggerJump() {
    if (!isGrounded) return;
    velY = JUMP_SPEED;
    isGrounded = false;
    if (G.audio) G.audio.plant();
  }

  function updateCameraAndPlayer(dt) {
    const speed = (keys['ShiftLeft'] || keys['ShiftRight'] ? 7.4 : 4.5) * dt;
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    let moveX = 0;
    let moveZ = 0;

    if (keys['KeyW'] || keys['ArrowUp']) { moveX += fwdX; moveZ += fwdZ; }
    if (keys['KeyS'] || keys['ArrowDown']) { moveX -= fwdX; moveZ -= fwdZ; }
    if (keys['KeyD'] || keys['ArrowRight']) { moveX += rightX; moveZ += rightZ; }
    if (keys['KeyA'] || keys['ArrowLeft']) { moveX -= rightX; moveZ -= rightZ; }
    if (keys['KeyQ']) yaw += 1.9 * dt;
    if (keys['Space'] && isGrounded) triggerJump();

    const len = Math.hypot(moveX, moveZ);
    const isMoving = len > 0.001;
    if (isMoving) {
      moveX = (moveX / len) * speed;
      moveZ = (moveZ / len) * speed;
      if (canWalkTo(pos.x + moveX, pos.z)) pos.x += moveX;
      if (canWalkTo(pos.x, pos.z + moveZ)) pos.z += moveZ;
      walkCycle += dt * (keys['ShiftLeft'] ? 13 : 9);
    }

    // Yerçekimi, Zıplama & Mobilya Üstüne Konma Fiziği
    const supportY = getSupportY(pos.x, pos.z, pos.y);
    const onStairs = pos.x >= 5.1 * HS && pos.x <= 8.05 * HS && pos.z >= -4.05 * HS && pos.z <= 1.05 * HS && pos.y <= 3.85;

    if (isGrounded && onStairs) {
      // Merdivende yürürken pürüzsüz inip çık
      pos.y += (supportY - pos.y) * Math.min(1, dt * 18);
      velY = 0;
    } else if (isGrounded && Math.abs(pos.y - supportY) <= 0.16 && velY <= 0) {
      pos.y = supportY;
      velY = 0;
    } else {
      isGrounded = false;
      velY -= GRAVITY * dt;
      pos.y += velY * dt;

      // 1. kattayken (merdiven boşluğu hariç) 2. kat tavanına kafa çarpması
      const inHouseMain = pos.x >= -6.2 && pos.x <= 4.05 && pos.z >= -5.5 && pos.z <= 5.5;
      if (inHouseMain && pos.y < 2.2 && pos.y > 1.85 && velY > 0) {
        pos.y = 1.85;
        velY = 0;
      }

      if (pos.y <= supportY) {
        pos.y = supportY;
        velY = 0;
        isGrounded = true;
      }
    }

    if (isMoving || !isGrounded) {
      updateZoneUI(false);
    }

    // 3D Karakter güncelleme
    if (player) {
      player.root.position.copy(pos);
      player.root.rotation.y = yaw + Math.PI;
      player.root.visible = camMode === 'shoulder';

      const swing = isGrounded ? (isMoving ? Math.sin(walkCycle) * 0.6 : 0) : 0.35;
      player.leftLeg.rotation.x = swing;
      player.rightLeg.rotation.x = -swing;
      player.leftArm.rotation.x = isGrounded ? -swing * 0.85 : -0.65;
      player.rightArm.rotation.x = isGrounded ? swing * 0.85 : -0.65;
      player.torso.position.y = 0.88 + (isMoving && isGrounded ? Math.abs(Math.cos(walkCycle)) * 0.04 : 0);
    }

    // Kamera güncelleme
    if (camMode === 'first') {
      const eyeY = pos.y + 1.56;
      camera.position.set(pos.x + fwdX * 0.14, eyeY, pos.z + fwdZ * 0.14);
      camera.lookAt(
        camera.position.x + fwdX * 6,
        eyeY + Math.sin(pitch) * 6,
        camera.position.z + fwdZ * 6
      );
    } else {
      const camDist = 2.95;
      const shoulderRight = 0.62;
      const camHeight = pos.y + 1.92 - Math.sin(pitch) * 1.3;
      const targetCamPos = new THREE.Vector3(
        pos.x - fwdX * camDist + rightX * shoulderRight,
        Math.max(pos.y + 0.85, camHeight),
        pos.z - fwdZ * camDist + rightZ * shoulderRight
      );
      camera.position.lerp(targetCamPos, Math.min(1, dt * 12));
      camera.lookAt(
        pos.x + fwdX * 4.5 + rightX * 0.35,
        pos.y + 1.45 + Math.sin(pitch) * 3.0,
        pos.z + fwdZ * 4.5 + rightZ * 0.35
      );
    }
  }

  function getHitObject(clientX, clientY) {
    if (!renderer) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [hiddenGroup, ...interactiveRoots].filter(Boolean);
    const hits = raycaster.intersectObjects(targets, true);
    for (const h of hits) {
      if (h.object.userData && h.object.userData.interactType) {
        return h.object.userData;
      }
    }
    return null;
  }

  // ==========================================================================
  // YAKINLAŞMA (PROXIMITY) ETKİLEŞİM MOTORU
  // ==========================================================================
  function evaluateProximity() {
    let best = null;
    let bestDist = Infinity;

    const consider = (dist, maxDist, item) => {
      if (dist < maxDist && dist < bestDist) {
        bestDist = dist;
        best = item;
      }
    };

    // 1. Yakındaki Gizli 3D Nesne (Kelime bilindiyse VE dolap içindeyse dolap AÇIKSA!)
    if (G.state && G.state.room && G.state.room.guessed && hiddenMeshes.length) {
      const targetObj = G.data.ROOM_OBJECTS.find((o) => o.id === G.state.room.targetId);
      const isEn = G.state.lang === 'en';
      const tName = targetObj ? (isEn ? targetObj.enName : targetObj.name) : 'Nesne';
      hiddenMeshes.forEach((h) => {
        if (!h.group.visible) return;
        const d = pos.distanceTo(h.group.position);
        consider(d, 2.35, {
          key: 'hidden_' + h.uid,
          label: `✨ ${tName} Topla!`,
          sub: 'Gizli 3D nesneyi buldun!',
          action: () => {
            if (callbacks.onCollectItem && callbacks.onCollectItem(h.uid, 50, 45)) {
              removeCollectedMesh(h.uid);
            }
          }
        });
      });
    }

    // 1.5 Açılabilir Dolap Yakınlaşması (Alt & Üst Mutfak Dolapları, TV Ünitesi, Hobi Şifonyeri, Gardırop, Çalışma Dolabı)
    if (currentZone === 'room') {
      const pFloor = pos.y > 2.0 ? 2 : 1;
      cabinets.forEach((cab) => {
        if (cab.floor !== pFloor) return;
        // Üst mutfak dolapları alt dolaplarla aynı (x,z) hizasında olduğu için ikincil buton olarak da erişilsin!
        if (cab.id.startsWith('cab_kitchen_upper_')) return;
        const d = Math.hypot(pos.x - cab.worldPos.x, pos.z - cab.worldPos.z);
        const upperId = cab.id === 'cab_kitchen_1' ? 'cab_kitchen_upper_1' : cab.id === 'cab_kitchen_2' ? 'cab_kitchen_upper_2' : null;
        const upperCab = upperId ? cabinets.find((c) => c.id === upperId) : null;
        consider(d, 2.65, {
          key: `cab_${cab.id}_${cab.isOpen}_${upperCab ? upperCab.isOpen : ''}`,
          label: cab.isOpen ? `🚪 Dolabı Kapat (${cab.label})` : `🚪 Dolabı Aç (${cab.label})`,
          sub: cab.isOpen ? 'İç raflardaki tabakları ve gizli nesneleri incele!' : 'İçinde tabaklar ve gizli nesne olabilir — açıp bak!',
          action: () => toggleCabinet(cab.id),
          secondaryLabel: upperCab ? (upperCab.isOpen ? `🚪 Üst Dolabı Kapat` : `🚪 Üst Dolabı Aç`) : null,
          secondaryAction: upperCab ? () => toggleCabinet(upperCab.id) : null
        });
      });
    }

    // 2. Ev İçi: Orta Sehpa (1. Kat) veya Çalışma Masası (2. Kat) -> Kelime Tahmin Et
    if (currentZone === 'room') {
      const dTable = Math.hypot(pos.x - 0.2, pos.z - (-1.0));
      const dDesk = Math.hypot(pos.x - (-4.65), pos.z - 3.85);
      const dMin = pos.y > 2.0 ? dDesk : dTable;
      consider(dMin, 3.6, {
        key: 'word_guess_' + (G.state.room.guessed ? 'open' : 'ask'),
        label: G.state.room.guessed ? '🔍 Hedef Nesneyi Gör' : '🔍 Kelime Tahmin Et',
        sub: G.state.room.guessed ? 'Evin 1. ve 2. katında saklı nesneleri ara!' : 'Görseldeki nesnenin adını bil ve toplamaya başla!',
        action: () => callbacks.onOpenWordGuess && callbacks.onOpenWordGuess()
      });
    }

    // 3. Bahçe 6 Toprak Parseli
    GARDEN_PLOT_COORDS.forEach(([px, pz], idx) => {
      const d = Math.hypot(pos.x - px, pos.z - pz);
      if (d < 2.55 && d < bestDist && G.state && G.garden) {
        const plot = G.state.gardenPlots[idx];
        const st = G.garden.getPlotStatus(plot);
        if (st.empty) {
          const seedId = G.state.selectedSeed;
          const crop = G.data.CROPS[seedId];
          const cnt = G.state.seeds[seedId] || 0;
          consider(d, 2.55, {
            key: `plot_empty_${idx}_${seedId}_${cnt}`,
            label: `🌱 Tohum Ek (${crop.emoji} ${crop.name} • ${cnt})`,
            sub: `Parsel #${idx + 1} boş — ekim yapmaya hazır`,
            action: () => callbacks.onPlotClick && callbacks.onPlotClick(idx),
            secondaryLabel: '🔄 Tohum Değiştir',
            secondaryAction: () => callbacks.onCycleSeed && callbacks.onCycleSeed()
          });
        } else if (st.ready) {
          const crop = G.data.CROPS[plot.cropId];
          consider(d, 2.55, {
            key: `plot_ready_${idx}`,
            label: `🧺 Hasat Et! (${crop.emoji} ${crop.name})`,
            sub: `Parsel #${idx + 1} olgunlaştı!`,
            action: () => callbacks.onPlotClick && callbacks.onPlotClick(idx)
          });
        } else {
          const crop = G.data.CROPS[plot.cropId];
          consider(d, 2.55, {
            key: `plot_grow_${idx}_${st.remaining}_${plot.watered}`,
            label: plot.watered ? `⏳ Büyüyor (${st.remaining}sn)` : `💧 Sula (-10sn) • ${crop.emoji} ${st.remaining}sn`,
            sub: `Parsel #${idx + 1} • ${crop.name}`,
            action: () => callbacks.onPlotClick && callbacks.onPlotClick(idx),
            secondaryLabel: G.state.materials.fertilizer > 0 ? `✨ Gübrele (${G.state.materials.fertilizer})` : null,
            secondaryAction: () => callbacks.onFertilizePlot && callbacks.onFertilizePlot(idx)
          });
        }
      }
    });

    // 4. Satış Tezgahı (Ön Bahçe Çitine Yaslı)
    const dStall = Math.hypot(pos.x - 5.4, pos.z - 21.6);
    consider(dStall, 3.6, {
      key: 'sales_stall',
      label: '🧺 Tezgahta Ürün Sat',
      sub: 'Hasat ettiğin taze ürünleri anlık fiyatla veya müşterilere sat!',
      action: () => callbacks.onStallClick && callbacks.onStallClick()
    });

    // 5. Çarşı / Market Tezgahları
    [
      { cat: 'grocery', x: 15.8, z: 7.4, title: '🥖 Alışveriş Yap (Bakkaliye)' },
      { cat: 'garden', x: 21.6, z: 11.8, title: '🌱 Alışveriş Yap (Bahçe & Tohum)' },
      { cat: 'build', x: 15.8, z: 16.2, title: '🧱 Alışveriş Yap (İnşaat Marketi)' }
    ].forEach((m) => {
      const d = Math.hypot(pos.x - m.x, pos.z - m.z);
      consider(d, 3.6, {
        key: 'market_' + m.cat,
        label: m.title,
        sub: 'Çarşı tezgahından ihtiyacın olan ürünleri satın al',
        action: () => callbacks.onMarketClick && callbacks.onMarketClick(m.cat)
      });
    });

    // 6. Kasaba Arsaları & Büyük Ölçekli Binalar (İnşa Sihirbazı + İçine Girilebilir)
    G.data.TOWN_PLOTS.forEach((pDef) => {
      const tp = TOWN_PLOT_POS[pDef.id];
      const d = Math.hypot(pos.x - tp.x, pos.z - (tp.z + 6.2));
      if (d < 5.2 && d < bestDist && G.state) {
        const st = G.state.town[pDef.id];
        if (!st.owned) {
          consider(d, 4.4, {
            key: `town_buy_${pDef.id}_${G.state.gold >= pDef.buyPrice}`,
            label: `🏡 Arsayı Satın Al & Temel At (${pDef.buyPrice} Altın)`,
            sub: `${pDef.name} — Geniş beton temel ve inşaat iskelesi kurulur`,
            action: () => callbacks.onBuyOrUpgradePlot && callbacks.onBuyOrUpgradePlot(pDef.id)
          });
        } else if (!st.buildingType) {
          consider(d, 4.4, {
            key: `town_build_${pDef.id}`,
            label: `🏗️ Bina İnşa Et (Villa / Otel / Hastane / AVM)`,
            sub: `${pDef.name} — Geniş temel hazır! Bina türünü ve tasarımını seç!`,
            action: () => callbacks.onBuyOrUpgradePlot && callbacks.onBuyOrUpgradePlot(pDef.id)
          });
        } else {
          const bt = G.data.BUILDING_TYPES[st.buildingType];
          consider(d, 4.4, {
            key: `town_custom_${pDef.id}_${st.buildingType}`,
            label: `🏗️ Binayı Geliştir / Tasarla (${bt.emoji} ${bt.name})`,
            sub: `Günlük +${bt.dailyIncome} 🪙 gelir • İçine girip Dekorasyon Modu ile döşeyebilirsin!`,
            action: () => callbacks.onBuyOrUpgradePlot && callbacks.onBuyOrUpgradePlot(pDef.id)
          });
        }
      }
    });

    // İç Mekandayken Üst HUD'daki "Dekorasyon Modu" Butonunu Otomatik Göster!
    const insideInfo = getInsideBuildingInfo();
    const decorBtn = document.getElementById('btnToggleDecorMode');
    if (decorBtn) {
      decorBtn.classList.toggle('hidden', !insideInfo);
      if (!insideInfo && decorMode) toggleDecorMode(false);
    }

    activeProximity = best;
    const dock = document.getElementById('proximityDock');
    if (!dock) return;

    if (!best) {
      if (lastProximityKey !== '') {
        lastProximityKey = '';
        dock.classList.add('hidden');
      }
      return;
    }

    if (best.key !== lastProximityKey) {
      lastProximityKey = best.key;
      document.getElementById('proximityLabel').textContent = best.label;
      const subEl = document.getElementById('proximitySub');
      if (best.sub) {
        subEl.textContent = best.sub;
        subEl.classList.remove('hidden');
      } else {
        subEl.classList.add('hidden');
      }
      const altBtn = document.getElementById('btnProximitySecondary');
      if (best.secondaryLabel) {
        altBtn.textContent = best.secondaryLabel;
        altBtn.classList.remove('hidden');
      } else {
        altBtn.classList.add('hidden');
      }
      dock.classList.remove('hidden');
    }
  }

  function onResize() {
    if (!mountEl || !renderer || !camera) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  let prevTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;
    const sec = now * 0.001;

    updateCameraAndPlayer(dt);
    evaluateProximity();

    if (fireLight && fireMesh) {
      fireLight.intensity = 1.0 + Math.sin(sec * 9) * 0.14;
      fireMesh.scale.y = 0.92 + Math.sin(sec * 11) * 0.1;
    }
    clouds.forEach((c) => {
      c.group.position.x = c.startX + Math.sin(sec * c.speed) * 2.4;
    });

    // Dolap kapakları menteşe açılma/kapanma 3D animasyonu (0° ↔ 90°)
    cabinets.forEach((cab) => {
      cab.pivots.forEach((p) => {
        const targetRot = cab.isOpen ? p.openAngle : 0;
        p.pivot.rotation.y += (targetRot - p.pivot.rotation.y) * Math.min(1, dt * 8);
      });
    });

    // 3D İpucu İşaretçisi (Beacon) Parlama & Zıplama Animasyonu + Otomatik Kapanma
    if (hintBeacon && activeHint) {
      if (activeHint.type === 'plot' && G.state && G.garden) {
        const pl = G.state.gardenPlots[activeHint.plotIndex];
        const st = pl ? G.garden.getPlotStatus(pl) : null;
        const stillValid = st && (
          (activeHint.expectedPhase === 'ready' && !st.empty && st.ready) ||
          (activeHint.expectedPhase === 'water' && !st.empty && !st.ready && !pl.watered) ||
          (activeHint.expectedPhase === 'empty' && st.empty)
        );
        if (!stillValid) clearHint();
      }
      if (activeHint && hintBeacon.visible) {
        const ptr = hintBeacon.getObjectByName('beaconPointer');
        const ring = hintBeacon.getObjectByName('beaconRing');
        const beam = hintBeacon.getObjectByName('beaconBeam');
        if (ptr) {
          ptr.position.y = Math.sin(sec * 4.5) * 0.2;
          ptr.rotation.y = sec * 2.2;
        }
        if (ring) {
          const s = 1 + Math.sin(sec * 5.2) * 0.16;
          ring.scale.set(s, s, 1);
          ring.rotation.z = sec * 1.4;
        }
        if (beam && beam.material) {
          beam.material.opacity = 0.18 + Math.sin(sec * 4.0) * 0.08;
        }
      }
    }

    G.models3d.updateParticles(scene, particles);
    renderer.render(scene, camera);
  }

  function init(cbs = {}) {
    Object.assign(callbacks, cbs);
    mountEl = document.getElementById('world3dMount');
    if (!mountEl || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x38bdf8);
    // Puslu beyaz sisi tamamen kaldırdık — çok uzakta, kristal netliğinde hava!
    scene.fog = new THREE.Fog(0x38bdf8, 80, 250);

    // Parlak Turkuaz-Mavi Gökyüzü Gradyanı Kubbesi (#38BDF8)
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 4;
    skyCanvas.height = 256;
    const sCtx = skyCanvas.getContext('2d');
    const skyGrad = sCtx.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0.0, '#0284c7');
    skyGrad.addColorStop(0.5, '#38bdf8');
    skyGrad.addColorStop(0.82, '#7dd3fc');
    skyGrad.addColorStop(1.0, '#bae6fd');
    sCtx.fillStyle = skyGrad;
    sCtx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(120, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    const w = window.innerWidth;
    const h = window.innerHeight;
    camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 260);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    // Canlı, Net Güneş Işıklandırması (Ambient 0.5 + Güçlü Güneş 2.0)
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    scene.add(new THREE.HemisphereLight(0x38bdf8, 0x27ae60, 0.45));
    const sun = new THREE.DirectionalLight(0xfff5e4, 2.0);
    sun.position.set(16, 28, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.left = -32;
    sun.shadow.camera.right = 32;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -28;
    scene.add(sun);

    buildWorldGeometry();

    hiddenGroup = new THREE.Group();
    scene.add(hiddenGroup);

    decorGroup = new THREE.Group();
    scene.add(decorGroup);
    interactiveRoots.push(decorGroup);
    syncPlacedDecor();
    initDecorUI();

    player = G.models3d.createHuman3D();
    player.root.position.copy(pos);
    scene.add(player.root);

    const btnCam = document.getElementById('btnToggleCamMode');
    if (btnCam) btnCam.addEventListener('click', toggleCameraMode);

    const btnHudHint = document.getElementById('btnHudHint');
    if (btnHudHint) {
      btnHudHint.addEventListener('click', () => activateHint({ preferHiddenRoom: false }));
    }
    const btnHuntHint = document.getElementById('btnHuntHint');
    if (btnHuntHint) {
      btnHuntHint.addEventListener('click', () => activateHint({ preferHiddenRoom: true }));
    }
    const btnCloseHintBanner = document.getElementById('btnCloseHintBanner');
    if (btnCloseHintBanner) {
      btnCloseHintBanner.addEventListener('click', () => clearHint());
    }

    // Proximity buton tıklamaları
    const btnProx = document.getElementById('btnProximityAction');
    if (btnProx) {
      btnProx.addEventListener('click', () => {
        if (activeProximity && activeProximity.action) activeProximity.action();
      });
    }
    const btnProxAlt = document.getElementById('btnProximitySecondary');
    if (btnProxAlt) {
      btnProxAlt.addEventListener('click', () => {
        if (activeProximity && activeProximity.secondaryAction) activeProximity.secondaryAction();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (G.auth && G.auth.isAuthModalOpen && G.auth.isAuthModalOpen()) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyV' && !e.repeat) {
        toggleCameraMode();
      }
      if (e.code === 'KeyH' && !e.repeat) {
        activateHint({ preferHiddenRoom: false });
      }
      if (e.code === 'KeyE' && !e.repeat) {
        if (activeProximity && activeProximity.action) activeProximity.action();
      }
      if (e.code === 'KeyR' && !e.repeat && decorMode) {
        decorRotY += Math.PI / 4;
        if (decorGhost) decorGhost.rotation.y = decorRotY;
        if (G.audio) G.audio.click();
      }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });

    renderer.domElement.addEventListener('pointerdown', (e) => {
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        yaw -= dx * 0.0055;
        pitch = Math.max(-0.55, Math.min(0.45, pitch - dy * 0.0045));
      } else {
        if (decorMode && !decorDeleteMode) {
          updateDecorGhostFromPointer(e.clientX, e.clientY);
          mountEl.classList.add('pointer-hover');
          return;
        }
        const hit = getHitObject(e.clientX, e.clientY);
        mountEl.classList.toggle('pointer-hover', Boolean(hit));
        const promptEl = document.getElementById('worldInteractPrompt');
        if (promptEl) {
          if (hit && hit.label) {
            promptEl.textContent = hit.label;
            promptEl.classList.remove('hidden');
          } else {
            promptEl.classList.add('hidden');
          }
        }
      }
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });

    renderer.domElement.addEventListener('click', (e) => {
      if (movedDist > 8) return;

      // ÜCRETLİ DEKORASYON MODU: Satın Alma + Yerleştirme / Boya / %50 İadeli Satış!
      if (decorMode) {
        if (decorDeleteMode) {
          const hit = getHitObject(e.clientX, e.clientY);
          if (hit && hit.interactType === 'placedDecor') {
            const target = (G.state.placedDecor || []).find((d) => d.uid === hit.uid);
            const paid = target ? (target.paidTotal || getDecorItemDef(target.type).price) : 0;
            const refund = Math.round(paid * 0.5);
            G.state.placedDecor = (G.state.placedDecor || []).filter((d) => d.uid !== hit.uid);
            if (refund > 0) G.state.gold += refund;
            G.save();
            syncPlacedDecor();
            G.ui.updateHUD();
            if (G.audio) G.audio.coin();
            if (G.ui) G.ui.toast(`💰 Eşya satıldı! +%50 iade: +${refund} 🪙`, 'success');
          }
          return;
        }
        if (decorPaintMode) {
          const hit = getHitObject(e.clientX, e.clientY);
          if (hit && hit.interactType === 'placedDecor') {
            openRepaintPopover(hit.uid);
          }
          return;
        }
        updateDecorGhostFromPointer(e.clientX, e.clientY);
        if (decorGhost) {
          const p = decorGhost.position;
          if (!isValidIndoorPlacement(p.x, p.y, p.z, selectedDecorType)) {
            decorPlacementValid = false;
            setGhostTint(0xef4444);
            updateDecorHeaderTitle();
            if (G.audio) G.audio.wrong();
            if (G.ui) G.ui.toast('🚫 Eşyalar yalnızca inşa edilen binaların içine yerleştirilebilir!', 'warn');
            return;
          }
          const itemDef = getDecorItemDef(selectedDecorType);
          const colDef = getDecorColorDef(selectedDecorColorId);
          const totalCost = itemDef.price + colDef.extraPrice;
          if (G.state.gold < totalCost) {
            if (G.audio) G.audio.wrong();
            if (G.ui) G.ui.toast(`⚠️ Yetersiz Altın! ${itemDef.name} (${colDef.name}) için ${totalCost} 🪙 gerekiyor.`, 'warn');
            return;
          }
          G.state.gold -= totalCost;
          G.state.placedDecor = G.state.placedDecor || [];
          G.state.placedDecor.push({
            uid: 'dec_' + Date.now() + '_' + Math.floor(Math.random() * 999),
            type: selectedDecorType,
            colorId: selectedDecorColorId,
            paidTotal: totalCost,
            x: Number(p.x.toFixed(2)),
            y: Number(p.y.toFixed(2)),
            z: Number(p.z.toFixed(2)),
            rotY: decorRotY
          });
          G.save();
          syncPlacedDecor();
          G.ui.updateHUD();
          G.models3d.spawnBurst3D(scene, particles, p.clone().add(new THREE.Vector3(0, 0.5, 0)), colDef.hex || 0x22c55e);
          if (G.audio) G.audio.coin();
          if (G.ui) G.ui.toast(`🛋️ ${itemDef.name} (${colDef.name}) yerleştirildi! (-${totalCost} 🪙)`, 'success');
        }
        return;
      }

      const hit = getHitObject(e.clientX, e.clientY);
      if (!hit) return;

      if (hit.interactType === 'hiddenItem' && callbacks.onCollectItem) {
        if (hit.cabinetId) {
          const cab = cabinets.find((c) => c.id === hit.cabinetId);
          if (cab && !cab.isOpen) return;
        }
        const rect = renderer.domElement.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        const collected = callbacks.onCollectItem(hit.uid, xPct, yPct);
        if (collected) removeCollectedMesh(hit.uid);
      } else if (hit.interactType === 'cabinet') {
        toggleCabinet(hit.cabinetId);
      } else if (hit.interactType === 'plot' && callbacks.onPlotClick) {
        callbacks.onPlotClick(hit.index);
      } else if (hit.interactType === 'stall' && callbacks.onStallClick) {
        callbacks.onStallClick();
      } else if (hit.interactType === 'market' && callbacks.onMarketClick) {
        callbacks.onMarketClick(hit.cat);
      } else if (hit.interactType === 'townPlot' && callbacks.onTownPlotClick) {
        callbacks.onTownPlotClick(hit.plotId);
      }
    });

    window.addEventListener('resize', onResize);
    updateCameraAndPlayer(0.016);
    requestAnimationFrame(animate);
    updateZoneUI(true);
  }

  G.world3d = {
    init,
    syncHiddenItems,
    syncPlots,
    burstAtPlot,
    syncTown,
    syncPlacedDecor,
    activateHint,
    clearHint,
    getActiveHint: () => activeHint,
    clearEnvironmentInBounds,
    getEnvironmentCount: () => environmentObjects.length,
    toggleDecorMode,
    toggleCameraMode,
    toggleCabinet,
    teleportToZone,
    triggerJump,
    getCameraMode: () => camMode,
    getPlayerPos: () => ({ x: pos.x, y: pos.y, z: pos.z }),
    getCurrentZone: () => currentZone,
    getCurrentFloor: () => currentFloor,
    SPOTS_COUNT: ROOM_SPOTS_3D.length,
    CABINET_SPOT_COUNT: 10
  };
})(window.YuvaGame);
