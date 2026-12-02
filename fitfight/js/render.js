// Fit Fight — the look: flat toon shading with lavender shadows, ink outlines drawn from
// depth + normals, a gradient sky. Everything that should get an outline lives on layer 0;
// sky, name tags and effects live on layer 2 and are skipped by the outline pass.
import * as THREE from '../../assets/js/vendor/three/three.module.min.js';

export const FX_LAYER = 2;

// Colours (sRGB hex). Shade/lit are multipliers on each surface's own colour.
export const LOOK = {
  skyTop: 0x2f8fe6,
  skyMid: 0x7cc8f5,
  skyHorizon: 0xd6f1ff,
  fog: 0xc8e6fb,
  ink: 0x1d1838,
  shade: [0.50, 0.50, 0.92],   // shadow side: cool lavender
  lit: [1.04, 1.0, 0.94],      // sun side: a touch warm
  charShade: [0.78, 0.78, 1.1],  // fighters are lit a little brighter so they pop off the world
  charLit: [1.22, 1.18, 1.12],
};

// Two times of day: dusk for the lobby, day for the fight. Sky, haze, the toon light and the sun all change.
export const LOOKS = {
  day: {
    skyTop: 0x2f8fe6, skyMid: 0x7cc8f5, skyHorizon: 0xd6f1ff, fog: 0xc8e6fb,
    shade: LOOK.shade, lit: LOOK.lit, charShade: LOOK.charShade, charLit: LOOK.charLit, sun: [-28, 46, 22],
  },
  dusk: {
    skyTop: 0x241f8c, skyMid: 0x7a4bd6, skyHorizon: 0xff9f6e, fog: 0xc996c4,
    shade: [0.5, 0.42, 0.98], lit: [1.24, 1.0, 0.78], charShade: [0.74, 0.64, 1.12], charLit: [1.32, 1.16, 0.98], sun: [-44, 32, -22],
  },
};

// shared by every toon material, so the whole world can be re-lit at once
export const toonUniforms = {
  uShade: { value: new THREE.Vector3(...LOOK.shade) },
  uLit: { value: new THREE.Vector3(...LOOK.lit) },
  uShadeC: { value: new THREE.Vector3(...LOOK.charShade) },
  uLitC: { value: new THREE.Vector3(...LOOK.charLit) },
  uSunI: { value: 1.0 },
  uHatch: { value: 1.0 },
};

function gradient(steps) {
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => { data.set([v, v, v, 255], i * 4); });
  const t = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}
const RAMP = gradient([0, 0, 150, 255, 255]);     // shadow / half / lit

/**
 * A toon material. opts.rim adds a pale rim light (characters), opts.hatch adds faint
 * pen hatching in the shadows (world surfaces).
 */
export function toon(params = {}, opts = {}) {
  const m = new THREE.MeshToonMaterial({ gradientMap: RAMP, ...params });
  const rim = opts.rim ? 1 : 0, hatch = opts.hatch === false ? 0 : 1;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uShade = opts.rim ? toonUniforms.uShadeC : toonUniforms.uShade;
    sh.uniforms.uLit = opts.rim ? toonUniforms.uLitC : toonUniforms.uLit;
    sh.uniforms.uSunI = toonUniforms.uSunI;
    sh.uniforms.uHatch = toonUniforms.uHatch;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uShade; uniform vec3 uLit; uniform float uSunI; uniform float uHatch;`)
      .replace('#include <opaque_fragment>', `
        float ffLamb = max(dot(diffuseColor.rgb, vec3(0.3333)), 1e-4) * RECIPROCAL_PI * uSunI;
        float ffAmt = clamp(dot(reflectedLight.directDiffuse, vec3(0.3333)) / ffLamb, 0.0, 1.0);
        vec3 ffCol = diffuseColor.rgb * mix(uShade, uLit, ffAmt);
        #if ${hatch}
          float ffH = step(0.78, fract((gl_FragCoord.x - gl_FragCoord.y) * 0.16));
          ffCol *= 1.0 - 0.10 * ffH * (1.0 - ffAmt) * uHatch;
        #endif
        #if ${rim}
          float ffRim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
          ffCol += vec3(0.62, 0.68, 1.0) * ffRim * 0.5 * (1.0 - 0.5 * ffAmt);
        #endif
        outgoingLight = ffCol + totalEmissiveRadiance;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `ff-toon-${rim}-${hatch}`;
  return m;
}

/** Flat colour, no lighting (signs that glow, the sky). */
export function flat(params = {}) {
  return new THREE.MeshBasicMaterial(params);
}

export function createRenderer(canvas, { lowPower = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return renderer;
}

/** Sun: one directional light whose shadow box follows the player around. */
export function createSun(scene, mapSize = 2048) {
  const sun = new THREE.DirectionalLight(0xffffff, 1.0);
  sun.position.set(-28, 46, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mapSize, mapSize);
  const s = sun.shadow.camera;
  s.left = -30; s.right = 30; s.top = 30; s.bottom = -30; s.near = 1; s.far = 140;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const offset = sun.position.clone();
  sun.offset = offset;
  sun.follow = (p) => {
    // snap to shadow texels so shadows don't shimmer as the player moves
    const step = 60 / mapSize;
    const x = Math.round(p.x / step) * step, z = Math.round(p.z / step) * step;
    sun.target.position.set(x, 0, z);
    sun.position.set(x + offset.x, offset.y, z + offset.z);
  };
  return sun;
}

export function createSky(scene) {
  const geo = new THREE.SphereGeometry(900, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color(LOOK.skyTop) },
      mid: { value: new THREE.Color(LOOK.skyMid) },
      hor: { value: new THREE.Color(LOOK.skyHorizon) },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 top, mid, hor; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, h));
        c = mix(c, top, smoothstep(0.18, 0.75, h));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.layers.set(FX_LAYER);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  return sky;
}

