import React from 'react';
import {
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  Gauge,
} from 'lucide-react';
import { SCENES } from '../constants/scenes.js';

export function CinemaHUD({
  sceneIndex,
  sceneProgress,
  isMuted,
  soundStarted,
  onToggleSound,
  isAutoPlay,
  onToggleAutoPlay,
  onSelectScene,
  onPrev,
  onNext,
  lowQuality,
  onToggleQuality,
}) {
  const current = SCENES[sceneIndex];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectScene(0)}
          className="pointer-events-auto group flex items-center gap-2.5 text-left"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-amber-300/40 bg-black/35 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 group-hover:scale-110 transition" />
          </span>
          <div className="hidden sm:block">
            <p className="font-display text-xs tracking-[0.32em] text-[#fff6e0]">HELLO 2027</p>
            <p className="text-[10px] tracking-[0.22em] text-white/45 uppercase">
              {current.shortLabel} · {current.label}
            </p>
          </div>
        </button>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleQuality}
            title={lowQuality ? 'Eco Quality (tap for High)' : 'High Quality (tap for Eco)'}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase text-white/75 backdrop-blur-md transition hover:border-white/35 hover:text-white"
          >
            <Gauge className="h-3 w-3 text-cyan-300" />
            <span className="hidden sm:inline">{lowQuality ? 'Eco' : 'Ultra'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-[10px] tracking-[0.22em] uppercase text-white/85 backdrop-blur-md transition hover:border-amber-300/50 hover:text-amber-200"
          >
            {soundStarted && !isMuted ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-white/60" />
                <span className="hidden sm:inline">{soundStarted ? 'Muted' : 'Enable Sound'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Chapter Dock */}
      <div className="flex items-end justify-between gap-3">
        {/* Progress bar for timed scene */}
        <div className="hidden md:flex items-center gap-2 text-[10px] tracking-[0.22em] text-white/45 uppercase min-w-[140px]">
          {current.duration > 0 ? (
            <div className="h-[2px] w-24 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-300 via-purple-400 to-amber-300 transition-[width] duration-150"
                style={{ width: `${Math.round(sceneProgress * 100)}%` }}
              />
            </div>
          ) : (
            <span>Interactive</span>
          )}
        </div>

        {/* Center Chapter Dots */}
        <div className="pointer-events-auto mx-auto flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-2 backdrop-blur-md">
          {SCENES.map((s, idx) => {
            const active = idx === sceneIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectScene(idx)}
                title={s.label}
                aria-label={`Jump to ${s.label}`}
                className={`group relative flex items-center justify-center rounded-full transition-all duration-300 ${
                  active
                    ? 'h-2 w-7 bg-gradient-to-r from-cyan-300 via-amber-200 to-amber-400 shadow-[0_0_12px_rgba(247,201,72,0.75)]'
                    : 'h-2 w-2 bg-white/30 hover:bg-white/75'
                }`}
              />
            );
          })}
        </div>

        {/* Right Playback Navigation */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-black/35 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={onPrev}
            disabled={sceneIndex === 0}
            aria-label="Previous scene"
            className="flex h-7 w-7 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleAutoPlay}
            aria-label={isAutoPlay ? 'Pause auto progression' : 'Play auto progression'}
            className="flex h-7 w-7 items-center justify-center rounded-full text-amber-200 transition hover:bg-white/10"
          >
            {isAutoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={sceneIndex === SCENES.length - 1}
            aria-label="Next scene"
            className="flex h-7 w-7 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
