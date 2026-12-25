export const dissolveVertexShader = /* glsl */ `
  attribute vec3 aRandom;
  attribute float aSize;
  uniform float uTime;
  uniform float uDissolve;
  uniform float uPixelRatio;
  varying float vProgress;
  varying float vGold;

  void main() {
    // Stagger each particle's liftoff based on position and random seed
    float delay = (position.x * 0.08 + 0.5) * 0.35 + aRandom.x * 0.35;
    float p = clamp((uDissolve - delay * 0.65) / 0.58, 0.0, 1.0);
    float ease = p * p * (3.0 - 2.0 * p);

    vec3 pos = position;

    // Swirling golden wind outward and upward
    float angle = ease * (2.5 + aRandom.y * 4.0) + uTime * 0.18 * ease;
    float spread = ease * (3.5 + aRandom.z * 9.0);
    pos.x += cos(angle) * spread * 0.65 + (aRandom.x - 0.5) * ease * 5.0;
    pos.y += sin(angle * 0.8) * spread * 0.3 + ease * (2.0 + aRandom.y * 6.5);
    pos.z += (aRandom.z - 0.35) * ease * 10.0;

    // Subtle shimmer before dissolving
    pos.y += sin(uTime * 1.4 + aRandom.x * 18.0) * 0.03 * (1.0 - ease * 0.5);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPos.z, 1.0);
    float twinkle = 0.75 + 0.25 * sin(uTime * 5.0 + aRandom.y * 25.0);

    gl_PointSize = clamp(aSize * uPixelRatio * (180.0 / dist) * (1.0 + ease * 0.75) * (1.0 - p * 0.55), 1.0, 14.0);
    gl_Position = projectionMatrix * mvPos;

    vProgress = p;
    vGold = twinkle * (0.65 + aRandom.x * 0.35);
  }
`;

export const dissolveFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vProgress;
  varying float vGold;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = exp(-d * d * 20.0);
    vec3 warmWhite = vec3(1.0, 0.96, 0.82);
    vec3 pureGold = vec3(1.0, 0.76, 0.24);
    vec3 amber = vec3(0.92, 0.45, 0.16);

    vec3 col = mix(warmWhite, pureGold, smoothstep(0.0, 0.45, vProgress));
    col = mix(col, amber, smoothstep(0.55, 1.0, vProgress));

    float fadeOut = 1.0 - smoothstep(0.68, 1.0, vProgress);
    gl_FragColor = vec4(col * (1.2 + vGold * 0.6), glow * fadeOut * uOpacity);
  }
`;
