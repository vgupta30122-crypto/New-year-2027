export const starfieldVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uWarp;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Gentle forward drift when warping
    if (uWarp > 0.001) {
      pos.z = mod(pos.z + uTime * (18.0 + uWarp * 60.0) + 120.0, 240.0) - 120.0;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 1.0);

    float twinkle = 0.72 + 0.28 * sin(uTime * 1.8 + aPhase * 6.2831);
    float size = aSize * uPixelRatio * (190.0 / dist) * (1.0 + uWarp * 1.4);
    gl_PointSize = clamp(size, 1.0, 18.0);
    gl_Position = projectionMatrix * mvPosition;

    vColor = aColor;
    vAlpha = twinkle * uOpacity * smoothstep(220.0, 40.0, dist);
  }
`;

export const starfieldFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp bright core + silky halo
    float core = exp(-d * d * 28.0);
    float halo = smoothstep(0.5, 0.0, d) * 0.45;
    float intensity = core + halo;

    gl_FragColor = vec4(vColor * (1.1 + core * 0.8), intensity * vAlpha);
  }
`;
