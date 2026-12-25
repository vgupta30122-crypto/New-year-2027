import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getCameraShot } from '../animations/cameraDirector.js';
import { audioManager } from '../audio/AudioManager.js';

export function CameraRig({ sceneId, progress, portalActivating, prefersReducedMotion }) {
  const { camera } = useThree();
  const smoothTargetRef = useRef(new THREE.Vector3(0, 0, -20));
  const lastSceneRef = useRef(sceneId);

  useEffect(() => {
    if (lastSceneRef.current !== sceneId) {
      lastSceneRef.current = sceneId;
      // Snap cleanly on scene cut (hidden behind the cinema fade veil)
      const shot = getCameraShot(sceneId, progress, 0, { x: 0, y: 0 }, portalActivating);
      camera.position.copy(shot.pos);
      smoothTargetRef.current.copy(shot.target);
      camera.lookAt(shot.target);
    }
  }, [sceneId, camera, progress, portalActivating]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const pointer = prefersReducedMotion ? { x: 0, y: 0 } : state.pointer;

    const shot = getCameraShot(sceneId, progress, t, pointer, portalActivating);
    const lerpSpeed = portalActivating ? 2.4 : prefersReducedMotion ? 5.0 : 3.2;

    camera.position.lerp(shot.pos, 1 - Math.exp(-lerpSpeed * dt));
    smoothTargetRef.current.lerp(shot.target, 1 - Math.exp(-lerpSpeed * dt));

    if (shot.shake > 0 && !prefersReducedMotion) {
      camera.position.x += (Math.random() - 0.5) * shot.shake * 0.14;
      camera.position.y += (Math.random() - 0.5) * shot.shake * 0.14;
    }

    camera.lookAt(smoothTargetRef.current);
    audioManager.syncListener(camera);
  });

  return null;
}
