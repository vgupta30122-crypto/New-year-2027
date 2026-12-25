import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';
import { getSoftGlowTexture, getGoldFlareTexture } from '../utils/particleTexture.js';

export function GoldenYear2027({ progress = 0 }) {
  const heroGroupRef = useRef();
  const gatherParticlesRef = useRef();
  const shockwaveRef = useRef();
  const haloRef = useRef();
  const spotSweepRef = useRef();

  const sparkTexture = useMemo(() => getSoftGlowTexture('gold-spark'), []);
  const flareTexture = useMemo(() => getGoldFlareTexture(), []);

  // Converging golden particle swarm that gathers to form 2027
  const gatherData = useMemo(() => {
    const count = 1800;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const start = new Float32Array(count * 3);
    const target = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Scattered sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 10 + Math.random() * 14;
      start[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      start[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
      start[i * 3 + 2] = r * Math.cos(phi) - 3;

      // Target slab around the 2027 silhouette
      target[i * 3] = (Math.random() - 0.5) * 9.8;
      target[i * 3 + 1] = (Math.random() - 0.5) * 3.1;
      target[i * 3 + 2] = (Math.random() - 0.5) * 1.6;

      pos[i * 3] = start[i * 3];
      pos[i * 3 + 1] = start[i * 3 + 1];
      pos[i * 3 + 2] = start[i * 3 + 2];
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, start, target, count };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Choreograph emergence from progress (0..1)
    const gatherT = THREE.MathUtils.clamp(progress / 0.28, 0, 1);
    const emergeT = THREE.MathUtils.clamp((progress - 0.08) / 0.24, 0, 1);
    const emergeEase = 1 - Math.pow(1 - emergeT, 3);
    const shockT = THREE.MathUtils.clamp((progress - 0.28) / 0.32, 0, 1);

    if (heroGroupRef.current) {
      heroGroupRef.current.scale.setScalar(0.58 + emergeEase * 0.42);
      heroGroupRef.current.position.y = THREE.MathUtils.lerp(-1.4, 0.15, emergeEase) + Math.sin(t * 0.8) * 0.08;
      heroGroupRef.current.rotation.y = Math.sin(t * 0.35) * 0.08 + state.pointer.x * 0.12;
      heroGroupRef.current.rotation.x = state.pointer.y * 0.06;
    }

    if (gatherParticlesRef.current) {
      const pos = gatherParticlesRef.current.geometry.attributes.position.array;
      const gEase = gatherT * gatherT * (3 - 2 * gatherT);
      const explodeOut = Math.max(0, (progress - 0.4) / 0.45);
      for (let i = 0; i < gatherData.count; i++) {
        const i3 = i * 3;
        const sx = gatherData.start[i3];
        const sy = gatherData.start[i3 + 1];
        const sz = gatherData.start[i3 + 2];
        const tx = gatherData.target[i3];
        const ty = gatherData.target[i3 + 1];
        const tz = gatherData.target[i3 + 2];

        const bx = THREE.MathUtils.lerp(sx, tx, gEase);
        const by = THREE.MathUtils.lerp(sy, ty, gEase);
        const bz = THREE.MathUtils.lerp(sz, tz, gEase);

        pos[i3] = bx + tx * explodeOut * 1.65 + Math.sin(t * 1.8 + i) * 0.12 * explodeOut;
        pos[i3 + 1] = by + ty * explodeOut * 1.55 + Math.cos(t * 1.5 + i) * 0.12 * explodeOut;
        pos[i3 + 2] = bz + tz * explodeOut * 3.0;
      }
      gatherParticlesRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (shockwaveRef.current) {
      const s = 0.5 + shockT * 14.0;
      shockwaveRef.current.scale.set(s, s, 1);
      shockwaveRef.current.material.opacity = shockT > 0 && shockT < 1 ? (1 - shockT) * 0.75 : 0;
    }

    if (haloRef.current) {
      haloRef.current.material.opacity = 0.28 + emergeEase * 0.32;
      haloRef.current.scale.set(16 + emergeEase * 5.0, 9.5 + emergeEase * 2.5, 1);
    }

    if (spotSweepRef.current) {
      spotSweepRef.current.position.x = Math.sin(t * 0.7) * 7.5;
    }
  });

  const metalOpacity = THREE.MathUtils.clamp((progress - 0.06) / 0.2, 0, 1);
  const showYear = progress >= 0.05;

  return (
    <group>
      {/* Sweeping cinematic golden key light (balanced to avoid white blowout) */}
      <pointLight ref={spotSweepRef} position={[0, 4, 7]} color="#ffe9b0" intensity={10} distance={34} decay={1.7} />
      <pointLight position={[-7, -2, 3]} color="#b16bff" intensity={5.5} distance={24} decay={2} />
      <pointLight position={[7, 2, 3]} color="#38e8ff" intensity={4.8} distance={24} decay={2} />
      <pointLight position={[0, 0, -4]} color="#f7c948" intensity={9} distance={30} decay={1.6} />

      {/* Seamless radial golden atmospheric flare (ZERO rectangular edges!) */}
      <sprite ref={haloRef} position={[0, 0.2, -3.2]} scale={[16, 9.5, 1]}>
        <spriteMaterial
          map={flareTexture}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Expanding golden shockwave ring */}
      <mesh ref={shockwaveRef} position={[0, 0.2, -0.5]}>
        <ringGeometry args={[0.85, 1.0, 72]} />
        <meshBasicMaterial
          color="#ffe494"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Converging/exploding round silky golden particles */}
      <points ref={gatherParticlesRef} geometry={gatherData.geo}>
        <pointsMaterial
          color="#ffe28c"
          size={0.28}
          map={sparkTexture}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Giant premium metallic gold 3D "2027" */}
      <group ref={heroGroupRef} visible={showYear}>
        <Center>
          <Text3D
            font={`${import.meta.env.BASE_URL}fonts/helvetiker_bold.typeface.json`}
            size={2.75}
            height={0.78}
            curveSegments={14}
            bevelEnabled
            bevelThickness={0.11}
            bevelSize={0.075}
            bevelOffset={0}
            bevelSegments={6}
            letterSpacing={0.06}
          >
            2027
            <meshPhysicalMaterial
              color="#f2b830"
              emissive="#8a4e04"
              emissiveIntensity={0.28 + metalOpacity * 0.22}
              metalness={0.96}
              roughness={0.18}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
              reflectivity={1.0}
              envMapIntensity={1.65}
            />
          </Text3D>
        </Center>
      </group>
    </group>
  );
}
