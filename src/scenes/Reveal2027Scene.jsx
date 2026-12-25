import React, { useEffect, useRef } from 'react';
import { NebulaDome } from '../objects/NebulaDome.jsx';
import { Starfield } from '../objects/Starfield.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';
import { GoldenYear2027 } from '../objects/GoldenYear2027.jsx';
import { FireworksSystem } from '../objects/FireworksSystem.jsx';
import { audioEngine } from '../audio/AudioEngine.js';

export function Reveal2027Scene({ progress = 0, fireworkTrigger = 0, lowQuality = false }) {
  const boomedRef = useRef(false);

  useEffect(() => {
    if (progress >= 0.26 && !boomedRef.current) {
      boomedRef.current = true;
      audioEngine.playRevealBoom();
    }
    if (progress < 0.08) {
      boomedRef.current = false;
    }
  }, [progress]);

  // Brightness ramps dramatically as 2027 emerges from darkness
  const glow = Math.min(1, progress * 1.65);

  return (
    <group>
      <fogExp2 attach="fog" args={['#090512', 0.008]} />
      <ambientLight intensity={0.28 + glow * 0.45} color="#ffd99a" />
      <directionalLight position={[12, 14, 14]} intensity={1.8 + glow * 1.4} color="#fff1c7" />
      <directionalLight position={[-12, 4, 8]} intensity={0.85} color="#9e6bff" />

      <NebulaDome
        brightness={0.22 + glow * 1.1}
        colorA="#1a124a"
        colorB="#5e1b85"
        colorC="#c95b1e"
        gold="#ffd166"
      />
      <Starfield count={lowQuality ? 3000 : 6800} opacity={0.45 + glow * 0.55} warp={0.05} />
      <CosmicDust
        count={lowQuality ? 260 : 580}
        color="#ffe496"
        spread={44}
        size={0.18}
        speed={0.42}
        opacity={0.4 + glow * 0.55}
      />
      <GoldenYear2027 progress={progress} />
      <FireworksSystem
        active={progress > 0.16}
        manualTrigger={fireworkTrigger}
        rate={lowQuality ? 1.0 : 1.65}
        spawnBounds={{ x: 18, yMin: -1.5, yMax: 7.5, zMin: -16, zMax: -5 }}
      />
    </group>
  );
}
