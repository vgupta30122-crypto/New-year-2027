import React from 'react';
import { Sparkles } from 'lucide-react';
import { pad2 } from '../hooks/useCountdown.js';

export function WebGLFallback({ timeLeft }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,#1f144d_0%,#08061a_55%,#020309_100%)] px-6 text-center">
      <Sparkles className="w-8 h-8 text-amber-300 mb-5 animate-pulse" />
      <p className="text-xs tracking-[0.4em] text-cyan-300 uppercase mb-3">A Magical New Beginning</p>
      <h1 className="cinematic-title cinematic-gold-text text-5xl sm:text-7xl font-bold mb-4">
        HELLO 2027
      </h1>
      <p className="cinematic-subtitle text-lg sm:text-2xl text-amber-100/85 italic mb-10">
        One year ends. A thousand dreams begin.
      </p>

      {!timeLeft.isComplete ? (
        <div className="flex items-center gap-4 sm:gap-7 font-mono text-2xl sm:text-4xl text-amber-200 mb-10">
          <div>
            <div>{pad2(timeLeft.days)}</div>
            <div className="text-[10px] tracking-[0.25em] text-white/55 mt-1">DAYS</div>
          </div>
          <span className="opacity-40">:</span>
          <div>
            <div>{pad2(timeLeft.hours)}</div>
            <div className="text-[10px] tracking-[0.25em] text-white/55 mt-1">HOURS</div>
          </div>
          <span className="opacity-40">:</span>
          <div>
            <div>{pad2(timeLeft.minutes)}</div>
            <div className="text-[10px] tracking-[0.25em] text-white/55 mt-1">MIN</div>
          </div>
          <span className="opacity-40">:</span>
          <div>
            <div>{pad2(timeLeft.seconds)}</div>
            <div className="text-[10px] tracking-[0.25em] text-amber-300/80 mt-1">SEC</div>
          </div>
        </div>
      ) : (
        <p className="cinematic-title text-2xl text-amber-200 mb-8">HAPPY NEW YEAR 2027!</p>
      )}

      <p className="max-w-md text-xs text-white/50 leading-relaxed">
        WebGL 3D rendering is unavailable on this browser or device. Enable hardware acceleration or open in a modern browser for the full interactive 3D cinema experience.
      </p>
    </div>
  );
}
