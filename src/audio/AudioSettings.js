// Centralized audio preference persistence & subscription store.
// Safely degrades if localStorage is blocked (e.g. private browsing / iframe restrictions).

const STORAGE_KEY = 'hello2027_audio_settings_v1';

export const DEFAULT_AUDIO_SETTINGS = {
  enabled: false,       // Whether visitor opted into sound
  muted: false,         // Temporary mute state
  silentMode: false,    // Visitor explicitly chose "ENTER SILENTLY"
  masterVolume: 0.72,   // 0..1
  musicVolume: 0.72,    // 0..1
  sfxVolume: 0.80,      // 0..1
  ambientVolume: 0.65,  // 0..1
  spatialEnabled: true, // Three.js / Web Audio 3D panning
};

function clamp01(val, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

export function loadAudioSettings() {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_AUDIO_SETTINGS,
      // Keep enabled=false on fresh page load to respect browser autoplay rules;
      // remember volumes, mute preference, and spatial toggle.
      enabled: false,
      muted: Boolean(parsed.muted),
      silentMode: false,
      masterVolume: clamp01(parsed.masterVolume, DEFAULT_AUDIO_SETTINGS.masterVolume),
      musicVolume: clamp01(parsed.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      sfxVolume: clamp01(parsed.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
      ambientVolume: clamp01(parsed.ambientVolume, DEFAULT_AUDIO_SETTINGS.ambientVolume),
      spatialEnabled:
        typeof parsed.spatialEnabled === 'boolean'
          ? parsed.spatialEnabled
          : DEFAULT_AUDIO_SETTINGS.spatialEnabled,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings) {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      muted: Boolean(settings.muted),
      masterVolume: clamp01(settings.masterVolume, DEFAULT_AUDIO_SETTINGS.masterVolume),
      musicVolume: clamp01(settings.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      sfxVolume: clamp01(settings.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
      ambientVolume: clamp01(settings.ambientVolume, DEFAULT_AUDIO_SETTINGS.ambientVolume),
      spatialEnabled: Boolean(settings.spatialEnabled),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function createAudioSettingsStore() {
  let state = loadAudioSettings();
  const listeners = new Set();

  const notify = () => {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch {
        // Isolate subscriber errors
      }
    });
  };

  return {
    get() {
      return state;
    },
    update(patch) {
      const next = { ...state, ...patch };
      next.masterVolume = clamp01(next.masterVolume, state.masterVolume);
      next.musicVolume = clamp01(next.musicVolume, state.musicVolume);
      next.sfxVolume = clamp01(next.sfxVolume, state.sfxVolume);
      next.ambientVolume = clamp01(next.ambientVolume, state.ambientVolume);
      state = next;
      saveAudioSettings(state);
      notify();
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
