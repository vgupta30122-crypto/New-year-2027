import React from 'react';
import { NebulaDome } from '../objects/NebulaDome.jsx';
import { Starfield } from '../objects/Starfield.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';
import { EnergyPortal } from '../objects/EnergyPortal.jsx';

export function PortalScene({ activating = false, onActivate, lowQuality = false }) {
  return (
    <group>
      <fogExp2 attach="fog" args={['#050412', 0.012]} />
      <ambientLight intensity={0.32} color="#6e63c9" />
      <directionalLight position={[8, 10, 10]} intensity={1.15} color="#fff1cc" />

      <NebulaDome
        brightness={activating ? 1.35 : 0.88}
        colorA="#102a7a"
        colorB="#5a1aa8"
        colorC="#0d9ab8"
        gold="#f7c948"
      />
      <Starfield count={lowQuality ? 2800 : 6200} warp={activating ? 1.8 : 0.08} opacity={0.95} />
      <CosmicDust count={lowQuality ? 200 : 420} color="#7fefff" spread={36} size={0.16} speed={activating ? 0.9 : 0.25} />
      <EnergyPortal activating={activating} onActivate={onActivate} />
    </group>
  );
}
