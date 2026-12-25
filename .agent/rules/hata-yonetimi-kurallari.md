---
description: Backend global exception handling, yapılandırılmış loglama ve frontend API hata/çevrimdışı yedek yönetimi kuralları.
---

# Hata Yönetimi Kuralları

1. **Global Exception Handling (Backend):**
   - Controller aksiyonlarının içine tekrarlı `try-catch` blokları yazılmaz; tüm beklenmeyen istisnalar merkezi bir Global Exception Handling middleware (`IExceptionHandler` veya custom middleware) tarafından yakalanır.
   - Hata yanıtları standartlaştırılmış formatta (`ProblemDetails` / tutarlı `{ error, message, traceId }`) döndürülür.
   - Production ortamında stack trace, SQL sorgusu veya iç sınıf adları istemciye kesinlikle sızdırılmaz.
2. **Yapılandırılmış Loglama ve Domain Hataları:**
   - İş kuralı ihlalleri ve beklenen durumlar (örneğin `400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `409 Conflict`) anlamlı Domain/Application istisnaları veya `Result` deseniyle ayrıştırılır.
   - Hatalar `ILogger<T>` üzerinden yapılandırılmış biçimde loglanır; parola, JWT token veya kişisel hassas veri loglara yazılmaz.
3. **Frontend Hata Yönetimi ve Çevrimdışı Dayanıklılık:**
   - `js/auth.js` ve API istemci çağrıları `res.ok` kontrolü yapmalı, JSON ayrıştırma hatalarını (`res.json().catch(...)`) güvenli şekilde yakalamalıdır.
   - Ağ hatası veya sunucuya ulaşılamama durumunda oyuncunun yerel `localStorage` kaydı bozulmamalı ve kullanıcıya Türkçe, anlaşılır bir uyarı (`toast` / `authErrorBox`) gösterilmelidir.
   - `401 Unauthorized` durumunda süresi dolmuş token temizlenip kullanıcı giriş ekranına yönlendirilmelidir.
