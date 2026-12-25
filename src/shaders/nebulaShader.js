export const nebulaVertexShader = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const nebulaFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uBrightness;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform vec3 uGold;
  varying vec3 vWorldDir;

  // Compact 3D value noise for smooth nebula clouds
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec3(11.3, -7.2, 5.1);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vWorldDir);
    float t = uTime * 0.015;

    // Swirled domain warp for milky way / nebula bands
    vec3 p = d * 2.6 + vec3(t, -t * 0.6, t * 0.4);
    float warp = fbm(p);
    float band = fbm(p * 1.4 + warp * 1.6 + vec3(0.0, t * 0.5, 0.0));
    float fine = fbm(p * 3.1 - warp * 1.1);

    // Galactic plane emphasis tilted slightly
    float plane = 1.0 - abs(dot(d, normalize(vec3(0.25, 0.88, 0.35))));
    plane = pow(clamp(plane, 0.0, 1.0), 2.2);

    vec3 base = vec3(0.008, 0.011, 0.028);
    vec3 bluePurple = mix(uColorA, uColorB, smoothstep(0.28, 0.72, band));
    vec3 violetMagenta = mix(bluePurple, uColorC, smoothstep(0.42, 0.82, fine) * 0.7);
    vec3 nebula = violetMagenta * smoothstep(0.32, 0.82, band) * (0.35 + plane * 0.95);

    // Golden warm core veins
    float goldMask = smoothstep(0.58, 0.92, band * fine * 1.85) * (0.3 + plane * 1.1);
    nebula += uGold * goldMask * 0.65;

    // Subtle deep horizon glow
    vec3 col = base + nebula * (0.55 + 0.55 * uBrightness);
    gl_FragColor = vec4(col, 1.0);
  }
`;
