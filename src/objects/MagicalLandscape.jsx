import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { terrainVertexShader, terrainFragmentShader } from '../shaders/terrainShader.js';
import { riverVertexShader, riverFragmentShader } from '../shaders/riverShader.js';
import { skyDawnVertexShader, skyDawnFragmentShader } from '../shaders/skyDawnShader.js';
import { getGoldFlareTexture } from '../utils/particleTexture.js';

function ridgeHeight(x, z) {
  // Carve a graceful central valley winding toward the golden sunrise
  const valleyCenter = Math.sin(z * 0.045) * 4.5;
  const distFromRiver = Math.abs(x - valleyCenter);
  const valleyMask = THREE.MathUtils.smoothstep(distFromRiver, 3.0, 26.0);

  const n1 = Math.sin(x * 0.14 + z * 0.09) * 3.8;
  const n2 = Math.cos(x * 0.27 - z * 0.18) * 1.9;
  const n3 = Math.abs(Math.sin(x * 0.09 - z * 0.07)) * 6.5;

  const backRise = THREE.MathUtils.smoothstep(-z, 25, 110) * 5.2;
  return valleyMask * (n1 + n2 + n3 + backRise + 1.8) - 0.6;
}

export function MagicalLandscape() {
  const terrainMatRef = useRef();
  const riverMatRef = useRef();
  const skyMatRef = useRef();

  const sunDir = useMemo(() => new THREE.Vector3(0, 0.08, -1).normalize(), []);
  const sunGlowTex = useMemo(() => getGoldFlareTexture(), []);

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(170, 170, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 42;
      pos.setZ(i, z);
      pos.setY(i, ridgeHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const riverGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(10.5, 140, 24, 90);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 46;
      const offset = Math.sin(z * 0.045) * 4.5;
      pos.setX(i, x + offset);
      pos.setZ(i, z);
      pos.setY(i, -0.35);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const terrainUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: sunDir },
      uSunColor: { value: new THREE.Color('#ffbe5c') },
      uRimColor: { value: new THREE.Color('#a468ff') },
      uFogColor: { value: new THREE.Color('#d97f6a') },
    }),
    [sunDir]
  );

  const riverUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const skyUniforms = useMemo(() => ({ uSunDir: { value: sunDir }, uTime: { value: 0 } }), [sunDir]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (terrainMatRef.current) terrainMatRef.current.uniforms.uTime.value += dt;
    if (riverMatRef.current) riverMatRef.current.uniforms.uTime.value += dt;
    if (skyMatRef.current) skyMatRef.current.uniforms.uTime.value += dt;
  });

  return (
    <group>
      {/* Dawn sky dome */}
      <mesh scale={[180, 180, 180]} frustumCulled={false}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={skyDawnVertexShader}
          fragmentShader={skyDawnFragmentShader}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Warm horizon golden sunrise orb with soft radial halo (no white washout!) */}
      <group position={[0, 4.8, -108]}>
        <mesh>
          <sphereGeometry args={[7.2, 36, 36]} />
          <meshBasicMaterial color="#ffd88a" />
        </mesh>
        <sprite scale={[38, 28, 1]}>
          <spriteMaterial
            map={sunGlowTex}
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Glowing futuristic mountain terrain */}
      <mesh geometry={terrainGeo}>
        <shaderMaterial
          ref={terrainMatRef}
          vertexShader={terrainVertexShader}
          fragmentShader={terrainFragmentShader}
          uniforms={terrainUniforms}
        />
      </mesh>

      {/* Flowing river of light */}
      <mesh geometry={riverGeo}>
        <shaderMaterial
          ref={riverMatRef}
          vertexShader={riverVertexShader}
          fragmentShader={riverFragmentShader}
          uniforms={riverUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
