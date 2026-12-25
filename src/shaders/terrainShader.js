export const terrainVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying float vHeight;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vHeight = position.y;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const terrainFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uRimColor;
  uniform vec3 uFogColor;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying float vHeight;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Sunlit ridge diffuse
    float ndl = max(dot(n, normalize(uSunDir)), 0.0);
    // Fresnel rim lighting for magical glowing mountains
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

    // Glowing contour energy veins running horizontally near crests
    float contour = smoothstep(0.92, 0.99, sin(vHeight * 2.2 - uTime * 0.4) * 0.5 + 0.5);
    float ridgeMask = smoothstep(2.0, 11.0, vHeight);

    vec3 deepRock = vec3(0.04, 0.04, 0.11);
    vec3 duskRock = vec3(0.14, 0.09, 0.22);

    vec3 col = mix(deepRock, duskRock, ridgeMask);
    col += uSunColor * pow(ndl, 1.4) * (0.35 + ridgeMask * 0.9);
    col += uRimColor * fresnel * (0.4 + ridgeMask * 0.85);
    col += mix(vec3(0.24, 0.9, 1.0), uSunColor, ridgeMask) * contour * ridgeMask * 0.55;

    // Atmospheric distance mist
    float dist = length(vWorldPos - cameraPosition);
    float fog = smoothstep(22.0, 130.0, dist);
    col = mix(col, uFogColor, fog * 0.86);

    gl_FragColor = vec4(col, 1.0);
  }
`;
