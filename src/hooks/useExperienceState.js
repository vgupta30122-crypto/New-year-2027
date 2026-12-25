import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES } from '../constants/scenes.js';
import { audioManager } from '../audio/AudioManager.js';

export function useExperienceState({ isTargetPassed, prefersReducedMotion, paused = false }) {
  const [sceneIndex, setSceneIndex] = useState(() => (isTargetPassed ? 4 : 0));
  const [sceneProgress, setSceneProgress] = useState(0); // 0..1 inside timed scene
  const [isAutoPlay, setIsAutoPlay] = useState(!prefersReducedMotion);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [portalActivating, setPortalActivating] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const progressRef = useRef(0);
  const transitionTimerRef = useRef(null);

  const currentScene = SCENES[sceneIndex] || SCENES[0];

  const clearTransitionTimer = () => {
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  const goToScene = useCallback(
    (targetIdx, { withFlash = true } = {}) => {
      const clamped = Math.max(0, Math.min(SCENES.length - 1, targetIdx));
      if (clamped === sceneIndex && !portalActivating) return;

      clearTransitionTimer();
      const targetScene = SCENES[clamped];
      audioManager.playTransition(targetScene?.id);

      if (withFlash) {
        setIsTransitioning(true);
        transitionTimerRef.current = window.setTimeout(() => {
          setSceneIndex(clamped);
          setSceneProgress(0);
          progressRef.current = 0;
          setPortalActivating(false);
          if (targetScene) {
            audioManager.setScene(targetScene.id, { playTransitionCue: false });
          }
          transitionTimerRef.current = window.setTimeout(() => {
            setIsTransitioning(false);
          }, 520);
        }, 380);
      } else {
        setSceneIndex(clamped);
        setSceneProgress(0);
        progressRef.current = 0;
        setPortalActivating(false);
        if (targetScene) {
          audioManager.setScene(targetScene.id, { playTransitionCue: false });
        }
      }
    },
    [sceneIndex, portalActivating]
  );

  const nextScene = useCallback(() => {
    if (sceneIndex < SCENES.length - 1) {
      goToScene(sceneIndex + 1);
    }
  }, [sceneIndex, goToScene]);

  const prevScene = useCallback(() => {
    if (sceneIndex > 0) {
      goToScene(sceneIndex - 1);
    }
  }, [sceneIndex, goToScene]);

  const activatePortal = useCallback(() => {
    if (portalActivating) return;
    setPortalActivating(true);
    audioManager.playPortalActivate();
    clearTransitionTimer();
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setSceneIndex(2); // Memory Journey
        setSceneProgress(0);
        progressRef.current = 0;
        setPortalActivating(false);
        audioManager.setScene('memories', { playTransitionCue: false });
        transitionTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
        }, 380);
      }, 280);
    }, 1550);
  }, [portalActivating]);

  const replayExperience = useCallback(() => {
    clearTransitionTimer();
    audioManager.playTransition('universe');
    setIsTransitioning(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setReplaySeed((s) => s + 1);
      setSceneIndex(0);
      setSceneProgress(0);
      progressRef.current = 0;
      setPortalActivating(false);
      setIsAutoPlay(!prefersReducedMotion);
      audioManager.setScene('universe', { force: true, playTransitionCue: false });
      transitionTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 520);
    }, 420);
  }, [prefersReducedMotion]);

  const triggerFirework = useCallback(() => {
    setFireworkTrigger((c) => c + 1);
  }, []);

  // Scene timeline progress driver
  useEffect(() => {
    const duration = currentScene.duration;
    if (!duration || duration <= 0) {
      setSceneProgress(0);
      progressRef.current = 0;
      return undefined;
    }

    let rafId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (isAutoPlay && !paused && !isTransitioning && !portalActivating) {
        progressRef.current = Math.min(1, progressRef.current + dt / duration);
        setSceneProgress(progressRef.current);
        audioManager.setSceneProgressModulation(currentScene.id, progressRef.current);

        if (progressRef.current >= 1 && sceneIndex < SCENES.length - 1) {
          goToScene(sceneIndex + 1);
          return;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentScene, isAutoPlay, paused, isTransitioning, portalActivating, sceneIndex, goToScene, replaySeed]);

  // If real-time countdown crosses midnight while sitting in Scene 4, leap to 2027 reveal!
  useEffect(() => {
    if (isTargetPassed && sceneIndex === 3) {
      goToScene(4);
    }
  }, [isTargetPassed, sceneIndex, goToScene]);

  // Keyboard shortcuts for effortless navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (paused) return;
      if (e.key === 'ArrowRight') nextScene();
      else if (e.key === 'ArrowLeft') prevScene();
      else if (e.key === ' ' && sceneIndex === 1 && !portalActivating) {
        e.preventDefault();
        activatePortal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, nextScene, prevScene, sceneIndex, portalActivating, activatePortal]);

  // Wheel scrub inside timed scenes (memories / universe / new world)
  useEffect(() => {
    if (paused) return undefined;
    let lastWheel = 0;
    const onWheel = (e) => {
      const now = performance.now();
      const duration = currentScene.duration;
      if (duration > 0) {
        const delta = e.deltaY * 0.00055;
        progressRef.current = Math.max(0, Math.min(0.995, progressRef.current + delta));
        setSceneProgress(progressRef.current);
        audioManager.setSceneProgressModulation(currentScene.id, progressRef.current);
        if (e.deltaY > 30 && progressRef.current > 0.98 && now - lastWheel > 700) {
          lastWheel = now;
          nextScene();
        }
      } else if (now - lastWheel > 900 && Math.abs(e.deltaY) > 45) {
        lastWheel = now;
        if (e.deltaY > 0 && sceneIndex < SCENES.length - 1 && sceneIndex !== 1) {
          nextScene();
        } else if (e.deltaY < 0 && sceneIndex > 0) {
          prevScene();
        }
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [paused, currentScene, nextScene, prevScene, sceneIndex]);

  useEffect(() => () => clearTransitionTimer(), []);

  return {
    sceneIndex,
    currentScene,
    sceneProgress,
    setSceneProgress: (val) => {
      const v = Math.max(0, Math.min(1, val));
      progressRef.current = v;
      setSceneProgress(v);
    },
    isAutoPlay,
    toggleAutoPlay: () => setIsAutoPlay((a) => !a),
    isTransitioning,
    portalActivating,
    replaySeed,
    fireworkTrigger,
    goToScene,
    nextScene,
    prevScene,
    activatePortal,
    replayExperience,
    triggerFirework,
  };
}
