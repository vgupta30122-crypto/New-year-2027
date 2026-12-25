import React from 'react';
import { Volume2, VolumeX, Headphones } from 'lucide-react';

export function AudioEntryPrompt({ onEnterWithSound, onEnterSilently }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03040a]/45 backdrop-blur-[3px] px-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-label="Choose audio experience"
    >
      <div className="max-w-lg rounded-3xl border border-white/15 bg-[#07061a]/72 px-7 py-8 sm:px-10 sm:py-10 shadow-[0_24px_80px_rgba(0,0,0,0.68)] backdrop-blur-xl animate-fade-in-up">
        <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/45 bg-amber-300/10 shadow-[0_0_24px_rgba(247,201,72,0.25)]">
          <Headphones className="h-5 w-5 text-amber-200" />
        </div>

        <p className="text-[10px] tracking-[0.42em] text-cyan-300/90 uppercase mb-2.5">
          Cinematic Spatial Audio
        </p>
        <h1 className="cinematic-title cinematic-gold-text text-2xl sm:text-3xl md:text-4xl font-semibold mb-2">
          HELLO 2027
        </h1>
        <p className="cinematic-subtitle text-sm sm:text-base italic text-amber-100/80 mb-7">
          Best experienced with headphones for immersive 3D sound.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnterWithSound}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-amber-400/25 via-amber-300/20 to-cyan-300/20 px-7 py-3 text-xs font-semibold tracking-[0.26em] uppercase text-[#fff6d6] transition duration-300 hover:scale-105 hover:border-amber-200 shadow-[0_0_28px_rgba(247,201,72,0.28)]"
          >
            <Volume2 className="h-4 w-4 text-amber-200" />
            Enter With Sound
          </button>

          <button
            type="button"
            onClick={onEnterSilently}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-xs font-medium tracking-[0.24em] uppercase text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            <VolumeX className="h-4 w-4 text-white/60" />
            Enter Silently
          </button>
        </div>
      </div>
    </div>
  );
}
