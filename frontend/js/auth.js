/* ==========================================================================
   KULLANICI GİRİŞİ, KALICI OTURUM VE ASP.NET CORE IDENTITY API UYUMLU AUTH
   (Yerel localStorage Modu + Opsiyonel Backend JWT API Modu)
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  const USERS_KEY = 'yuva_auth_users_v1';
  const SESSION_KEY = 'yuva_auth_session_v1';
  const JWT_KEY = 'yuva_jwt_token';

  let currentSession = null;
  let apiSyncTimer = null;

  function isSafeApiBase(raw) {
    if (!raw) return false;
    try {
      const parsed = new URL(raw, window.location.origin);
      const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
      return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && isLocal);
    } catch (e) {
      return false;
    }
  }

  function getApiBase() {
    const raw = window.YUVA_API_BASE_URL || localStorage.getItem('yuva_api_base_url') || '';
    const trimmed = String(raw).trim().replace(/\/+$/, '');
    if (!trimmed || !isSafeApiBase(trimmed)) return '';
    return trimmed;
  }

  function normalizeUsernameKey(username) {
    return (username || '')
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/[^a-z0-9çğıöşü_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  }

  function normalizeEmail(email) {
    return (email || '').trim().toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Güvenli şifre özetleme (HTTPS/localhost'ta SHA-256, fallback olarak tuzlu hash)
  async function hashPassword(password) {
    const salted = 'sicak_yuva_salt_v1::' + (password || '');
    try {
      if (window.crypto && window.crypto.subtle) {
        const enc = new TextEncoder().encode(salted);
        const buf = await window.crypto.subtle.digest('SHA-256', enc);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch (e) {
      // Fallback'e geç
    }
    let h = 2166136261;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  function loadLocalUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {
      // Sessiz geç
    }
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.username && parsed.usernameKey) {
        return parsed;
      }
    } catch (e) {
      // Sessiz geç
    }
    return null;
  }

  function saveSession(session) {
    currentSession = session;
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        if (session.token) {
          localStorage.setItem(JWT_KEY, session.token);
        } else {
          localStorage.removeItem(JWT_KEY);
        }
      } else {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(JWT_KEY);
      }
    } catch (e) {
      // Sessiz geç
    }
  }

  function getCurrentUser() {
    if (!currentSession) currentSession = loadSession();
    return currentSession;
  }

  function getToken() {
    const s = getCurrentUser();
    return (s && s.token) || localStorage.getItem(JWT_KEY) || null;
  }

  function getSaveKey(usernameKeyOverride) {
    const key = usernameKeyOverride || (getCurrentUser() && getCurrentUser().usernameKey);
    if (!key) return null;
    return `yuva_save_${key}`;
  }

  function isAuthModalOpen() {
    const modal = document.getElementById('authModal');
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  // ASP.NET Core Identity API veya Yerel Kayıt
  async function register({ username, email, password }) {
    const cleanUser = (username || '').trim();
    const cleanEmail = normalizeEmail(email);
    const cleanPass = password || '';

    if (!cleanUser || !cleanEmail || !cleanPass) {
      return { ok: false, error: 'Lütfen kullanıcı adı, e-posta ve şifre alanlarının tümünü doldur.' };
    }
    if (cleanUser.length < 3) {
      return { ok: false, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Lütfen geçerli bir e-posta adresi gir (ör. ad@ornek.com).' };
    }
    if (cleanPass.length < 8 || !/[a-z]/.test(cleanPass) || !/[A-Z]/.test(cleanPass) || !/\d/.test(cleanPass)) {
      return { ok: false, error: 'Şifre en az 8 karakter olmalı; büyük harf, küçük harf ve rakam içermelidir.' };
    }

    const usernameKey = normalizeUsernameKey(cleanUser);
    if (!usernameKey) {
      return { ok: false, error: 'Kullanıcı adı geçerli harf veya rakam içermelidir.' };
    }

    const apiBase = getApiBase();
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, email: cleanEmail, password: cleanPass })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.message || data.error || 'Kayıt işlemi başarısız oldu.' };
        }
        const session = {
          userId: data.userId || data.id || usernameKey,
          username: data.username || cleanUser,
          usernameKey: normalizeUsernameKey(data.username || cleanUser),
          email: data.email || cleanEmail,
          token: data.token || data.accessToken || null,
          mode: 'api',
          loggedInAt: new Date().toISOString()
        };
        saveSession(session);
        return { ok: true, session };
      } catch (err) {
        return { ok: false, error: 'Sunucuya bağlanılamadı. Lütfen bağlantını kontrol et.' };
      }
    }

    // Yerel Mod (localStorage)
    const users = loadLocalUsers();
    if (users.some((u) => u.usernameKey === usernameKey)) {
      return { ok: false, error: 'Bu kullanıcı adı zaten kayıtlı! Farklı bir kullanıcı adı seç veya giriş yap.' };
    }
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'Bu e-posta adresiyle zaten bir hesap var! Giriş yapmayı dene.' };
    }

    const passwordHash = await hashPassword(cleanPass);
    const newUser = {
      userId: 'usr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      username: cleanUser,
      usernameKey,
      email: cleanEmail,
      passwordHash,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    saveLocalUsers(users);

    const session = {
      userId: newUser.userId,
      username: newUser.username,
      usernameKey: newUser.usernameKey,
      email: newUser.email,
      token: null,
      mode: 'local',
      loggedInAt: new Date().toISOString()
    };
    saveSession(session);
    return { ok: true, session };
  }

  // ASP.NET Core Identity API veya Yerel Giriş
  async function login({ identifier, password }) {
    const cleanId = (identifier || '').trim();
    const cleanPass = password || '';

    if (!cleanId || !cleanPass) {
      return { ok: false, error: 'Lütfen kullanıcı adı/e-posta ve şifre alanlarını doldur.' };
    }

    const apiBase = getApiBase();
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: cleanId,
            username: cleanId,
            email: cleanId,
            password: cleanPass
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.message || data.error || 'Kullanıcı adı veya şifre hatalı!' };
        }
        const uname = data.username || cleanId.split('@')[0];
        const session = {
          userId: data.userId || data.id || normalizeUsernameKey(uname),
          username: uname,
          usernameKey: normalizeUsernameKey(uname),
          email: data.email || (isValidEmail(cleanId) ? normalizeEmail(cleanId) : ''),
          token: data.token || data.accessToken || null,
          mode: 'api',
          loggedInAt: new Date().toISOString()
        };
        saveSession(session);
        return { ok: true, session };
      } catch (err) {
        return { ok: false, error: 'Sunucuya bağlanılamadı. Lütfen bağlantını kontrol et.' };
      }
    }

    // Yerel Mod (localStorage)
    const users = loadLocalUsers();
    const idKey = normalizeUsernameKey(cleanId);
    const idEmail = normalizeEmail(cleanId);
    const found = users.find((u) => u.usernameKey === idKey || u.email === idEmail);

    if (!found) {
      return { ok: false, error: 'Bu kullanıcı adı veya e-posta ile kayıtlı hesap bulunamadı.' };
    }

    const hash = await hashPassword(cleanPass);
    if (found.passwordHash !== hash) {
      return { ok: false, error: 'Şifre hatalı! Lütfen tekrar dene.' };
    }

    const session = {
      userId: found.userId,
      username: found.username,
      usernameKey: found.usernameKey,
      email: found.email,
      token: null,
      mode: 'local',
      loggedInAt: new Date().toISOString()
    };
    saveSession(session);
    return { ok: true, session };
  }

  function logout() {
    // Çıkış yapmadan önce mevcut kullanıcının son durumunu güvenle kaydet
    if (G.save && getCurrentUser()) {
      G.save();
    }
    saveSession(null);
    updateAuthHUD();
    openAuthModal('login');
    if (G.ui && G.ui.toast) {
      G.ui.toast('🚪 Çıkış yapıldı. Başka bir hesapla giriş yapabilir veya yeni hesap açabilirsin.');
    }
  }

  function handleUnauthorizedApiSession() {
    // Yerel kayıtlar korunur; yalnızca süresi dolmuş veya geçersiz API oturumu temizlenir
    saveSession(null);
    updateAuthHUD();
    openAuthModal('login');
    showAuthError('Oturum süreniz doldu veya geçersiz. Lütfen tekrar giriş yapın.');
    if (G.ui && G.ui.toast) {
      G.ui.toast('🔒 Oturum süreniz doldu. Lütfen tekrar giriş yapın.', 'error');
    }
  }

  // Backend API aktifse kullanıcı durumunu Authorization: Bearer <token> ile senkronize et
  function syncStateToApi(stateObj) {
    const apiBase = getApiBase();
    const token = getToken();
    if (!apiBase || !token) return;
    if (apiSyncTimer) clearTimeout(apiSyncTimer);
    apiSyncTimer = setTimeout(async () => {
      try {
        const res = await fetch(`${apiBase}/api/game/state`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            state: stateObj,
            progression: G.exportProgressionPayload ? G.exportProgressionPayload() : null
          })
        });
        if (res.status === 401) {
          handleUnauthorizedApiSession();
          return;
        }
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          if (G.ui && G.ui.toast) {
            G.ui.toast(`⚠️ Bulut kaydı senkronize edilemedi: ${errData.message || errData.error || 'Sunucu hatası.'}`, 'error');
          }
        }
      } catch (e) {
        // Ağ hatasında yerel localStorage yedeği zaten güncel
      }
    }, 600);
  }

  async function fetchStateFromApi() {
    const apiBase = getApiBase();
    const token = getToken();
    if (!apiBase || !token) return null;
    try {
      const res = await fetch(`${apiBase}/api/game/state`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        handleUnauthorizedApiSession();
        return null;
      }
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      return data && data.state ? data.state : data;
    } catch (e) {
      return null;
    }
  }

  // ---- AUTH UI KONTROLÜ ----
  let uiEls = {};

  function showAuthError(msg) {
    if (!uiEls.errorBox) return;
    if (!msg) {
      uiEls.errorBox.textContent = '';
      uiEls.errorBox.classList.add('hidden');
    } else {
      uiEls.errorBox.textContent = '⚠️ ' + msg;
      uiEls.errorBox.classList.remove('hidden');
    }
  }

  function switchAuthTab(mode) {
    showAuthError('');
    const isReg = mode === 'register';
    if (uiEls.tabLogin) uiEls.tabLogin.classList.toggle('active', !isReg);
    if (uiEls.tabRegister) uiEls.tabRegister.classList.toggle('active', isReg);
    if (uiEls.loginForm) uiEls.loginForm.classList.toggle('hidden', isReg);
    if (uiEls.registerForm) uiEls.registerForm.classList.toggle('hidden', !isReg);
    setTimeout(() => {
      const targetInput = isReg ? uiEls.regUsername : uiEls.loginIdentifier;
      if (targetInput) targetInput.focus();
    }, 40);
  }

  function openAuthModal(defaultTab = 'login') {
    if (!uiEls.modal) return;
    switchAuthTab(defaultTab);
    uiEls.modal.classList.remove('hidden');
  }

  function closeAuthModal() {
    if (uiEls.modal) uiEls.modal.classList.add('hidden');
    showAuthError('');
  }

  function updateAuthHUD() {
    const user = getCurrentUser();
    if (uiEls.hudUserBadge && uiEls.hudUsername) {
      if (user) {
        uiEls.hudUsername.textContent = user.username;
        uiEls.hudUserBadge.classList.remove('hidden');
      } else {
        uiEls.hudUserBadge.classList.add('hidden');
      }
    }
    if (uiEls.btnLogout) {
      uiEls.btnLogout.classList.toggle('hidden', !user);
    }
  }

  async function onAuthenticated(session, isNewAccount) {
    // 1. Kullanıcının kendi izole kaydını yükle (API varsa önce API'den çek)
    let remoteState = null;
    if (session.mode === 'api') {
      remoteState = await fetchStateFromApi();
    }
    if (G.loadUserState) {
      G.loadUserState(session.usernameKey, remoteState);
    }
    // 2. Arayüzü ve tüm 3D sahneyi bu kullanıcının verisiyle tazele
    closeAuthModal();
    updateAuthHUD();
    if (G.ui && G.ui.refreshAllModules) {
      G.ui.refreshAllModules();
    }
    if (G.audio && G.audio.correct) G.audio.correct();
    if (G.ui && G.ui.toast) {
      G.ui.toast(
        isNewAccount
          ? `🎉 Hoş geldin ${session.username}! Yeni hesabın oluşturuldu ve oturumun bu cihazda açık kalacak.`
          : `👋 Tekrar hoş geldin ${session.username}! Kaldığın yerden devam ediyorsun.`,
        'success'
      );
    }
  }

  function init() {
    uiEls = {
      modal: document.getElementById('authModal'),
      tabLogin: document.getElementById('authTabLogin'),
      tabRegister: document.getElementById('authTabRegister'),
      loginForm: document.getElementById('authLoginForm'),
      registerForm: document.getElementById('authRegisterForm'),
      loginIdentifier: document.getElementById('authLoginIdentifier'),
      loginPassword: document.getElementById('authLoginPassword'),
      regUsername: document.getElementById('authRegUsername'),
      regEmail: document.getElementById('authRegEmail'),
      regPassword: document.getElementById('authRegPassword'),
      errorBox: document.getElementById('authErrorBox'),
      hudUserBadge: document.getElementById('hudUserBadge'),
      hudUsername: document.getElementById('hudUsername'),
      btnLogout: document.getElementById('btnLogout')
    };

    if (uiEls.tabLogin) uiEls.tabLogin.addEventListener('click', () => switchAuthTab('login'));
    if (uiEls.tabRegister) uiEls.tabRegister.addEventListener('click', () => switchAuthTab('register'));

    if (uiEls.loginForm) {
      uiEls.loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showAuthError('');
        const res = await login({
          identifier: uiEls.loginIdentifier.value,
          password: uiEls.loginPassword.value
        });
        if (!res.ok) {
          if (G.audio && G.audio.wrong) G.audio.wrong();
          showAuthError(res.error);
          return;
        }
        uiEls.loginPassword.value = '';
        await onAuthenticated(res.session, false);
      });
    }

    if (uiEls.registerForm) {
      uiEls.registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showAuthError('');
        const res = await register({
          username: uiEls.regUsername.value,
          email: uiEls.regEmail.value,
          password: uiEls.regPassword.value
        });
        if (!res.ok) {
          if (G.audio && G.audio.wrong) G.audio.wrong();
          showAuthError(res.error);
          return;
        }
        uiEls.regPassword.value = '';
        await onAuthenticated(res.session, true);
      });
    }

    if (uiEls.btnLogout) {
      uiEls.btnLogout.addEventListener('click', () => {
        if (G.audio && G.audio.click) G.audio.click();
        logout();
      });
    }

    // Sayfa ilk açıldığında kalıcı oturum varsa doğrudan devam et, yoksa Giriş ekranını aç!
    const active = getCurrentUser();
    updateAuthHUD();
    if (!active) {
      openAuthModal('login');
    } else if (active.mode === 'api') {
      // API modundaysa güncel bulut kaydını arka planda çek
      fetchStateFromApi().then((remote) => {
        if (remote && G.loadUserState) {
          G.loadUserState(active.usernameKey, remote);
          if (G.ui && G.ui.refreshAllModules) G.ui.refreshAllModules();
        }
      });
    }
  }

  // Başlangıçta mevcut kalıcı oturumu hemen belleğe al
  currentSession = loadSession();

  G.auth = {
    init,
    register,
    login,
    logout,
    getCurrentUser,
    getToken,
    getSaveKey,
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
    updateAuthHUD,
    syncStateToApi,
    fetchStateFromApi
  };
})(window.YuvaGame);
