import * as THREE from 'three';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  createFlyResourcePool,
  createForestWorld,
  createKhryazhSyakayaModel,
  createPavutinModel,
  createSilkEchoModel,
  type FlyResourcePool,
  type ForestWorldHandle,
  type PavutinRig,
  type SilkEchoRig,
  type WaspRig,
} from './models';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import type { Vec3 } from './types';

let cachedSoftwareWebGL: boolean | null = null;

/**
 * Probes WebGL renderer capability once per module lifetime and caches the result,
 * preventing repeated throwaway canvas/WebGL context creation on screen changes.
 */
export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareWebGL !== null) {
    return cachedSoftwareWebGL;
  }
  try {
    if (typeof document === 'undefined') {
      cachedSoftwareWebGL = true;
      return true;
    }
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) {
      cachedSoftwareWebGL = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareWebGL = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareWebGL;
  } catch {
    cachedSoftwareWebGL = true;
    return true;
  }
}

const MysticalColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignetteStrength: { value: 0.38 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignetteStrength;
    varying vec2 vUv;
    void main() {
      vec4 col = texture2D(tDiffuse, vUv);
      vec3 c = col.rgb;
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadowTint = vec3(0.92, 0.96, 1.09);
      vec3 highlightTint = vec3(1.04, 1.01, 0.95);
      float hiMix = smoothstep(0.18, 0.88, luma);
      c *= mix(shadowTint, highlightTint, hiMix);
      vec2 distVec = (vUv - 0.5) * vec2(1.12, 1.0);
      float vig = smoothstep(0.38, 0.96, length(distVec));
      c *= mix(1.0, 1.0 - uVignetteStrength, vig);
      gl_FragColor = vec4(max(c, vec3(0.0)), col.a);
    }
  `,
};

function buildNocturnalEnvScene(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x070d19);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0x10223d,
      emissiveIntensity: 1.0,
      side: THREE.BackSide,
      roughness: 1,
    }),
  );
  envScene.add(skyDome);

  const moonDisk = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0xd9ecff,
      emissiveIntensity: 3.4,
      roughness: 0.4,
    }),
  );
  moonDisk.position.set(4, 11, -13);
  envScene.add(moonDisk);

  const canopyRing = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16, 7, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0x0d2624,
      emissiveIntensity: 0.75,
      side: THREE.BackSide,
      roughness: 1,
    }),
  );
  canopyRing.position.y = 2;
  envScene.add(canopyRing);

  const groundBounce = new THREE.Mesh(
    new THREE.CircleGeometry(18, 16),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0x111a14,
      emissiveIntensity: 0.65,
      roughness: 1,
    }),
  );
  groundBounce.rotation.x = -Math.PI / 2;
  groundBounce.position.y = -4;
  envScene.add(groundBounce);

  return envScene;
}

export interface WebMaterialPool {
  strandNormal: THREE.MeshStandardMaterial;
  strandBearing: THREE.MeshStandardMaterial;
  strandDecoy: THREE.MeshStandardMaterial;
  shapeStrandByType: Record<
    'triangle' | 'star' | 'circle' | 'decoy' | 'fan' | 'snare',
    THREE.MeshStandardMaterial
  >;
  shapeDewByType: Record<
    'triangle' | 'star' | 'circle' | 'decoy' | 'fan' | 'snare',
    THREE.MeshStandardMaterial
  >;
  dispose: () => void;
}

function createWebMaterialPool(): WebMaterialPool {
  const allMats: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    allMats.push(m);
    return m;
  };

  const strandNormal = track(
    new THREE.MeshStandardMaterial({
      color: 0xe4f1ff,
      emissive: 0x5d9eff,
      emissiveIntensity: 0.96,
      transparent: true,
      opacity: 0.84,
      roughness: 0.14,
      metalness: 0.18,
    }),
  );

  // Bearing strands glow warm gold-amber permanently so Great Pattern load-bearing lines stand out clearly
  const strandBearing = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe48c,
      emissive: 0xf0a828,
      emissiveIntensity: 1.65,
      transparent: true,
      opacity: 0.95,
      roughness: 0.1,
      metalness: 0.24,
    }),
  );

  const strandDecoy = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe6aa,
      emissive: 0xd98f24,
      emissiveIntensity: 1.18,
      transparent: true,
      opacity: 0.88,
      roughness: 0.12,
      metalness: 0.2,
    }),
  );

  const colors: Record<'triangle' | 'star' | 'circle' | 'decoy' | 'fan' | 'snare', { base: number; emissive: number }> = {
    triangle: { base: 0xf0f7ff, emissive: 0x72b6ff },
    star: { base: 0xd6e8ff, emissive: 0x6baeff },
    circle: { base: 0xc4fff0, emissive: 0x4fd2ad },
    decoy: { base: 0xffd77e, emissive: 0xcc821c },
    fan: { base: 0xe8dfff, emissive: 0x8f7cff },
    snare: { base: 0xffe4ad, emissive: 0xf2a83b },
  };

  const shapeStrandByType = {} as WebMaterialPool['shapeStrandByType'];
  const shapeDewByType = {} as WebMaterialPool['shapeDewByType'];
  (Object.keys(colors) as (keyof typeof colors)[]).forEach((shape) => {
    shapeStrandByType[shape] = track(
      new THREE.MeshStandardMaterial({
        color: colors[shape].base,
        emissive: colors[shape].emissive,
        emissiveIntensity: 1.12,
        transparent: true,
        opacity: 0.84,
        roughness: 0.14,
        metalness: 0.18,
      }),
    );
    shapeDewByType[shape] = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: colors[shape].emissive,
        emissiveIntensity: 1.25,
        transparent: true,
        opacity: 0.88,
        roughness: 0.08,
        metalness: 0.16,
      }),
    );
  });

  return {
    strandNormal,
    strandBearing,
    strandDecoy,
    shapeStrandByType,
    shapeDewByType,
    dispose: () => {
      allMats.forEach((m) => m.dispose());
    },
  };
}

export interface SharedThreeContext {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  moonKeyLight: THREE.DirectionalLight;
  heroRimLight: THREE.SpotLight;
  heroBounceLight: THREE.PointLight;
  envTarget: THREE.WebGLRenderTarget;
  composer: EffectComposer;
  ssaoPass: SSAOPass | null;
  bloomPass: UnrealBloomPass;
  bokehPass: BokehPass | null;
  gradePass: ShaderPass;
  outputPass: OutputPass;
  ensureUltraPasses: () => { ssaoPass: SSAOPass; bokehPass: BokehPass };
  textures: ProceduralTextureSet;
  flyPool: FlyResourcePool;
  sharedWebStrandGeo: THREE.BufferGeometry;
  sharedWebDewGeo: THREE.BufferGeometry;
  webMaterials: WebMaterialPool;
  world: ForestWorldHandle;
  pavutin: PavutinRig;
  echoRig: SilkEchoRig;
  wasp: WaspRig;
  reflectTarget: THREE.WebGLRenderTarget;
  reflectCam: THREE.PerspectiveCamera;
  anchorPosMap: Map<string, Vec3>;
  shadersCompiled: boolean;
  inUse: boolean;
  attachedMount: HTMLElement | null;
}

export interface AcquireRendererOptions {
  onLoadProgress?: (progress: number) => void;
}

let sharedContext: SharedThreeContext | null = null;

function createSharedThreeContext(
  mountEl: HTMLElement,
  onLoadProgress?: (progress: number) => void,
): SharedThreeContext {
  onLoadProgress?.(0.1);
  const isSoftwareGl = detectSoftwareWebGL();
  const w = Math.max(1, mountEl.clientWidth);
  const h = Math.max(1, mountEl.clientHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5),
  );
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d18);
  scene.fog = new THREE.FogExp2(0x070d18, 0.0175);

  // Bake nocturnal PMREM cubemap once for the lifetime of the shared renderer
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = buildNocturnalEnvScene();
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();

  onLoadProgress?.(0.35);

  const camera = new THREE.PerspectiveCamera(50, w / h, 0.07, 140);

  const hemiLight = new THREE.HemisphereLight(0x6b98d8, 0x0f1a13, 0.48);
  scene.add(hemiLight);

  const moonKeyLight = new THREE.DirectionalLight(0xd8ebff, 2.75);
  moonKeyLight.position.set(12, 26, -24);
  if (!isSoftwareGl) {
    moonKeyLight.castShadow = true;
    moonKeyLight.shadow.mapSize.set(1024, 1024);
    moonKeyLight.shadow.radius = 2.5;
    const d = 22;
    moonKeyLight.shadow.camera.left = -d;
    moonKeyLight.shadow.camera.right = d;
    moonKeyLight.shadow.camera.top = d;
    moonKeyLight.shadow.camera.bottom = -d;
    moonKeyLight.shadow.camera.near = 2;
    moonKeyLight.shadow.camera.far = 68;
    moonKeyLight.shadow.bias = -0.0005;
    moonKeyLight.shadow.normalBias = 0.02;
  }
  scene.add(moonKeyLight);

  const warmBounce = new THREE.DirectionalLight(0x9e6a36, 0.34);
  warmBounce.position.set(-10, 6, 14);
  scene.add(warmBounce);

  const heroRimLight = new THREE.SpotLight(0x6bb8ff, 5.8, 12.0, 0.64, 0.86, 1.35);
  heroRimLight.castShadow = false;
  heroRimLight.position.set(0.4, 2.2, 0.2);
  heroRimLight.target.position.set(0.4, 0.35, 3.2);
  scene.add(heroRimLight);
  scene.add(heroRimLight.target);

  const heroBounceLight = new THREE.PointLight(0x52824b, 1.25, 3.4, 2);
  heroBounceLight.castShadow = false;
  heroBounceLight.position.set(0.4, 0.14, 3.2);
  scene.add(heroBounceLight);

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));

  let ssaoPass: SSAOPass | null = null;

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    0.34,
    0.52,
    0.8,
  );
  bloomPass.enabled = !isSoftwareGl;
  composer.addPass(bloomPass);

  let bokehPass: BokehPass | null = null;

  const gradePass = new ShaderPass(MysticalColorGradeShader);
  gradePass.enabled = !isSoftwareGl;
  composer.addPass(gradePass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const ensureUltraPasses = () => {
    const curW = Math.max(1, renderer.domElement.clientWidth || w);
    const curH = Math.max(1, renderer.domElement.clientHeight || h);
    if (!ssaoPass) {
      ssaoPass = new SSAOPass(scene, camera, curW, curH, 16);
      ssaoPass.kernelRadius = 4.2;
      ssaoPass.minDistance = 0.004;
      ssaoPass.maxDistance = 0.07;
      ssaoPass.enabled = false;
      composer.insertPass(ssaoPass, 1);
      if (sharedContext) sharedContext.ssaoPass = ssaoPass;
    }
    if (!bokehPass) {
      bokehPass = new BokehPass(scene, camera, {
        focus: 5.5,
        aperture: 0.00022,
        maxblur: 0.0042,
      });
      bokehPass.enabled = false;
      const gradeIdx = composer.passes.indexOf(gradePass);
      composer.insertPass(bokehPass, gradeIdx >= 0 ? gradeIdx : composer.passes.length - 1);
      if (sharedContext) sharedContext.bokehPass = bokehPass;
    }
    return { ssaoPass, bokehPass };
  };

  onLoadProgress?.(0.42);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralTextures(maxAniso, (frac) => {
    onLoadProgress?.(0.42 + frac * 0.3);
  });
  const flyPool = createFlyResourcePool(textures);
  const sharedWebStrandGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 6);
  const sharedWebDewGeo = new THREE.SphereGeometry(0.02, 6, 6);
  const webMaterials = createWebMaterialPool();
  onLoadProgress?.(0.76);
  const world = createForestWorld(scene, textures, isSoftwareGl);

  const reflectTarget = new THREE.WebGLRenderTarget(256, 256, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
  });
  const reflectCam = new THREE.PerspectiveCamera(50, w / h, 0.1, 140);
  world.pondWaterUniforms.uReflectMap.value = reflectTarget.texture;

  const anchorPosMap = new Map<string, Vec3>();
  for (const a of world.anchors) {
    anchorPosMap.set(a.id, a.position);
  }

  onLoadProgress?.(0.86);

  const pavutin = createPavutinModel(textures);
  scene.add(pavutin.root);

  const echoRig = createSilkEchoModel(textures);
  echoRig.root.visible = false;
  scene.add(echoRig.root);

  const wasp = createKhryazhSyakayaModel(textures);
  wasp.root.visible = false;
  scene.add(wasp.root);
  onLoadProgress?.(0.93);

  const initPr = renderer.getPixelRatio();
  world.pondWaterUniforms.uResolution.value.set(w * initPr, h * initPr);

  let shadersCompiled = false;
  if (!isSoftwareGl) {
    // Pre-warm all hidden dynamic entities, web materials, beacons, and fly carapace shaders once at boot
    const prevEchoVis = echoRig.root.visible;
    const prevWaspVis = wasp.root.visible;
    const prevRainVis = world.rainInstances.visible;
    const prevWindVis = world.windStreaksInst.visible;
    const prevBeamsVis = world.moonBeamsGroup.visible;
    const prevBeaconVis = world.greatAnchorBeacons.map((b) => b.group.visible);

    echoRig.root.visible = true;
    wasp.root.visible = true;
    world.rainInstances.visible = true;
    world.windStreaksInst.visible = true;
    world.moonBeamsGroup.visible = true;
    world.greatAnchorBeacons.forEach((b) => {
      b.group.visible = true;
    });

    const warmupGroup = new THREE.Group();
    warmupGroup.position.set(0, -50, 0);
    // Pooled web strands & instanced closed web template shaders
    [webMaterials.strandNormal, webMaterials.strandBearing, webMaterials.strandDecoy].forEach((m) => {
      warmupGroup.add(new THREE.Mesh(sharedWebStrandGeo, m));
    });
    Object.values(webMaterials.shapeStrandByType).forEach((m) => {
      warmupGroup.add(new THREE.InstancedMesh(sharedWebStrandGeo, m, 1));
    });
    Object.values(webMaterials.shapeDewByType).forEach((m) => {
      warmupGroup.add(new THREE.InstancedMesh(sharedWebDewGeo, m, 1));
    });
    // Pooled fly species carapace/band/blur + eye/wing/bristle shaders
    Object.values(flyPool.carapaceBySpecies).forEach((m) => {
      warmupGroup.add(new THREE.Mesh(flyPool.thoraxGeo, m));
    });
    Object.values(flyPool.bandBySpecies).forEach((m) => {
      warmupGroup.add(new THREE.Mesh(flyPool.abdSegGeo, m));
    });
    Object.values(flyPool.blurBySpecies).forEach((m) => {
      warmupGroup.add(new THREE.Mesh(flyPool.blurGeo, m));
    });
    warmupGroup.add(new THREE.Mesh(flyPool.eyeGeo, flyPool.eyeMat));
    warmupGroup.add(new THREE.InstancedMesh(flyPool.bristleGeo, flyPool.darkLegMat, 1));
    [flyPool.wingMat, flyPool.haltereMat, flyPool.darkLegMat, flyPool.tearOrbMat, flyPool.silkWrapMat, flyPool.shadowDiscMat].forEach((m) => {
      warmupGroup.add(new THREE.Mesh(flyPool.unitSphereGeo, m));
    });
    scene.add(warmupGroup);

    renderer.compile(scene, camera);
    shadersCompiled = true;

    scene.remove(warmupGroup);
    warmupGroup.traverse((child) => {
      if (child instanceof THREE.InstancedMesh) {
        child.dispose();
      }
    });
    echoRig.root.visible = prevEchoVis;
    wasp.root.visible = prevWaspVis;
    world.rainInstances.visible = prevRainVis;
    world.windStreaksInst.visible = prevWindVis;
    world.moonBeamsGroup.visible = prevBeamsVis;
    world.greatAnchorBeacons.forEach((b, i) => {
      b.group.visible = prevBeaconVis[i] ?? false;
    });
  }

  onLoadProgress?.(1);

  return {
    renderer,
    isSoftwareGl,
    scene,
    camera,
    moonKeyLight,
    heroRimLight,
    heroBounceLight,
    envTarget,
    composer,
    ssaoPass,
    bloomPass,
    bokehPass,
    gradePass,
    outputPass,
    ensureUltraPasses,
    textures,
    flyPool,
    sharedWebStrandGeo,
    sharedWebDewGeo,
    webMaterials,
    world,
    pavutin,
    echoRig,
    wasp,
    reflectTarget,
    reflectCam,
    anchorPosMap,
    shadersCompiled,
    inUse: false,
    attachedMount: null,
  };
}

/**
 * Acquires the shared Three.js WebGLRenderer & pre-baked scene/texture/world pool
 * and attaches its canvas to `mountEl`. Reuses already compiled shaders & GPU memory.
 */
export function acquireThreeRenderer(
  mountEl: HTMLElement,
  options: AcquireRendererOptions = {},
): SharedThreeContext {
  const { onLoadProgress } = options;
  if (!sharedContext) {
    sharedContext = createSharedThreeContext(mountEl, onLoadProgress);
  } else {
    const w = Math.max(1, mountEl.clientWidth);
    const h = Math.max(1, mountEl.clientHeight);
    sharedContext.camera.aspect = w / h;
    sharedContext.camera.updateProjectionMatrix();
    sharedContext.renderer.setSize(w, h);
    sharedContext.composer.setSize(w, h);
    sharedContext.bloomPass.resolution.set(w, h);
    const pr = sharedContext.renderer.getPixelRatio();
    sharedContext.world.pondWaterUniforms.uResolution.value.set(w * pr, h * pr);
    onLoadProgress?.(1);
  }

  sharedContext.inUse = true;
  if (sharedContext.renderer.domElement.parentNode !== mountEl) {
    mountEl.appendChild(sharedContext.renderer.domElement);
  }
  sharedContext.attachedMount = mountEl;
  return sharedContext;
}

/**
 * Detaches the shared canvas from `mountEl` back into the warm pool without
 * disposing GPU contexts, compiled shaders, textures, or static world geometry.
 */
export function releaseThreeRenderer(
  ctx: SharedThreeContext | null,
  mountEl?: HTMLElement,
): void {
  if (!ctx) return;
  const host = mountEl ?? ctx.attachedMount;
  if (host && ctx.renderer.domElement.parentNode === host) {
    host.removeChild(ctx.renderer.domElement);
  }
  if (ctx.attachedMount === host || !mountEl) {
    ctx.attachedMount = null;
  }
  ctx.inUse = false;
}

/**
 * Permanently frees the pooled WebGLRenderer and all GPU resources.
 */
export function disposeSharedThreeRenderer(): void {
  const ctx = sharedContext;
  if (!ctx) return;
  sharedContext = null;

  if (ctx.attachedMount && ctx.renderer.domElement.parentNode === ctx.attachedMount) {
    ctx.attachedMount.removeChild(ctx.renderer.domElement);
  }
  ctx.attachedMount = null;
  ctx.inUse = false;

  ctx.sharedWebStrandGeo.dispose();
  ctx.sharedWebDewGeo.dispose();
  ctx.webMaterials.dispose();
  ctx.flyPool.dispose();
  ctx.echoRig.dispose();
  ctx.pavutin.dispose?.();
  ctx.wasp.dispose?.();
  ctx.moonKeyLight.shadow.map?.dispose();
  ctx.moonKeyLight.shadow.map = null;
  ctx.reflectTarget.dispose();
  ctx.world.dispose();
  ctx.textures.dispose();
  ctx.envTarget.dispose();
  ctx.ssaoPass?.dispose();
  ctx.bloomPass.dispose();
  ctx.bokehPass?.dispose();
  ctx.gradePass.dispose();
  ctx.outputPass.dispose();
  ctx.composer.dispose();
  ctx.renderer.dispose();
}

/**
 * Paces software WebGL rendering with `gl.fenceSync` polling and returns a
 * deterministic cancel function that aborts pending timeouts and deletes fences.
 */
export function scheduleGpuAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  postDrawDelayMs = 260,
): () => void {
  let cancelled = false;
  let timerId = 0;
  let rafId = 0;
  const gl = renderer.getContext() as WebGL2RenderingContext | null;
  let sync: WebGLSync | null = null;
  const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const cleanupSync = () => {
    if (sync && gl) {
      try {
        gl.deleteSync(sync);
      } catch {
        // Ignore context-lost sync deletion
      }
      sync = null;
    }
  };

  const scheduleNextFrame = () => {
    if (cancelled) return;
    timerId = window.setTimeout(() => {
      if (!cancelled) cb();
    }, postDrawDelayMs);
  };

  if (gl && typeof gl.fenceSync === 'function') {
    sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (cancelled) {
        cleanupSync();
        return;
      }
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED && nowMs - startMs < 240) {
        timerId = window.setTimeout(poll, 16);
      } else {
        cleanupSync();
        scheduleNextFrame();
      }
    };
    timerId = window.setTimeout(poll, 16);
  } else {
    scheduleNextFrame();
  }

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    window.cancelAnimationFrame(rafId);
    cleanupSync();
  };
}

/**
 * Schedules the first frame immediately without artificial software-WebGL pause,
 * returning a cancellation callback for strict unmount cleanup.
 */
export function scheduleInitialFrame(
  isSoftwareGl: boolean,
  cb: () => void,
): () => void {
  let cancelled = false;
  let rafId = 0;
  let timerId = 0;

  if (isSoftwareGl) {
    timerId = window.setTimeout(() => {
      if (!cancelled) cb();
    }, 0);
  } else {
    rafId = window.requestAnimationFrame(() => {
      if (!cancelled) cb();
    });
  }

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    window.cancelAnimationFrame(rafId);
  };
}
