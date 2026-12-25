import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MEMORY_THEMES } from '../constants/scenes.js';
import { audioManager } from '../audio/AudioManager.js';

function createMemoryCardTexture(theme) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext('2d');

  // Atmospheric gradient backdrop
  const g = ctx.createLinearGradient(0, 0, 512, 340);
  g.addColorStop(0, '#0a0b1e');
  g.addColorStop(0.55, '#19143a');
  g.addColorStop(1, '#0c0918');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 340);

  // Soft radiant orb symbolizing the memory
  const orb = ctx.createRadialGradient(256, 136, 12, 256, 136, 155);
  orb.addColorStop(0, theme.accent);
  orb.addColorStop(0.32, theme.color + '88');
  orb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 512, 340);

  // Delicate constellation dots
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 24; i++) {
    const x = 36 + Math.random() * 440;
    const y = 30 + Math.random() * 200;
    const r = 1 + Math.random() * 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Border frame
  ctx.strokeStyle = theme.color + 'aa';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 484, 312);

  // Typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6d6';
  ctx.font = '600 32px Cinzel, Georgia, serif';
  ctx.fillText(theme.title, 256, 245);

  ctx.fillStyle = 'rgba(235, 228, 255, 0.82)';
  ctx.font = '300 18px Inter, system-ui, sans-serif';
  ctx.fillText(theme.caption, 256, 286);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function SymbolicSculpture({ theme, index }) {
  const groupRef = useRef();
  const cardTex = useMemo(() => createMemoryCardTexture(theme), [theme]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime + index * 1.1;
    if (groupRef.current) {
      groupRef.current.position.y = theme.position[1] + Math.sin(t * 0.9) * 0.28;
      groupRef.current.rotation.y = Math.sin(t * 0.35) * 0.25;
    }
  });

  return (
    <group
      ref={groupRef}
      position={theme.position}
      onPointerOver={() => audioManager.playMemoryChime(index, theme.position)}
      onClick={(e) => {
        e.stopPropagation();
        audioManager.playMemoryChime(index, theme.position);
      }}
    >
      {/* Floating glowing memory photograph frame */}
      <mesh>
        <planeGeometry args={[2.9, 1.92]} />
        <meshBasicMaterial map={cardTex} transparent opacity={0.94} side={THREE.DoubleSide} />
      </mesh>
      {/* Subtle metallic gold backing rim */}
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[3.0, 2.02, 0.05]} />
        <meshStandardMaterial
          color="#f0c259"
          metalness={0.92}
          roughness={0.2}
          emissive={theme.color}
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Distinct symbolic 3D sculpture hovering above each memory frame */}
      <group position={[0, 1.65, 0.2]}>
        {theme.id === 'friendship' && (
          <group>
            <mesh rotation={[0.4, 0.2, 0]}>
              <torusGeometry args={[0.42, 0.06, 16, 48]} />
              <meshStandardMaterial color="#ffd97d" metalness={0.95} roughness={0.14} emissive="#f7c948" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0.28, 0, 0]} rotation={[-0.4, 0.5, 0.6]}>
              <torusGeometry args={[0.42, 0.06, 16, 48]} />
              <meshStandardMaterial color="#ff9cb5" metalness={0.85} roughness={0.2} emissive="#ff6b9d" emissiveIntensity={0.6} />
            </mesh>
          </group>
        )}
        {theme.id === 'happiness' && (
          <mesh>
            <icosahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial color="#ffe885" metalness={0.6} roughness={0.1} emissive="#f7c948" emissiveIntensity={1.1} />
          </mesh>
        )}
        {theme.id === 'achievements' && (
          <mesh rotation={[0, 0.4, 0]}>
            <octahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#fff1c2" metalness={0.96} roughness={0.12} emissive="#f5b841" emissiveIntensity={0.9} />
          </mesh>
        )}
        {theme.id === 'challenges' && (
          <group>
            <mesh>
              <dodecahedronGeometry args={[0.5, 0]} />
              <meshStandardMaterial color="#2a1c4d" metalness={0.9} roughness={0.22} emissive="#9b6bff" emissiveIntensity={0.65} />
            </mesh>
            <mesh rotation={[0.6, 0.8, 0]}>
              <torusGeometry args={[0.65, 0.03, 12, 36]} />
              <meshBasicMaterial color="#f7c948" />
            </mesh>
          </group>
        )}
        {theme.id === 'learning' && (
          <group>
            <mesh rotation={[0.7, 0.2, 0]}>
              <torusGeometry args={[0.52, 0.035, 12, 48]} />
              <meshBasicMaterial color="#38e8ff" />
            </mesh>
            <mesh rotation={[-0.7, 0.6, 0.3]}>
              <torusGeometry args={[0.42, 0.03, 12, 48]} />
              <meshBasicMaterial color="#a6c8ff" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.2, 20, 20]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        )}
        {theme.id === 'growth' && (
          <mesh rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.48, 0.92, 6]} />
            <meshStandardMaterial color="#64f4c8" metalness={0.7} roughness={0.15} emissive="#2fd9a6" emissiveIntensity={0.9} />
          </mesh>
        )}
        {theme.id === 'dreams' && (
          <group>
            <mesh>
              <sphereGeometry args={[0.46, 28, 28]} />
              <meshStandardMaterial color="#e678ff" metalness={0.5} roughness={0.12} emissive="#d94dff" emissiveIntensity={1.2} />
            </mesh>
            <mesh rotation={[1.2, 0.3, 0]}>
              <torusGeometry args={[0.74, 0.025, 12, 48]} />
              <meshBasicMaterial color="#ffe494" />
            </mesh>
          </group>
        )}
      </group>

      {/* Soft halo point light */}
      <pointLight color={theme.color} intensity={2.2} distance={8} decay={2} />
    </group>
  );
}

export function MemoryObjects() {
  return (
    <group>
      {MEMORY_THEMES.map((theme, idx) => (
        <SymbolicSculpture key={theme.id} theme={theme} index={idx} />
      ))}
    </group>
  );
}
