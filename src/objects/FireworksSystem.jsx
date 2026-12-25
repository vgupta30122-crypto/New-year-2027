import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '../audio/AudioEngine.js';

const PALETTES = [
  ['#fff6d6', '#f7c948', '#ff9d2e'],
  ['#c9f8ff', '#38e8ff', '#5c8cff'],
  ['#f5c4ff', '#d94dff', '#8f4dff'],
  ['#ffe4e8', '#ff75a0', '#f7c948'],
  ['#d8ffea', '#56f5c0', '#38e8ff'],
];

const MAX_BURSTS = 10;
const PARTICLES_PER_BURST = 160;
const TOTAL_PARTICLES = MAX_BURSTS * PARTICLES_PER_BURST;

export function FireworksSystem({
  active = true,
  manualTrigger = 0,
  spawnBounds = { x: 16, yMin: 1, yMax: 9, zMin: -18, zMax: -6 },
  soundEnabled = true,
  rate = 1.15,
}) {
  const pointsRef = useRef();
  const timerRef = useRef(0.35);

  const spriteTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,245,210,0.85)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  const state = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(TOTAL_PARTICLES * 3);
    const colors = new Float32Array(TOTAL_PARTICLES * 3);
    const velocities = new Float32Array(TOTAL_PARTICLES * 3);
    const ages = new Float32Array(TOTAL_PARTICLES);
    const lifetimes = new Float32Array(TOTAL_PARTICLES);

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      positions[i * 3 + 1] = -9999;
      ages[i] = 99;
      lifetimes[i] = 1;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return {
      geo,
      positions,
      colors,
      velocities,
      ages,
      lifetimes,
      nextBurst: 0,
    };
  }, []);

  const spawnBurst = (cx, cy, cz, playSound = true) => {
    const burstIdx = state.nextBurst % MAX_BURSTS;
    state.nextBurst += 1;
    const start = burstIdx * PARTICLES_PER_BURST;
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)].map((h) => new THREE.Color(h));
    const isRing = Math.random() > 0.65;

    for (let i = 0; i < PARTICLES_PER_BURST; i++) {
      const idx = start + i;
      const i3 = idx * 3;
      state.positions[i3] = cx;
      state.positions[i3 + 1] = cy;
      state.positions[i3 + 2] = cz;

      let vx, vy, vz;
      if (isRing) {
        const a = (i / PARTICLES_PER_BURST) * Math.PI * 2;
        const spd = 4.6 + Math.random() * 1.4;
        vx = Math.cos(a) * spd;
        vy = Math.sin(a) * spd;
        vz = (Math.random() - 0.5) * 1.2;
      } else {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2 * Math.PI;
        const phi = Math.acos(2 * v - 1);
        const spd = 2.6 + Math.random() * 4.8;
        vx = spd * Math.sin(phi) * Math.cos(theta);
        vy = spd * Math.sin(phi) * Math.sin(theta);
        vz = spd * Math.cos(phi);
      }

      state.velocities[i3] = vx;
      state.velocities[i3 + 1] = vy;
      state.velocities[i3 + 2] = vz;

      const c = palette[Math.floor(Math.random() * palette.length)];
      state.colors[i3] = c.r;
      state.colors[i3 + 1] = c.g;
      state.colors[i3 + 2] = c.b;

      state.ages[idx] = 0;
      state.lifetimes[idx] = 1.6 + Math.random() * 1.2;
    }

    if (playSound && soundEnabled) {
      audioEngine.playFireworkBurst(0.55 + Math.random() * 0.35, [cx, cy, cz]);
    }
  };

  // Dispose GPU buffers and sprite texture on unmount
  useEffect(() => {
    return () => {
      state.geo.dispose();
      spriteTex.dispose();
    };
  }, [state.geo, spriteTex]);

  // Respond to manual click-to-launch fireworks!
  useEffect(() => {
    if (manualTrigger <= 0) return;
    const x = (Math.random() - 0.5) * spawnBounds.x * 1.1;
    const y = spawnBounds.yMin + Math.random() * (spawnBounds.yMax - spawnBounds.yMin);
    const z = spawnBounds.zMin + Math.random() * (spawnBounds.zMax - spawnBounds.zMin);
    spawnBurst(x, y, z, true);
  }, [manualTrigger]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.04);

    if (active) {
      timerRef.current -= dt;
      if (timerRef.current <= 0) {
        timerRef.current = Math.max(0.42, (0.75 + Math.random() * 0.9) / rate);
        const x = (Math.random() - 0.5) * spawnBounds.x;
        const y = spawnBounds.yMin + Math.random() * (spawnBounds.yMax - spawnBounds.yMin);
        const z = spawnBounds.zMin + Math.random() * (spawnBounds.zMax - spawnBounds.zMin);
        spawnBurst(x, y, z, true);
      }
    }

    const pos = state.positions;
    const col = state.colors;
    const vel = state.velocities;
    const ages = state.ages;
    const life = state.lifetimes;

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      if (ages[i] >= life[i]) continue;
      ages[i] += dt;
      const p = ages[i] / life[i];
      const i3 = i * 3;

      if (p >= 1) {
        pos[i3 + 1] = -9999;
        continue;
      }

      // Drag and gentle gravity for graceful willow arcs
      vel[i3] *= 0.965;
      vel[i3 + 1] = vel[i3 + 1] * 0.965 - dt * 2.6;
      vel[i3 + 2] *= 0.965;

      pos[i3] += vel[i3] * dt;
      pos[i3 + 1] += vel[i3 + 1] * dt;
      pos[i3 + 2] += vel[i3 + 2] * dt;

      // Subtle sparkle fade near end of life
      const fade = p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1;
      col[i3] *= fade > 0.99 ? 1 : 0.96;
      col[i3 + 1] *= fade > 0.99 ? 1 : 0.96;
      col[i3 + 2] *= fade > 0.99 ? 1 : 0.96;
    }

    state.geo.attributes.position.needsUpdate = true;
    state.geo.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={state.geo} frustumCulled={false}>
      <pointsMaterial
        size={0.42}
        map={spriteTex}
        vertexColors
        transparent
        opacity={0.96}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
