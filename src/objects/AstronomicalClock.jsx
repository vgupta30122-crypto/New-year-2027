import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';
import { pad2 } from '../hooks/useCountdown.js';
import { getSoftGlowTexture } from '../utils/particleTexture.js';

function createLabelTexture(text, color = '#9ad9ff') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function AstronomicalClock({ timeLeft }) {
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const innerRingRef = useRef();
  const secondSweepRef = useRef();
  const vortexParticlesRef = useRef();

  const sparkTex = useMemo(() => getSoftGlowTexture('clock-dust'), []);
  const tickAngles = useMemo(() => Array.from({ length: 60 }, (_, i) => (i / 60) * Math.PI * 2), []);

  const vortexGeo = useMemo(() => {
    const count = 850;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const meta = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 5.4 + Math.random() * 5.2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
      meta[i * 2] = a;
      meta[i * 2 + 1] = r;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 2));
    return geo;
  }, []);

  const displayTime = `${pad2(timeLeft.days)} : ${pad2(timeLeft.hours)} : ${pad2(timeLeft.minutes)} : ${pad2(timeLeft.seconds)}`;
  const secProgress = 1 - timeLeft.seconds / 60;

  const labelTextures = useMemo(
    () => [
      { x: -2.42, tex: createLabelTexture('DAYS', '#9ad9ff') },
      { x: -0.82, tex: createLabelTexture('HOURS', '#9ad9ff') },
      { x: 0.82, tex: createLabelTexture('MINUTES', '#9ad9ff') },
      { x: 2.42, tex: createLabelTexture('SECONDS', '#ffe494') },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const isFinalMinute = timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0;
    const speed = isFinalMinute ? 2.8 : 1.0;

    if (outerRingRef.current) outerRingRef.current.rotation.z += dt * 0.1 * speed;
    if (midRingRef.current) {
      midRingRef.current.rotation.z -= dt * 0.22 * speed;
      midRingRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += dt * 0.38 * speed;
    }
    if (secondSweepRef.current) {
      const targetAngle = -((timeLeft.seconds / 60) * Math.PI * 2) + Math.PI / 2;
      secondSweepRef.current.rotation.z = targetAngle;
    }
    if (vortexParticlesRef.current) {
      const pos = vortexParticlesRef.current.geometry.attributes.position.array;
      const meta = vortexParticlesRef.current.geometry.attributes.aMeta.array;
      for (let i = 0; i < meta.length / 2; i++) {
        meta[i * 2] += dt * (0.28 + (i % 5) * 0.07) * (isFinalMinute ? 2.5 : 1.0);
        const a = meta[i * 2];
        const r = meta[i * 2 + 1];
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = Math.sin(a) * r;
      }
      vortexParticlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Dramatic rim and face lighting */}
      <pointLight position={[0, 3, 5]} color="#ffe494" intensity={6.5} distance={24} decay={2} />
      <pointLight position={[-6, -2, -2]} color="#7f4dff" intensity={5} distance={22} decay={2} />
      <pointLight position={[6, 2, -2]} color="#38e8ff" intensity={5} distance={22} decay={2} />

      {/* Outer astronomical clock ring + 60 glowing tick bars */}
      <group ref={outerRingRef}>
        <mesh>
          <torusGeometry args={[5.8, 0.11, 20, 120]} />
          <meshStandardMaterial color="#f0c259" metalness={0.95} roughness={0.18} emissive="#c98212" emissiveIntensity={0.4} />
        </mesh>
        {tickAngles.map((a, i) => {
          const isMajor = i % 5 === 0;
          const isActive = i === timeLeft.seconds;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 5.28, Math.sin(a) * 5.28, 0.08]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[isMajor ? 0.42 : 0.2, isMajor ? 0.08 : 0.04, 0.08]} />
              <meshBasicMaterial color={isActive ? '#ffffff' : isMajor ? '#ffe494' : '#38e8ff'} />
            </mesh>
          );
        })}
      </group>

      {/* Mid counter-rotating violet/gold armillary ring */}
      <group ref={midRingRef}>
        <mesh>
          <torusGeometry args={[4.65, 0.06, 16, 100]} />
          <meshStandardMaterial color="#a855ff" emissive="#8f4dff" emissiveIntensity={1.1} metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0.4, 0]}>
          <torusGeometry args={[6.4, 0.04, 12, 96]} />
          <meshBasicMaterial color="#38e8ff" transparent opacity={0.42} />
        </mesh>
      </group>

      {/* Inner golden ring */}
      <group ref={innerRingRef}>
        <mesh>
          <torusGeometry args={[4.15, 0.045, 16, 96]} />
          <meshBasicMaterial color="#ffe494" transparent opacity={0.82} />
        </mesh>
      </group>

      {/* Sweeping second energy needle */}
      <group ref={secondSweepRef}>
        <mesh position={[2.45, 0, 0.14]}>
          <boxGeometry args={[0.95, 0.07, 0.07]} />
          <meshBasicMaterial color="#38e8ff" />
        </mesh>
        <mesh position={[4.85, 0, 0.14]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshBasicMaterial color="#fff6d6" />
        </mesh>
      </group>

      {/* Progress arc sweeping toward midnight */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[4.95, 0.055, 12, 96, Math.max(0.05, secProgress * Math.PI * 2)]} />
        <meshBasicMaterial color="#38e8ff" transparent opacity={0.9} />
      </mesh>

      {/* Subtle dark frosted backing disc so 3D numbers pop dramatically */}
      <mesh position={[0, 0, -0.35]}>
        <circleGeometry args={[4.2, 64]} />
        <meshBasicMaterial color="#040511" transparent opacity={0.62} />
      </mesh>

      {/* Live 3D glowing countdown typography */}
      <Center position={[0, 0.28, 0.25]}>
        <Text3D
          font={`${import.meta.env.BASE_URL}fonts/helvetiker_bold.typeface.json`}
          size={0.78}
          height={0.22}
          curveSegments={6}
          bevelEnabled
          bevelThickness={0.025}
          bevelSize={0.018}
          bevelSegments={3}
        >
          {displayTime}
          <meshStandardMaterial
            color="#fff6d6"
            emissive="#f7c948"
            emissiveIntensity={1.15}
            metalness={0.85}
            roughness={0.14}
          />
        </Text3D>
      </Center>

      {/* Crisp offline-safe unit captions below each number pair */}
      <group position={[0, -0.72, 0.28]}>
        {labelTextures.map((item) => (
          <mesh key={item.x} position={[item.x, 0, 0]}>
            <planeGeometry args={[1.38, 0.34]} />
            <meshBasicMaterial map={item.tex} transparent depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Subtle orbiting round glow particles accelerating as midnight nears */}
      <points ref={vortexParticlesRef} geometry={vortexGeo}>
        <pointsMaterial
          color="#ffe494"
          size={0.22}
          map={sparkTex}
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
