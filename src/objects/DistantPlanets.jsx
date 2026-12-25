import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { atmosphereVertexShader, atmosphereFragmentShader } from '../shaders/atmosphereShader.js';

function createPlanetTexture(color1, color2, color3) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, color1);
  grad.addColorStop(0.32, color2);
  grad.addColorStop(0.55, color3);
  grad.addColorStop(0.78, color2);
  grad.addColorStop(1, color1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle atmospheric swirl bands
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,214,0.06)' : 'rgba(15,10,45,0.12)';
    const y = Math.random() * 256;
    const h = 2 + Math.random() * 10;
    ctx.fillRect(0, y, 512, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function DistantPlanets() {
  const giantRef = useRef();
  const moonRef = useRef();
  const blueRef = useRef();

  const giantTex = useMemo(() => createPlanetTexture('#23164d', '#5c339c', '#c78c4e'), []);
  const blueTex = useMemo(() => createPlanetTexture('#0d244f', '#1c63a6', '#4dc9e6'), []);

  const ringTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.0, 'rgba(247,201,72,0)');
    g.addColorStop(0.18, 'rgba(247,201,72,0.55)');
    g.addColorStop(0.36, 'rgba(170,120,255,0.28)');
    g.addColorStop(0.55, 'rgba(255,236,184,0.72)');
    g.addColorStop(0.75, 'rgba(94,200,255,0.32)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 32);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const giantAtmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#b678ff') },
      uIntensity: { value: 1.05 },
      uPower: { value: 3.2 },
    }),
    []
  );

  const blueAtmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#42dcff') },
      uIntensity: { value: 1.2 },
      uPower: { value: 2.8 },
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (giantRef.current) giantRef.current.rotation.y += dt * 0.035;
    if (blueRef.current) blueRef.current.rotation.y -= dt * 0.05;
    if (moonRef.current) {
      moonRef.current.position.x = Math.cos(t * 0.16) * 11.5;
      moonRef.current.position.z = Math.sin(t * 0.16) * 11.5;
    }
  });

  return (
    <group>
      {/* Distant ringed violet-gold gas giant */}
      <group position={[-15.5, 9.2, -48]} rotation={[0.25, 0.4, -0.28]}>
        <mesh ref={giantRef}>
          <sphereGeometry args={[4.4, 48, 48]} />
          <meshStandardMaterial map={giantTex} roughness={0.62} metalness={0.08} />
        </mesh>
        <mesh scale={[1.09, 1.09, 1.09]}>
          <sphereGeometry args={[4.4, 36, 36]} />
          <shaderMaterial
            vertexShader={atmosphereVertexShader}
            fragmentShader={atmosphereFragmentShader}
            uniforms={giantAtmoUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.9, 9.6, 72]} />
          <meshBasicMaterial
            map={ringTex}
            side={THREE.DoubleSide}
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>
        {/* Orbiting golden moon */}
        <mesh ref={moonRef} position={[9.0, 0.8, 0]}>
          <sphereGeometry args={[0.58, 24, 24]} />
          <meshStandardMaterial color="#f0d9a8" roughness={0.7} metalness={0.1} />
        </mesh>
      </group>

      {/* Distant sapphire ice planet */}
      <group position={[16.5, -6.2, -45]}>
        <mesh ref={blueRef}>
          <sphereGeometry args={[3.0, 40, 40]} />
          <meshStandardMaterial map={blueTex} roughness={0.48} metalness={0.15} />
        </mesh>
        <mesh scale={[1.13, 1.13, 1.13]}>
          <sphereGeometry args={[3.0, 32, 32]} />
          <shaderMaterial
            vertexShader={atmosphereVertexShader}
            fragmentShader={atmosphereFragmentShader}
            uniforms={blueAtmoUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
