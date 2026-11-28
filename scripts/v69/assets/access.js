(() => {
  'use strict';

  const KEY = 'anime-rift:v69:guest';
  let currentIdentity = null;
  let screen = null;

  const store = {
    get() { try { return localStorage.getItem(KEY); } catch { return null; } },
    set(value) { try { localStorage.setItem(KEY, value); return true; } catch { return false; } },
  };

  function savedGuest() {
    try {
      const guest = JSON.parse(store.get() || 'null');
      if (guest && typeof guest.id === 'string' && /^guest_[\da-f-]{36}$/.test(guest.id) &&
          typeof guest.name === 'string' && guest.name.length <= 20) {
        // Preserve old guest progress/ID, but remove the previous generic default name.
        if (guest.name === 'Rifter') guest.name = 'Jugador';
        return guest;
      }
    } catch { /* Invalid local data must not prevent starting the game. */ }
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

  function publishIdentity(identity) {
    currentIdentity = identity;
    window.dispatchEvent(new CustomEvent('animerift:identity', { detail: identity }));
  }

  function message(text) {
    const target = screen?.querySelector('#ar-v69-notice');
    if (!target) return;
    target.textContent = text;
    target.hidden = !text;
  }

  function acceptIdentity(profile) {
    if (!profile?.id) throw new Error('La sesión no tiene un identificador válido.');
    const provider = profile.provider === 'password' ? 'password' : 'google';
    publishIdentity(Object.freeze({
      id: provider + '_' + profile.id,
      name: profile.name || 'Jugador',
      provider,
      cloudSync: true,
    }));
    if (screen) screen.hidden = true;
  }

  function enterGuest() {
    const previous = savedGuest();
    const input = screen.querySelector('#ar-v69-nickname');
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (name.length > 20) {
      message('El nombre puede tener máximo 20 caracteres.');
      input.focus();
      return;
    }
    const guest = { id: previous?.id || guestId(), name: name || previous?.name || 'Jugador' };
    store.set(JSON.stringify(guest));
    void window.AnimeRiftGoogleNative?.signOut?.().catch(() => {});
    publishIdentity(Object.freeze({ ...guest, provider: 'guest', cloudSync: false }));
    screen.hidden = true;
  }

  function showAccess() {
    if (!screen) return;
    const previous = savedGuest();
    screen.hidden = false;
    screen.querySelector('#ar-v69-nickname').value = previous?.name || '';
    screen.querySelector('#ar-v69-guest-text').textContent =
      previous ? 'CONTINUAR PARTIDA LOCAL' : 'ENTRAR SIN CUENTA';
    message('');
    screen.querySelector('#ar-v69-nickname').focus();
  }

  let googlePending = false;
  async function showGoogleSetup() {
    const bridge = window.AnimeRiftGoogleNative;
    if (!bridge) {
      message('Google aún necesita configurarse en Windows. En Android usa la nueva compilación con Firebase.');
      return;
    }
    if (googlePending) return;
    googlePending = true;
    const button = screen.querySelector('#ar-v69-google-button');
    button.disabled = true;
    message('Abriendo tu cuenta de Google...');
    try {
      const profile = await bridge.signIn();
      if (!profile || !profile.id) throw new Error('No se recibió una cuenta válida.');
      acceptIdentity(profile);
    } catch (error) {
      const detail = String(error?.message || error || '');
      const code = String(error?.code || '').replace(/[^a-zA-Z0-9_/-]/g, '').slice(0, 40);
      const diagnostic = code ? ' [' + code + ']' :
        /(?:^|\D)(10|12500|12501)(?:\D|$)/.test(detail) ? ' [Google 10/125xx]' : '';
      const canceled = /cancel|cancelad|dismiss/i.test(detail);
      if (canceled) {
        message('Inicio de sesión cancelado.');
      } else if (/network|conexión|connection|unreachable|timeout/i.test(detail)) {
        message('No hay conexión con Google' + diagnostic + '. Revisa el internet y vuelve a intentar.');
      } else if (/no credentials|no credential|no account/i.test(detail)) {
        message('Google no encontró una cuenta disponible' + diagnostic + '. Revisa las cuentas de tu celular.');
      } else {
        const safeDetail = detail
          .replace(/https?:\/\/\S+/gi, '[enlace]')
          .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[correo]')
          .replace(/[^a-zA-Z0-9ÁÉÍÓÚÜÑáéíóúüñ .:_/-]/g, ' ')
          .replace(/\s+/g, ' ').trim().slice(0, 100);
        message('Error de Google' + diagnostic + (safeDetail ? ': ' + safeDetail : '') + '. Envíame una captura.');
      }
    } finally {
      googlePending = false;
      button.disabled = false;
    }
  }

  function initialize() {
    if (document.getElementById('ar-v69-access')) return;
    screen = document.createElement('section');
    screen.id = 'ar-v69-access';
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-label', 'Anime Rift: acceso al juego');
    screen.innerHTML = `
      <div class="ar-v69-background-strokes" aria-hidden="true"></div>
      <main class="ar-v69-frame">
        <section class="ar-v69-hero" aria-label="Anime Rift">
          <div class="ar-v69-topline">
            <span class="ar-v69-mark">AR<span class="ar-v69-mark-cut">//</span>69</span>
            <span class="ar-v69-top-descriptor">ARCHIVO DIMENSIONAL <b>·</b> ACCESO</span>
          </div>
          <div class="ar-v69-portal" aria-hidden="true">
            <span class="ar-v69-ring ar-v69-ring-one"></span>
            <span class="ar-v69-ring ar-v69-ring-two"></span>
            <span class="ar-v69-ring ar-v69-ring-three"></span>
            <span class="ar-v69-crosshair ar-v69-crosshair-one">+</span>
            <span class="ar-v69-crosshair ar-v69-crosshair-two">+</span>
          </div>
          <img class="ar-v69-kaien" src="v69/kaien.png" alt="" aria-hidden="true">
          <div class="ar-v69-hero-type">
            <span class="ar-v69-edition">EDICIÓN 069 <span>✦</span> NUEVA GRIETA</span>
            <div class="ar-v69-logo"><span>ANIME</span><span>RIFT</span></div>
            <p class="ar-v69-tagline">ROMPE EL LÍMITE<span>.</span></p>
          </div>
          <div class="ar-v69-hero-bottom"><span>◈ KAIEN / EL ORIGEN</span><span>DIMENSIÓN 001 — ∞</span></div>
        </section>

        <section class="ar-v69-entry" aria-label="Seleccionar acceso">
          <div class="ar-v69-entry-header">
            <span class="ar-v69-barcode" aria-hidden="true"></span>
            <span>ANIME RIFT <b>/</b> V69</span>
            <span class="ar-v69-latest">ACCESO</span>
          </div>

          <div class="ar-v69-panel-content">
            <div class="ar-v69-section-index"><span>01</span> / IDENTIDAD</div>
            <h1>ABRE LA<br><em>GRIETA.</em></h1>
            <p class="ar-v69-subtitle">Elige cómo vas a entrar.</p>

            <label for="ar-v69-nickname">NOMBRE DE JUGADOR <span>· OPCIONAL</span></label>
            <div class="ar-v69-input-border">
              <span class="ar-v69-input-symbol" aria-hidden="true">&gt;</span>
              <input id="ar-v69-nickname" maxlength="20" autocomplete="nickname" placeholder="Escribe tu nombre">
            </div>

            <button class="ar-v69-guest" id="ar-v69-guest-button" type="button">
              <span class="ar-v69-button-index">01</span>
              <span id="ar-v69-guest-text">ENTRAR SIN CUENTA</span>
              <span class="ar-v69-arrow" aria-hidden="true">↗</span>
            </button>

            <div class="ar-v69-divider"><span>O VINCULA TU CUENTA</span></div>

            <button class="ar-v69-google" id="ar-v69-google-button" type="button" aria-describedby="ar-v69-cloud-note">
              <span class="ar-v69-g-icon" aria-hidden="true">G</span>
              <span>ENTRAR CON GOOGLE</span>
              <span class="ar-v69-google-lock" aria-label="Requiere configuración">◇</span>
            </button>

            <p id="ar-v69-notice" role="status" class="ar-v69-notice" hidden></p>
            <p id="ar-v69-cloud-note" class="ar-v69-cloud-note">Sin cuenta: guardado local. Cuenta conectada: perfil y partidas en nube con Firebase.</p>
          </div>
          <div class="ar-v69-entry-footer"><span>PC + ANDROID</span><span>VERSIÓN DE PRUEBA</span></div>
        </section>
      </main>
      <footer class="ar-v69-outer-footer"><span>© ANIME RIFT</span><span>LA GRIETA SE ABRE CONTIGO</span><span>V69 ALPHA BUILD</span></footer>`;
    document.body.appendChild(screen);
    screen.querySelector('.ar-v69-kaien').addEventListener('error', event => {
      event.currentTarget.hidden = true;
    });
    screen.querySelector('#ar-v69-guest-button').addEventListener('click', enterGuest);
    screen.querySelector('#ar-v69-nickname').addEventListener('keydown', event => {
      if (event.key === 'Enter') enterGuest();
    });
    screen.querySelector('#ar-v69-google-button').addEventListener('click', showGoogleSetup);
    showAccess();
  }

  // Guest IDs are local identifiers, never authentication credentials.
  window.AnimeRiftV69 = Object.freeze({
    getIdentity: () => currentIdentity,
    acceptIdentity,
    showAccess,
    signOut: () => {
      if (currentIdentity && currentIdentity.provider !== 'guest') {
        void window.AnimeRiftGoogleNative?.signOut?.().catch(() => {});
      }
      publishIdentity(null);
      showAccess();
    },
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