/** re-light everything for a time of day */
export function applyLook(L, { sky, fog, sun }) {
  const u = sky.material.uniforms;
  u.top.value.setHex(L.skyTop); u.mid.value.setHex(L.skyMid); u.hor.value.setHex(L.skyHorizon);
  fog.color.setHex(L.fog);
  toonUniforms.uShade.value.set(...L.shade); toonUniforms.uLit.value.set(...L.lit);
  toonUniforms.uShadeC.value.set(...L.charShade); toonUniforms.uLitC.value.set(...L.charLit);
  sun.offset.set(...L.sun);
}

/**
 * Ink outlines. Renders the scene's normals + depth into a target, then draws dark lines
 * wherever depth jumps or the surface turns sharply, over the finished frame.
 */
export class Outline {
  constructor(renderer) {
    this.renderer = renderer;
    this.normalMat = new THREE.MeshNormalMaterial();
    this.target = new THREE.WebGLRenderTarget(4, 4, {
      depthTexture: new THREE.DepthTexture(4, 4),
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
    });
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false,
      uniforms: {
        tN: { value: this.target.texture }, tD: { value: this.target.depthTexture },
        texel: { value: new THREE.Vector2() }, near: { value: 0.1 }, far: { value: 1000 },
        ink: { value: new THREE.Color(LOOK.ink) }, thick: { value: 1.0 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D tN, tD; uniform vec2 texel; uniform float near, far, thick; uniform vec3 ink;
        varying vec2 vUv;
        float viewZ(float d){ float z = d * 2.0 - 1.0; return (2.0 * near * far) / (far + near - z * (far - near)); }
        void main(){
          vec2 o = texel * thick;
          float d0 = texture2D(tD, vUv).r;
          if (d0 >= 1.0) { // sky: only an edge if a neighbour is geometry
            float m = min(min(texture2D(tD, vUv + vec2(o.x,0.)).r, texture2D(tD, vUv - vec2(o.x,0.)).r),
                          min(texture2D(tD, vUv + vec2(0.,o.y)).r, texture2D(tD, vUv - vec2(0.,o.y)).r));
            float a = m < 1.0 ? 0.9 * (1.0 - smoothstep(90.0, 260.0, viewZ(m))) : 0.0;
            gl_FragColor = vec4(ink, a); return;
          }
          float z0 = viewZ(d0);
          // depth: second difference of 1/z is ~0 on flat surfaces, large at silhouettes and creases
          float w0 = 1.0 / z0;
          #define W(ox, oy) (1.0 / viewZ(texture2D(tD, vUv + vec2(ox, oy)).r))
          float lap = max(max(abs(W(-o.x, 0.) + W(o.x, 0.) - 2.0 * w0), abs(W(0., -o.y) + W(0., o.y) - 2.0 * w0)),
                          max(abs(W(-o.x, -o.y) + W(o.x, o.y) - 2.0 * w0), abs(W(-o.x, o.y) + W(o.x, -o.y) - 2.0 * w0))) / w0;
          float de = smoothstep(0.035, 0.09, lap);
          // normals: the biggest turn to any neighbour
          vec3 n0 = texture2D(tN, vUv).rgb * 2.0 - 1.0;
          #define N(ox, oy) (1.0 - dot(n0, texture2D(tN, vUv + vec2(ox, oy)).rgb * 2.0 - 1.0))
          float nd = max(max(max(N(o.x, 0.), N(-o.x, 0.)), max(N(0., o.y), N(0., -o.y))),
                         max(max(N(o.x, o.y), N(-o.x, -o.y)), max(N(-o.x, o.y), N(o.x, -o.y))));
          float ne = smoothstep(0.18, 0.4, nd);
          float e = max(de, ne);
          e *= 1.0 - smoothstep(70.0, 220.0, z0);      // lines fade into the distance
          gl_FragColor = vec4(ink, e * 0.92);
        }`,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  setSize(w, h, dpr) {
    this.target.setSize(Math.round(w * dpr), Math.round(h * dpr));
    this.mat.uniforms.texel.value.set(1 / (w * dpr), 1 / (h * dpr));
    this.mat.uniforms.thick.value = Math.max(1, dpr * 0.85);
  }
  render(scene, camera) {
    const r = this.renderer;
    const bg = scene.background, ov = scene.overrideMaterial, fog = scene.fog;
    const mask = camera.layers.mask;
    camera.layers.set(0);
    scene.background = null; scene.overrideMaterial = this.normalMat; scene.fog = null;
    r.setRenderTarget(this.target);
    r.setClearColor(0x8080ff, 1);
    r.clear();
    r.render(scene, camera);
    r.setRenderTarget(null);
    scene.background = bg; scene.overrideMaterial = ov; scene.fog = fog;
    camera.layers.mask = mask;
    this.mat.uniforms.near.value = camera.near;
    this.mat.uniforms.far.value = camera.far;
  }
  draw() {
    const r = this.renderer;
    const ac = r.autoClear; r.autoClear = false;
    r.render(this.scene, this.cam);
    r.autoClear = ac;
  }
}

/** Canvas → texture helper */
export function canvasTexture(w, h, draw, { repeat = null, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = aniso;
  return t;
}
