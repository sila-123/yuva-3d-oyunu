---
description: frontend/ içindeki Sıcak Yuva 3D oyunu için UI bütünlüğü, mobil uyumluluk, dokunmatik kontroller ve responsive tasarım kuralları.
---

# UI ve Responsive Tasarım Kuralları

1. **Mevcut 3D Oyun Deneyimini Koruma:**
   - `frontend/` (mevcut `yuva-oyunu/`) içindeki tam ekran 3D dünya (`100vw x 100vh`), HUD yerleşimi, modallar (Kelime Tahmini, Çarşı, Görevler, Dekorasyon, Yapı Sihirbazı, Seviye/CEFR, Auth) ve Three.js sahne akışı bozulmamalıdır.
   - `index.html` içindeki `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` etiketi korunmalı ve mobil cihazlarda yatay taşma (`overflow-x`) engellenmelidir.
2. **Mobil ve Dokunmatik Uyumluluk:**
   - Masaüstündeki `WASD` / `Space` / `Shift` / `E` / `V` / `R` kontrollerine ek olarak dokunmatik ekranlarda (`pointer: coarse` veya küçük ekranlarda) sanal joystick ve dokunmatik aksiyon butonları (Etkileşim, Zıpla, Kamera) ile oynanabilirlik sağlanmalıdır.
   - Tüm etkileşimli butonlar ve HUD kontrolleri mobil görünümde en az `44x44px` dokunma hedefi sunmalıdır.
   - `touch-action: none` ve `pointerdown/pointermove/pointerup` kamera sürükleme olayları dokunmatik kaydırma ile çakışmayacak şekilde yönetilmelidir.
3. **Responsive Kırılım Noktaları ve WebGL Performansı:**
   - `css/style.css` içindeki mevcut `@media (max-width: 820px)` ve `@media (max-width: 720px)` kuralları korunarak `<= 480px` mobil ekranlar için üst HUD barı, hızlı ışınlanma menüsü ve modalların ekran dışına taşmaması sağlanmalıdır.
   - Three.js renderer yeniden boyutlandırma (`resize`) olayına duyarlı olmalı ve mobil GPU yükünü sınırlamak için `Math.min(window.devicePixelRatio || 1, 2)` kullanmalıdır.
4. **Erişilebilirlik ve Türkçe Metin Tutarlılığı:**
   - Modallarda `role="dialog"`, `aria-modal="true"`, `aria-label` özellikleri korunmalıdır.
   - Varsayılan arayüz metinleri doğal Türkçe ile uyumlu olmalı, `🌐 TR / EN` dil değiştirme modu bozulmamalıdır.
