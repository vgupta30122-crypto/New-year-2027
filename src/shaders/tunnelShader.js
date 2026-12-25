export const tunnelVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const tunnelFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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
    float angle = vUv.x * 6.2831853;
    float depth = vUv.y;
    float flow = depth * 11.0 - uTime * uSpeed;

    // Seamless cylindrical mapping via cos/sin — ZERO vertical seam at 6 o'clock!
    float ca = cos(angle);
    float sa = sin(angle);
    float streakA = noise(vec2(ca * 2.4 + 4.0, sa * 2.4 + flow * 0.85));
    float streakB = noise(vec2(ca * 4.5 - sa * 1.8 + 8.0, sa * 4.5 + flow * 1.65));

    float ribbon = smoothstep(0.54, 0.92, sin(angle * 6.0 + streakA * 4.2 + depth * 14.0) * 0.5 + 0.5);
    float sparks = pow(streakB, 3.2);

    vec3 gold = vec3(1.0, 0.80, 0.34);
    vec3 col = mix(uColorA, uColorB, streakA);
    col = col * (0.28 + ribbon * 0.88) + gold * sparks * 1.15;

    float edgeFade = smoothstep(0.0, 0.14, depth) * smoothstep(1.0, 0.86, depth);
    gl_FragColor = vec4(col, (0.22 + ribbon * 0.40 + sparks * 0.32) * edgeFade * uOpacity);
  }
`;
