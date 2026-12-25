import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw, Sparkles, ArrowRight } from 'lucide-react';
import { UNIVERSE_LINES, MEMORY_LINES, NEW_WORLD_LINES } from '../constants/scenes.js';

gsap.registerPlugin(ScrollTrigger);

function getActiveLine(lines, progress) {
  return lines.find((l) => progress >= l.start && progress <= l.end) || null;
}

export function NarrativeOverlay({
  sceneId,
  sceneProgress,
  portalActivating,
  onActivatePortal,
  onNext,
  onReplay,
  onTriggerFirework,
}) {
  const containerRef = useRef(null);
  const universeLine = sceneId === 'universe' ? getActiveLine(UNIVERSE_LINES, sceneProgress) : null;
  const memoryLine = sceneId === 'memories' ? getActiveLine(MEMORY_LINES, sceneProgress) : null;
  const worldLine = sceneId === 'newworld' ? getActiveLine(NEW_WORLD_LINES, sceneProgress) : null;

  const activeKey = `${sceneId}-${universeLine?.text || ''}-${memoryLine?.text || ''}-${worldLine?.text || ''}`;

  useEffect(() => {
    if (!containerRef.current) return;
    const targets = containerRef.current.querySelectorAll('[data-cinema-line]');
    if (!targets.length) return;
    const tween = gsap.fromTo(
      targets,
      { opacity: 0, y: 18, filter: 'blur(8px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.05, ease: 'power3.out', stagger: 0.1 }
    );
    return () => tween.kill();
  }, [activeKey]);

  return (
    <div ref={containerRef} className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
      {/* Subtle film grain & cinematic vignette */}
      <div className="fixed inset-0 vignette-overlay pointer-events-none -z-10" />
      <div className="fixed inset-0 film-grain opacity-[0.06] pointer-events-none -z-10" />

      {/* SCENE 1 — THE UNKNOWN UNIVERSE */}
      {sceneId === 'universe' && (
        <div className="max-w-4xl space-y-5 mt-8">
          {universeLine ? (
            <div key={universeLine.text} data-cinema-line className="space-y-4">
              <p className="cinematic-title text-xl sm:text-3xl md:text-4xl font-medium text-[#fff6e0] leading-relaxed">
                {universeLine.text}
              </p>
              <p className="cinematic-subtitle text-base sm:text-xl italic text-amber-200/80">
                {universeLine.sub}
              </p>
            </div>
          ) : (
            <div className="animate-fade-in-up mt-48">
              <p className="cinematic-title text-sm tracking-[0.48em] text-amber-100/90 uppercase">
                HELLO 2027
              </p>
            </div>
          )}
        </div>
      )}

      {/* SCENE 2 — THE 3D ENERGY PORTAL */}
      {sceneId === 'portal' && (
        <div className="flex flex-col items-center justify-between h-full py-12 sm:py-16">
          <div className="animate-fade-in-up space-y-2 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-[#040511]/80 via-[#040511]/45 to-transparent">
            <p className="text-[11px] tracking-[0.45em] text-cyan-300/95 uppercase font-medium">
              Chapter II · The Threshold
            </p>
            <h2 className="cinematic-title text-xl sm:text-3xl md:text-4xl text-[#fff6e0]">
              {portalActivating ? 'ENTERING 2027...' : 'YOUR NEXT CHAPTER IS WAITING.'}
            </h2>
          </div>

          {!portalActivating && (
            <button
              type="button"
              onClick={onActivatePortal}
              className="pointer-events-auto mb-10 sm:mb-12 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#07061a]/78 px-5 py-2 text-[11px] tracking-[0.26em] uppercase text-white/90 backdrop-blur-md transition hover:border-amber-300/70 hover:bg-[#140e30]/90 hover:text-amber-100"
            >
              Tap Portal or Here to Enter <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* SCENE 3 — MEMORY JOURNEY OF 2026 */}
      {sceneId === 'memories' && memoryLine && (
        <div key={memoryLine.text} data-cinema-line className="absolute bottom-24 sm:bottom-28 max-w-3xl px-4">
          <p
            className={
              memoryLine.accent
                ? 'cinematic-title cinematic-gold-text text-3xl sm:text-5xl md:text-6xl font-semibold'
                : 'cinematic-subtitle text-xl sm:text-3xl md:text-4xl text-[#fff4dc]/95 italic'
            }
          >
            {memoryLine.text}
          </p>
        </div>
      )}

      {/* SCENE 4 — FINAL COUNTDOWN */}
      {sceneId === 'countdown' && (
        <div className="flex flex-col items-center justify-between h-full py-12 sm:py-16">
          <div className="animate-fade-in-up space-y-2 px-5 py-2 rounded-2xl bg-gradient-to-b from-[#040511]/80 via-[#040511]/45 to-transparent">
            <p className="text-[11px] tracking-[0.42em] text-cyan-300/90 uppercase font-medium">
              Live Countdown · Local Time
            </p>
            <h2 className="cinematic-title text-lg sm:text-2xl md:text-3xl text-[#fff6df]">
              MIDNIGHT · JANUARY 1, 2027
            </h2>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="pointer-events-auto mb-10 sm:mb-12 inline-flex items-center gap-2.5 rounded-full border border-amber-300/55 bg-[#0c0820]/82 px-6 py-2.5 text-xs font-medium tracking-[0.26em] uppercase text-amber-200 backdrop-blur-md transition duration-300 hover:scale-105 hover:border-amber-200 hover:bg-amber-300/18"
          >
            <Sparkles className="w-3.5 h-3.5" /> Skip to 2027 Reveal
          </button>
        </div>
      )}

      {/* SCENE 5 — THE 2027 REVEAL */}
      {sceneId === 'reveal' && (
        <div className="flex flex-col items-center justify-between h-full py-20 sm:py-24">
          {sceneProgress >= 0.16 && (
            <div className="animate-letter-spread space-y-2 mt-2">
              <p className="cinematic-title text-base sm:text-xl md:text-2xl text-amber-200/95">
                WELCOME TO
              </p>
            </div>
          )}

          {sceneProgress >= 0.42 && (
            <div className="animate-fade-in-up mb-8 space-y-3">
              <p className="cinematic-title cinematic-gold-text text-2xl sm:text-4xl font-semibold">
                HAPPY NEW YEAR!
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-xs sm:text-sm tracking-[0.3em] text-amber-100/85 uppercase">
                <span>365 New Opportunities.</span>
                <span className="hidden sm:inline text-amber-300/60">·</span>
                <span>Infinite Possibilities.</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTriggerFirework();
                }}
                className="pointer-events-auto mt-2 text-[10px] tracking-[0.3em] uppercase text-white/55 hover:text-amber-200 transition"
              >
                Click anywhere in the sky for fireworks
              </button>
            </div>
          )}
        </div>
      )}

      {/* SCENE 6 — THE MAGICAL NEW WORLD */}
      {sceneId === 'newworld' && worldLine && (
        <div key={worldLine.text} data-cinema-line className="absolute top-24 sm:top-28 max-w-3xl px-4">
          <p className="cinematic-title text-2xl sm:text-4xl md:text-5xl text-[#fff8e8] font-medium">
            {worldLine.text}
          </p>
        </div>
      )}

      {/* SCENE 7 — FINAL CINEMATIC ENDING */}
      {sceneId === 'finale' && (
        <div className="flex flex-col items-center justify-end h-full pb-20 sm:pb-24 space-y-5">
          <div className="animate-fade-in-up space-y-2 rounded-2xl bg-[#070514]/55 px-7 py-3.5 backdrop-blur-sm border border-white/10">
            <p className="cinematic-title text-lg sm:text-2xl md:text-3xl text-[#fff6df]">
              MAKE THIS YEAR UNFORGETTABLE.
            </p>
            <p className="cinematic-subtitle text-sm sm:text-lg italic text-amber-200/95">
              One year ends. A thousand dreams begin.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReplay();
              }}
              className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-amber-300/65 bg-[#0f0b1e]/75 px-7 py-3 text-xs font-semibold tracking-[0.28em] uppercase text-[#fff6d6] backdrop-blur-md transition duration-300 hover:scale-105 hover:bg-amber-300/20 hover:border-amber-200 shadow-[0_0_28px_rgba(247,201,72,0.28)]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Experience Again
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTriggerFirework();
              }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-xs font-medium tracking-[0.22em] uppercase text-white/85 backdrop-blur-md transition hover:border-cyan-300/60 hover:bg-white/10"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Launch Firework
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
