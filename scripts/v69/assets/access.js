(() => {
  'use strict';

  const KEY = 'anime-rift:v69:guest';
  let currentIdentity = null;
  let screen = null;

  const store = {
    get() {
      try { return localStorage.getItem(KEY); } catch { return null; }
    },
    set(value) {
      try { localStorage.setItem(KEY, value); return true; } catch { return false; }
    },
  };

  function savedGuest() {
    try {
      const guest = JSON.parse(store.get() || 'null');
      if (guest && typeof guest.id === 'string' && /^guest_[\da-f-]{36}$/.test(guest.id) &&
          typeof guest.name === 'string' && guest.name.length <= 20) return guest;
    } catch { /* A corrupt profile should never block the game. */ }
    return null;
  }

  function guestId() {
    if (crypto.randomUUID) return `guest_${crypto.randomUUID()}`;
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
    return `guest_${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function makeIdentity(guest) {
    return Object.freeze({ id: guest.id, name: guest.name, provider: 'guest', cloudSync: false });
  }

  function publishIdentity(identity) {
    currentIdentity = identity;
    window.dispatchEvent(new CustomEvent('animerift:identity', { detail: identity }));
  }

  function showMessage(message) {
    const target = screen?.querySelector('#ar-v69-notice');
    if (target) {
      target.textContent = message;
      target.hidden = false;
    }
  }

  function enterGuest() {
    const existing = savedGuest();
    const input = screen.querySelector('#ar-v69-nickname');
    const nickname = input.value.trim().replace(/\s+/g, ' ');
    if (nickname.length > 20) {
      showMessage('El apodo debe tener 20 caracteres o menos.');
      input.focus();
      return;
    }

    const guest = {
      id: existing?.id || guestId(),
      name: nickname || existing?.name || 'Rifter',
    };
    store.set(JSON.stringify(guest));
    publishIdentity(makeIdentity(guest));
    screen.hidden = true;
  }

  function showAccess() {
    if (!screen) return;
    screen.hidden = false;
    const existing = savedGuest();
    const input = screen.querySelector('#ar-v69-nickname');
    input.value = existing?.name || '';
    screen.querySelector('#ar-v69-guest-button').textContent =
      existing ? 'Continuar como invitado' : 'Jugar como invitado';
    screen.querySelector('#ar-v69-notice').hidden = true;
    input.focus();
  }

  function initialize() {
    if (document.getElementById('ar-v69-access')) return;
    screen = document.createElement('section');
    screen.id = 'ar-v69-access';
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-label', 'Acceso a Anime Rift');
    screen.innerHTML = `
      <div class="ar-v69-glow ar-v69-glow-a" aria-hidden="true"></div>
      <div class="ar-v69-glow ar-v69-glow-b" aria-hidden="true"></div>
      <div class="ar-v69-shell">
        <div class="ar-v69-intro">
          <div class="ar-v69-eyebrow"><span class="ar-v69-pulse"></span> MULTIVERSO EN LÍNEA · V69</div>
          <div class="ar-v69-logo">ANIME <span>RIFT</span></div>
          <div class="ar-v69-rule"></div>
          <h1>Tu historia empieza aquí.</h1>
          <p>Elige cómo entrar al Rift. Tus combates, tus reglas, tu leyenda.</p>
          <div class="ar-v69-motto"><span>01 / ACCESO</span><span>V69 · NUEVA ERA</span></div>
        </div>
        <div class="ar-v69-panel">
          <span class="ar-v69-kicker">PORTAL DE ACCESO</span>
          <h2>¡Qué bueno verte, Rifter!</h2>
          <p class="ar-v69-copy">Entra a la arena y continúa tu aventura.</p>
          <label for="ar-v69-nickname">Nombre de jugador <span>(opcional)</span></label>
          <input id="ar-v69-nickname" maxlength="20" autocomplete="nickname" placeholder="Tu apodo en el Rift">
          <button class="ar-v69-guest" id="ar-v69-guest-button" type="button">Jugar como invitado</button>
          <div class="ar-v69-separator"><span>O CONECTA TU CUENTA</span></div>
          <button class="ar-v69-google" id="ar-v69-google-button" type="button">
            <span class="ar-v69-google-icon" aria-hidden="true">G</span>
            Continuar con Google
            <span class="ar-v69-soon">PRÓXIMAMENTE</span>
          </button>
          <p id="ar-v69-notice" class="ar-v69-notice" role="status" hidden></p>
          <p class="ar-v69-footnote">El modo invitado guarda tus datos en este dispositivo. La sincronización y Google se activarán con el servicio de cuentas.</p>
        </div>
      </div>
      <div class="ar-v69-footer">ANIME RIFT <span>✦</span> JUEGA A TU MANERA</div>`;
    document.body.appendChild(screen);
    screen.querySelector('#ar-v69-guest-button').addEventListener('click', enterGuest);
    screen.querySelector('#ar-v69-nickname').addEventListener('keydown', event => {
      if (event.key === 'Enter') enterGuest();
    });
    screen.querySelector('#ar-v69-google-button').addEventListener('click', () => {
      showMessage('Google aún no está conectado. Falta configurar Firebase y verificar el inicio de sesión nativo en Android y Windows.');
    });
    showAccess();
  }

  // Expose an identity signal to future multiplayer/profile integrations; guest IDs are NOT tokens.
  window.AnimeRiftV69 = Object.freeze({
    getIdentity: () => currentIdentity,
    showAccess,
    signOut: () => { publishIdentity(null); showAccess(); },
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
