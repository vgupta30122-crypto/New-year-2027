import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { portalVortexVertexShader, portalVortexFragmentShader } from '../shaders/portalVortexShader.js';
import { audioManager } from '../audio/AudioManager.js';

export function EnergyPortal({ activating = false, onActivate }) {
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const innerRingRef = useRef();
  const goldArcRef = useRef();
  const vortexMatRef = useRef();
  const waveRefs = useRef([]);
  const particlesRef = useRef();
  const chargeRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const particleGeo = useMemo(() => {
    const count = 900;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const meta = new Float32Array(count * 3); // angle, radius, speed
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 3.2 + Math.random() * 5.2;
      const z = (Math.random() - 0.5) * 4.5;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = Math.sin(angle) * r;
      pos[i * 3 + 2] = z;
      meta[i * 3] = angle;
      meta[i * 3 + 1] = r;
      meta[i * 3 + 2] = 0.4 + Math.random() * 1.1;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 3));
    return geo;
  }, []);

  const particleSprite = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,250,230,1)');
    g.addColorStop(0.35, 'rgba(247,201,72,0.8)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  const vortexUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCharge: { value: 0 },
      uOpacity: { value: 1 },
    }),
    []
  );

  // Ornamental rune ticks around the outer portal ring
  const runeAngles = useMemo(() => Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetCharge = activating ? 1 : hovered ? 0.35 : 0;
    chargeRef.current = THREE.MathUtils.lerp(chargeRef.current, targetCharge, dt * (activating ? 1.8 : 3.2));
    const charge = chargeRef.current;
    audioManager.setPortalIntensity(charge);

    if (vortexMatRef.current) {
      vortexMatRef.current.uniforms.uTime.value += dt;
      vortexMatRef.current.uniforms.uCharge.value = charge;
    }

    const speedBoost = 1 + charge * 6.5;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.18 * speedBoost;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z -= dt * 0.32 * speedBoost;
      midRingRef.current.rotation.x = Math.sin(t * 0.5) * 0.14;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += dt * 0.55 * speedBoost;
      innerRingRef.current.rotation.y = Math.cos(t * 0.4) * 0.16;
    }
    if (goldArcRef.current) {
      goldArcRef.current.rotation.z -= dt * 0.24 * speedBoost;
    }

    // Expanding energy waves
    waveRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const phase = ((t * (0.45 + charge * 0.85) + idx * 0.33) % 1);
      const s = 0.88 + phase * (1.25 + charge * 0.8);
      mesh.scale.set(s, s, 1);
      mesh.material.opacity = (1 - phase) * (0.35 + charge * 0.4);
    });

    // Swirling golden particle trails spiraling into the portal
    if (particlesRef.current) {
      const pos = particlesRef.current.geometry.attributes.position.array;
      const meta = particlesRef.current.geometry.attributes.aMeta.array;
      for (let i = 0; i < meta.length / 3; i++) {
        meta[i * 3] += dt * meta[i * 3 + 2] * (0.35 + charge * 2.1);
        const angle = meta[i * 3];
        const baseR = meta[i * 3 + 1];
        const pull = 1 - charge * 0.42;
        const r = baseR * pull + Math.sin(t * 1.5 + i) * 0.2;
        pos[i * 3] = Math.cos(angle) * r;
        pos[i * 3 + 1] = Math.sin(angle) * r;
        pos[i * 3 + 2] += dt * (0.4 + charge * 5.2);
        if (pos[i * 3 + 2] > 3.2) pos[i * 3 + 2] = -3.2;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.2, 0]}>
      {/* Central lighting illuminating the portal rim */}
      <pointLight color="#6c4dff" intensity={activating ? 12 : 5.5} distance={24} decay={2} />
      <pointLight position={[0, 0, 2]} color="#38e8ff" intensity={activating ? 9 : 4.2} distance={18} decay={2} />
      <pointLight position={[0, 2, -2]} color="#f7c948" intensity={activating ? 10 : 3.5} distance={20} decay={2} />

      {/* Custom GLSL swirling vortex interior */}
      <mesh
        onPointerOver={() => {
          setHovered(true);
          audioManager.playHover();
        }}
        onPointerOut={() => setHovered(false)}
        onClick={onActivate}
      >
        <circleGeometry args={[3.85, 72]} />
        <shaderMaterial
          ref={vortexMatRef}
          vertexShader={portalVortexVertexShader}
          fragmentShader={portalVortexFragmentShader}
          uniforms={vortexUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer sculpted dark-gold ring with glowing rune markers */}
      <group ref={outerRingRef}>
        <mesh>
          <torusGeometry args={[4.45, 0.14, 24, 96]} />
          <meshStandardMaterial
            color="#f0c259"
            metalness={0.96}
            roughness={0.18}
            emissive="#c98212"
            emissiveIntensity={activating ? 1.5 : 0.45}
          />
        </mesh>
        {runeAngles.map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 4.45, Math.sin(a) * 4.45, 0.16]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[i % 3 === 0 ? 0.34 : 0.18, 0.06, 0.08]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#38e8ff' : '#ffe494'} />
          </mesh>
        ))}
      </group>

      {/* Mid counter-rotating electric violet ring */}
      <group ref={midRingRef}>
        <mesh>
          <torusGeometry args={[4.05, 0.08, 16, 96]} />
          <meshBasicMaterial color="#a855ff" transparent opacity={0.92} />
        </mesh>
        {[0, 1, 2, 3].map((k) => {
          const a = (k / 4) * Math.PI * 2;
          return (
            <mesh key={k} rotation={[0, 0, a]}>
              <torusGeometry args={[4.12, 0.12, 12, 24, 0.72]} />
              <meshStandardMaterial
                color="#38e8ff"
                emissive="#38e8ff"
                emissiveIntensity={1.6}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>

      {/* Inner shimmering cyan energy ring */}
      <group ref={innerRingRef}>
        <mesh>
          <torusGeometry args={[3.72, 0.06, 16, 96]} />
          <meshBasicMaterial color="#5ef2ff" />
        </mesh>
      </group>

      {/* Floating segmented outer gold arcs */}
      <group ref={goldArcRef}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} rotation={[0, 0, (k * Math.PI * 2) / 3]}>
            <torusGeometry args={[5.05, 0.055, 12, 48, 1.35]} />
            <meshStandardMaterial
              color="#ffe494"
              emissive="#f7c948"
              emissiveIntensity={activating ? 2.2 : 0.9}
              metalness={0.95}
              roughness={0.12}
            />
          </mesh>
        ))}
      </group>

      {/* Expanding translucent energy waves */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            waveRefs.current[idx] = el;
          }}
        >
          <ringGeometry args={[3.9, 4.18, 64]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? '#38e8ff' : '#c06bff'}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Golden swirling particle trails */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={0.18}
          map={particleSprite}
          color="#ffe296"
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Interactive 3D-anchored CTA button inside the portal */}
      {!activating && (
        <Html center position={[0, -0.15, 0.4]} distanceFactor={11} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={onActivate}
            onMouseEnter={() => {
              setHovered(true);
              audioManager.playHover();
            }}
            onMouseLeave={() => setHovered(false)}
            className="group relative whitespace-nowrap px-7 py-3.5 rounded-full border border-cyan-300/70 bg-[#08071b]/70 backdrop-blur-md text-xs sm:text-sm font-semibold tracking-[0.28em] text-[#fff6d6] uppercase transition-all duration-300 hover:scale-105 hover:border-amber-300 hover:bg-[#140d33]/85 animate-pulse-glow cursor-pointer"
          >
            <span className="relative z-10 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-cyan-300 group-hover:bg-amber-300 transition-colors shadow-[0_0_12px_#38e8ff]" />
              ENTER THE FUTURE
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}
