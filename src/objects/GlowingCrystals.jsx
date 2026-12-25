import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const CRYSTAL_CLUSTERS = [
  { pos: [-7.8, 0.6, -12], scale: 1.15, color: '#a855ff', rot: [0.15, 0.4, 0.22] },
  { pos: [8.4, 0.4, -15], scale: 1.3, color: '#38e8ff', rot: [-0.1, -0.3, -0.2] },
  { pos: [-11.5, 1.3, -24], scale: 1.5, color: '#f7c948', rot: [0.18, 0.2, 0.14] },
  { pos: [11.2, 1.2, -26], scale: 1.4, color: '#d94dff', rot: [-0.16, 0.5, -0.18] },
  { pos: [-6.4, 0.2, -31], scale: 0.95, color: '#38e8ff', rot: [0.1, 0.7, 0.26] },
  { pos: [7.6, 0.7, -38], scale: 1.25, color: '#f7c948', rot: [-0.12, -0.5, -0.14] },
];

export function GlowingCrystals() {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, i) => {
      child.rotation.y += 0.002 * (i % 2 === 0 ? 1 : -1);
      child.position.y = CRYSTAL_CLUSTERS[i].pos[1] + Math.sin(state.clock.elapsedTime * 1.1 + i) * 0.12;
    });
  });

  return (
    <group ref={groupRef}>
      {CRYSTAL_CLUSTERS.map((c, idx) => (
        <group key={idx} position={c.pos} rotation={c.rot} scale={c.scale}>
          <mesh position={[0, 1.1, 0]}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshPhysicalMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={0.95}
              metalness={0.2}
              roughness={0.08}
              transmission={0.35}
              transparent
              opacity={0.92}
            />
          </mesh>
          <mesh position={[0.55, 0.55, 0.2]} rotation={[0.3, 0, -0.45]}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial
              color="#fff6d6"
              emissive={c.color}
              emissiveIntensity={1.1}
              metalness={0.3}
              roughness={0.12}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
