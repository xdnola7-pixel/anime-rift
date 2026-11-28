(() => {
  'use strict';

  const LAST_UID = 'anime-rift:v69:last-account';
  const LAST_CLOUD = 'anime-rift:v69:last-cloud-date';
  const PROFILE_CACHE = 'anime-rift:v69:profile:';
  let identity = null;
  let profile = null;
  let remoteSave = null;
  let cloudReady = false;
  let busy = false;
  let status = 'Sin cuenta conectada';
  let saveTimer = null;

  const native = () => window.AnimeRiftGoogleNative;
  const local = () => window.AnimeRiftSaveBridge;
  const $ = selector => document.querySelector(selector);

  function message(text) {
    status = String(text || '');
    const node = $('#ar-v69-account-status');
    if (node) node.textContent = status;
  }

  function safeError(error) {
    const code = String(error?.code || '').replace(/[^a-z0-9_/-]/gi, '').slice(0, 45);
    const raw = String(error?.message || error || '');
    if (/email-already-in-use|already exists/i.test(code + raw)) return 'Ese usuario ya está ocupado. Prueba otro.';
    if (/operation-not-allowed/i.test(code + raw)) return 'Activa Correo/Contraseña en Firebase Authentication.';
    if (/invalid-credential|wrong-password|user-not-found/i.test(code + raw)) return 'Usuario o contraseña incorrectos.';
    if (/permission-denied|PERMISSION_DENIED/i.test(code + raw)) return 'Firestore rechazó el acceso. Revisa las reglas de seguridad.';
    if (/unavailable|network|offline/i.test(code + raw)) return 'Sin conexión con Firebase. Tu progreso local sigue intacto.';
    if (/weak-password/i.test(code + raw)) return 'Usa una contraseña más larga y segura.';
    return (code ? '[' + code + '] ' : '') + raw.replace(/https?:\/\/\S+/g, '[enlace]')
      .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[correo]').slice(0, 130);
  }

  function cacheProfile(value) {
    if (!identity?.id || !value) return;
    try { localStorage.setItem(PROFILE_CACHE + identity.id, JSON.stringify(value)); } catch { /* optional */ }
  }

  function cachedProfile(uid) {
    try { return JSON.parse(localStorage.getItem(PROFILE_CACHE + uid) || 'null'); } catch { return null; }
  }

  function freshHandle(uid) {
    return 'rift_' + String(uid).toLowerCase().replace(/[^a-z0-9]/g, '').slice(-10);
  }

  function updatePanel() {
    const root = $('#ar-v69-account-panel');
    if (!root) return;
    const active = identity && identity.provider !== 'guest';
    root.querySelector('[data-account-label]').textContent = active ?
      (profile?.handle ? '@' + profile.handle : 'Cuenta conectada') : 'Invitado local';
    root.querySelector('[data-account-method]').textContent = active ?
      (identity.provider === 'password' ? 'USUARIO + CONTRASEÑA' : 'GOOGLE · FIREBASE') : 'SIN SINCRONIZACIÓN';
    // Preserve text typed into the form while buttons/saving states rerender.
    // Refresh field values only on a new identity or a newly loaded profile.
    if (root._boundIdentity !== identity || root._boundProfile !== profile) {
      root.querySelector('[data-account-name]').value = active ? (profile?.displayName || identity.name || '') : '';
      root.querySelector('[data-account-handle]').value = active ? (profile?.handle || '') : '';
      root._boundIdentity = identity;
      root._boundProfile = profile;
    }
    root.querySelector('[data-account-name]').disabled = !active;
    root.querySelector('[data-account-handle]').disabled = !active;
    root.querySelectorAll('button[data-requires-account]').forEach(button => { button.disabled = !active || busy; });
    const photo = root.querySelector('[data-account-avatar]');
    const avatar = profile?.avatar;
    if (active && typeof avatar === 'string' && /^data:image\/jpeg;base64,[a-z\d+/=]+$/i.test(avatar)) {
      photo.src = avatar;
      photo.hidden = false;
    } else { photo.removeAttribute('src'); photo.hidden = true; }
    const fallback = root.querySelector('[data-account-avatar-fallback]');
    fallback.hidden = !photo.hidden;
    fallback.textContent = (profile?.displayName || identity?.name || 'J').slice(0, 1).toUpperCase();
    message(status);
  }

  async function ensureProfile() {
    if (!identity) return;
    profile = cachedProfile(identity.id) || { handle: '', displayName: identity.name || 'Jugador', avatar: '' };
    updatePanel();
    const fromCloud = await native().getProfile();
    if (fromCloud?.handle) {
      profile = { handle: fromCloud.handle, displayName: fromCloud.displayName || identity.name,
        avatar: fromCloud.avatar || '' };
      cacheProfile(profile);
      return;
    }
    const name = identity.provider === 'password' ? identity.name : freshHandle(identity.id);
    try {
      await native().reserveHandle(name);
      profile = await native().saveProfile({ handle: name, displayName: identity.name, avatar: '' });
      cacheProfile(profile);
    } catch (error) {
      // The account is still authenticated even if Firestore hasn't been set up.
      throw new Error('Perfil pendiente: ' + safeError(error));
    }
  }

  async function startSession(next) {
    if (!next?.id || next.provider === 'guest') {
      identity = null; profile = null; cloudReady = false; remoteSave = null;
      message('Partida de invitado: guardado local'); updatePanel(); return;
    }
    if (identity?.id === next.id && cloudReady) return;
    identity = next; profile = cachedProfile(next.id);
    cloudReady = false; remoteSave = null;
    message('Conectando con Firebase…'); updatePanel();
    try {
      await ensureProfile();
      remoteSave = await native().getSave();
      const previousUid = localStorage.getItem(LAST_UID);
      const previousCloudDate = Number(localStorage.getItem(LAST_CLOUD)) || 0;
      if (!remoteSave) {
        if (previousUid && previousUid !== next.id && local()?.hasProgress()) {
          message('Hay una partida local de otra cuenta. Elige qué guardar desde este perfil.');
        } else {
          cloudReady = true;
          message('Cuenta conectada. Preparando primer guardado en la nube…');
          await uploadLocal(false);
        }
      } else if (!local()?.hasProgress() && previousCloudDate !== remoteSave.updatedAt) {
        // First run on another phone: restore automatically only when there is
        // no meaningful local progress to overwrite.
        restoreRemote(false);
        return;
      } else if (previousUid === next.id && previousCloudDate >= remoteSave.updatedAt) {
        cloudReady = true;
        message('Partida sincronizada · Firebase');
      } else {
        message('Se encontró una partida en la nube. Elige RESTAURAR o SUBIR para no perder progreso.');
      }
    } catch (error) {
      cloudReady = false;
      message(safeError(error) || 'No se pudo conectar Firestore. La partida local sigue disponible.');
    } finally { updatePanel(); }
  }

  async function uploadLocal(confirmOverwrite = true) {
    if (!identity?.id || !local()) throw new Error('No hay cuenta o guardado local.');
    if (confirmOverwrite && remoteSave && !window.confirm('¿Reemplazar el guardado de la nube con este dispositivo?')) return;
    const payload = local().capture();
    busy = true; message('Subiendo partida a Firebase…'); updatePanel();
    try {
      await native().putSave(payload);
      const time = Date.now();
      remoteSave = { payload, updatedAt: time };
      localStorage.setItem(LAST_UID, identity.id);
      localStorage.setItem(LAST_CLOUD, String(time));
      cloudReady = true;
      message('Guardado en la nube ✓');
    } finally { busy = false; updatePanel(); }
  }

  function restoreRemote(confirmOverwrite = true) {
    if (!remoteSave?.payload || !local()) throw new Error('No hay partida en la nube.');
    if (confirmOverwrite && local().hasProgress() &&
        !window.confirm('¿Restaurar la nube? La partida local actual se reemplazará (se crea respaldo).')) return;
    const backup = local().capture();
    try { localStorage.setItem('anime-rift:v69:backup-before-restore', JSON.stringify(backup)); } catch { /* optional */ }
    local().restore(remoteSave.payload);
    localStorage.setItem(LAST_UID, identity.id);
    localStorage.setItem(LAST_CLOUD, String(remoteSave.updatedAt));
    cloudReady = true;
    message('Guardado restaurado. Reiniciando juego…');
    local().reloadWithRestoredSave();
  }

  function scheduleCloudSave() {
    if (!cloudReady || !identity?.id || busy) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (cloudReady && identity?.id) uploadLocal(false).catch(error => message('Sin sincronizar: ' + safeError(error)));
    }, 4000);
  }

  async function imageFromGallery(file) {
    if (!file || !file.type.startsWith('image/') || file.size > 8_000_000) {
      throw new Error('Selecciona una imagen de menos de 8 MB.');
    }
    const source = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = source; });
      const size = 128;
      const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      const crop = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - crop) / 2, (img.naturalHeight - crop) / 2,
        crop, crop, 0, 0, size, size);
      let encoded = canvas.toDataURL('image/jpeg', .72);
      if (encoded.length > 48000) encoded = canvas.toDataURL('image/jpeg', .42);
      if (encoded.length > 48000) throw new Error('No se pudo comprimir la foto de perfil.');
      return encoded;
    } finally { URL.revokeObjectURL(source); }
  }

  async function saveProfileForm(root) {
    if (!identity) return;
    const handle = root.querySelector('[data-account-handle]').value.trim().toLowerCase();
    const displayName = root.querySelector('[data-account-name]').value.trim().slice(0, 20);
    if (!/^[a-z][a-z0-9_]{2,15}$/.test(handle)) throw new Error('Usuario: 3 a 16 caracteres, letras, números o _.');
    if (displayName.length < 2) throw new Error('Escribe un apodo de al menos 2 caracteres.');
    const old = profile;
    if (identity.provider === 'password' && handle !== old?.handle) {
      throw new Error('El usuario de acceso con contraseña es permanente. Puedes cambiar tu apodo.');
    }
    if (handle !== old?.handle) await native().reserveHandle(handle);
    profile = await native().saveProfile({ handle, displayName, avatar: old?.avatar || '' });
    cacheProfile(profile);
    if (typeof native().updateDisplayName === 'function') await native().updateDisplayName(displayName);
    message('Perfil actualizado ✓'); updatePanel();
  }

  function makePanel() {
    const panel = document.createElement('section');
    panel.id = 'ar-v69-account-panel';
    panel.className = 'ar-v69-account-panel';
    panel.innerHTML = `
      <div class="ar-v69-account-heading"><span>CUENTA / IDENTIDAD</span><b data-account-method>INVITADO</b></div>
      <div class="ar-v69-account-main"><div class="ar-v69-account-photo">
        <img data-account-avatar alt="Foto de perfil" hidden>
        <span data-account-avatar-fallback>J</span>
      </div><div class="ar-v69-account-summary"><strong data-account-label>Invitado local</strong>
        <p id="ar-v69-account-status" role="status">Guardado local</p></div></div>
      <div class="ar-v69-account-fields"><label>USUARIO ÚNICO
          <input data-account-handle maxlength="16" autocomplete="off" placeholder="usuario_unico"></label>
        <label>NOMBRE VISIBLE <input data-account-name maxlength="20" placeholder="Tu apodo"></label></div>
      <div class="ar-v69-account-actions">
        <button data-requires-account data-account-action="profile">GUARDAR PERFIL</button>
        <button data-requires-account data-account-action="avatar">FOTO DE GALERÍA</button>
        <button data-requires-account data-account-action="upload">SUBIR PARTIDA</button>
        <button data-requires-account data-account-action="restore">RESTAURAR NUBE</button>
        <button data-requires-account data-account-action="linkpass">AÑADIR CONTRASEÑA</button>
        <button data-requires-account data-account-action="signout">CERRAR SESIÓN</button>
      </div>
      <form class="ar-v69-account-linkpass" hidden>
        <label>CONTRASEÑA PARA @TU_USUARIO <input name="newPassword" type="password"
          minlength="8" maxlength="72" required autocomplete="new-password"></label>
        <label>REPITE LA CONTRASEÑA <input name="repeatPassword" type="password"
          minlength="8" maxlength="72" required autocomplete="new-password"></label>
        <button type="submit">VINCULAR USUARIO Y CONTRASEÑA</button>
      </form>
      <input type="file" data-account-picker accept="image/*" hidden>
      <small>La foto se comprime antes de guardarse. La nube necesita Firestore y conexión a internet.
        La contraseña nunca se guarda en el perfil.</small>`;
    panel.addEventListener('click', async event => {
      const button = event.target.closest('button[data-account-action]');
      if (!button || busy) return;
      const action = button.dataset.accountAction;
      busy = true; updatePanel();
      try {
        if (action === 'profile') await saveProfileForm(panel);
        if (action === 'avatar') panel.querySelector('[data-account-picker]').click();
        if (action === 'upload') await uploadLocal(true);
        if (action === 'restore') restoreRemote(true);
        if (action === 'linkpass') {
          const form = panel.querySelector('.ar-v69-account-linkpass');
          form.hidden = !form.hidden;
        }
        if (action === 'signout') {
          clearTimeout(saveTimer);
          if (cloudReady) await uploadLocal(false);
          await native().signOut();
          identity = null; profile = null; cloudReady = false;
          window.AnimeRiftV69?.signOut();
          message('Sesión cerrada.');
        }
      } catch (error) { message(safeError(error)); }
      finally { busy = false; updatePanel(); }
    });
    panel.querySelector('[data-account-picker]').addEventListener('change', async event => {
      const file = event.target.files?.[0];
      if (!file || !identity) return;
      busy = true; message('Preparando foto de la galería…'); updatePanel();
      try {
        const avatar = await imageFromGallery(file);
        profile = await native().saveProfile({ ...profile, avatar });
        cacheProfile(profile);
        message('Foto guardada en tu cuenta ✓');
      } catch (error) { message(safeError(error)); }
      finally { busy = false; event.target.value = ''; updatePanel(); }
    });
    panel.querySelector('.ar-v69-account-linkpass').addEventListener('submit', async event => {
      event.preventDefault();
      if (!identity || !profile?.handle) return;
      const form = event.currentTarget;
      const password = form.elements.newPassword.value;
      if (password !== form.elements.repeatPassword.value) { message('Las contraseñas no coinciden.'); return; }
      busy = true; updatePanel();
      try {
        await native().linkPassword(profile.handle, password);
        form.reset(); form.hidden = true;
        message('Contraseña vinculada. Ya puedes entrar usando @' + profile.handle + '.');
      } catch (error) { message(safeError(error)); }
      finally { busy = false; updatePanel(); }
    });
    return panel;
  }

  function attachProfilePanel() {
    const container = $('#profBody');
    if (!container || container.querySelector('#ar-v69-account-panel')) return;
    container.appendChild(makePanel()); updatePanel();
  }

  function loginForm() {
    const access = $('#ar-v69-access');
    const google = $('#ar-v69-google-button');
    if (!access || !google || $('#ar-v69-login-toggle')) return;
    const holder = document.createElement('div'); holder.className = 'ar-v69-password-access';
    holder.innerHTML = `
      <button id="ar-v69-login-toggle" type="button">USUARIO Y CONTRASEÑA <span>＋</span></button>
      <form id="ar-v69-password-form" hidden>
        <div class="ar-v69-auth-tabs"><button type="button" data-auth-mode="login" class="selected">ENTRAR</button>
          <button type="button" data-auth-mode="register">CREAR CUENTA</button></div>
        <label>USUARIO ÚNICO <input name="username" minlength="3" maxlength="16" required autocomplete="username"
          placeholder="tu_usuario"></label>
        <label>CONTRASEÑA <input name="password" type="password" minlength="8" maxlength="72" required
          autocomplete="current-password" placeholder="Mínimo 8 caracteres"></label>
        <label data-auth-confirm hidden>REPITE LA CONTRASEÑA
          <input name="confirm" type="password" minlength="8" maxlength="72" autocomplete="new-password"></label>
        <button type="submit" data-auth-submit>ENTRAR CON USUARIO</button>
        <p class="ar-v69-auth-warning">Las cuentas solo de usuario no tienen recuperación automática de contraseña.
          Usa una clave que puedas recordar o entra con Google.</p>
      </form>`;
    google.after(holder);
    const form = holder.querySelector('form');
    let mode = 'login';
    holder.querySelector('#ar-v69-login-toggle').onclick = () => { form.hidden = !form.hidden; };
    holder.querySelectorAll('[data-auth-mode]').forEach(btn => btn.onclick = () => {
      mode = btn.dataset.authMode;
      holder.querySelectorAll('[data-auth-mode]').forEach(node => node.classList.toggle('selected', node === btn));
      form.querySelector('[data-auth-confirm]').hidden = mode !== 'register';
      form.elements.confirm.required = mode === 'register';
      form.elements.password.autocomplete = mode === 'register' ? 'new-password' : 'current-password';
      form.querySelector('[data-auth-submit]').textContent = mode === 'register' ? 'CREAR MI CUENTA' : 'ENTRAR CON USUARIO';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const handle = form.elements.username.value.trim().toLowerCase();
      const password = form.elements.password.value;
      if (mode === 'register' && password !== form.elements.confirm.value) {
        $('#ar-v69-notice').hidden = false;
        $('#ar-v69-notice').textContent = 'Las contraseñas no coinciden.'; return;
      }
      const submit = form.querySelector('[data-auth-submit]'); submit.disabled = true;
      const notice = $('#ar-v69-notice'); notice.hidden = false; notice.textContent = 'Comprobando tu cuenta…';
      try {
        if (!native()?.signInPassword) throw new Error('Las cuentas con contraseña están disponibles en Android.');
        const user = mode === 'register' ? await native().register(handle, password) :
          await native().signInPassword(handle, password);
        form.elements.password.value = '';
        form.elements.confirm.value = '';
        window.AnimeRiftV69?.acceptIdentity(user);
      } catch (error) { notice.textContent = safeError(error); }
      finally { submit.disabled = false; }
    });
  }

  function initialize() {
    loginForm();
    if (native()?.platform === 'windows') {
      const google = $('#ar-v69-google-button');
      if (google) {
        google.disabled = true;
        const label = google.querySelector('span:nth-child(2)');
        if (label) label.textContent = 'GOOGLE · SOLO EN ANDROID';
      }
      const note = $('#ar-v69-cloud-note');
      if (note) note.textContent = 'Windows: entra o crea una cuenta con usuario y contraseña. Las partidas se sincronizan con Firebase.';
    }
    if (typeof renderProfileScreen === 'function') {
      const original = renderProfileScreen;
      renderProfileScreen = function(...args) {
        const result = original.apply(this, args);
        attachProfilePanel();
        return result;
      };
    }
    window.addEventListener('animerift:identity', event => { void startSession(event.detail); });
    window.addEventListener('animerift:savechanged', scheduleCloudSave);
    native()?.getCurrentUser?.().then(user => {
      if (user && !window.AnimeRiftV69?.getIdentity()) window.AnimeRiftV69?.acceptIdentity(user);
    }).catch(() => { /* Guest mode remains usable offline. */ });
  }

  window.AnimeRiftAccountsUI = Object.freeze({
    syncNow: () => uploadLocal(true),
    restore: () => restoreRemote(true),
    getStatus: () => status,
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
