import React from 'react';
import { MagicalLandscape } from '../objects/MagicalLandscape.jsx';
import { FloatingIslands } from '../objects/FloatingIslands.jsx';
import { GlowingCrystals } from '../objects/GlowingCrystals.jsx';
import { Hello2027Title } from '../objects/Hello2027Title.jsx';
import { FireworksSystem } from '../objects/FireworksSystem.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';
import { Starfield } from '../objects/Starfield.jsx';

export function FinaleScene({ fireworkTrigger = 0, lowQuality = false }) {
  return (
    <group>
      <fogExp2 attach="fog" args={['#1f1233', 0.0068]} />
      <ambientLight intensity={0.45} color="#ffcf9e" />
      <directionalLight position={[0, 14, -32]} intensity={1.65} color="#ffcf82" />
      <directionalLight position={[8, 12, 16]} intensity={1.25} color="#fff2ce" />

      <MagicalLandscape />
      <FloatingIslands />
      <GlowingCrystals />
      <Hello2027Title />
      <Starfield count={lowQuality ? 1600 : 3200} opacity={0.52} radius={130} />
      <CosmicDust count={lowQuality ? 280 : 600} color="#ffe89c" spread={54} size={0.22} speed={0.38} opacity={0.88} />
      <FireworksSystem
        active
        manualTrigger={fireworkTrigger}
        rate={lowQuality ? 1.1 : 1.75}
        spawnBounds={{ x: 28, yMin: 9, yMax: 22, zMin: -46, zMax: -20 }}
      />
    </group>
  );
}
