import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSoftGlowTexture } from '../utils/particleTexture.js';

const ISLANDS = [
  { pos: [-11.5, 11.2, -44], scale: 1.9, speed: 0.65 },
  { pos: [16.5, 15.2, -58], scale: 2.25, speed: 0.5 },
  { pos: [-5.5, 15.8, -68], scale: 1.65, speed: 0.8 },
  { pos: [8.8, 5.8, -34], scale: 1.32, speed: 0.72 },
];

function FloatingIsland({ data, idx }) {
  const ref = useRef();
  const dropTex = useMemo(() => getSoftGlowTexture('lightfall'), []);

  const waterfallGeo = useMemo(() => {
    const count = 48;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.55;
      pos[i * 3 + 1] = -Math.random() * 8.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (ref.current) {
      ref.current.position.y = data.pos[1] + Math.sin(state.clock.elapsedTime * data.speed + idx * 1.4) * 0.9;
      ref.current.rotation.y += dt * 0.08;
    }
  });

  return (
    <group ref={ref} position={data.pos} scale={data.scale}>
      {/* Inverted crystalline rocky hull */}
      <mesh rotation={[Math.PI, 0, 0]} position={[0, -0.8, 0]}>
        <coneGeometry args={[2.1, 2.6, 7]} />
        <meshStandardMaterial color="#1f1a3d" roughness={0.55} metalness={0.35} emissive="#4d2b8a" emissiveIntensity={0.35} />
      </mesh>
      {/* Sunlit golden-moss crown */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[2.0, 2.15, 0.4, 7]} />
        <meshStandardMaterial color="#2f4d68" roughness={0.45} metalness={0.25} emissive="#38e8ff" emissiveIntensity={0.18} />
      </mesh>
      {/* Glowing floating crystal spire on top */}
      <mesh position={[0, 1.35, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#fff3cf" emissive="#f7c948" emissiveIntensity={1.25} metalness={0.4} roughness={0.1} />
      </mesh>
      {/* Energy ring underneath */}
      <mesh position={[0, -1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.04, 12, 36]} />
        <meshBasicMaterial color="#38e8ff" transparent opacity={0.75} />
      </mesh>
      {/* Shimmering lightfall underneath */}
      <points geometry={waterfallGeo} position={[0, -1.4, 0]}>
        <pointsMaterial
          color="#a3efff"
          size={0.38}
          map={dropTex}
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export function FloatingIslands() {
  return (
    <group>
      {ISLANDS.map((data, idx) => (
        <FloatingIsland key={idx} data={data} idx={idx} />
      ))}
    </group>
  );
}
