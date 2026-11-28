(() => {
  'use strict';

  // V68 remains the game's source of truth. We mirror only its known save keys;
  // no account credentials, device identifiers or unrelated storage are copied.
  const KEYS = Object.freeze([
    'animeRift_prof_v22',
    'animeRift_cfg_v22',
    'animeRift_phase_one_v32',
    'animeRift_mobile_layout_v32',
    'animeRift_v34_preferences',
    'anime-rift-v67-story-1',
    'anime-rift-v68-jukebox-1',
  ]);
  const INCLUDED = new Set(KEYS);
  const META_KEY = 'anime-rift:v69:local-save-time';
  let restoring = false;

  const nativeSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function(key, value) {
    const result = nativeSet.call(this, key, value);
    if (!restoring && this === localStorage && INCLUDED.has(String(key))) {
      nativeSet.call(localStorage, META_KEY, String(Date.now()));
      window.dispatchEvent(new CustomEvent('animerift:savechanged', { detail: { key: String(key) } }));
    }
    return result;
  };

  function capture() {
    const values = {};
    for (const key of KEYS) {
      const value = localStorage.getItem(key);
      if (typeof value === 'string' && value.length <= 190000) values[key] = value;
    }
    return { schema: 1, values };
  }

  function restore(payload) {
    if (!payload || payload.schema !== 1 || !payload.values || typeof payload.values !== 'object') {
      throw new Error('Guardado de nube incompatible.');
    }
    let changed = 0;
    restoring = true;
    try {
      for (const key of KEYS) {
        const value = payload.values[key];
        if (typeof value !== 'string' || value.length > 190000) continue;
        JSON.parse(value); // Do not poison local saves with malformed JSON.
        localStorage.setItem(key, value);
        changed++;
      }
      nativeSet.call(localStorage, META_KEY, String(Date.now()));
    } finally {
      restoring = false;
    }
    if (!changed) throw new Error('La nube no contiene una partida compatible.');
    return changed;
  }

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
  }

  function hasProgress() {
    const profile = readJSON('animeRift_prof_v22');
    const story = readJSON('anime-rift-v67-story-1');
    const collection = readJSON('animeRift_phase_one_v32');
    return Boolean(
      Number(profile?.matches) > 0 || Number(profile?.xp) > 0 ||
      Number(story?.progress) > 0 || Number(collection?.rolls) > 0 ||
      (Array.isArray(collection?.owned) && collection.owned.length > 2)
    );
  }

  window.AnimeRiftSaveBridge = Object.freeze({
    capture,
    restore,
    hasProgress,
    getLocalSaveTime: () => Number(localStorage.getItem(META_KEY)) || 0,
    reloadWithRestoredSave: () => window.location.reload(),
  });
})();
