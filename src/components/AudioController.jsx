import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, SlidersHorizontal } from 'lucide-react';
import { AudioSettingsPanel } from './AudioSettingsPanel.jsx';

function AnimatedWaveform({ active, getWaveformBars }) {
  const [bars, setBars] = useState([0.16, 0.28, 0.22, 0.34, 0.18]);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!active) {
      setBars([0.16, 0.16, 0.16, 0.16, 0.16]);
      return undefined;
    }

    let last = 0;
    const tick = (now) => {
      if (now - last > 65) {
        last = now;
        const live = getWaveformBars(5);
        setBars(live);
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [active, getWaveformBars]);

  return (
    <span className="flex items-end gap-[2px] h-3 w-4" aria-hidden="true">
      {bars.map((v, i) => (
        <span
          key={i}
          className={`w-[2px] rounded-full transition-[height] duration-75 ${
            active
              ? 'bg-gradient-to-t from-cyan-300 via-amber-200 to-amber-400'
              : 'bg-white/35'
          }`}
          style={{ height: `${Math.round(Math.max(18, v * 100))}%` }}
        />
      ))}
    </span>
  );
}

export function AudioController({ audio }) {
  const [panelOpen, setPanelOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!panelOpen) return undefined;
    const onPointerDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setPanelOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [panelOpen]);

  const { isAudible, toggleMute, getWaveformBars } = audio;

  return (
    <div ref={wrapperRef} className="relative flex items-center gap-1.5">
      {/* Main SOUND ON / SOUND OFF pill with live waveform */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isAudible ? 'Mute sound' : 'Enable sound'}
        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-medium tracking-[0.22em] uppercase backdrop-blur-md transition ${
          isAudible
            ? 'border-amber-300/45 bg-[#0c0820]/65 text-amber-100 shadow-[0_0_20px_rgba(247,201,72,0.16)] hover:border-amber-300/75'
            : 'border-white/15 bg-black/40 text-white/75 hover:border-white/35 hover:text-white'
        }`}
      >
        {isAudible ? (
          <Volume2 className="h-3.5 w-3.5 text-amber-300" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-white/55" />
        )}
        <AnimatedWaveform active={isAudible} getWaveformBars={getWaveformBars} />
        <span className="hidden sm:inline">{isAudible ? 'SOUND ON' : 'SOUND OFF'}</span>
      </button>

      {/* Settings panel toggle */}
      <button
        type="button"
        onClick={() => setPanelOpen((o) => !o)}
        aria-label="Open audio settings"
        aria-expanded={panelOpen}
        title="Audio Mix & Settings"
        className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition ${
          panelOpen
            ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-200'
            : 'border-white/15 bg-black/40 text-white/70 hover:border-white/35 hover:text-white'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
      </button>

      {panelOpen && (
        <AudioSettingsPanel audio={audio} onClose={() => setPanelOpen(false)} />
      )}
    </div>
  );
}
