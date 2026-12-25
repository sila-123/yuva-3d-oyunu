---
name: oyun-api-entegrasyon
description: >-
  frontend/ (mevcut yuva-oyunu/) içindeki Sıcak Yuva 3D istemcisini ASP.NET
  Core Web API ile entegre ederken, auth.js/state.js sözleşmelerini güncellerken
  veya oyun dosyalarını frontend/ klasörüne taşırken kullanılır.
---

# Oyun ve API Entegrasyon Becerisi

Bu beceri, Three.js tabanlı **Sıcak Yuva 3D** istemcisinin (`yuva-oyunu/` -> `frontend/`) ASP.NET Core backend API'si ile güvenli ve kesintisiz biçimde haberleşmesini sağlamak için uygulanır.

## Mevcut İstemci Sözleşmesi (`js/auth.js` & `js/state.js`)

Mevcut oyun istemcisi `window.YuvaGame` ad alanı altında çalışır ve şu API sözleşmesini kullanır:

- **Taban Adres:** `window.YUVA_API_BASE_URL` veya `localStorage.getItem('yuva_api_base_url')`
- **Kayıt:** `POST {apiBase}/api/auth/register` -> `{ username, email, password }`
- **Giriş:** `POST {apiBase}/api/auth/login` -> `{ identifier, username, email, password }`
- **Beklenen Auth Yanıtı:** `{ userId, username, email, token }` (veya `accessToken`)
- **Durum Okuma:** `GET {apiBase}/api/game/state` (`Authorization: Bearer <token>`)
- **Durum Kaydetme:** `PUT {apiBase}/api/game/state` (`Authorization: Bearer <token>`, gövde: `{ state, progression }`)

## Uygulama Adımları

1. **İstemci Dosyalarını Bozmadan Koruma:**
   - `index.html` içindeki yükleme sırasını (`three.min.js`, `audio.js`, `data.js`, `words_en.js`, `auth.js`, `state.js`, `models3d.js`, `world3d.js`, `room.js`, `garden.js`, `town.js`, `shop.js`, `quests.js`, `quiz.js`, `main.js`) ve göreli yolları (`css/...`, `js/...`) bozma.
   - 3D render döngüsünü (`requestAnimationFrame`) asla senkron ağ çağrısıyla bloklama; `syncStateToApi` gibi debounce'lu asenkron akışları koru.
2. **Çevrimdışı / Yerel Yedek Modu:**
   - `apiBase` tanımlı değilse veya ağ isteği başarısız olursa `localStorage` yedek kaydının (`yuva_save_<usernameKey>`) çalışmaya devam etmesini sağla.
   - `401 Unauthorized` alındığında geçersiz oturumu temizleyip kullanıcıyı tekrar giriş modalına (`openAuthModal('login')`) yönlendir.
3. **Veri Şeması Tutarlılığı:**
   - `exportProgressionPayload()` tarafından gönderilen `progressionVersion`, `level`, `cefrTier`, `masteredWords` (`A1`, `A2`, `B1`, `B2`) ve `levelStats` alanlarının backend DTO'su ile birebir uyumlu olmasını sağla.
4. **Mobil & Çoklu Cihaz Uyumluluğu:**
   - Yeni HUD/auth/senkronizasyon bildirimlerinin mobil ekran boyutlarında oynanışı kapatmadığından emin ol.

## Doğrulama

- İstemciyi yerel statik sunucuda aç (`npx serve frontend` veya taşıma öncesi `npx serve yuva-oyunu`) ve tarayıcı konsolunda `0` JS/404 hatası olduğunu doğrula.
- Hem yerel modda (`apiBase` boş) hem API modunda (`YUVA_API_BASE_URL` tanımlı) kayıt, giriş, state kaydetme ve çıkış akışlarını test et.
