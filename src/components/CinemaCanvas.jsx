import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';

import { CameraRig } from './CameraRig.jsx';
import { UniverseScene } from '../scenes/UniverseScene.jsx';
import { PortalScene } from '../scenes/PortalScene.jsx';
import { MemoryJourneyScene } from '../scenes/MemoryJourneyScene.jsx';
import { CountdownScene } from '../scenes/CountdownScene.jsx';
import { Reveal2027Scene } from '../scenes/Reveal2027Scene.jsx';
import { NewWorldScene } from '../scenes/NewWorldScene.jsx';
import { FinaleScene } from '../scenes/FinaleScene.jsx';

function StudioLightingEnvironment() {
  // 100% procedural offline HDR lighting rig for ultra-rich metallic gold reflections
  return (
    <Environment resolution={256} frames={1} environmentIntensity={1.15}>
      <Lightformer
        form="ring"
        intensity={3.2}
        color="#ffe8a6"
        position={[0, 8, 6]}
        rotation={[Math.PI / 3, 0, 0]}
        scale={14}
      />
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#38e8ff"
        position={[-10, 2, 4]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[12, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#b16bff"
        position={[10, 3, -2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[12, 8, 1]}
      />
      <Lightformer
        form="circle"
        intensity={4.0}
        color="#fff4d1"
        position={[0, 1, 12]}
        scale={6}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#f5a623"
        position={[0, -8, 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[18, 12, 1]}
      />
    </Environment>
  );
}

export function CinemaCanvas({
  sceneId,
  sceneProgress,
  portalActivating,
  onActivatePortal,
  timeLeft,
  fireworkTrigger,
  onTriggerFirework,
  lowQuality,
  prefersReducedMotion,
  replaySeed,
}) {
  const canLaunchFirework = sceneId === 'reveal' || sceneId === 'finale';
  const dpr = useMemo(() => (lowQuality ? [1, 1.35] : [1, 2]), [lowQuality]);

  return (
    <div
      className="fixed inset-0 w-full h-full z-0"
      onClick={() => {
        if (canLaunchFirework) onTriggerFirework();
      }}
    >
      <Canvas
        dpr={dpr}
        camera={{ fov: 50, near: 0.1, far: 300, position: [0, 0.5, 22] }}
        gl={{
          antialias: !lowQuality,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#03040a', 1);
        }}
      >
        <CameraRig
          sceneId={sceneId}
          progress={sceneProgress}
          portalActivating={portalActivating}
          prefersReducedMotion={prefersReducedMotion}
        />

        <StudioLightingEnvironment />

        <Suspense fallback={null}>
          {sceneId === 'universe' && (
            <UniverseScene key={`universe-${replaySeed}`} progress={sceneProgress} lowQuality={lowQuality} />
          )}
          {sceneId === 'portal' && (
            <PortalScene
              key={`portal-${replaySeed}`}
              activating={portalActivating}
              onActivate={onActivatePortal}
              lowQuality={lowQuality}
            />
          )}
          {sceneId === 'memories' && (
            <MemoryJourneyScene key={`memories-${replaySeed}`} progress={sceneProgress} lowQuality={lowQuality} />
          )}
          {sceneId === 'countdown' && (
            <CountdownScene key={`countdown-${replaySeed}`} timeLeft={timeLeft} lowQuality={lowQuality} />
          )}
          {sceneId === 'reveal' && (
            <Reveal2027Scene
              key={`reveal-${replaySeed}`}
              progress={sceneProgress}
              fireworkTrigger={fireworkTrigger}
              lowQuality={lowQuality}
            />
          )}
          {sceneId === 'newworld' && (
            <NewWorldScene key={`newworld-${replaySeed}`} lowQuality={lowQuality} />
          )}
          {sceneId === 'finale' && (
            <FinaleScene
              key={`finale-${replaySeed}`}
              fireworkTrigger={fireworkTrigger}
              lowQuality={lowQuality}
            />
          )}
        </Suspense>

        <EffectComposer multisampling={lowQuality ? 0 : 2}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.88}
            intensity={lowQuality ? 0.40 : 0.56}
            radius={0.68}
          />
          <Vignette eskil={false} offset={0.30} darkness={0.44} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
