export const riverVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const riverFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float center = 1.0 - abs(vUv.x * 2.0 - 1.0);
    float bank = smoothstep(0.0, 0.35, center);

    float n1 = noise(vec2(vUv.x * 6.0, vUv.y * 18.0 - uTime * 1.1));
    float n2 = noise(vec2(vUv.x * 11.0 + 3.1, vUv.y * 28.0 - uTime * 1.7));
    float shimmer = pow(n1 * 0.55 + n2 * 0.45, 1.6);

    vec3 cyan = vec3(0.22, 0.88, 1.0);
    vec3 gold = vec3(1.0, 0.82, 0.38);
    vec3 violet = vec3(0.62, 0.36, 1.0);

    vec3 col = mix(violet, cyan, smoothstep(0.15, 0.65, center));
    col = mix(col, gold, smoothstep(0.55, 0.95, center) * 0.85 + shimmer * 0.45);
    col *= 0.85 + shimmer * 1.1;

    float horizonFade = smoothstep(1.0, 0.82, vUv.y) * smoothstep(0.0, 0.06, vUv.y);
    gl_FragColor = vec4(col, bank * horizonFade * 0.92);
  }
`;
