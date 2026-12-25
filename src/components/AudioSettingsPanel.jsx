import React from 'react';
import { Volume2, VolumeX, Music, Wind, Sparkles, Compass, X } from 'lucide-react';

function VolumeSlider({ icon: Icon, label, value, onChange, accentClass }) {
  const pct = Math.round(value * 100);
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-white/75">
        <span className="flex items-center gap-2">
          <Icon className={`h-3.5 w-3.5 ${accentClass}`} />
          {label}
        </span>
        <span className="font-mono text-white/60">{pct}%</span>
      </div>
      <div className="relative flex items-center">
        <div className="h-[3px] w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-amber-200 to-amber-400 transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-label={`${label} volume`}
          className="absolute inset-0 w-full h-5 opacity-0 cursor-pointer"
        />
      </div>
    </label>
  );
}

export function AudioSettingsPanel({ audio, onClose }) {
  const {
    enabled,
    muted,
    isAudible,
    masterVolume,
    musicVolume,
    sfxVolume,
    ambientVolume,
    spatialEnabled,
    setEnabled,
    toggleMute,
    setVolume,
    setSpatialEnabled,
    playClick,
  } = audio;

  return (
    <div
      role="dialog"
      aria-label="Audio Settings"
      className="pointer-events-auto absolute right-0 top-11 w-72 rounded-2xl border border-white/15 bg-[#07061a]/88 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl animate-fade-in-up"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3.5">
        <div>
          <p className="font-display text-xs tracking-[0.26em] text-[#fff6e0]">AUDIO MIX</p>
          <p className="text-[10px] tracking-[0.18em] uppercase text-white/45">
            {isAudible ? 'SOUND ON' : 'SOUND OFF'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close audio settings"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-white/30 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Quick state toggles */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          type="button"
          onClick={() => {
            setEnabled(!enabled);
            playClick();
          }}
          className={`rounded-full border px-3 py-1.5 text-[10px] font-medium tracking-[0.2em] uppercase transition ${
            enabled
              ? 'border-amber-300/60 bg-amber-300/15 text-amber-100'
              : 'border-white/15 bg-white/5 text-white/65 hover:border-white/30 hover:text-white'
          }`}
        >
          {enabled ? 'Sound On' : 'Enable'}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-medium tracking-[0.2em] uppercase transition ${
            muted || !enabled
              ? 'border-white/15 bg-white/5 text-white/65 hover:border-white/30 hover:text-white'
              : 'border-cyan-300/50 bg-cyan-300/10 text-cyan-100'
          }`}
        >
          {muted || !enabled ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          {muted ? 'Unmute' : 'Mute'}
        </button>
      </div>

      {/* Channel sliders */}
      <div className="space-y-3.5">
        <VolumeSlider
          icon={Volume2}
          label="Master"
          value={masterVolume}
          onChange={(v) => setVolume('master', v)}
          accentClass="text-amber-300"
        />
        <VolumeSlider
          icon={Music}
          label="Music"
          value={musicVolume}
          onChange={(v) => setVolume('music', v)}
          accentClass="text-purple-300"
        />
        <VolumeSlider
          icon={Sparkles}
          label="Effects"
          value={sfxVolume}
          onChange={(v) => setVolume('sfx', v)}
          accentClass="text-amber-200"
        />
        <VolumeSlider
          icon={Wind}
          label="Ambience"
          value={ambientVolume}
          onChange={(v) => setVolume('ambient', v)}
          accentClass="text-cyan-300"
        />
      </div>

      {/* 3D Spatial Audio Toggle */}
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
        <span className="flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase text-white/70">
          <Compass className="h-3.5 w-3.5 text-cyan-300" />
          3D Spatial Audio
        </span>
        <button
          type="button"
          onClick={() => setSpatialEnabled(!spatialEnabled)}
          aria-pressed={spatialEnabled}
          className={`relative h-5 w-9 rounded-full border transition ${
            spatialEnabled
              ? 'border-cyan-300/70 bg-cyan-400/25'
              : 'border-white/20 bg-white/10'
          }`}
        >
          <span
            className={`absolute top-0.5 h-3.5 w-3.5 rounded-full transition-all ${
              spatialEnabled ? 'left-4 bg-cyan-200 shadow-[0_0_8px_#38e8ff]' : 'left-0.5 bg-white/50'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
