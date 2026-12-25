import React, { useState } from 'react';
import { CinemaCanvas } from './components/CinemaCanvas.jsx';
import { NarrativeOverlay } from './components/NarrativeOverlay.jsx';
import { CinemaHUD } from './components/CinemaHUD.jsx';
import { LoadingVeil } from './components/LoadingVeil.jsx';
import { WebGLFallback } from './components/WebGLFallback.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { useCountdown } from './hooks/useCountdown.js';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities.js';
import { useExperienceState } from './hooks/useExperienceState.js';
import { audioEngine } from './audio/AudioEngine.js';

export function App() {
  const timeLeft = useCountdown();
  const { webglSupported, lowQuality, prefersReducedMotion, toggleQuality } = useDeviceCapabilities();
  const experience = useExperienceState({
    isTargetPassed: timeLeft.isComplete,
    prefersReducedMotion,
  });

  const [soundStarted, setSoundStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const handleToggleSound = async () => {
    if (!soundStarted) {
      const ok = await audioEngine.start();
      setSoundStarted(ok);
      setIsMuted(!ok);
    } else {
      const muted = audioEngine.toggleMute();
      setIsMuted(muted);
    }
  };

  if (!webglSupported) {
    return <WebGLFallback timeLeft={timeLeft} />;
  }

  return (
    <ErrorBoundary fallback={<WebGLFallback timeLeft={timeLeft} />}>
      <main className="relative w-full h-screen overflow-hidden bg-[#03040a]">
        <CinemaCanvas
          sceneId={experience.currentScene.id}
          sceneProgress={experience.sceneProgress}
          portalActivating={experience.portalActivating}
          onActivatePortal={experience.activatePortal}
          timeLeft={timeLeft}
          fireworkTrigger={experience.fireworkTrigger}
          onTriggerFirework={experience.triggerFirework}
          lowQuality={lowQuality}
          prefersReducedMotion={prefersReducedMotion}
          replaySeed={experience.replaySeed}
        />

        <NarrativeOverlay
          sceneId={experience.currentScene.id}
          sceneProgress={experience.sceneProgress}
          portalActivating={experience.portalActivating}
          onActivatePortal={experience.activatePortal}
          onNext={experience.nextScene}
          onReplay={experience.replayExperience}
          onTriggerFirework={experience.triggerFirework}
        />

        <CinemaHUD
          sceneIndex={experience.sceneIndex}
          sceneProgress={experience.sceneProgress}
          isMuted={isMuted}
          soundStarted={soundStarted}
          onToggleSound={handleToggleSound}
          isAutoPlay={experience.isAutoPlay}
          onToggleAutoPlay={experience.toggleAutoPlay}
          onSelectScene={experience.goToScene}
          onPrev={experience.prevScene}
          onNext={experience.nextScene}
          lowQuality={lowQuality}
          onToggleQuality={toggleQuality}
        />

        <LoadingVeil active={experience.isTransitioning} />
      </main>
    </ErrorBoundary>
  );
}

export default App;
