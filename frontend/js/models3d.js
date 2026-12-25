/* ==========================================================================
   3D PROSEDÜREL MODEL FABRİKASI (THREE.JS)
   Odadaki 18 nesne, bahçe bitkileri, evler ve 3D kamera/efekt yardımcıları
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  function mat(color, roughness = 0.5, metalness = 0.1, extra = {}) {
    const col = new THREE.Color(color).convertSRGBToLinear();
    const opts = { color: col, roughness, metalness, ...extra };
    if (extra.emissive !== undefined) {
      opts.emissive = new THREE.Color(extra.emissive).convertSRGBToLinear();
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  function addMesh(group, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], cast = true) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = cast;
    m.receiveShadow = true;
    group.add(m);
    return m;
  }

  // 18 Gizli Oda Nesnesi için 3D Modeller
  function createObject3D(id) {
    const g = new THREE.Group();

    switch (id) {
      case 'elma': {
        addMesh(g, new THREE.SphereGeometry(0.28, 16, 14), mat(0xff2e43, 0.3), [0, 0.26, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.025, 0.03, 0.14, 8), mat(0x7c4a1d), [0, 0.54, 0], [0, 0, 0.15]);
        addMesh(g, new THREE.BoxGeometry(0.14, 0.03, 0.08), mat(0x2ecc71), [0.08, 0.56, 0], [0, 0, 0.35]);
        break;
      }
      case 'anahtar': {
        addMesh(g, new THREE.TorusGeometry(0.16, 0.045, 10, 18), mat(0xffc400, 0.25, 0.7), [-0.22, 0.24, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.44, 10), mat(0xffc400, 0.25, 0.7), [0.12, 0.24, 0], [0, 0, Math.PI / 2]);
        addMesh(g, new THREE.BoxGeometry(0.06, 0.12, 0.05), mat(0xffc400, 0.25, 0.7), [0.26, 0.17, 0]);
        addMesh(g, new THREE.BoxGeometry(0.05, 0.09, 0.05), mat(0xffc400, 0.25, 0.7), [0.16, 0.19, 0]);
        break;
      }
      case 'kitap': {
        addMesh(g, new THREE.BoxGeometry(0.42, 0.1, 0.54), mat(0x2e86de, 0.55), [0, 0.08, 0]);
        addMesh(g, new THREE.BoxGeometry(0.38, 0.07, 0.48), mat(0xfffaf0, 0.85), [0.02, 0.08, 0]);
        addMesh(g, new THREE.BoxGeometry(0.06, 0.11, 0.54), mat(0x1b4f9c, 0.5), [-0.19, 0.08, 0]);
        break;
      }
      case 'kupa': {
        addMesh(g, new THREE.CylinderGeometry(0.18, 0.16, 0.34, 16), mat(0xff6347, 0.35), [0, 0.18, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16), mat(0x5c361d, 0.3), [0, 0.33, 0]);
        addMesh(g, new THREE.TorusGeometry(0.11, 0.03, 8, 14, Math.PI), mat(0xe0482b, 0.35), [0.17, 0.18, 0], [0, 0, -Math.PI / 2]);
        break;
      }
      case 'lamba': {
        addMesh(g, new THREE.CylinderGeometry(0.16, 0.2, 0.06, 14), mat(0x8b5e3c), [0, 0.04, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.035, 0.045, 0.36, 10), mat(0xa87349), [0, 0.22, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.13, 0.25, 0.26, 16), mat(0xf7c85c, 0.5, 0, { emissive: 0x6b4b0a, emissiveIntensity: 0.4 }), [0, 0.46, 0]);
        break;
      }
      case 'saksi': {
        addMesh(g, new THREE.CylinderGeometry(0.19, 0.13, 0.26, 14), mat(0xd97248), [0, 0.14, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.21, 0.19, 0.06, 14), mat(0xe6845c), [0, 0.27, 0]);
        addMesh(g, new THREE.SphereGeometry(0.17, 12, 10), mat(0x5da666), [0, 0.42, 0]);
        addMesh(g, new THREE.SphereGeometry(0.12, 10, 8), mat(0x70bd79), [0.12, 0.48, 0.06]);
        addMesh(g, new THREE.SphereGeometry(0.12, 10, 8), mat(0x4f9458), [-0.11, 0.47, -0.05]);
        break;
      }
      case 'saat': {
        addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.12, 18), mat(0xd95644, 0.4), [0, 0.26, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.19, 0.19, 0.13, 18), mat(0xfff8eb), [0, 0.26, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.SphereGeometry(0.08, 10, 8), mat(0xf2b840, 0.3, 0.5), [-0.18, 0.48, 0]);
        addMesh(g, new THREE.SphereGeometry(0.08, 10, 8), mat(0xf2b840, 0.3, 0.5), [0.18, 0.48, 0]);
        break;
      }
      case 'gozluk': {
        addMesh(g, new THREE.TorusGeometry(0.13, 0.025, 8, 16), mat(0x5c4033), [-0.16, 0.18, 0]);
        addMesh(g, new THREE.TorusGeometry(0.13, 0.025, 8, 16), mat(0x5c4033), [0.16, 0.18, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.015, 14), mat(0x9bd4f0, 0.1, 0.2, { transparent: true, opacity: 0.6 }), [-0.16, 0.18, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.015, 14), mat(0x9bd4f0, 0.1, 0.2, { transparent: true, opacity: 0.6 }), [0.16, 0.18, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.BoxGeometry(0.08, 0.025, 0.025), mat(0x5c4033), [0, 0.2, 0]);
        break;
      }
      case 'semsiye': {
        addMesh(g, new THREE.ConeGeometry(0.34, 0.22, 12), mat(0x5b8fd9), [0, 0.44, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.022, 0.022, 0.5, 8), mat(0x6b4423), [0, 0.26, 0]);
        addMesh(g, new THREE.TorusGeometry(0.06, 0.02, 8, 12, Math.PI), mat(0x6b4423), [0.06, 0.04, 0], [0, 0, Math.PI]);
        break;
      }
      case 'yastik': {
        const p = addMesh(g, new THREE.BoxGeometry(0.46, 0.22, 0.46), mat(0xf0a6b8, 0.85), [0, 0.14, 0]);
        p.scale.set(1, 0.72, 1);
        addMesh(g, new THREE.SphereGeometry(0.05, 8, 8), mat(0xfff0f4), [0, 0.23, 0]);
        break;
      }
      case 'mum': {
        addMesh(g, new THREE.CylinderGeometry(0.14, 0.15, 0.05, 14), mat(0xb88456), [0, 0.03, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14), mat(0xfff4e0), [0, 0.22, 0]);
        addMesh(g, new THREE.ConeGeometry(0.055, 0.14, 10), mat(0xffa726, 0.2, 0, { emissive: 0xff8f00, emissiveIntensity: 0.8 }), [0, 0.46, 0]);
        break;
      }
      case 'makas': {
        addMesh(g, new THREE.BoxGeometry(0.42, 0.03, 0.06), mat(0xb0bec5, 0.25, 0.8), [0.06, 0.12, 0], [0, 0.3, 0]);
        addMesh(g, new THREE.BoxGeometry(0.42, 0.03, 0.06), mat(0xb0bec5, 0.25, 0.8), [0.06, 0.14, 0], [0, -0.3, 0]);
        addMesh(g, new THREE.TorusGeometry(0.09, 0.025, 8, 14), mat(0xd95b5b), [-0.18, 0.12, 0.1], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.TorusGeometry(0.09, 0.025, 8, 14), mat(0xd95b5b), [-0.18, 0.12, -0.1], [Math.PI / 2, 0, 0]);
        break;
      }
      case 'kalem': {
        const sub = new THREE.Group();
        addMesh(sub, new THREE.CylinderGeometry(0.05, 0.05, 0.52, 6), mat(0xf5c242), [0, 0.26, 0]);
        addMesh(sub, new THREE.ConeGeometry(0.05, 0.14, 6), mat(0xf2d5b3), [0, -0.07, 0], [Math.PI, 0, 0]);
        addMesh(sub, new THREE.CylinderGeometry(0.052, 0.052, 0.08, 8), mat(0xf08c9d), [0, 0.55, 0]);
        sub.rotation.z = -0.6;
        sub.position.y = 0.14;
        g.add(sub);
        break;
      }
      case 'caydanlik': {
        addMesh(g, new THREE.SphereGeometry(0.22, 14, 12), mat(0x63ab95, 0.35), [0, 0.22, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.11, 0.13, 0.06, 12), mat(0x4f8f7b), [0, 0.42, 0]);
        addMesh(g, new THREE.SphereGeometry(0.045, 8, 8), mat(0xe8a838), [0, 0.48, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.22, 8), mat(0x4f8f7b), [-0.22, 0.28, 0], [0, 0, 0.8]);
        addMesh(g, new THREE.TorusGeometry(0.12, 0.028, 8, 12, Math.PI), mat(0x4f8f7b), [0.2, 0.24, 0], [0, 0, -Math.PI / 2]);
        break;
      }
      case 'kurabiye': {
        addMesh(g, new THREE.CylinderGeometry(0.26, 0.26, 0.08, 16), mat(0xd99b52, 0.8), [0, 0.06, 0]);
        [[-0.1, 0.08], [0.09, -0.07], [0.02, 0.12], [-0.08, -0.1], [0.12, 0.06]].forEach(([cx, cz]) => {
          addMesh(g, new THREE.SphereGeometry(0.035, 8, 6), mat(0x4f2d16), [cx, 0.1, cz]);
        });
        break;
      }
      case 'sapka': {
        addMesh(g, new THREE.CylinderGeometry(0.34, 0.36, 0.05, 18), mat(0xe8c37d), [0, 0.05, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.18, 0.22, 0.24, 16), mat(0xf0cf8d), [0, 0.18, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.225, 0.225, 0.05, 16), mat(0xd95b43), [0, 0.1, 0]);
        break;
      }
      case 'kamera': {
        addMesh(g, new THREE.BoxGeometry(0.44, 0.28, 0.22), mat(0x525b66, 0.4), [0, 0.16, 0]);
        addMesh(g, new THREE.BoxGeometry(0.16, 0.08, 0.14), mat(0x3f4752), [0, 0.32, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16), mat(0x2c323a, 0.3, 0.5), [0, 0.16, 0.14], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.13, 14), mat(0x8bc9e8, 0.1, 0.3), [0, 0.16, 0.14], [Math.PI / 2, 0, 0]);
        break;
      }
      case 'wooden_spoon': {
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.035, 0.46, 8), mat(0xd9822b), [0, 0.24, 0], [0, 0, 0.2]);
        const bowl = addMesh(g, new THREE.SphereGeometry(0.11, 12, 10), mat(0xc26e1d), [-0.05, 0.46, 0]);
        bowl.scale.set(0.9, 1.3, 0.55);
        break;
      }
      case 'ceramic_vase': {
        addMesh(g, new THREE.SphereGeometry(0.19, 14, 12), mat(0x38bdf8, 0.25, 0.1), [0, 0.2, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.1, 0.12, 0.2, 14), mat(0x0284c7, 0.25), [0, 0.42, 0]);
        break;
      }
      case 'magnifying_glass': {
        addMesh(g, new THREE.TorusGeometry(0.16, 0.032, 10, 18), mat(0x2c3e50, 0.4, 0.4), [0, 0.34, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), mat(0xbae6fd, 0.1, 0.1, { transparent: true, opacity: 0.65 }), [0, 0.34, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.035, 0.04, 0.26, 8), mat(0xd9822b), [0.14, 0.12, 0], [0, 0, -0.7]);
        break;
      }
      case 'chandelier': {
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), mat(0xd9822b, 0.3, 0.6), [0, 0.28, 0]);
        addMesh(g, new THREE.TorusGeometry(0.22, 0.025, 8, 16), mat(0xd9822b, 0.3, 0.6), [0, 0.18, 0], [Math.PI / 2, 0, 0]);
        [[0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]].forEach(([cx, cz]) => {
          addMesh(g, new THREE.SphereGeometry(0.055, 8, 8), mat(0xf1c40f, 0.2, 0, { emissive: 0xf1c40f, emissiveIntensity: 1.2 }), [cx, 0.24, cz]);
        });
        break;
      }
      case 'hourglass': {
        addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.04, 14), mat(0xd9822b), [0, 0.04, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.04, 14), mat(0xd9822b), [0, 0.5, 0]);
        addMesh(g, new THREE.ConeGeometry(0.14, 0.22, 12), mat(0xf1c40f, 0.3), [0, 0.16, 0]);
        addMesh(g, new THREE.ConeGeometry(0.14, 0.22, 12), mat(0xf1c40f, 0.3), [0, 0.38, 0], [Math.PI, 0, 0]);
        break;
      }
      case 'thermostat': {
        addMesh(g, new THREE.CylinderGeometry(0.22, 0.22, 0.1, 18), mat(0x2c3e50, 0.3, 0.3), [0, 0.24, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.16, 0.16, 0.11, 18), mat(0x38bdf8, 0.2, 0, { emissive: 0x0284c7, emissiveIntensity: 0.8 }), [0, 0.24, 0], [Math.PI / 2, 0, 0]);
        break;
      }
      case 'barometer': {
        addMesh(g, new THREE.CylinderGeometry(0.23, 0.23, 0.1, 18), mat(0xd9822b, 0.3, 0.6), [0, 0.25, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.11, 18), mat(0xfffbeb), [0, 0.25, 0], [Math.PI / 2, 0, 0]);
        addMesh(g, new THREE.BoxGeometry(0.14, 0.025, 0.02), mat(0xdc2626), [0.04, 0.27, 0.06], [0, 0, 0.5]);
        break;
      }
      case 'porcelain': {
        addMesh(g, new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mat(0xffffff, 0.2, 0.1), [0, 0.22, 0]);
        addMesh(g, new THREE.TorusGeometry(0.21, 0.02, 8, 18), mat(0x2563eb), [0, 0.21, 0], [Math.PI / 2, 0, 0]);
        break;
      }
      case 'mektup':
      default: {
        addMesh(g, new THREE.BoxGeometry(0.46, 0.06, 0.32), mat(0xfff7e6, 0.8), [0, 0.05, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 0.07, 12), mat(0xd9534f), [0, 0.06, 0]);
        break;
      }
    }

    // Nesneler gerçekçi gizlensin diye parlak halka eklemiyoruz; sadece doğal 3D model!
    return g;
  }

  // 3D Bahçe Bitki Aşamaları
  function createPlant3D(cropId, stage) {
    const g = new THREE.Group();
    if (stage === 0) {
      // Tohum tümsekleri
      [[-0.22, -0.15], [0.2, -0.12], [0, 0.18]].forEach(([x, z]) => {
        addMesh(g, new THREE.SphereGeometry(0.12, 10, 8), mat(0x5b371b, 0.9), [x, 0.04, z]);
        addMesh(g, new THREE.SphereGeometry(0.05, 8, 6), mat(0xe6c387, 0.6), [x, 0.14, z]);
      });
      return g;
    }

    if (stage === 1) {
      // Yeşil filizler
      [[-0.2, -0.12], [0.22, 0.1], [0, 0.02]].forEach(([x, z], idx) => {
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.32, 8), mat(0x5da657), [x, 0.16, z]);
        addMesh(g, new THREE.BoxGeometry(0.22, 0.04, 0.11), mat(0x74c26d), [x + 0.09, 0.3, z], [0, idx, 0.35]);
        addMesh(g, new THREE.BoxGeometry(0.22, 0.04, 0.11), mat(0x529e4c), [x - 0.09, 0.28, z], [0, idx, -0.35]);
      });
      return g;
    }

    // Stage 2: Olgun 3D Ürün
    const positions = [[-0.26, -0.18], [0.26, -0.15], [0, 0.2]];
    positions.forEach(([x, z]) => {
      if (cropId === 'havuc') {
        addMesh(g, new THREE.ConeGeometry(0.13, 0.36, 10), mat(0xeb7a34, 0.5), [x, 0.14, z], [Math.PI, 0, 0]);
        addMesh(g, new THREE.ConeGeometry(0.16, 0.28, 8), mat(0x5da657), [x, 0.42, z]);
      } else if (cropId === 'domates') {
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.45, 8), mat(0x4d8f48), [x, 0.22, z]);
        addMesh(g, new THREE.SphereGeometry(0.16, 12, 10), mat(0x5da657), [x, 0.38, z]);
        addMesh(g, new THREE.SphereGeometry(0.11, 12, 10), mat(0xe04848, 0.3), [x + 0.11, 0.34, z + 0.08]);
        addMesh(g, new THREE.SphereGeometry(0.1, 12, 10), mat(0xe04848, 0.3), [x - 0.1, 0.42, z - 0.06]);
      } else if (cropId === 'cilek') {
        addMesh(g, new THREE.SphereGeometry(0.18, 10, 8), mat(0x529e4c), [x, 0.16, z]);
        addMesh(g, new THREE.ConeGeometry(0.11, 0.22, 10), mat(0xd94568, 0.35), [x + 0.08, 0.26, z + 0.08], [Math.PI, 0, 0.2]);
        addMesh(g, new THREE.ConeGeometry(0.1, 0.2, 10), mat(0xd94568, 0.35), [x - 0.09, 0.25, z - 0.06], [Math.PI, 0, -0.2]);
      } else if (cropId === 'aycicegi') {
        addMesh(g, new THREE.CylinderGeometry(0.035, 0.045, 0.65, 8), mat(0x5da657), [x, 0.32, z]);
        addMesh(g, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 14), mat(0xf2b830, 0.4), [x, 0.66, z], [Math.PI / 3, 0, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.07, 12), mat(0x5c361d), [x, 0.66, z + 0.02], [Math.PI / 3, 0, 0]);
      } else {
        // Balkabağı
        const pk = addMesh(g, new THREE.SphereGeometry(0.22, 14, 10), mat(0xe07b28, 0.5), [x, 0.18, z]);
        pk.scale.set(1.15, 0.85, 1.15);
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.14, 6), mat(0x4d7c38), [x, 0.38, z]);
      }
    });

    // Olgun parıltı halkası
    const readyRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.66, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd65c, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    readyRing.rotation.x = -Math.PI / 2;
    readyRing.position.y = 0.05;
    readyRing.name = 'readyRing';
    g.add(readyRing);

    return g;
  }

  // ==========================================================================
  // GENİŞ TEMELLİ & İÇİNE GİRİLEBİLİR BÜYÜK ÖLÇEKLİ 3D BİNALAR (9.6m x 8.4m)
  // Türler: villa | hotel | hospital | mall
  // Tasarım Seçenekleri: windowStyle, doorStyle, floorPlan
  // ==========================================================================
  function createCustomBuilding3D(plotState) {
    const g = new THREE.Group();
    const anth = mat(0x2c3e50, 0.5, 0.12);
    const white = mat(0xf8fafc, 0.55, 0.05);
    const wood = mat(0xd9822b, 0.52, 0.08);
    const concrete = mat(0x94a3b8, 0.8, 0.05);
    const scaffoldYellow = mat(0xf59e0b, 0.45, 0.4);
    const glassMat = mat(0x7dd3fc, 0.15, 0.12, { transparent: true, opacity: 0.45 });
    const goldMat = mat(0xf1c40f, 0.25, 0.65);

    if (!plotState || !plotState.owned) {
      // Satılık Arsa Tabelası (Geniş arsa sınır işaretleri ile)
      addMesh(g, new THREE.BoxGeometry(9.6, 0.06, 8.4), mat(0x43a047, 0.85), [0, 0.03, 0], [0, 0, 0], false);
      addMesh(g, new THREE.BoxGeometry(0.16, 1.35, 0.16), anth, [0, 0.68, 3.4]);
      addMesh(g, new THREE.BoxGeometry(1.6, 0.72, 0.1), white, [0, 1.25, 3.45]);
      addMesh(g, new THREE.BoxGeometry(1.72, 0.82, 0.06), anth, [0, 1.25, 3.4]);
      return g;
    }

    // Geniş Beton Temel (10.2m x 9.0m)
    addMesh(g, new THREE.BoxGeometry(10.2, 0.22, 9.0), concrete, [0, 0.11, 0], [0, 0, 0], false);

    if (!plotState.buildingType) {
      // AŞAMA 0: Geniş Beton Temel + İnşaat İskelesi!
      const corners = [[-4.7, -4.1], [4.7, -4.1], [-4.7, 4.1], [4.7, 4.1], [0, -4.1], [-4.7, 0], [4.7, 0]];
      corners.forEach(([sx, sz]) => {
        addMesh(g, new THREE.CylinderGeometry(0.07, 0.07, 3.6, 8), scaffoldYellow, [sx, 1.9, sz]);
      });
      // Yatay iskele kirişleri & ahşap kalaslar
      addMesh(g, new THREE.BoxGeometry(9.5, 0.09, 0.09), scaffoldYellow, [0, 2.2, -4.1]);
      addMesh(g, new THREE.BoxGeometry(0.09, 0.09, 8.3), scaffoldYellow, [-4.7, 2.2, 0]);
      addMesh(g, new THREE.BoxGeometry(0.09, 0.09, 8.3), scaffoldYellow, [4.7, 2.2, 0]);
      addMesh(g, new THREE.BoxGeometry(3.2, 0.12, 0.85), wood, [-2.5, 1.4, -3.5]);
      addMesh(g, new THREE.BoxGeometry(1.4, 0.5, 0.9), mat(0xc0392b), [2.4, 0.48, -2.5]); // Tuğla paleti
      addMesh(g, new THREE.BoxGeometry(1.6, 0.35, 0.8), wood, [-2.6, 0.4, 1.8]);          // Kereste yığını
      return g;
    }

    // ========================================================================
    // İÇİNE GİRİLEBİLİR BÜYÜK ÖLÇEKLİ BİNA (9.6m x 8.4m x H)
    // ========================================================================
    const bType = plotState.buildingType; // villa | hotel | hospital | mall
    const wStyle = plotState.windowStyle || 'panoramic';
    const dStyle = plotState.doorStyle || 'glass_sliding';
    const fPlan = plotState.floorPlan || 'open';

    const themes = {
      villa: { wall: 0xf8fafc, trim: 0x2c3e50, accent: 0xd9822b, floor: 0xd9822b, height: 4.5 },
      hotel: { wall: 0xfff5e6, trim: 0x2c3e50, accent: 0xe67e22, floor: 0x5d4037, height: 5.4 },
      hospital: { wall: 0xffffff, trim: 0x0284c7, accent: 0xef4444, floor: 0xe2e8f0, height: 5.4 },
      mall: { wall: 0xf1f5f9, trim: 0x1e293b, accent: 0x8b5cf6, floor: 0xeef2f6, height: 6.0 }
    };
    const th = themes[bType] || themes.villa;
    const wallMat = mat(th.wall, 0.55, 0.05);
    const trimMat = mat(th.trim, 0.45, 0.14);
    const accentMat = mat(th.accent, 0.45, 0.1);
    const H = th.height;

    // İç mekan zemini (y = 0.24)
    addMesh(g, new THREE.BoxGeometry(9.4, 0.06, 8.2), mat(th.floor, 0.55, 0.06), [0, 0.25, 0], [0, 0, 0], false);

    // Arka Duvar (Kuzey, z = -4.1)
    addMesh(g, new THREE.BoxGeometry(9.6, H, 0.28), wallMat, [0, H / 2 + 0.22, -4.1]);

    // Yan Duvarlar (Batı & Doğu, x = ±4.7) — Seçilen CAM TİPİNE göre!
    [-4.7, 4.7].forEach((wx) => {
      if (wStyle === 'panoramic') {
        // Boydan boya panoramik cam cephe
        addMesh(g, new THREE.BoxGeometry(0.28, H, 1.4), wallMat, [wx, H / 2 + 0.22, -3.5]);
        addMesh(g, new THREE.BoxGeometry(0.28, H, 1.4), wallMat, [wx, H / 2 + 0.22, 3.5]);
        addMesh(g, new THREE.BoxGeometry(0.28, 0.75, 5.6), trimMat, [wx, H - 0.15, 0]);
        addMesh(g, new THREE.BoxGeometry(0.1, H - 0.9, 5.6), glassMat, [wx, H / 2 - 0.1, 0], [0, 0, 0], false);
      } else if (wStyle === 'arched') {
        // Kemerli klasik pencereler
        addMesh(g, new THREE.BoxGeometry(0.28, H, 8.4), wallMat, [wx, H / 2 + 0.22, 0]);
        [-2.0, 0, 2.0].forEach((wz) => {
          addMesh(g, new THREE.BoxGeometry(0.34, 1.8, 1.15), mat(0xf1c40f, 0.2, 0, { emissive: 0xf1c40f, emissiveIntensity: 0.75 }), [wx, 2.2, wz]);
          addMesh(g, new THREE.CylinderGeometry(0.58, 0.58, 0.34, 14, 1, false, 0, Math.PI), mat(0xf1c40f, 0.2, 0, { emissive: 0xf1c40f, emissiveIntensity: 0.75 }), [wx, 3.1, wz], [0, 0, Math.PI / 2]);
        });
      } else {
        // Modern antrasit çerçeveli pencereler
        addMesh(g, new THREE.BoxGeometry(0.28, H, 8.4), wallMat, [wx, H / 2 + 0.22, 0]);
        [-2.1, 0, 2.1].forEach((wz) => {
          addMesh(g, new THREE.BoxGeometry(0.36, 2.2, 1.5), trimMat, [wx, 2.35, wz]);
          addMesh(g, new THREE.BoxGeometry(0.38, 1.95, 1.28), glassMat, [wx, 2.35, wz], [0, 0, 0], false);
        });
      }
    });

    // Ön Duvar (Güney, z = +4.1 — Ortada 3.2m GENİŞ AÇIK GİRİŞ!)
    addMesh(g, new THREE.BoxGeometry(3.2, H, 0.28), wallMat, [-3.2, H / 2 + 0.22, 4.1]);
    addMesh(g, new THREE.BoxGeometry(3.2, H, 0.28), wallMat, [3.2, H / 2 + 0.22, 4.1]);
    addMesh(g, new THREE.BoxGeometry(3.4, H - 3.0, 0.28), trimMat, [0, 3.22 + (H - 3.0) / 2, 4.1]);

    // Seçilen GİRİŞ KAPISI TİPİNE göre ön giriş mimarisi!
    if (dStyle === 'wood_double') {
      // Çift kanatlı ahşap kapı (açık duran sıcak ahşap kanatlar)
      addMesh(g, new THREE.BoxGeometry(0.16, 3.0, 0.34), wood, [-1.56, 1.72, 4.1]);
      addMesh(g, new THREE.BoxGeometry(0.16, 3.0, 0.34), wood, [1.56, 1.72, 4.1]);
      addMesh(g, new THREE.BoxGeometry(3.3, 0.18, 0.36), wood, [0, 3.2, 4.1]);
      addMesh(g, new THREE.BoxGeometry(0.08, 2.85, 1.1), wood, [-1.62, 1.65, 4.6], [0, -0.35, 0]);
      addMesh(g, new THREE.BoxGeometry(0.08, 2.85, 1.1), wood, [1.62, 1.65, 4.6], [0, 0.35, 0]);
    } else if (dStyle === 'arched_luxury') {
      // Kemerli lüks giriş + altın sütunlar + tente
      addMesh(g, new THREE.CylinderGeometry(0.22, 0.26, 3.2, 12), goldMat, [-1.75, 1.82, 4.4]);
      addMesh(g, new THREE.CylinderGeometry(0.22, 0.26, 3.2, 12), goldMat, [1.75, 1.82, 4.4]);
      addMesh(g, new THREE.BoxGeometry(4.2, 0.35, 1.3), trimMat, [0, 3.45, 4.55]);
      addMesh(g, new THREE.BoxGeometry(3.8, 0.12, 1.1), goldMat, [0, 3.65, 4.55]);
    } else {
      // Otomatik cam sürgülü kapı
      addMesh(g, new THREE.BoxGeometry(0.14, 3.0, 0.32), trimMat, [-1.56, 1.72, 4.1]);
      addMesh(g, new THREE.BoxGeometry(0.14, 3.0, 0.32), trimMat, [1.56, 1.72, 4.1]);
      addMesh(g, new THREE.BoxGeometry(1.15, 2.9, 0.08), glassMat, [-2.1, 1.7, 4.25], [0, 0, 0], false);
      addMesh(g, new THREE.BoxGeometry(1.15, 2.9, 0.08), glassMat, [2.1, 1.7, 4.25], [0, 0, 0], false);
    }

    // Çatı & Bina Türüne Özel Mimari İmza!
    if (fPlan === 'courtyard') {
      // Orta avlulu plan: çatıda cam ışıklık boşluğu + ortada yeşil avlu bitkisi!
      addMesh(g, new THREE.BoxGeometry(10.2, 0.28, 2.4), trimMat, [0, H + 0.32, -3.2]);
      addMesh(g, new THREE.BoxGeometry(10.2, 0.28, 2.4), trimMat, [0, H + 0.32, 3.2]);
      addMesh(g, new THREE.BoxGeometry(3.0, 0.28, 4.2), trimMat, [-3.6, H + 0.32, 0]);
      addMesh(g, new THREE.BoxGeometry(3.0, 0.28, 4.2), trimMat, [3.6, H + 0.32, 0]);
      // Orta avlu dekoratif bahçe adası
      addMesh(g, new THREE.BoxGeometry(2.2, 0.38, 2.2), trimMat, [0, 0.44, 0]);
      addMesh(g, new THREE.BoxGeometry(1.9, 0.4, 1.9), mat(0x388e3c), [0, 0.46, 0]);
      addMesh(g, new THREE.CylinderGeometry(0.12, 0.16, 1.1, 8), wood, [0, 1.15, 0]);
      addMesh(g, new THREE.SphereGeometry(0.68, 12, 10), mat(0x1b5e20), [0, 1.95, 0]);
    } else {
      addMesh(g, new THREE.BoxGeometry(10.2, 0.3, 9.0), trimMat, [0, H + 0.32, 0]);
    }

    // Çok odalı koridorlu plan: sol & sağ iç oda bölmeleri (geniş kapı geçişli)
    if (fPlan === 'corridor') {
      addMesh(g, new THREE.BoxGeometry(0.18, H - 0.3, 3.0), wallMat, [-1.8, H / 2 + 0.1, -2.5]);
      addMesh(g, new THREE.BoxGeometry(0.18, H - 0.3, 2.4), wallMat, [-1.8, H / 2 + 0.1, 2.4]);
      addMesh(g, new THREE.BoxGeometry(0.18, H - 0.3, 3.0), wallMat, [1.8, H / 2 + 0.1, -2.5]);
      addMesh(g, new THREE.BoxGeometry(0.18, H - 0.3, 2.4), wallMat, [1.8, H / 2 + 0.1, 2.4]);
    }

    // Bina Türüne Özgü Dış Tabela & İç Detaylar
    if (bType === 'hospital') {
      // Kırmızı Hastane Artısı (+)
      addMesh(g, new THREE.BoxGeometry(1.5, 0.42, 0.2), accentMat, [0, H + 1.0, 4.2]);
      addMesh(g, new THREE.BoxGeometry(0.42, 1.5, 0.2), accentMat, [0, H + 1.0, 4.2]);
    } else if (bType === 'hotel') {
      // Altın Otel Yıldızları & Işıklı Çatı Panosu
      addMesh(g, new THREE.BoxGeometry(3.2, 0.72, 0.2), accentMat, [0, H + 0.82, 4.2]);
      [-0.9, 0, 0.9].forEach((sx) => {
        addMesh(g, new THREE.OctahedronGeometry(0.22, 0), goldMat, [sx, H + 0.82, 4.35]);
      });
    } else if (bType === 'mall') {
      // Renkli AVM Cephe Bandı & İç Yürüyen Merdiven Dekoru
      addMesh(g, new THREE.BoxGeometry(5.6, 0.9, 0.24), accentMat, [0, H + 0.92, 4.25]);
      addMesh(g, new THREE.BoxGeometry(1.4, 0.25, 4.2), mat(0x94a3b8, 0.3, 0.6), [3.1, 1.5, -1.2], [0.55, 0, 0]);
      addMesh(g, new THREE.BoxGeometry(0.1, 0.75, 4.2), glassMat, [2.42, 1.9, -1.2], [0.55, 0, 0], false);
    }

    // İç Mekan Aydınlatması
    const innerLight = new THREE.PointLight(0xfff5e4, 0.85, 20);
    innerLight.position.set(0, H - 0.5, 0);
    g.add(innerLight);

    // 2.1x Daha Geniş ve Ferah İç Mekan Ölçeği (13.9m x 12.2m)
    g.scale.set(1.45, 1.12, 1.45);
    return g;
  }

  // ==========================================================================
  // SERBEST DEKORASYON MODU — 11 YERLEŞTİRİLEBİLİR & BOYANABİLİR 3D MOBİLYA
  // ==========================================================================
  function applyDecorColor(group, colorHex) {
    if (!colorHex) return;
    const targetCol = new THREE.Color(colorHex).convertSRGBToLinear();
    group.traverse((c) => {
      if (c.isMesh && c.userData && c.userData.paintable && c.material) {
        c.material = c.material.clone();
        c.material.color.copy(targetCol);
      }
    });
  }

  function createDecorItem3D(type, colorHex = null) {
    const g = new THREE.Group();
    const anth = mat(0x2c3e50, 0.5, 0.12);
    const wood = mat(0x5d4037, 0.52, 0.08);
    const white = mat(0xf8fafc, 0.55, 0.05);
    const paintable = (m) => {
      m.userData.paintable = true;
      return m;
    };

    switch (type) {
      case 'l_sofa': {
        paintable(addMesh(g, new THREE.BoxGeometry(2.1, 0.46, 0.95), mat(0xd6dce5), [0, 0.26, 0]));
        paintable(addMesh(g, new THREE.BoxGeometry(2.1, 0.82, 0.24), mat(0xbec7d4), [0, 0.58, -0.36]));
        paintable(addMesh(g, new THREE.BoxGeometry(0.95, 0.46, 1.05), mat(0xd6dce5), [-0.58, 0.26, 0.85]));
        addMesh(g, new THREE.BoxGeometry(0.32, 0.3, 0.14), mat(0xf1c40f), [0.4, 0.58, -0.15]);
        break;
      }
      case 'armchair': {
        paintable(addMesh(g, new THREE.BoxGeometry(0.95, 0.44, 0.9), mat(0x2e7d32), [0, 0.26, 0]));
        paintable(addMesh(g, new THREE.BoxGeometry(0.95, 0.82, 0.24), mat(0x1b5e20), [0, 0.68, -0.35]));
        paintable(addMesh(g, new THREE.BoxGeometry(0.18, 0.52, 0.9), mat(0x1b5e20), [-0.42, 0.48, 0]));
        paintable(addMesh(g, new THREE.BoxGeometry(0.18, 0.52, 0.9), mat(0x1b5e20), [0.42, 0.48, 0]));
        break;
      }
      case 'dining_table': {
        paintable(addMesh(g, new THREE.BoxGeometry(1.9, 0.1, 1.1), wood, [0, 0.78, 0]));
        [[-0.8, -0.42], [0.8, -0.42], [-0.8, 0.42], [0.8, 0.42]].forEach(([x, z]) => {
          addMesh(g, new THREE.BoxGeometry(0.08, 0.76, 0.08), anth, [x, 0.38, z]);
        });
        break;
      }
      case 'bed': {
        addMesh(g, new THREE.BoxGeometry(1.9, 0.4, 2.2), wood, [0, 0.2, 0]);
        addMesh(g, new THREE.BoxGeometry(1.78, 0.26, 2.08), white, [0, 0.48, 0]);
        paintable(addMesh(g, new THREE.BoxGeometry(1.82, 0.28, 1.35), mat(0x1e3a8a), [0, 0.52, 0.35]));
        paintable(addMesh(g, new THREE.BoxGeometry(1.95, 1.05, 0.16), wood, [0, 0.56, -1.05]));
        break;
      }
      case 'bookshelf': {
        paintable(addMesh(g, new THREE.BoxGeometry(1.5, 2.1, 0.48), wood, [0, 1.05, 0]));
        [0.45, 1.05, 1.65].forEach((y, i) => {
          addMesh(g, new THREE.BoxGeometry(0.2, 0.36, 0.34), mat([0xe74c3c, 0x3498db, 0xf1c40f][i]), [-0.35 + i * 0.25, y, 0.12]);
        });
        break;
      }
      case 'lamp': {
        addMesh(g, new THREE.CylinderGeometry(0.24, 0.28, 0.06, 12), anth, [0, 0.03, 0]);
        addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 1.85, 8), anth, [0, 0.95, 0]);
        paintable(addMesh(g, new THREE.CylinderGeometry(0.22, 0.38, 0.42, 14), mat(0xf1c40f, 0.3, 0, { emissive: 0xf1c40f, emissiveIntensity: 0.7 }), [0, 1.95, 0]));
        break;
      }
      case 'chandelier': {
        addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), mat(0xd9822b, 0.3, 0.6), [0, 2.9, 0]);
        paintable(addMesh(g, new THREE.TorusGeometry(0.55, 0.045, 8, 18), mat(0xd9822b, 0.3, 0.6), [0, 2.35, 0], [Math.PI / 2, 0, 0]));
        [[0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]].forEach(([cx, cz]) => {
          addMesh(g, new THREE.SphereGeometry(0.11, 10, 8), mat(0xf1c40f, 0.2, 0, { emissive: 0xf1c40f, emissiveIntensity: 1.3 }), [cx, 2.48, cz]);
        });
        break;
      }
      case 'plant': {
        paintable(addMesh(g, new THREE.CylinderGeometry(0.32, 0.22, 0.48, 12), mat(0xd9822b), [0, 0.24, 0]));
        addMesh(g, new THREE.SphereGeometry(0.38, 10, 8), mat(0x1e8449), [0, 0.78, 0]);
        addMesh(g, new THREE.SphereGeometry(0.26, 10, 8), mat(0x2ecc71), [0.18, 1.02, 0.1]);
        break;
      }
      case 'reception': {
        paintable(addMesh(g, new THREE.BoxGeometry(2.4, 1.08, 0.75), anth, [0, 0.54, 0]));
        addMesh(g, new THREE.BoxGeometry(2.48, 0.1, 0.85), white, [0, 1.1, 0]);
        addMesh(g, new THREE.BoxGeometry(0.55, 0.36, 0.06), mat(0x0f172a), [0, 1.34, -0.1]);
        addMesh(g, new THREE.CylinderGeometry(0.09, 0.11, 0.06, 12), mat(0xf1c40f, 0.2, 0.8), [0.75, 1.18, 0.2]);
        break;
      }
      case 'hospital_bed': {
        addMesh(g, new THREE.BoxGeometry(1.15, 0.14, 2.15), mat(0xe2e8f0, 0.3, 0.6), [0, 0.55, 0]);
        addMesh(g, new THREE.BoxGeometry(1.08, 0.22, 2.05), white, [0, 0.72, 0]);
        paintable(addMesh(g, new THREE.BoxGeometry(1.1, 0.24, 1.25), mat(0x38bdf8), [0, 0.75, 0.35]));
        paintable(addMesh(g, new THREE.BoxGeometry(1.18, 0.95, 0.08), mat(0x0284c7), [0, 0.5, -1.04]));
        addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), mat(0xe2e8f0, 0.2, 0.8), [0.72, 0.9, -0.8]);
        break;
      }
      case 'shop_rack':
      default: {
        paintable(addMesh(g, new THREE.BoxGeometry(1.85, 1.85, 0.55), anth, [0, 0.92, 0]));
        [0.45, 0.95, 1.45].forEach((ry) => {
          addMesh(g, new THREE.BoxGeometry(1.72, 0.06, 0.52), white, [0, ry, 0.04]);
          [-0.55, 0, 0.55].forEach((rx, idx) => {
            addMesh(g, new THREE.BoxGeometry(0.32, 0.26, 0.28), mat([0xff4d6d, 0x38bdf8, 0xf1c40f][idx]), [rx, ry + 0.16, 0.06]);
          });
        });
        break;
      }
    }

    if (colorHex) applyDecorColor(g, colorHex);
    return g;
  }

  // Geriye dönük uyumluluk için createHouse3D -> createCustomBuilding3D sarmalayıcısı
  function createHouse3D(owned, level, plotState) {
    return createCustomBuilding3D(plotState || { owned, level, buildingType: level > 0 ? 'villa' : null });
  }

    // Katmanlı Çam Ağacı (Zengin Çam Yeşili #1B5E20 / #2E7D32 / #388E3C)
  function createPineTree3D(scale = 1) {
    const g = new THREE.Group();
    addMesh(g, new THREE.CylinderGeometry(0.16, 0.28, 1.35, 8), mat(0x784421, 0.7), [0, 0.68, 0]);
    addMesh(g, new THREE.ConeGeometry(1.25, 1.45, 9), mat(0x1b5e20, 0.6), [0, 1.65, 0]);
    addMesh(g, new THREE.ConeGeometry(0.98, 1.35, 9), mat(0x2e7d32, 0.6), [0, 2.45, 0]);
    addMesh(g, new THREE.ConeGeometry(0.66, 1.15, 9), mat(0x388e3c, 0.6), [0, 3.18, 0]);
    g.scale.setScalar(scale);
    return g;
  }

  // Yuvarlak Çalı Kümesi (#1B5E20 / #2E7D32 / #43A047)
  function createBushCluster3D(scale = 1) {
    const g = new THREE.Group();
    addMesh(g, new THREE.SphereGeometry(0.48, 12, 10), mat(0x1b5e20, 0.6), [0, 0.36, 0]);
    addMesh(g, new THREE.SphereGeometry(0.36, 10, 8), mat(0x2e7d32, 0.6), [0.38, 0.28, 0.15]);
    addMesh(g, new THREE.SphereGeometry(0.34, 10, 8), mat(0x2e7d32, 0.6), [-0.34, 0.26, -0.18]);
    addMesh(g, new THREE.SphereGeometry(0.28, 10, 8), mat(0x43a047, 0.6), [0.06, 0.56, -0.14]);
    g.scale.setScalar(scale);
    return g;
  }

  // Basit, yumuşak Orbit Kamera Kontrolü (sürükle + tekerlek + sıfırla)
  function attachOrbitControls(domEl, camera, target, opts) {
    const state = {
      theta: opts.theta,
      phi: opts.phi,
      radius: opts.radius,
      defTheta: opts.theta,
      defPhi: opts.phi,
      defRadius: opts.radius,
      minTheta: opts.minTheta ?? -Math.PI,
      maxTheta: opts.maxTheta ?? Math.PI,
      minPhi: opts.minPhi ?? 0.35,
      maxPhi: opts.maxPhi ?? 1.32,
      minRadius: opts.minRadius ?? 6,
      maxRadius: opts.maxRadius ?? 18,
      dragging: false,
      movedDist: 0,
      lastX: 0,
      lastY: 0
    };

    function updateCamera() {
      const x = target.x + state.radius * Math.sin(state.phi) * Math.sin(state.theta);
      const y = target.y + state.radius * Math.cos(state.phi);
      const z = target.z + state.radius * Math.sin(state.phi) * Math.cos(state.theta);
      camera.position.set(x, y, z);
      camera.lookAt(target);
    }

    domEl.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.movedDist = 0;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.movedDist += Math.abs(dx) + Math.abs(dy);
      state.lastX = e.clientX;
      state.lastY = e.clientY;

      state.theta = Math.max(state.minTheta, Math.min(state.maxTheta, state.theta - dx * 0.0065));
      state.phi = Math.max(state.minPhi, Math.min(state.maxPhi, state.phi - dy * 0.0055));
      updateCamera();
    });

    window.addEventListener('pointerup', () => {
      state.dragging = false;
    });

    domEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        state.radius = Math.max(state.minRadius, Math.min(state.maxRadius, state.radius + e.deltaY * 0.008));
        updateCamera();
      },
      { passive: false }
    );

    updateCamera();

    return {
      reset() {
        state.theta = state.defTheta;
        state.phi = state.defPhi;
        state.radius = state.defRadius;
        updateCamera();
      },
      wasDrag() {
        return state.movedDist > 8;
      }
    };
  }

  // 3D Parıltı Patlama Efekti
  function spawnBurst3D(scene, particlesList, pos, color = 0xffd65c) {
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.08, 0),
        new THREE.MeshBasicMaterial({ color })
      );
      m.position.copy(pos);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 0.09,
        0.05 + Math.random() * 0.08,
        (Math.random() - 0.5) * 0.09
      );
      scene.add(m);
      particlesList.push({ mesh: m, vel, life: 1.0 });
    }
  }

  function updateParticles(scene, particlesList) {
    for (let i = particlesList.length - 1; i >= 0; i--) {
      const p = particlesList[i];
      p.mesh.position.add(p.vel);
      p.vel.y -= 0.003;
      p.life -= 0.035;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particlesList.splice(i, 1);
      }
    }
  }

  // Oynanabilir 3D İnsan Karakteri (Önü & Arkası Çok Belirgin, Şirin Tasarım)
  function createHuman3D() {
    const root = new THREE.Group();

    const skinMat = mat(0xffcfb3, 0.6);
    const hairMat = mat(0x4a2815, 0.75);
    const jacketMat = mat(0xff5e3a, 0.65);  // Canlı mercan-turuncu hırka
    const shirtMat = mat(0xffffff, 0.8);    // Parlak beyaz gömlek
    const collarMat = mat(0xffcc00, 0.7);   // Canlı güneş sarısı atkı
    const pantsMat = mat(0x2962ff, 0.75);   // Canlı kobalt kot pantolon
    const shoeMat = mat(0x6b3b1e, 0.7);
    const whiteMat = mat(0xffffff, 0.35);
    const eyeMat = mat(0x181210, 0.15);

    // GÖVDE
    const torso = new THREE.Group();
    torso.position.y = 0.88;
    // Ana ceket/hırka
    addMesh(torso, new THREE.BoxGeometry(0.46, 0.56, 0.26), jacketMat, [0, 0.14, 0]);
    // ÖN DETAY (+Z): Krem iç gömlek şeridi & düğmeler (önü hemen belli olsun!)
    addMesh(torso, new THREE.BoxGeometry(0.18, 0.52, 0.03), shirtMat, [0, 0.14, 0.135]);
    [0.28, 0.14, 0.0].forEach((by) => {
      addMesh(torso, new THREE.SphereGeometry(0.022, 8, 8), mat(0x6b4423), [0, by, 0.155]);
    });
    // Yaka / Atkı + önde sarkan atkı ucu
    addMesh(torso, new THREE.BoxGeometry(0.42, 0.1, 0.31), collarMat, [0, 0.43, 0]);
    addMesh(torso, new THREE.BoxGeometry(0.11, 0.24, 0.04), collarMat, [0.1, 0.28, 0.15]);
    // ARKA DETAY (-Z): Canlı çimen yeşili sırt çantası
    addMesh(torso, new THREE.BoxGeometry(0.34, 0.4, 0.17), mat(0x4caf50, 0.68), [0, 0.15, -0.21]);
    addMesh(torso, new THREE.BoxGeometry(0.26, 0.16, 0.06), mat(0x7cb342, 0.68), [0, 0.05, -0.3]);
    addMesh(torso, new THREE.BoxGeometry(0.3, 0.05, 0.04), collarMat, [0, 0.26, -0.29]); // Çanta tokası
    // Bel kemeri
    addMesh(torso, new THREE.BoxGeometry(0.48, 0.07, 0.28), mat(0x52321b), [0, -0.12, 0]);
    addMesh(torso, new THREE.BoxGeometry(0.1, 0.08, 0.04), mat(0xffcc00, 0.25, 0.6), [0, -0.12, 0.14]); // Ön kemer tokası
    root.add(torso);

    // BAŞ (+Z ÖN YÜZ, -Z ARKA SAÇ)
    const head = new THREE.Group();
    head.position.y = 1.55;
    addMesh(head, new THREE.SphereGeometry(0.22, 18, 16), skinMat, [0, 0, 0]);
    // Kulaklar
    addMesh(head, new THREE.SphereGeometry(0.05, 8, 8), skinMat, [-0.21, -0.01, 0]);
    addMesh(head, new THREE.SphereGeometry(0.05, 8, 8), skinMat, [0.21, -0.01, 0]);
    // Saç (üst ve arka) + arkada küçük topuz/at kuyruğu
    addMesh(head, new THREE.SphereGeometry(0.238, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat, [0, 0.03, -0.02]);
    addMesh(head, new THREE.BoxGeometry(0.42, 0.22, 0.18), hairMat, [0, -0.02, -0.14]);
    addMesh(head, new THREE.SphereGeometry(0.11, 10, 10), hairMat, [0, -0.04, -0.25]); // Arka topuz
    // Canlı mavi şapka & ön siperlik (ön yönü anında gösterir!)
    addMesh(head, new THREE.CylinderGeometry(0.23, 0.24, 0.08, 16), mat(0x1e88e5), [0, 0.17, 0]);
    addMesh(head, new THREE.BoxGeometry(0.26, 0.035, 0.16), mat(0x1565c0), [0, 0.14, 0.22]); // Ön siperlik (+Z)

    // Gözler (beyaz ak + siyah gözbebeği)
    [-0.08, 0.08].forEach((ex) => {
      addMesh(head, new THREE.SphereGeometry(0.04, 10, 10), whiteMat, [ex, 0.02, 0.19]);
      addMesh(head, new THREE.SphereGeometry(0.024, 8, 8), eyeMat, [ex, 0.02, 0.222]);
    });
    // Minik burun ve gülümseme (+Z)
    addMesh(head, new THREE.SphereGeometry(0.026, 8, 8), mat(0xeab596), [0, -0.03, 0.225]);
    addMesh(head, new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), mat(0xa84848), [0, -0.08, 0.2], [0, 0, Math.PI]);
    // Pembe yanaklar
    addMesh(head, new THREE.SphereGeometry(0.034, 8, 8), mat(0xf29494, 0.9), [-0.13, -0.04, 0.175]);
    addMesh(head, new THREE.SphereGeometry(0.034, 8, 8), mat(0xf29494, 0.9), [0.13, -0.04, 0.175]);
    root.add(head);

    // SOL & SAĞ KOL (Omuzdan pivotlu)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.31, 1.24, 0);
    addMesh(leftArm, new THREE.BoxGeometry(0.14, 0.44, 0.15), jacketMat, [0, -0.2, 0]);
    addMesh(leftArm, new THREE.SphereGeometry(0.075, 10, 10), skinMat, [0, -0.44, 0]);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.31, 1.24, 0);
    addMesh(rightArm, new THREE.BoxGeometry(0.14, 0.44, 0.15), jacketMat, [0, -0.2, 0]);
    addMesh(rightArm, new THREE.SphereGeometry(0.075, 10, 10), skinMat, [0, -0.44, 0]);
    root.add(rightArm);

    // SOL & SAĞ BACAK (Öne bakan ayakkabılar + beyaz taban)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.13, 0.64, 0);
    addMesh(leftLeg, new THREE.BoxGeometry(0.16, 0.52, 0.18), pantsMat, [0, -0.26, 0]);
    addMesh(leftLeg, new THREE.BoxGeometry(0.18, 0.11, 0.3), shoeMat, [0, -0.57, 0.06]);
    addMesh(leftLeg, new THREE.BoxGeometry(0.19, 0.03, 0.31), whiteMat, [0, -0.62, 0.06]);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.13, 0.64, 0);
    addMesh(rightLeg, new THREE.BoxGeometry(0.16, 0.52, 0.18), pantsMat, [0, -0.26, 0]);
    addMesh(rightLeg, new THREE.BoxGeometry(0.18, 0.11, 0.3), shoeMat, [0, -0.57, 0.06]);
    addMesh(rightLeg, new THREE.BoxGeometry(0.19, 0.03, 0.31), whiteMat, [0, -0.62, 0.06]);
    root.add(rightLeg);

    return {
      root,
      head,
      torso,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg
    };
  }

  G.models3d = {
    mat,
    addMesh,
    createObject3D,
    createPlant3D,
    createHouse3D,
    createCustomBuilding3D,
    createDecorItem3D,
    applyDecorColor,
    createPineTree3D,
    createBushCluster3D,
    createHuman3D,
    attachOrbitControls,
    spawnBurst3D,
    updateParticles
  };
})(window.YuvaGame);
