import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { dissolveVertexShader, dissolveFragmentShader } from '../shaders/dissolveShader.js';

export function DissolvingYear2026({ position = [0, 0, -86], dissolve = 0, opacity = 1 }) {
  const matRef = useRef();
  const { gl } = useThree();

  const geometry = useMemo(() => {
    // Sample crisp high-resolution particles directly from an offscreen "2026" canvas render
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '700 185px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2026', canvas.width / 2, canvas.height / 2 + 8);

    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const pts = [];
    const rand = [];
    const sizes = [];

    const step = 4;
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const alpha = img[(y * canvas.width + x) * 4];
        if (alpha > 110 && Math.random() > 0.14) {
          const px = (x / canvas.width - 0.5) * 11.2;
          const py = -(y / canvas.height - 0.5) * 3.55;
          const pz = (Math.random() - 0.5) * 0.45;
          pts.push(px, py, pz);
          rand.push(Math.random(), Math.random(), Math.random());
          sizes.push(0.85 + Math.random() * 1.15);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute('aRandom', new THREE.Float32BufferAttribute(rand, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDissolve: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uOpacity: { value: 1 },
    }),
    [gl]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += dt;
    matRef.current.uniforms.uDissolve.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uDissolve.value,
      dissolve,
      dt * 2.8
    );
    matRef.current.uniforms.uOpacity.value = opacity;
  });

  return (
    <points position={position} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={dissolveVertexShader}
        fragmentShader={dissolveFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
