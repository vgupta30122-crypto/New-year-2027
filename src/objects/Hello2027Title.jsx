import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text3D, Center } from '@react-three/drei';

export function Hello2027Title() {
  const ref = useRef();

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = 10.6 + Math.sin(t * 0.7) * 0.24;
    ref.current.rotation.y = Math.sin(t * 0.32) * 0.06 + state.pointer.x * 0.09;
    ref.current.rotation.x = state.pointer.y * 0.04;
  });

  return (
    <group ref={ref} position={[0, 10.6, -24]}>
      <pointLight position={[0, 2, 7]} color="#ffecc0" intensity={10} distance={34} decay={1.7} />
      <pointLight position={[0, -3, 3]} color="#f7c948" intensity={6.5} distance={26} decay={1.8} />
      <Center>
        <Text3D
          font={`${import.meta.env.BASE_URL}fonts/helvetiker_bold.typeface.json`}
          size={2.35}
          height={0.58}
          curveSegments={12}
          bevelEnabled
          bevelThickness={0.09}
          bevelSize={0.055}
          bevelSegments={5}
          letterSpacing={0.07}
        >
          HELLO 2027
          <meshPhysicalMaterial
            color="#f5be3d"
            emissive="#8a4e04"
            emissiveIntensity={0.34}
            metalness={0.96}
            roughness={0.18}
            clearcoat={1.0}
            clearcoatRoughness={0.1}
            envMapIntensity={1.6}
          />
        </Text3D>
      </Center>
    </group>
  );
}
