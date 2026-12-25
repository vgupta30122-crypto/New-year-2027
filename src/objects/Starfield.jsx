import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { starfieldVertexShader, starfieldFragmentShader } from '../shaders/starfieldShader.js';

export function Starfield({ count = 6500, warp = 0, opacity = 1, radius = 135 }) {
  const materialRef = useRef();
  const pointsRef = useRef();
  const { gl } = useThree();

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#cfe4ff'),
      new THREE.Color('#ffe8b6'),
      new THREE.Color('#b699ff'),
      new THREE.Color('#8beeff'),
    ];

    for (let i = 0; i < count; i++) {
      // Distribute stars evenly on a deep spherical shell plus inner field
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const r = radius * (0.28 + Math.pow(Math.random(), 0.55) * 0.72);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * palette.length)];
      const brightness = 0.65 + Math.random() * 0.35;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;

      // Occasional hero glowing stars
      sizes[i] = Math.random() > 0.965 ? 2.4 + Math.random() * 2.1 : 0.65 + Math.random() * 1.35;
      phases[i] = Math.random();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [count, radius]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uWarp: { value: 0 },
      uOpacity: { value: 1 },
    }),
    [gl]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      materialRef.current?.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += dt;
      materialRef.current.uniforms.uWarp.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uWarp.value,
        warp,
        dt * 3.0
      );
      materialRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uOpacity.value,
        opacity,
        dt * 2.5
      );
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * 0.008;
      pointsRef.current.rotation.x += dt * 0.002;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={starfieldVertexShader}
        fragmentShader={starfieldFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
