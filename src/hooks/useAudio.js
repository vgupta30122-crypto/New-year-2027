import { useEffect, useState, useCallback } from 'react';
import { audioManager } from '../audio/AudioManager.js';

export function useAudio() {
  const [state, setState] = useState(() => audioManager.getState());

  useEffect(() => {
    setState(audioManager.getState());
    return audioManager.subscribe(setState);
  }, []);

  const enterWithSound = useCallback(
    (sceneId) => audioManager.enterWithSound(sceneId),
    []
  );
  const enterSilently = useCallback(
    (sceneId) => audioManager.enterSilently(sceneId),
    []
  );
  const toggleMute = useCallback(() => audioManager.toggleMute(), []);
  const setEnabled = useCallback((enabled) => audioManager.setEnabled(enabled), []);
  const setVolume = useCallback((channel, value) => audioManager.setVolume(channel, value), []);
  const setSpatialEnabled = useCallback(
    (enabled) => audioManager.setSpatialEnabled(enabled),
    []
  );
  const getWaveformBars = useCallback(
    (count = 5) => audioManager.getWaveformBars(count),
    []
  );

  return {
    ...state,
    enterWithSound,
    enterSilently,
    toggleMute,
    setEnabled,
    setVolume,
    setSpatialEnabled,
    getWaveformBars,
    playHover: () => audioManager.playHover(),
    playClick: () => audioManager.playClick(),
  };
}
