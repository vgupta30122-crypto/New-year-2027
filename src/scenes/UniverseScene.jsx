import React from 'react';
import { NebulaDome } from '../objects/NebulaDome.jsx';
import { Starfield } from '../objects/Starfield.jsx';
import { DistantGalaxy } from '../objects/DistantGalaxy.jsx';
import { DistantPlanets } from '../objects/DistantPlanets.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';

export function UniverseScene({ progress = 0, lowQuality = false }) {
  // Slowly brighten the universe from complete midnight darkness
  const fadeIn = Math.min(1, progress * 3.8 + 0.15);

  return (
    <group>
      <fogExp2 attach="fog" args={['#040614', 0.008]} />
      <ambientLight intensity={0.28 * fadeIn} color="#6d84d6" />
      <directionalLight position={[14, 18, 12]} intensity={1.35 * fadeIn} color="#ffe3a8" />
      <directionalLight position={[-18, -8, -10]} intensity={0.75 * fadeIn} color="#7e4dff" />

      <NebulaDome
        brightness={0.62 + fadeIn * 0.42}
        colorA="#0f2366"
        colorB="#4b1a8a"
        colorC="#a12bb0"
        gold="#f5b841"
      />
      <Starfield count={lowQuality ? 3200 : 7500} opacity={fadeIn} warp={0.04} />
      <DistantGalaxy
        position={[0, 2.2, -56]}
        scale={1.08}
        count={lowQuality ? 2600 : 5400}
        opacity={Math.min(1, fadeIn * 1.15)}
      />
      <DistantPlanets />
      <CosmicDust count={lowQuality ? 220 : 480} color="#ffe49e" spread={40} size={0.18} opacity={0.78 * fadeIn} />
    </group>
  );
}
