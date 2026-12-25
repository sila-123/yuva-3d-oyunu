/* ==========================================================================
   OYUN VERİLERİ VE ÖZEL SVG İLLÜSTRASYONLAR
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  // 26 Özel SVG Nesne Havuzu (CEFR A1 -> A2 -> B1 -> B2 Seviyeli, TR & EN Destekli)
  const ROOM_OBJECTS = [
    // --- A1 (Level 1-3: Başlangıç) ---
    {
      id: 'elma', cefr: 'A1', name: 'Elma', enName: 'Apple',
      aliases: ['elma', 'kırmızı elma'], enAliases: ['apple', 'red apple'],
      hint: 'Kırmızı, çıtır ve tatlı bir meyve.',
      svg: `<svg viewBox="0 0 64 64"><path d="M32 16c-2-6 3-10 7-10-1 5-4 8-7 10z" fill="#5da657"/><path d="M32 18c-1.5-5-1.5-9 0-12" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M32 19c-9-4-19 3-19 16 0 13 8 23 15 23 2.5 0 3.5-1.2 4-1.2s1.5 1.2 4 1.2c7 0 15-10 15-23 0-13-10-20-19-16z" fill="#e04b4b" stroke="#9e2a2a" stroke-width="2.2"/><ellipse cx="23" cy="31" rx="3.5" ry="6.5" fill="#ff8f8f" opacity="0.65" transform="rotate(-18 23 31)"/></svg>`
    },
    {
      id: 'anahtar', cefr: 'A1', name: 'Anahtar', enName: 'Key',
      aliases: ['anahtar', 'kapı anahtarı'], enAliases: ['key', 'door key'],
      hint: 'Kilitli kapıları ve sandıkları açmaya yarar.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="21" cy="32" r="12" fill="#f2b840" stroke="#9e6a11" stroke-width="2.5"/><circle cx="21" cy="32" r="4.5" fill="#fdf6ec" stroke="#9e6a11" stroke-width="2"/><path d="M33 29h22a3 3 0 0 1 0 6h-4v7h-5v-7h-4v5h-5v-5h-4z" fill="#f2b840" stroke="#9e6a11" stroke-width="2.2" stroke-linejoin="round"/></svg>`
    },
    {
      id: 'kitap', cefr: 'A1', name: 'Kitap', enName: 'Book',
      aliases: ['kitap', 'roman', 'defter'], enAliases: ['book', 'novel', 'notebook'],
      hint: 'Sayfalarını çevirip hikayeler okuduğumuz nesne.',
      svg: `<svg viewBox="0 0 64 64"><rect x="12" y="10" width="38" height="44" rx="5" fill="#4f83b0" stroke="#2c5170" stroke-width="2.5"/><rect x="17" y="10" width="6" height="44" fill="#3b6991"/><rect x="25" y="18" width="19" height="12" rx="2" fill="#fdf6ec"/><line x1="28" y1="22" x2="41" y2="22" stroke="#8a7a6a" stroke-width="2"/><line x1="28" y1="26" x2="38" y2="26" stroke="#8a7a6a" stroke-width="2"/><path d="M16 50h34v4H16z" fill="#fff7e6"/></svg>`
    },
    {
      id: 'kupa', cefr: 'A1', name: 'Kupa', enName: 'Cup',
      aliases: ['kupa', 'fincan', 'bardak'], enAliases: ['cup', 'mug'],
      hint: 'Sıcak çay veya kahve içmek için kulplu bardak.',
      svg: `<svg viewBox="0 0 64 64"><path d="M45 25h5a7 7 0 0 1 0 14h-5" fill="none" stroke="#c96444" stroke-width="4.5" stroke-linecap="round"/><rect x="14" y="20" width="32" height="30" rx="7" fill="#e5805d" stroke="#994227" stroke-width="2.4"/><path d="M23 14c0-3 3-3 3-6M32 14c0-3 3-3 3-6" stroke="#b8a898" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M22 33c3 3 7 3 10 0" stroke="#fff2e6" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`
    },
    {
      id: 'lamba', cefr: 'A1', name: 'Lamba', enName: 'Lamp',
      aliases: ['lamba', 'abajur', 'masa lambası'], enAliases: ['lamp', 'table lamp'],
      hint: 'Akşamları odayı sıcak ışığıyla aydınlatır.',
      svg: `<svg viewBox="0 0 64 64"><polygon points="18,32 46,32 40,12 24,12" fill="#f7c85c" stroke="#a67717" stroke-width="2.4" stroke-linejoin="round"/><rect x="30" y="32" width="4" height="18" fill="#8b5e3c"/><ellipse cx="32" cy="52" rx="13" ry="4.5" fill="#a87349" stroke="#6b4423" stroke-width="2.2"/><circle cx="32" cy="36" r="3" fill="#fff3b0"/></svg>`
    },
    {
      id: 'saat', cefr: 'A1', name: 'Saat', enName: 'Clock',
      aliases: ['saat', 'çalar saat', 'calar saat'], enAliases: ['clock', 'alarm clock'],
      hint: 'Zamanı gösterir, sabahları ziliyle uyandırır.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="17" cy="17" r="7" fill="#e86f5c" stroke="#96392b" stroke-width="2.2"/><circle cx="47" cy="17" r="7" fill="#e86f5c" stroke="#96392b" stroke-width="2.2"/><circle cx="32" cy="35" r="19" fill="#fff8eb" stroke="#c95644" stroke-width="4"/><line x1="32" y1="35" x2="32" y2="23" stroke="#3e2e23" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="35" x2="41" y2="38" stroke="#3e2e23" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="35" r="2.5" fill="#c95644"/></svg>`
    },
    {
      id: 'kalem', cefr: 'A1', name: 'Kalem', enName: 'Pencil',
      aliases: ['kalem', 'kurşun kalem'], enAliases: ['pencil', 'pen'],
      hint: 'Yazı yazmak ve resim çizmek için kullanılır.',
      svg: `<svg viewBox="0 0 64 64"><g transform="rotate(-38 32 32)"><rect x="26" y="10" width="12" height="34" rx="2" fill="#f5c242" stroke="#9c7311" stroke-width="2.2"/><rect x="26" y="10" width="12" height="7" rx="2" fill="#f08c9d" stroke="#9c4857" stroke-width="2"/><polygon points="26,44 38,44 32,56" fill="#f2d5b3" stroke="#9c7311" stroke-width="2"/><polygon points="30,52 34,52 32,56" fill="#3e2e23"/></g></svg>`
    },
    {
      id: 'sapka', cefr: 'A1', name: 'Şapka', enName: 'Hat',
      aliases: ['şapka', 'sapka', 'bere'], enAliases: ['hat', 'cap'],
      hint: 'Güneşten veya soğuktan korunmak için başa takılır.',
      svg: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="43" rx="25" ry="7" fill="#e8c37d" stroke="#997332" stroke-width="2.4"/><path d="M18 42c0-14 6-22 14-22s14 8 14 22z" fill="#f0cf8d" stroke="#997332" stroke-width="2.4"/><path d="M18 38c9 3 19 3 28 0" fill="none" stroke="#d95b43" stroke-width="4.5"/></svg>`
    },

    // --- A2 (Level 4-6: Temel Günlük Ev & Mutfak Eşyaları) ---
    {
      id: 'yastik', cefr: 'A2', name: 'Yastık', enName: 'Pillow',
      aliases: ['yastık', 'yastik', 'minder'], enAliases: ['pillow', 'cushion'],
      hint: 'Koltukta veya yatakta başımızı yasladığımız yumuşak eşya.',
      svg: `<svg viewBox="0 0 64 64"><path d="M13 20c12-4 26-4 38 0 4 8 4 16 0 24-12 4-26 4-38 0-4-8-4-16 0-24z" fill="#f0a6b8" stroke="#a65267" stroke-width="2.5"/><path d="M22 26l20 12M42 26L22 38" stroke="#fff0f4" stroke-width="2" stroke-dasharray="3 3" opacity="0.8"/></svg>`
    },
    {
      id: 'makas', cefr: 'A2', name: 'Makas', enName: 'Scissors',
      aliases: ['makas'], enAliases: ['scissors', 'scissor'],
      hint: 'Kağıt veya kumaş kesmek için iki saplı alet.',
      svg: `<svg viewBox="0 0 64 64"><path d="M24 34L48 12M24 30L48 52" stroke="#9aa5b1" stroke-width="5" stroke-linecap="round"/><circle cx="19" cy="22" r="7" fill="none" stroke="#d95b5b" stroke-width="3.5"/><circle cx="19" cy="42" r="7" fill="none" stroke="#d95b5b" stroke-width="3.5"/><circle cx="31" cy="32" r="2.8" fill="#4b5563"/></svg>`
    },
    {
      id: 'caydanlik', cefr: 'A2', name: 'Çaydanlık', enName: 'Kettle',
      aliases: ['çaydanlık', 'caydanlik', 'demlik'], enAliases: ['kettle', 'teapot'],
      hint: 'İçinde mis gibi sıcak çay demlenir veya su kaynatılır.',
      svg: `<svg viewBox="0 0 64 64"><path d="M46 28h6a6 6 0 0 1 0 12h-6" fill="none" stroke="#4f8f7b" stroke-width="4"/><path d="M18 35L9 27" stroke="#4f8f7b" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="32" cy="37" rx="16" ry="13" fill="#63ab95" stroke="#366959" stroke-width="2.4"/><ellipse cx="32" cy="24" rx="9" ry="3.5" fill="#4f8f7b" stroke="#366959" stroke-width="2"/><circle cx="32" cy="19" r="3" fill="#e8a838"/></svg>`
    },
    {
      id: 'gozluk', cefr: 'A2', name: 'Gözlük', enName: 'Glasses',
      aliases: ['gözlük', 'gozluk'], enAliases: ['glasses', 'eyeglasses'],
      hint: 'Daha net görmek veya güneşten korunmak için takılır.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="20" cy="35" r="11" fill="#bfe6f7" fill-opacity="0.7" stroke="#5c4033" stroke-width="3.2"/><circle cx="44" cy="35" r="11" fill="#bfe6f7" fill-opacity="0.7" stroke="#5c4033" stroke-width="3.2"/><path d="M31 35h2" stroke="#5c4033" stroke-width="3.2"/><path d="M9 34l5-13M55 34l-5-13" stroke="#5c4033" stroke-width="3" stroke-linecap="round"/></svg>`
    },
    {
      id: 'semsiye', cefr: 'A2', name: 'Şemsiye', enName: 'Umbrella',
      aliases: ['şemsiye', 'semsiye'], enAliases: ['umbrella'],
      hint: 'Yağmurlu günlerde ıslanmamak için açılır.',
      svg: `<svg viewBox="0 0 64 64"><path d="M10 34C10 19 20 11 32 11s22 8 22 23c-5-3-10-3-14 0-4-3-12-3-16 0-4-3-9-3-14 0z" fill="#5b8fd9" stroke="#315891" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 32v18a5 5 0 0 1-10 0" fill="none" stroke="#6b4423" stroke-width="3.2" stroke-linecap="round"/><line x1="32" y1="7" x2="32" y2="11" stroke="#315891" stroke-width="3" stroke-linecap="round"/></svg>`
    },
    {
      id: 'mum', cefr: 'A2', name: 'Mum', enName: 'Candle',
      aliases: ['mum'], enAliases: ['candle'],
      hint: 'Üstünde minik bir alevle sıcak koku ve ışık verir.',
      svg: `<svg viewBox="0 0 64 64"><path d="M32 8c5 6 5 12 0 15-5-3-5-9 0-15z" fill="#ff9f2e"/><path d="M32 13c2.5 3.5 2.5 7 0 9-2.5-2-2.5-5.5 0-9z" fill="#fff07c"/><rect x="21" y="24" width="22" height="28" rx="4" fill="#fff4e0" stroke="#c9b18e" stroke-width="2.4"/><path d="M21 30c4 3 8-2 12 2s6 3 10-1v-7H21z" fill="#ffe5b8"/><rect x="16" y="51" width="32" height="5" rx="2.5" fill="#b88456"/></svg>`
    },
    {
      id: 'kurabiye', cefr: 'A2', name: 'Kurabiye', enName: 'Cookie',
      aliases: ['kurabiye', 'bisküvi', 'biskuvi'], enAliases: ['cookie', 'biscuit'],
      hint: 'Çikolata parçacıklı, fırından yeni çıkmış tatlı atıştırmalık.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" fill="#d99b52" stroke="#8f5c24" stroke-width="2.6"/><circle cx="24" cy="25" r="3" fill="#4f2d16"/><circle cx="38" cy="24" r="2.8" fill="#4f2d16"/><circle cx="31" cy="34" r="3.2" fill="#4f2d16"/><circle cx="22" cy="39" r="2.5" fill="#4f2d16"/><circle cx="41" cy="38" r="3" fill="#4f2d16"/></svg>`
    },
    {
      id: 'mektup', cefr: 'A2', name: 'Mektup', enName: 'Letter',
      aliases: ['mektup', 'zarf'], enAliases: ['letter', 'envelope'],
      hint: 'İçinde sevdiklerimize yazılmış sıcak satırlar taşıyan zarf.',
      svg: `<svg viewBox="0 0 64 64"><rect x="10" y="18" width="44" height="28" rx="4" fill="#fff7e6" stroke="#b59467" stroke-width="2.5"/><path d="M12 20l20 15 20-15" fill="none" stroke="#b59467" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="33" r="4.5" fill="#d9534f"/></svg>`
    },

    // --- B1 (Level 7-9: Orta Seviye & Sıfat Tamlamaları) ---
    {
      id: 'wooden_spoon', cefr: 'B1', name: 'Tahta Kaşık', enName: 'Wooden Spoon',
      aliases: ['tahta kaşık', 'tahta kasik', 'kaşık', 'kasik'], enAliases: ['wooden spoon', 'wood spoon'],
      hint: 'Mutfakta çorba ve yemek karıştırmak için kullanılan ahşap gereç.',
      svg: `<svg viewBox="0 0 64 64"><g transform="rotate(35 32 32)"><ellipse cx="32" cy="18" rx="10" ry="13" fill="#d9822b" stroke="#8c4e14" stroke-width="2.4"/><ellipse cx="32" cy="18" rx="6" ry="8" fill="#c26e1d"/><rect x="29" y="30" width="6" height="27" rx="3" fill="#d9822b" stroke="#8c4e14" stroke-width="2.2"/></g></svg>`
    },
    {
      id: 'ceramic_vase', cefr: 'B1', name: 'Seramik Vazo', enName: 'Ceramic Vase',
      aliases: ['seramik vazo', 'vazo'], enAliases: ['ceramic vase', 'vase'],
      hint: 'İçine çiçek konulan, el yapımı parlak seramik süs eşyası.',
      svg: `<svg viewBox="0 0 64 64"><path d="M24 12h16l-3 10c7 5 11 13 9 23-2 7-7 11-14 11s-12-4-14-11c-2-10 2-18 9-23z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/><path d="M20 38c8 4 16 4 24 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><rect x="22" y="10" width="20" height="5" rx="2.5" fill="#0284c7"/></svg>`
    },
    {
      id: 'magnifying_glass', cefr: 'B1', name: 'Büyüteç', enName: 'Magnifying Glass',
      aliases: ['büyüteç', 'buyutec'], enAliases: ['magnifying glass', 'magnifier'],
      hint: 'Küçük yazıları ve ipuçlarını büyük görmek için mercekli araç.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="27" cy="27" r="15" fill="#bae6fd" stroke="#2c3e50" stroke-width="4"/><path d="M20 22a9 9 0 0 1 9-5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><line x1="38" y1="38" x2="54" y2="54" stroke="#d9822b" stroke-width="6.5" stroke-linecap="round"/></svg>`
    },
    {
      id: 'chandelier', cefr: 'B1', name: 'Avize', enName: 'Chandelier',
      aliases: ['avize'], enAliases: ['chandelier'],
      hint: 'Tavana asılan, çok kollu şık aydınlatma armatürü.',
      svg: `<svg viewBox="0 0 64 64"><line x1="32" y1="6" x2="32" y2="28" stroke="#d9822b" stroke-width="3.5"/><path d="M12 34c8 12 32 12 40 0" fill="none" stroke="#d9822b" stroke-width="3.5"/><circle cx="14" cy="28" r="5" fill="#f1c40f"/><circle cx="32" cy="24" r="5.5" fill="#f1c40f"/><circle cx="50" cy="28" r="5" fill="#f1c40f"/><circle cx="32" cy="46" r="4" fill="#bae6fd"/></svg>`
    },
    {
      id: 'kamera', cefr: 'B1', name: 'Kamera', enName: 'Camera',
      aliases: ['kamera', 'fotoğraf makinesi', 'fotograf makinesi'], enAliases: ['camera'],
      hint: 'Güzel anıları fotoğraflayıp saklamak için kullanılır.',
      svg: `<svg viewBox="0 0 64 64"><rect x="10" y="20" width="44" height="30" rx="6" fill="#525b66" stroke="#2c323a" stroke-width="2.5"/><path d="M22 20l4-6h12l4 6z" fill="#525b66" stroke="#2c323a" stroke-width="2.2"/><circle cx="32" cy="35" r="10" fill="#8bc9e8" stroke="#fff" stroke-width="3"/><circle cx="32" cy="35" r="4" fill="#2c323a"/><circle cx="46" cy="27" r="2.5" fill="#f7c85c"/></svg>`
    },
    {
      id: 'saksi', cefr: 'B1', name: 'Saksı', enName: 'Flowerpot',
      aliases: ['saksı', 'saksi', 'çiçek', 'cicek'], enAliases: ['flowerpot', 'flower pot', 'potted plant'],
      hint: 'İçinde yeşil yapraklı ev bitkisi yetişir.',
      svg: `<svg viewBox="0 0 64 64"><path d="M32 34c-10-3-16-12-12-19 7 1 12 7 12 19z" fill="#5da666" stroke="#366e3e" stroke-width="2"/><path d="M32 34c10-3 16-12 12-19-7 1-12 7-12 19z" fill="#70bd79" stroke="#366e3e" stroke-width="2"/><path d="M32 34c0-10-4-19 0-24 4 5 0 14 0 24z" fill="#4f9458"/><polygon points="20,34 44,34 40,54 24,54" fill="#d97248" stroke="#8f4222" stroke-width="2.4" stroke-linejoin="round"/><rect x="18" y="31" width="28" height="6" rx="2.5" fill="#e6845c" stroke="#8f4222" stroke-width="2"/></svg>`
    },

    // --- B2 (Level 10+: İleri / Teknik / Nadir Nesneler) ---
    {
      id: 'hourglass', cefr: 'B2', name: 'Kum Saati', enName: 'Hourglass',
      aliases: ['kum saati', 'kumsaati'], enAliases: ['hourglass', 'sandglass'],
      hint: 'İnce kum tanelerinin akışıyla zamanı ölçen klasik araç.',
      svg: `<svg viewBox="0 0 64 64"><rect x="16" y="8" width="32" height="5" rx="2" fill="#d9822b"/><rect x="16" y="51" width="32" height="5" rx="2" fill="#d9822b"/><path d="M20 13h24L32 32 44 51H20L32 32z" fill="#e0f2fe" stroke="#2c3e50" stroke-width="2.4" stroke-linejoin="round"/><polygon points="24,18 40,18 32,29" fill="#f1c40f"/><polygon points="24,50 40,50 32,40" fill="#f1c40f"/></svg>`
    },
    {
      id: 'thermostat', cefr: 'B2', name: 'Termostat', enName: 'Thermostat',
      aliases: ['termostat'], enAliases: ['thermostat'],
      hint: 'Odanın sıcaklığını ölçüp otomatik sabit tutan akıllı cihaz.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#2c3e50" stroke="#94a3b8" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="#0f172a"/><text x="32" y="37" text-anchor="middle" font-size="14" font-weight="800" fill="#38bdf8">22°</text><path d="M20 44a16 16 0 0 1 24 0" fill="none" stroke="#f97316" stroke-width="3" stroke-linecap="round"/></svg>`
    },
    {
      id: 'barometer', cefr: 'B2', name: 'Barometre', enName: 'Barometer',
      aliases: ['barometre'], enAliases: ['barometer'],
      hint: 'Atmosfer basıncını ölçerek hava durumunu tahmin eden alet.',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="21" fill="#d9822b" stroke="#7c4410" stroke-width="3"/><circle cx="32" cy="34" r="16" fill="#fffbeb"/><line x1="32" y1="34" x2="42" y2="24" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="34" r="3" fill="#2c3e50"/><circle cx="32" cy="10" r="4" fill="none" stroke="#d9822b" stroke-width="3"/></svg>`
    },
    {
      id: 'porcelain', cefr: 'B2', name: 'Porselen', enName: 'Porcelain',
      aliases: ['porselen', 'porselen tabak', 'porselen kase'], enAliases: ['porcelain', 'porcelain bowl'],
      hint: 'İnce beyaz kilden pişirilmiş, mavi desenli zarif sofra eşyası.',
      svg: `<svg viewBox="0 0 64 64"><path d="M12 28h40c0 14-8 22-20 22S12 42 12 28z" fill="#ffffff" stroke="#2c3e50" stroke-width="2.4"/><ellipse cx="32" cy="28" rx="20" ry="5" fill="#f1f5f9" stroke="#2c3e50" stroke-width="2"/><path d="M18 37c6 3 22 3 28 0" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="4 3"/></svg>`
    }
  ];

  // Odadaki 16 önceden tanımlı saklanma noktası (% koordinat)
  const ROOM_SPOTS = [
    { x: 11, y: 30, label: 'Kitaplık üst rafı' },
    { x: 14, y: 49, label: 'Kitaplık orta rafı' },
    { x: 10, y: 69, label: 'Kitaplık altı' },
    { x: 26, y: 47, label: 'Pencere pervazı' },
    { x: 38, y: 46, label: 'Perde yanı' },
    { x: 52, y: 31, label: 'Şömine rafı' },
    { x: 64, y: 32, label: 'Tablo altı' },
    { x: 78, y: 44, label: 'Lambader yanı' },
    { x: 89, y: 54, label: 'Saksı kenarı' },
    { x: 25, y: 68, label: 'Koltuk minderi' },
    { x: 41, y: 74, label: 'Sehpa üstü' },
    { x: 53, y: 84, label: 'Halı ortası' },
    { x: 67, y: 78, label: 'Halı kenarı' },
    { x: 82, y: 73, label: 'Puf üstü' },
    { x: 31, y: 86, label: 'Sehpa altı' },
    { x: 72, y: 58, label: 'Duvar rafı' }
  ];

  // Detaylı 2D Cozy Oturma Odası SVG Arka Planı
  const ROOM_BG_SVG = `
  <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f9ead4"/>
        <stop offset="100%" stop-color="#eed6b6"/>
      </linearGradient>
      <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9935f"/>
        <stop offset="100%" stop-color="#a87242"/>
      </linearGradient>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8ecae6"/>
        <stop offset="100%" stop-color="#d4f1fa"/>
      </linearGradient>
    </defs>

    <!-- Duvar ve Zemin -->
    <rect width="960" height="350" fill="url(#wallGrad)"/>
    <rect y="340" width="960" height="14" fill="#d9ba91"/>
    <rect y="354" width="960" height="186" fill="url(#floorGrad)"/>
    <!-- Parke çizgileri -->
    <g stroke="#966134" stroke-width="1.5" opacity="0.35">
      <line x1="0" y1="395" x2="960" y2="395"/>
      <line x1="0" y1="440" x2="960" y2="440"/>
      <line x1="0" y1="490" x2="960" y2="490"/>
    </g>

    <!-- Pencere & Perdeler -->
    <g transform="translate(215, 58)">
      <rect width="175" height="190" rx="8" fill="url(#skyGrad)" stroke="#8b5e3c" stroke-width="9"/>
      <!-- Dışarıdaki tepeler ve güneş -->
      <circle cx="132" cy="44" r="20" fill="#ffe17d"/>
      <path d="M5 145 Q55 110 110 140 T170 135 L170 185 L5 185 Z" fill="#88c470"/>
      <!-- Pencere çıtaları -->
      <line x1="87" y1="0" x2="87" y2="190" stroke="#8b5e3c" stroke-width="6"/>
      <line x1="0" y1="95" x2="175" y2="95" stroke="#8b5e3c" stroke-width="6"/>
      <!-- Perde çubuğu -->
      <rect x="-26" y="-12" width="227" height="8" rx="4" fill="#6b4423"/>
      <!-- Sol ve sağ perde -->
      <path d="M-20 -4 Q12 95 -8 205 L-26 205 L-26 -4 Z" fill="#d97b66" opacity="0.92"/>
      <path d="M195 -4 Q163 95 183 205 L201 205 L201 -4 Z" fill="#d97b66" opacity="0.92"/>
      <!-- Pervaz -->
      <rect x="-12" y="186" width="199" height="14" rx="4" fill="#a87349"/>
    </g>

    <!-- Kitaplık (Sol) -->
    <g transform="translate(32, 95)">
      <rect width="142" height="275" rx="8" fill="#8c5832" stroke="#5e391d" stroke-width="4"/>
      <rect x="10" y="14" width="122" height="72" fill="#6b4022"/>
      <rect x="10" y="98" width="122" height="74" fill="#6b4022"/>
      <rect x="10" y="184" width="122" height="76" fill="#6b4022"/>
      <!-- Kitaplar -->
      <rect x="18" y="34" width="16" height="52" rx="2" fill="#d96b43"/>
      <rect x="36" y="42" width="14" height="44" rx="2" fill="#5d9b6b"/>
      <rect x="52" y="28" width="18" height="58" rx="2" fill="#4f83b0"/>
      <rect x="74" y="40" width="14" height="46" rx="2" fill="#e8a838"/>
      <rect x="22" y="122" width="15" height="50" rx="2" fill="#b86b8a"/>
      <rect x="40" y="114" width="18" height="58" rx="2" fill="#63ab95"/>
      <rect x="98" y="128" width="22" height="44" rx="2" fill="#d98c43"/>
    </g>

    <!-- Şömine & Tablo (Orta-Sağ) -->
    <g transform="translate(445, 162)">
      <rect width="165" height="194" rx="6" fill="#e3d5c3" stroke="#b8a186" stroke-width="4"/>
      <rect x="-12" y="-10" width="189" height="18" rx="5" fill="#8c5832"/>
      <path d="M35 194 V105 Q82 70 130 105 V194 Z" fill="#45352d"/>
      <!-- Şömine ateşi -->
      <path d="M62 184 Q82 125 102 184 Z" fill="#f27a2e"/>
      <path d="M72 184 Q82 145 92 184 Z" fill="#ffd15c"/>
      <rect x="54" y="180" width="56" height="10" rx="4" fill="#6b4423"/>
    </g>

    <!-- Duvar Tablosu -->
    <g transform="translate(478, 52)">
      <rect width="104" height="78" rx="5" fill="#fff9ee" stroke="#8c5832" stroke-width="6"/>
      <rect x="8" y="8" width="88" height="62" fill="#c7e6f5"/>
      <circle cx="72" cy="24" r="9" fill="#f7c85c"/>
      <path d="M8 70 L34 38 L58 58 L74 44 L96 70 Z" fill="#6ea665"/>
    </g>

    <!-- Sağ Duvar Rafı & Çerçeve -->
    <g transform="translate(650, 125)">
      <rect width="110" height="12" rx="4" fill="#8c5832"/>
      <rect x="18" y="-34" width="28" height="34" rx="4" fill="#e5805d"/>
      <circle cx="80" cy="-16" r="16" fill="#6fb2d2"/>
    </g>

    <!-- Lambader (Sağ) -->
    <g transform="translate(778, 130)">
      <polygon points="8,62 66,62 56,12 18,12" fill="#fbe09c" stroke="#c79538" stroke-width="3"/>
      <rect x="34" y="62" width="6" height="170" fill="#7c4f2b"/>
      <ellipse cx="37" cy="234" rx="24" ry="8" fill="#6b4423"/>
    </g>

    <!-- Büyük Salon Bitkisi (En Sağ) -->
    <g transform="translate(855, 210)">
      <path d="M35 90 C10 55 12 20 35 10 C55 25 58 55 35 90 Z" fill="#5da666"/>
      <path d="M35 90 C0 75 -5 45 14 35 C28 50 35 65 35 90 Z" fill="#70bd79"/>
      <path d="M35 90 C70 75 75 45 56 35 C42 50 35 65 35 90 Z" fill="#4f9458"/>
      <polygon points="15,88 55,88 49,145 21,145" fill="#d97248" stroke="#994424" stroke-width="3"/>
    </g>

    <!-- Sıcak Desenli Halı -->
    <ellipse cx="485" cy="442" rx="275" ry="68" fill="#d97b66" stroke="#b55945" stroke-width="5"/>
    <ellipse cx="485" cy="442" rx="235" ry="52" fill="#f3c98b" opacity="0.85"/>
    <ellipse cx="485" cy="442" rx="185" ry="36" fill="#e69f6b" opacity="0.7"/>

    <!-- Rahat Koltuk (Sol-Orta) -->
    <g transform="translate(155, 285)">
      <rect x="12" y="18" width="166" height="96" rx="22" fill="#5d9b6b" stroke="#3c6e47" stroke-width="4"/>
      <rect x="0" y="64" width="32" height="62" rx="14" fill="#4f8a5c" stroke="#3c6e47" stroke-width="3"/>
      <rect x="158" y="64" width="32" height="62" rx="14" fill="#4f8a5c" stroke="#3c6e47" stroke-width="3"/>
      <rect x="24" y="76" width="142" height="44" rx="14" fill="#6eb07c" stroke="#3c6e47" stroke-width="3"/>
      <rect x="22" y="120" width="12" height="16" rx="3" fill="#6b4423"/>
      <rect x="156" y="120" width="12" height="16" rx="3" fill="#6b4423"/>
    </g>

    <!-- Orta Sehpa -->
    <g transform="translate(362, 376)">
      <rect x="0" y="0" width="175" height="24" rx="8" fill="#a86d3d" stroke="#6b4423" stroke-width="3"/>
      <rect x="16" y="24" width="12" height="46" rx="3" fill="#7c4f2b"/>
      <rect x="147" y="24" width="12" height="46" rx="3" fill="#7c4f2b"/>
      <rect x="16" y="50" width="143" height="8" rx="3" fill="#8c5832"/>
    </g>

    <!-- Sağ Puf -->
    <g transform="translate(742, 372)">
      <ellipse cx="52" cy="40" rx="52" ry="26" fill="#e8a838" stroke="#a67217" stroke-width="3"/>
      <ellipse cx="52" cy="30" rx="48" ry="20" fill="#f5c35b"/>
    </g>
  </svg>`;

  // Bahçe Bitkileri
  const CROPS = {
    havuc: {
      id: 'havuc',
      name: 'Havuç',
      emoji: '🥕',
      seedPrice: 12,
      baseSell: 26,
      growSeconds: 15,
      color: '#eb7a34'
    },
    domates: {
      id: 'domates',
      name: 'Domates',
      emoji: '🍅',
      seedPrice: 18,
      baseSell: 40,
      growSeconds: 20,
      color: '#e04848'
    },
    cilek: {
      id: 'cilek',
      name: 'Çilek',
      emoji: '🍓',
      seedPrice: 25,
      baseSell: 56,
      growSeconds: 26,
      color: '#d94568'
    },
    aycicegi: {
      id: 'aycicegi',
      name: 'Ayçiçeği',
      emoji: '🌻',
      seedPrice: 32,
      baseSell: 74,
      growSeconds: 32,
      color: '#f2b830'
    },
    balkabagi: {
      id: 'balkabagi',
      name: 'Balkabağı',
      emoji: '🎃',
      seedPrice: 45,
      baseSell: 108,
      growSeconds: 42,
      color: '#e07b28'
    }
  };

  function getPlantStageSvg(cropId, stage) {
    if (stage === 0) {
      // Tohum aşaması
      return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="48" rx="18" ry="7" fill="#5e3a1f"/><circle cx="26" cy="44" r="3.5" fill="#e6c387"/><circle cx="34" cy="42" r="3.5" fill="#d9b26f"/><circle cx="39" cy="46" r="3" fill="#e6c387"/></svg>`;
    }
    if (stage === 1) {
      // Filiz aşaması
      return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="52" rx="18" ry="6" fill="#5e3a1f"/><path d="M32 50V30" stroke="#5da657" stroke-width="4" stroke-linecap="round"/><path d="M32 35c-11-2-15-10-10-15 6 0 10 6 10 15z" fill="#74c26d" stroke="#3c7a37" stroke-width="1.8"/><path d="M32 32c11-2 15-10 10-15-6 0-10 6-10 15z" fill="#5da657" stroke="#3c7a37" stroke-width="1.8"/></svg>`;
    }
    // Olgun ürün aşaması
    const c = CROPS[cropId];
    return `<svg viewBox="0 0 64 64">
      <ellipse cx="32" cy="54" rx="20" ry="6" fill="#5e3a1f"/>
      <path d="M32 52V28" stroke="#4d8f48" stroke-width="4"/>
      <path d="M32 42c-13-2-18-11-12-17 7 1 12 8 12 17z" fill="#63b35c"/>
      <path d="M32 42c13-2 18-11 12-17-7 1-12 8-12 17z" fill="#529e4c"/>
      <circle cx="32" cy="24" r="15" fill="${c.color}" stroke="#fff4d6" stroke-width="2.5"/>
      <text x="32" y="31" text-anchor="middle" font-size="20">${c.emoji}</text>
    </svg>`;
  }

  // Kasaba Arsaları & Ev Seviyeleri
  const TOWN_PLOTS = [
    {
      id: 'plot1',
      name: 'Yeşil Vadi Arsası',
      buyPrice: 120,
      desc: 'Güneşli, huzurlu bir vadi kenarı.'
    },
    {
      id: 'plot2',
      name: 'Göl Kenarı Arsası',
      buyPrice: 320,
      desc: 'Sakin göl manzaralı esintili arsa.'
    },
    {
      id: 'plot3',
      name: 'Tepe Başı Arsası',
      buyPrice: 620,
      desc: 'Tüm kasabayı gören görkemli tepe.'
    }
  ];

  const HOUSE_LEVELS = [
    {
      level: 0,
      name: 'Boş Arsa',
      bonusText: 'Ev inşa ederek pasif bonus kazan!',
      goldBonusPct: 0,
      gardenSpeedPct: 0,
      extraHints: 0
    },
    {
      level: 1,
      name: 'Ahşap Kulübe',
      cost: { gold: 100, wood: 5, brick: 0, glass: 0, tile: 0 },
      bonusText: 'Odada +%15 Altın Bonusu',
      goldBonusPct: 15,
      gardenSpeedPct: 0,
      extraHints: 0
    },
    {
      level: 2,
      name: 'Taş Ev',
      cost: { gold: 240, wood: 8, brick: 8, glass: 4, tile: 0 },
      bonusText: 'Odada +%30 Altın & +1 Günlük İpucu',
      goldBonusPct: 30,
      gardenSpeedPct: 10,
      extraHints: 1
    },
    {
      level: 3,
      name: 'Bahçeli Villa',
      cost: { gold: 480, wood: 12, brick: 12, glass: 8, tile: 8 },
      bonusText: 'Odada +%50 Altın, +%20 Hızlı Bahçe & +2 İpucu',
      goldBonusPct: 50,
      gardenSpeedPct: 20,
      extraHints: 2
    }
  ];

  function getHouseSvg(owned, level) {
    const defs = `
      <defs>
        <linearGradient id="amberGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE082"/>
          <stop offset="100%" stop-color="#FFB300"/>
        </linearGradient>
        <linearGradient id="woodWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E59843"/>
          <stop offset="100%" stop-color="#D9822B"/>
        </linearGradient>
        <linearGradient id="anthRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3B5066"/>
          <stop offset="100%" stop-color="#2C3E50"/>
        </linearGradient>
        <linearGradient id="offWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#ECF0F3"/>
        </linearGradient>
        <filter id="winGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#FFB300" flood-opacity="0.85"/>
        </filter>
      </defs>`;

    if (!owned) {
      return `<svg viewBox="0 0 200 150">${defs}
        <ellipse cx="100" cy="118" rx="64" ry="12" fill="rgba(44,62,80,0.18)"/>
        <rect x="40" y="96" width="120" height="22" rx="6" fill="#4CAF50" stroke="#388E3C" stroke-width="2"/>
        <rect x="68" y="54" width="64" height="26" rx="5" fill="url(#offWall)" stroke="#2C3E50" stroke-width="3"/>
        <rect x="97" y="80" width="6" height="28" fill="#D9822B"/>
        <text x="100" y="71" text-anchor="middle" font-size="11" font-weight="800" fill="#2C3E50">SATILIK</text>
      </svg>`;
    }
    if (level === 0) {
      return `<svg viewBox="0 0 200 150">${defs}
        <ellipse cx="100" cy="120" rx="68" ry="12" fill="rgba(44,62,80,0.2)"/>
        <rect x="36" y="94" width="128" height="24" rx="6" fill="url(#woodWarm)" stroke="#2C3E50" stroke-width="2.5"/>
        <text x="100" y="78" text-anchor="middle" font-size="13" font-weight="800" fill="#2C3E50">İnşaata Hazır!</text>
      </svg>`;
    }
    if (level === 1) {
      return `<svg viewBox="0 0 200 150">${defs}
        <ellipse cx="100" cy="128" rx="60" ry="10" fill="rgba(44,62,80,0.22)"/>
        <rect x="52" y="64" width="96" height="62" rx="5" fill="url(#woodWarm)" stroke="#2C3E50" stroke-width="3"/>
        <polygon points="40,68 100,24 160,68" fill="url(#anthRoof)" stroke="#1E2B38" stroke-width="3" stroke-linejoin="round"/>
        <rect x="86" y="86" width="28" height="40" rx="3" fill="#2C3E50"/>
        <rect x="62" y="78" width="18" height="18" rx="3" fill="url(#amberGlow)" stroke="#2C3E50" stroke-width="2" filter="url(#winGlow)"/>
        <rect x="120" y="78" width="18" height="18" rx="3" fill="url(#amberGlow)" stroke="#2C3E50" stroke-width="2" filter="url(#winGlow)"/>
      </svg>`;
    }
    if (level === 2) {
      return `<svg viewBox="0 0 200 150">${defs}
        <ellipse cx="100" cy="130" rx="66" ry="11" fill="rgba(44,62,80,0.22)"/>
        <rect x="132" y="24" width="16" height="32" fill="#2C3E50" stroke="#1E2B38" stroke-width="2.5"/>
        <rect x="44" y="56" width="112" height="72" rx="6" fill="url(#offWall)" stroke="#2C3E50" stroke-width="3"/>
        <polygon points="32,60 100,16 168,60" fill="url(#anthRoof)" stroke="#1E2B38" stroke-width="3" stroke-linejoin="round"/>
        <rect x="84" y="84" width="32" height="44" rx="14" fill="url(#woodWarm)" stroke="#2C3E50" stroke-width="2.5"/>
        <rect x="54" y="72" width="22" height="22" rx="4" fill="url(#amberGlow)" stroke="#2C3E50" stroke-width="2.5" filter="url(#winGlow)"/>
        <rect x="124" y="72" width="22" height="22" rx="4" fill="url(#amberGlow)" stroke="#2C3E50" stroke-width="2.5" filter="url(#winGlow)"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 200 150">${defs}
      <ellipse cx="100" cy="131" rx="82" ry="12" fill="rgba(44,62,80,0.24)"/>
      <rect x="142" y="18" width="16" height="34" fill="#2C3E50" stroke="#1E2B38" stroke-width="2"/>
      <rect x="28" y="64" width="144" height="64" rx="6" fill="url(#offWall)" stroke="#2C3E50" stroke-width="3"/>
      <rect x="52" y="34" width="96" height="38" rx="4" fill="url(#offWall)" stroke="#2C3E50" stroke-width="2.5"/>
      <polygon points="18,68 100,14 182,68" fill="url(#anthRoof)" stroke="#1E2B38" stroke-width="3" stroke-linejoin="round"/>
      <rect x="85" y="84" width="30" height="44" rx="15" fill="url(#woodWarm)" stroke="#2C3E50" stroke-width="2.5"/>
      <rect x="40" y="80" width="26" height="24" rx="4" fill="url(#amberGlow)" stroke="#2C3E50" stroke-width="2.2" filter="url(#winGlow)"/>
      <rect x="134" y="80" width="26" height="24" rx="4" fill="url(#amberGlow)" stroke="#2C3E50" stroke-width="2.2" filter="url(#winGlow)"/>
      <circle cx="24" cy="122" r="12" fill="#4CAF50" stroke="#2E7D32" stroke-width="1.5"/>
      <circle cx="176" cy="122" r="12" fill="#7CB342" stroke="#558B2F" stroke-width="1.5"/>
      <circle cx="24" cy="118" r="3.2" fill="#FFB300"/>
      <circle cx="176" cy="118" r="3.2" fill="#FFB300"/>
    </svg>`;
  }

  // Çarşı & Market Ürünleri
  const GROCERY_ITEMS = [
    { id: 'ekmek', name: 'Taze Ekmek', emoji: '🥖', price: 12, desc: 'Fırından yeni çıkmış sıcacık ekmek.' },
    { id: 'sut', name: 'Köy Sütü', emoji: '🥛', price: 15, desc: 'Günlük taze çiftlik sütü.' },
    { id: 'elma_mkt', name: 'Kırmızı Elma', emoji: '🍎', price: 10, desc: 'Bahçeden toplanmış tatlı elmalar.' },
    { id: 'peynir', name: 'Beyaz Peynir', emoji: '🧀', price: 22, desc: 'Kahvaltıların vazgeçilmez lezzeti.' },
    { id: 'yumurta', name: 'Gezen Yumurta', emoji: '🥚', price: 16, desc: 'Doğal köy yumurtası.' },
    { id: 'bal', name: 'Çiçek Balı', emoji: '🍯', price: 28, desc: 'Mis kokulu yayla balı.' },
    { id: 'kahve', name: 'Türk Kahvesi', emoji: '☕', price: 25, desc: 'Kırk yıl hatırlı taze çekilmiş kahve.' },
    { id: 'zeytin', name: 'Siyah Zeytin', emoji: '🫒', price: 18, desc: 'Ege bahçelerinden doğal zeytin.' }
  ];

  const BUILD_MATERIALS = [
    { id: 'wood', name: 'Odun', emoji: '🪵', price: 22, desc: 'Kulübe ve ev iskeleti için sağlam kereste.' },
    { id: 'brick', name: 'Tuğla', emoji: '🧱', price: 30, desc: 'Taş ev duvarları için pişmiş tuğla.' },
    { id: 'glass', name: 'Cam', emoji: '🪟', price: 38, desc: 'Aydınlık pencereler için berrak cam.' },
    { id: 'tile', name: 'Çatı Kiremidi', emoji: '🏠', price: 45, desc: 'Villa çatıları için kırmızı kiremit.' }
  ];

  // Tatlı Bilgi Yarışması Soruları (3 şıklı)
  const QUIZ_QUESTIONS = [
    { q: 'Güneş sistemimizde "Kızıl Gezegen" olarak bilinen gezegen hangisidir?', opts: ['Venüs', 'Mars', 'Jüpiter'], ans: 1 },
    { q: 'Bir yılda kaç hafta vardır?', opts: ['48', '52', '56'], ans: 1 },
    { q: 'Arılar bal yapmak için çiçeklerden ne toplar?', opts: ['Nektar', 'Çiy', 'Yaprak'], ans: 0 },
    { q: 'Hangisi bir kök sebzedir?', opts: ['Domates', 'Havuç', 'Çilek'], ans: 1 },
    { q: 'Mavi ve sarı renkleri karıştırırsak hangi renk oluşur?', opts: ['Mor', 'Turuncu', 'Yeşil'], ans: 2 },
    { q: 'Türkiye’nin en yüksek dağı hangisidir?', opts: ['Erciyes', 'Ağrı Dağı', 'Uludağ'], ans: 1 },
    { q: 'Gökkuşağında toplam kaç ana renk bulunur?', opts: ['5', '7', '9'], ans: 1 },
    { q: 'Hangi hayvan kış uykusuna yatar?', opts: ['Ayı', 'At', 'Martı'], ans: 0 },
    { q: 'Suyun donma sıcaklığı normal şartlarda kaç derecedir?', opts: ['0 °C', '10 °C', '-10 °C'], ans: 0 },
    { q: 'Aşağıdakilerden hangisi bir nota adı değildir?', opts: ['Sol', 'Re', 'Tuz'], ans: 2 },
    { q: 'Dünya’nın uydusunun adı nedir?', opts: ['Ay', 'Güneş', 'Kutup Yıldızı'], ans: 0 },
    { q: 'Bir saatin çeyreği kaç dakikadır?', opts: ['10 dakika', '15 dakika', '20 dakika'], ans: 1 },
    { q: 'Ayçiçeği gün boyunca yüzünü neye doğru döner?', opts: ['Rüzgara', 'Güneşe', 'Kuzeye'], ans: 1 },
    { q: 'Kağıt hammaddesi ağırlıklı olarak nereden elde edilir?', opts: ['Ağaçtan', 'Kumdan', 'Demirden'], ans: 0 },
    { q: 'Hangi mevsimde yapraklar sararıp dökülür?', opts: ['İlkbahar', 'Yaz', 'Sonbahar'], ans: 2 },
    { q: 'Bir üçgenin iç açıları toplamı kaç derecedir?', opts: ['90°', '180°', '360°'], ans: 1 },
    { q: 'Mona Lisa tablosu hangi ünlü ressama aittir?', opts: ['Leonardo da Vinci', 'Van Gogh', 'Picasso'], ans: 0 },
    { q: 'Hangisi uçamayan ama çok iyi yüzen bir kuştur?', opts: ['Kartal', 'Penguen', 'Kırlangıç'], ans: 1 }
  ];

  // Bütçeye Göre 4 Büyük Ölçekli Yapı Türü (İçine girilebilir & dekore edilebilir)
  const BUILDING_TYPES = {
    villa: {
      id: 'villa',
      name: 'Büyük Modern Villa',
      emoji: '🏡',
      tierLabel: 'Düşük-Orta Bütçe',
      cost: { gold: 100, wood: 4, brick: 0, glass: 0, tile: 0 },
      dailyIncome: 30,
      goldBonusPct: 15,
      extraHints: 0,
      desc: 'Ferah salonlu, geniş pencereli modern villa.'
    },
    hotel: {
      id: 'hotel',
      name: 'Butik Otel',
      emoji: '🏨',
      tierLabel: 'Orta Bütçe',
      cost: { gold: 220, wood: 6, brick: 4, glass: 0, tile: 0 },
      dailyIncome: 75,
      goldBonusPct: 20,
      extraHints: 1,
      desc: 'Resepsiyonlu & misafir odalı, günlük kira geliri sağlar.'
    },
    hospital: {
      id: 'hospital',
      name: 'Şehir Hastanesi',
      emoji: '🏥',
      tierLabel: 'Yüksek Bütçe',
      cost: { gold: 380, wood: 6, brick: 8, glass: 4, tile: 0 },
      dailyIncome: 135,
      goldBonusPct: 25,
      extraHints: 2,
      desc: 'Poliklinik & hasta odalı, yüksek gelir ve sağlık bonusu.'
    },
    mall: {
      id: 'mall',
      name: 'Alışveriş Merkezi (AVM)',
      emoji: '🏬',
      tierLabel: 'Çok Yüksek Bütçe',
      cost: { gold: 560, wood: 8, brick: 10, glass: 8, tile: 6 },
      dailyIncome: 240,
      goldBonusPct: 40,
      extraHints: 2,
      desc: 'Mağaza reyonlu & yürüyen merdivenli en yüksek pasif kazanç!'
    }
  };

  // Yapı Geliştirme Sihirbazı Tasarım Tercihleri
  const BUILDING_OPTIONS = {
    windows: [
      { id: 'panoramic', label: '🪟 Boydan Boya Panoramik Cam' },
      { id: 'arched', label: '🏛️ Kemerli Klasik Pencere' },
      { id: 'anthracite', label: '⬛ Modern Antrasit Çerçeveli' }
    ],
    doors: [
      { id: 'wood_double', label: '🚪 Çift Kanatlı Ahşap Kapı' },
      { id: 'glass_sliding', label: '✨ Otomatik Cam Sürgülü Kapı' },
      { id: 'arched_luxury', label: '👑 Kemerli Lüks Giriş' }
    ],
    plans: [
      { id: 'open', label: '🛋️ Geniş Açık Salon Planı' },
      { id: 'corridor', label: '🚪 Çok Odalı Koridorlu Plan' },
      { id: 'courtyard', label: '🌿 Orta Avlulu Plan' }
    ]
  };

  // Serbest İç Dekorasyon Kataloğu (Ücretli 11 Yerleştirilebilir 3D Eşya)
  const DECOR_CATALOG = [
    { id: 'plant', name: 'Saksı Bitkisi', emoji: '🪴', price: 25 },
    { id: 'lamp', name: 'Lambader', emoji: '💡', price: 45 },
    { id: 'armchair', name: 'Tekli Berjer', emoji: '🪑', price: 60 },
    { id: 'bookshelf', name: 'Kitaplık', emoji: '📚', price: 90 },
    { id: 'dining_table', name: 'Yemek Masası', emoji: '🍽️', price: 95 },
    { id: 'chandelier', name: 'Avize', emoji: '✨', price: 110 },
    { id: 'bed', name: 'Yatak', emoji: '🛏️', price: 120 },
    { id: 'shop_rack', name: 'Mağaza Rafı', emoji: '🛍️', price: 130 },
    { id: 'hospital_bed', name: 'Hastane Yatağı', emoji: '🏥', price: 140 },
    { id: 'l_sofa', name: 'L-Koltuk', emoji: '🛋️', price: 150 },
    { id: 'reception', name: 'Resepsiyon', emoji: '🛎️', price: 160 }
  ];

  // Paraya Göre Eşya Boya / Kumaş Renk Paleti (Standart Ücretsiz, Özel Renkler +15..+40 Altın)
  const DECOR_COLORS = [
    { id: 'default', name: 'Standart', hex: null, css: 'linear-gradient(135deg,#cbd5e1,#94a3b8)', extraPrice: 0 },
    { id: 'pastel_pink', name: 'Pastel Pembe', hex: 0xf472b6, css: '#f472b6', extraPrice: 15 },
    { id: 'emerald', name: 'Zümrüt Yeşili', hex: 0x10b981, css: '#10b981', extraPrice: 20 },
    { id: 'anthracite', name: 'Antrasit Siyah', hex: 0x1e293b, css: '#1e293b', extraPrice: 20 },
    { id: 'royal_blue', name: 'Kraliyet Mavisi', hex: 0x1d4ed8, css: '#1d4ed8', extraPrice: 25 },
    { id: 'burgundy', name: 'Bordo', hex: 0x881337, css: '#881337', extraPrice: 25 },
    { id: 'marble_white', name: 'Mermer Beyazı', hex: 0xf8fafc, css: '#f8fafc', extraPrice: 30 },
    { id: 'gold', name: 'Altın Sarısı', hex: 0xf59e0b, css: '#f59e0b', extraPrice: 40 }
  ];

  G.data = {
    ROOM_OBJECTS,
    ROOM_SPOTS,
    ROOM_BG_SVG,
    CROPS,
    getPlantStageSvg,
    TOWN_PLOTS,
    HOUSE_LEVELS,
    BUILDING_TYPES,
    BUILDING_OPTIONS,
    DECOR_CATALOG,
    DECOR_COLORS,
    getHouseSvg,
    GROCERY_ITEMS,
    BUILD_MATERIALS,
    QUIZ_QUESTIONS
  };
})(window.YuvaGame);
