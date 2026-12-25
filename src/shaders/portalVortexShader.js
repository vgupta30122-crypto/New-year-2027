export const portalVortexVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const portalVortexFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r > 1.0) discard;

    float angle = atan(centered.y, centered.x);
    float speed = 1.0 + uCharge * 4.2;

    // Seamless periodic polar coordinates — ZERO atan2 wrap seam!
    float swirl = angle + (1.0 - r) * (5.2 + uCharge * 5.8) - uTime * speed;
    vec2 p1 = vec2(cos(swirl), sin(swirl)) * (1.8 + r * 3.4) + vec2(uTime * 0.15, -uTime * 0.12);
    vec2 p2 = vec2(cos(-swirl * 0.8 + 1.4), sin(-swirl * 0.8 + 1.4)) * (2.6 + r * 4.2) - vec2(0.0, uTime * 0.25);

    float n1 = fbm(p1);
    float n2 = fbm(p2);
    float bands = sin(swirl * 3.0 + n1 * 4.6) * 0.5 + 0.5;
    float fine = sin(swirl * 5.0 - n2 * 3.4 + r * 12.0) * 0.5 + 0.5;

    vec3 deepVoid = vec3(0.015, 0.01, 0.075);
    vec3 violet = vec3(0.52, 0.20, 0.98);
    vec3 cyan = vec3(0.14, 0.86, 1.0);
    vec3 gold = vec3(1.0, 0.80, 0.34);

    vec3 col = mix(deepVoid, violet, smoothstep(0.15, 0.9, bands) * (0.42 + r * 0.5));
    col = mix(col, cyan, smoothstep(0.42, 0.95, fine * (0.38 + n1)) * (0.52 + uCharge * 0.45));

    // Rim energy ring (smoothly tapered, no harsh blowout)
    float rim = smoothstep(0.72, 0.94, r) * smoothstep(1.0, 0.93, r);
    col += mix(cyan, gold, sin(angle * 4.0 + uTime * 2.0) * 0.5 + 0.5) * rim * (1.35 + uCharge * 1.4);

    // Core doorway glow
    float core = exp(-r * r * (8.5 - uCharge * 4.8));
    col += mix(vec3(0.55, 0.86, 1.0), vec3(1.0, 0.9, 0.68), uCharge) * core * (0.95 + uCharge * 2.2);

    float alpha = smoothstep(1.0, 0.82, r) * (0.68 + core * 0.28 + rim * 0.4) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;
