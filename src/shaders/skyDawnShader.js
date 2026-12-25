export const skyDawnVertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const skyDawnFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uTime;
  varying vec3 vDir;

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
    vec3 d = normalize(vDir);
    float h = clamp(d.y, -0.2, 1.0);

    // Rich velvety midnight-indigo upper sky so golden HELLO 2027 & fireworks pop!
    vec3 zenith = vec3(0.015, 0.022, 0.095);
    vec3 mid = vec3(0.10, 0.06, 0.24);
    vec3 horizon = vec3(0.56, 0.24, 0.28);
    vec3 goldGlow = vec3(0.95, 0.62, 0.24);

    vec3 sky = mix(horizon, mid, smoothstep(-0.02, 0.24, h));
    sky = mix(sky, zenith, smoothstep(0.20, 0.62, h));

    float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
    // Warm controlled sunrise bloom concentrated strictly near the horizon
    float horizonMask = smoothstep(0.42, -0.05, h);
    sky += goldGlow * pow(sunAmt, 9.0) * 0.40 * horizonMask;
    sky += vec3(1.0, 0.84, 0.52) * pow(sunAmt, 72.0) * 0.48 * horizonMask;

    // Delicate rose-gold dawn wisps
    vec2 cloudUv = d.xz / (abs(d.y) + 0.3) * 1.4 + vec2(uTime * 0.008, 0.0);
    float cloud = noise(cloudUv * 2.2) * 0.6 + noise(cloudUv * 4.5) * 0.4;
    float cloudMask = smoothstep(0.48, 0.82, cloud) * smoothstep(0.0, 0.14, h) * smoothstep(0.52, 0.16, h);
    sky += mix(vec3(0.72, 0.34, 0.48), goldGlow, pow(sunAmt, 2.0)) * cloudMask * 0.22;

    gl_FragColor = vec4(sky, 1.0);
  }
`;
