import React from 'react';
import { CinemaCanvas } from './components/CinemaCanvas.jsx';
import { NarrativeOverlay } from './components/NarrativeOverlay.jsx';
import { CinemaHUD } from './components/CinemaHUD.jsx';
import { AudioEntryPrompt } from './components/AudioEntryPrompt.jsx';
import { LoadingVeil } from './components/LoadingVeil.jsx';
import { WebGLFallback } from './components/WebGLFallback.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { useCountdown } from './hooks/useCountdown.js';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities.js';
import { useExperienceState } from './hooks/useExperienceState.js';
import { useAudio } from './hooks/useAudio.js';

export function App() {
  const timeLeft = useCountdown();
  const { webglSupported, lowQuality, prefersReducedMotion, toggleQuality } = useDeviceCapabilities();
  const audio = useAudio();
  const experience = useExperienceState({
    isTargetPassed: timeLeft.isComplete,
    prefersReducedMotion,
    paused: !audio.hasEntered,
  });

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

        {audio.hasEntered && (
          <>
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
              audio={audio}
              isAutoPlay={experience.isAutoPlay}
              onToggleAutoPlay={experience.toggleAutoPlay}
              onSelectScene={experience.goToScene}
              onPrev={experience.prevScene}
              onNext={experience.nextScene}
              lowQuality={lowQuality}
              onToggleQuality={toggleQuality}
            />
          </>
        )}

        {!audio.hasEntered && (
          <AudioEntryPrompt
            onEnterWithSound={() => audio.enterWithSound(experience.currentScene.id)}
            onEnterSilently={() => audio.enterSilently(experience.currentScene.id)}
          />
        )}

        <LoadingVeil active={experience.isTransitioning} />
      </main>
    </ErrorBoundary>
  );
}

export default App;
