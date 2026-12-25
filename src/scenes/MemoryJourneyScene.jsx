import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { tunnelVertexShader, tunnelFragmentShader } from '../shaders/tunnelShader.js';
import { Starfield } from '../objects/Starfield.jsx';
import { MemoryObjects } from '../objects/MemoryObjects.jsx';
import { DissolvingYear2026 } from '../objects/DissolvingYear2026.jsx';
import { CosmicDust } from '../objects/CosmicDust.jsx';

export function MemoryJourneyScene({ progress = 0, lowQuality = false }) {
  const tunnelMatRef = useRef();

  const tunnelUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 1.5 },
      uOpacity: { value: 0.78 },
      uColorA: { value: new THREE.Color('#3b1b8c') },
      uColorB: { value: new THREE.Color('#1a98c9') },
    }),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (tunnelMatRef.current) {
      tunnelMatRef.current.uniforms.uTime.value += dt;
    }
  });

  // Dissolve 2026 into golden particles during the final stretch of Scene 3
  const dissolve = THREE.MathUtils.clamp((progress - 0.84) / 0.16, 0, 1);
  const yearOpacity = THREE.MathUtils.clamp((progress - 0.72) / 0.08, 0, 1);

  return (
    <group>
      <fogExp2 attach="fog" args={['#060417', 0.018]} />
      <ambientLight intensity={0.42} color="#b49dff" />
      <directionalLight position={[0, 10, 10]} intensity={1.1} color="#ffe7b3" />

      {/* Magical energy tunnel extending deep along -Z */}
      <mesh position={[0, 0, -48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[10.8, 10.8, 118, 48, 1, true]} />
        <shaderMaterial
          ref={tunnelMatRef}
          vertexShader={tunnelVertexShader}
          fragmentShader={tunnelFragmentShader}
          uniforms={tunnelUniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Luminous guiding rings down the memory corridor */}
      {[-12, -24, -36, -48, -60, -72].map((z, idx) => (
        <mesh key={z} position={[0, 0, z]}>
          <torusGeometry args={[7.8, 0.045, 12, 64]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? '#f7c948' : '#38e8ff'}
            transparent
            opacity={0.32}
          />
        </mesh>
      ))}

      <Starfield count={lowQuality ? 2500 : 5200} warp={0.35} opacity={0.85} radius={110} />
      <MemoryObjects />
      <CosmicDust count={lowQuality ? 200 : 420} color="#ffe28c" spread={46} size={0.15} opacity={0.7} />

      {/* Giant 2026 particle sculpture dissolving into thousands of golden sparks */}
      <DissolvingYear2026 position={[0, 0.1, -86]} dissolve={dissolve} opacity={yearOpacity} />
    </group>
  );
}
