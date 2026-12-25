import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function CosmicDust({ count = 420, color = '#ffe294', spread = 42, speed = 0.25, size = 0.16, opacity = 0.72 }) {
  const pointsRef = useRef();

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * spread;
      const y = (Math.random() - 0.5) * spread * 0.65;
      const z = (Math.random() - 0.5) * spread;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, basePositions: base };
  }, [count, spread]);

  const spriteTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,235,175,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime * speed;
    const pos = pointsRef.current.geometry.attributes.position.array;
    const px = state.pointer.x * 1.4;
    const py = state.pointer.y * 0.9;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const bx = basePositions[i3];
      const by = basePositions[i3 + 1];
      const bz = basePositions[i3 + 2];
      pos[i3] = bx + Math.sin(t + bz * 0.35) * 0.75 + px * (0.2 + (i % 5) * 0.08);
      pos[i3 + 1] = by + Math.cos(t * 0.8 + bx * 0.28) * 0.65 + py * (0.2 + (i % 4) * 0.08);
      pos[i3 + 2] = bz + Math.sin(t * 0.5 + by * 0.2) * 0.45;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={color}
        size={size}
        map={spriteTex}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
