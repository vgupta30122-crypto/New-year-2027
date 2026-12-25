import React, { useEffect, useRef } from 'react';
import { NebulaDome } from '../objects/NebulaDome.jsx';
import { Starfield } from '../objects/Starfield.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';
import { AstronomicalClock } from '../objects/AstronomicalClock.jsx';
import { audioEngine } from '../audio/AudioEngine.js';

export function CountdownScene({ timeLeft, lowQuality = false }) {
  const prevSecRef = useRef(timeLeft.seconds);

  useEffect(() => {
    if (timeLeft.seconds !== prevSecRef.current) {
      prevSecRef.current = timeLeft.seconds;
      const isFinalTen =
        timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds <= 10;
      audioEngine.playCountdownTick(isFinalTen);
    }
  }, [timeLeft.seconds, timeLeft.days, timeLeft.hours, timeLeft.minutes]);

  return (
    <group>
      <fogExp2 attach="fog" args={['#040411', 0.012]} />
      <ambientLight intensity={0.32} color="#8ba0e8" />
      <directionalLight position={[10, 12, 12]} intensity={1.3} color="#ffe9b8" />

      <NebulaDome
        brightness={0.76}
        colorA="#0c1c54"
        colorB="#3e1478"
        colorC="#255aa8"
        gold="#f7c948"
      />
      <Starfield count={lowQuality ? 2600 : 5800} warp={0.12} opacity={0.92} />
      <CosmicDust count={lowQuality ? 180 : 360} color="#ffe296" spread={36} size={0.14} opacity={0.68} />
      <AstronomicalClock timeLeft={timeLeft} />
    </group>
  );
}
