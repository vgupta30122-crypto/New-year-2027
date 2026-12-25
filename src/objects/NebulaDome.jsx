import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { nebulaVertexShader, nebulaFragmentShader } from '../shaders/nebulaShader.js';

export function NebulaDome({ brightness = 0.85, colorA = '#11256b', colorB = '#49198a', colorC = '#9c2ea8', gold = '#f5b841' }) {
  const matRef = useRef();
  const geoRef = useRef();
  const targetsRef = useRef({
    a: new THREE.Color(colorA),
    b: new THREE.Color(colorB),
    c: new THREE.Color(colorC),
    gold: new THREE.Color(gold),
  });

  useEffect(() => {
    targetsRef.current.a.set(colorA);
    targetsRef.current.b.set(colorB);
    targetsRef.current.c.set(colorC);
    targetsRef.current.gold.set(gold);
  }, [colorA, colorB, colorC, gold]);

  useEffect(() => {
    return () => {
      geoRef.current?.dispose();
      matRef.current?.dispose();
    };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBrightness: { value: brightness },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uColorC: { value: new THREE.Color(colorC) },
      uGold: { value: new THREE.Color(gold) },
    }),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!matRef.current) return;
    const t = targetsRef.current;
    matRef.current.uniforms.uTime.value += dt;
    matRef.current.uniforms.uBrightness.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uBrightness.value,
      brightness,
      dt * 1.4
    );
    matRef.current.uniforms.uColorA.value.lerp(t.a, dt * 1.2);
    matRef.current.uniforms.uColorB.value.lerp(t.b, dt * 1.2);
    matRef.current.uniforms.uColorC.value.lerp(t.c, dt * 1.2);
    matRef.current.uniforms.uGold.value.lerp(t.gold, dt * 1.2);
  });

  return (
    <mesh scale={[190, 190, 190]} frustumCulled={false}>
      <sphereGeometry ref={geoRef} args={[1, 48, 32]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={nebulaVertexShader}
        fragmentShader={nebulaFragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
