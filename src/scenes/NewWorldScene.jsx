import React from 'react';
import { MagicalLandscape } from '../objects/MagicalLandscape.jsx';
import { FloatingIslands } from '../objects/FloatingIslands.jsx';
import { GlowingCrystals } from '../objects/GlowingCrystals.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';
import { Starfield } from '../objects/Starfield.jsx';

export function NewWorldScene({ lowQuality = false }) {
  return (
    <group>
      <fogExp2 attach="fog" args={['#2b1a3d', 0.0072]} />
      <ambientLight intensity={0.45} color="#ffd0ad" />
      <directionalLight position={[0, 12, -40]} intensity={1.75} color="#ffcf82" />
      <directionalLight position={[-12, 10, 12]} intensity={0.75} color="#8e6bff" />

      <MagicalLandscape />
      <FloatingIslands />
      <GlowingCrystals />
      <Starfield count={lowQuality ? 1200 : 2400} opacity={0.38} radius={130} />
      <CosmicDust count={lowQuality ? 240 : 520} color="#ffe494" spread={48} size={0.22} speed={0.35} opacity={0.85} />
    </group>
  );
}
