import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSoftGlowTexture, getGalaxyCoreTexture } from '../utils/particleTexture.js';

export function DistantGalaxy({
  position = [0, 2.6, -56],
  rotation = [1.14, -0.22, 0.32],
  scale = 1.0,
  count = 6200,
  opacity = 1,
}) {
  const groupRef = useRef();

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const coreColor = new THREE.Color('#fff2cf');
    const midColor = new THREE.Color('#a46bff');
    const outerColor = new THREE.Color('#2fb8ff');
    const goldColor = new THREE.Color('#f7c948');

    const branches = 4;
    const radius = 23;

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.25) * radius;
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;
      const spinAngle = r * 0.31;
      const scatter = Math.pow(Math.random(), 1.65) * (0.95 + r * 0.24);

      const rx = (Math.random() - 0.5) * 2 * scatter;
      const ry = (Math.random() - 0.5) * 0.9 * scatter;
      const rz = (Math.random() - 0.5) * 2 * scatter;

      positions[i * 3] = Math.cos(branchAngle + spinAngle) * r + rx;
      positions[i * 3 + 1] = ry;
      positions[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * r + rz;

      const t = r / radius;
      const c = new THREE.Color();
      if (t < 0.24) {
        c.copy(coreColor).lerp(goldColor, t / 0.24);
      } else if (t < 0.62) {
        c.copy(goldColor).lerp(midColor, (t - 0.24) / 0.38);
      } else {
        c.copy(midColor).lerp(outerColor, (t - 0.62) / 0.38);
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  const spriteTexture = useMemo(() => getSoftGlowTexture('galaxy-star'), []);
  const coreTexture = useMemo(() => getGalaxyCoreTexture(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.04;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={groupRef}>
        <points geometry={geometry}>
          <pointsMaterial
            size={0.78}
            map={spriteTexture}
            vertexColors
            transparent
            opacity={0.78 * opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            sizeAttenuation
          />
        </points>
      </group>

      {/* Soft seamless radial-gradient volumetric core (no hard sphere/oval edges!) */}
      <sprite scale={[18, 12, 1]}>
        <spriteMaterial
          map={coreTexture}
          transparent
          opacity={0.78 * opacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}
