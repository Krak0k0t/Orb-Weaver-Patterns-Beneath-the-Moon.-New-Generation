import * as THREE from 'three';
import { SilkClothSim } from './clothPhysics';
import {
  FIELD_DITCH_POS,
  groundHeightAt,
  MOON_BUD_SPOTS,
  MOTH_COCOON_SPOTS,
  POND_WATER_Y,
  ROOT_CACHE_SPOTS,
  ZERESHKI_ANCHORS,
} from './rules';
import { ChunkTerrainManager } from './terrainChunks';
import type { ProceduralTextureSet } from './textures';
import type {
  ActRealm,
  AnchorNode,
  FlySpecies,
  GraphicsQuality,
  ObstacleCollider,
} from './types';

export interface PavutinRig {
  root: THREE.Group;
  body: THREE.Group;
  abdomen: THREE.Mesh;
  spinneretGroup: THREE.Group;
  labrum: THREE.Group;
  eyelids: [THREE.Mesh, THREE.Mesh];
  brows: [THREE.Mesh, THREE.Mesh];
  pupils: THREE.Group[];
  chelicerae: [THREE.Group, THREE.Group];
  pedipalps: [THREE.Group, THREE.Group];
  pedipalpClaws: [THREE.Group, THREE.Group];
  legs: {
    hip: THREE.Group;
    knee: THREE.Group;
    ankle: THREE.Group;
    tarsus: THREE.Group;
    side: -1 | 1;
    index: number; // 0..3 front to back
  }[];
  shadowDisc: THREE.Mesh;
  silkGlowMat: THREE.MeshPhysicalMaterial;
  tapetumMat: THREE.MeshBasicMaterial;
  membraneMat: THREE.MeshPhysicalMaterial;
  amuletMat?: THREE.MeshPhysicalMaterial;
  silkBead: THREE.Mesh;
  sailGroup: THREE.Group;
  sailMat: THREE.MeshPhysicalMaterial;
  sailRibs: THREE.Mesh[];
  parryRibbon: THREE.Mesh;
  parryMat: THREE.MeshBasicMaterial;
  setaeUniforms: {
    uSetaeTime: { value: number };
    uSetaeAmp: { value: number };
  };
  abdSetaeGroup: THREE.Group;
  cephSetaeGroup: THREE.Group;
  sailClothSim?: SilkClothSim;
  mantleClothSim?: SilkClothSim;
  mantleMesh?: THREE.Mesh;
  dispose?: () => void;
}

export interface WaspRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  mandibles: [THREE.Group, THREE.Group];
  antennae: [THREE.Group, THREE.Group];
  forewings: [THREE.Mesh, THREE.Mesh];
  hindwings: [THREE.Mesh, THREE.Mesh];
  blurFans: [THREE.Mesh, THREE.Mesh];
  abdomen: THREE.Group;
  ovipositorGroup?: THREE.Group;
  legs: THREE.Group[];
  shadowDisc: THREE.Mesh;
  wingMat: THREE.MeshPhysicalMaterial;
  blurMat: THREE.MeshStandardMaterial;
  shadowDiscMat: THREE.MeshStandardMaterial;
  stingerTipMat: THREE.MeshPhysicalMaterial;
  dispose?: () => void;
}

export interface MowerBossRig {
  root: THREE.Group;
  chassisTilt?: THREE.Group;
  bladesRotor: THREE.Group;
  cutterBar: THREE.Mesh;
  basket: THREE.Mesh;
  wheels: THREE.Mesh[];
  eyeLampMat: THREE.MeshStandardMaterial;
}

export interface VerzilGiantRig {
  root: THREE.Group;
  torsoGroup?: THREE.Group;
  bootL: THREE.Group;
  bootR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  lanternPivot?: THREE.Group;
  lanternMat: THREE.MeshStandardMaterial;
}

export interface QueenWaspRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  mandibles: [THREE.Group, THREE.Group];
  antennae: [THREE.Group, THREE.Group];
  abdomen: THREE.Group;
  stingerPivot?: THREE.Group;
  wings: [THREE.Mesh, THREE.Mesh];
  hindwings?: [THREE.Mesh, THREE.Mesh];
  legs: THREE.Group[];
  waxVeil: THREE.Mesh;
  crownGlowMat: THREE.MeshStandardMaterial;
}

export interface RealmVistasHandle {
  fieldsGroup: THREE.Group;
  thicketGroup: THREE.Group;
  fortressGroup: THREE.Group;
  skyGroup: THREE.Group;
  greenhouseGroup: THREE.Group;
  underhiveGroup: THREE.Group;
  memoryGroup: THREE.Group;
  winterGroup: THREE.Group;
  windmillBlades: THREE.Group;
  mowerRig: MowerBossRig;
  bootShadowDiscs: THREE.Mesh[];
  verzilGiants: VerzilGiantRig[];
  fieldShardMeshes: THREE.Mesh[];
  thicketStringMeshes: THREE.Mesh[];
  livingUspokhRig: PavutinRig;
  araneaRig: PavutinRig;
  araneaCocoon: THREE.Mesh;
  queenRig: QueenWaspRig;
  swifts: THREE.Group[];
  shelterLeafPositions: { x: number; z: number; radius: number }[];
  lunarTearRing: THREE.Mesh;
  zereshkiMeshes: THREE.Mesh[];
  shadowCoreMesh: THREE.Mesh;
  moonStarsBurst: THREE.Points;
  ghPrismMeshes: THREE.Mesh[];
  ghVerzilLantern: THREE.Mesh;
  uhVentMeshes: THREE.Mesh[];
  uhAraneaRig: PavutinRig;
  uhQueenRoot: THREE.Group;
  memUspokhRig: PavutinRig;
  memTrialOrbs: THREE.Mesh[];
  memMirrorDisc: THREE.Mesh;
  winBrazierGlowMats: THREE.MeshStandardMaterial[];
  winCrownStarMeshes: THREE.Mesh[];
  winCometGroup: THREE.Group;
  winUpdraftHelices: THREE.Mesh[];
}

export interface FlyRig {
  root: THREE.Group;
  body: THREE.Group;
  headGroup: THREE.Group;
  abdomen: THREE.Group;
  proboscis: THREE.Mesh;
  wings: [THREE.Mesh, THREE.Mesh];
  blurFans: [THREE.Mesh, THREE.Mesh];
  halteres: [THREE.Mesh, THREE.Mesh];
  legsGroup: THREE.Group;
  silkWrapMesh: THREE.Mesh;
  tearOrb?: THREE.Mesh;
  shadowDisc: THREE.Mesh;
  dispose?: () => void;
}

export interface FlyResourcePool {
  sharedGeos: THREE.BufferGeometry[];
  sharedMats: THREE.Material[];
  carapaceBySpecies: Record<FlySpecies, THREE.MeshPhysicalMaterial>;
  bandBySpecies: Record<FlySpecies, THREE.MeshPhysicalMaterial>;
  blurBySpecies: Record<FlySpecies, THREE.MeshStandardMaterial>;
  eyeMat: THREE.MeshPhysicalMaterial;
  wingMat: THREE.MeshPhysicalMaterial;
  haltereMat: THREE.MeshStandardMaterial;
  darkLegMat: THREE.MeshStandardMaterial;
  tearOrbMat: THREE.MeshPhysicalMaterial;
  silkWrapMat: THREE.MeshPhysicalMaterial;
  shadowDiscMat: THREE.MeshStandardMaterial;
  unitSphereGeo: THREE.BufferGeometry;
  unitSphericalTorusGeo: THREE.BufferGeometry;
  unitCylinderGeo: THREE.BufferGeometry;
  thoraxGeo: THREE.BufferGeometry;
  scutellumGeo: THREE.BufferGeometry;
  pronotumCollarGeo: THREE.BufferGeometry;
  abdSegGeo: THREE.BufferGeometry;
  abdBandGeo: THREE.BufferGeometry;
  waistPedicelGeo: THREE.BufferGeometry;
  headGeo: THREE.BufferGeometry;
  eyeGeo: THREE.BufferGeometry;
  antennaGeoL: THREE.BufferGeometry;
  antennaGeoR: THREE.BufferGeometry;
  aristaGeoL: THREE.BufferGeometry;
  aristaGeoR: THREE.BufferGeometry;
  proboscisGeo: THREE.BufferGeometry;
  labellumGeo: THREE.BufferGeometry;
  haltereGeo: THREE.BufferGeometry;
  legGeoL: THREE.BufferGeometry;
  legGeoR: THREE.BufferGeometry;
  wingVeinGeoL: THREE.BufferGeometry;
  wingVeinGeoR: THREE.BufferGeometry;
  wingVeinMat: THREE.MeshStandardMaterial;
  tearOrbGeo: THREE.BufferGeometry;
  silkWrapGeo: THREE.BufferGeometry;
  bristleGeo: THREE.BufferGeometry;
  wingGeo: THREE.BufferGeometry;
  wingGeoR: THREE.BufferGeometry;
  blurGeo: THREE.BufferGeometry;
  shadowDiscGeo: THREE.BufferGeometry;
  dispose: () => void;
}

export interface SilkEchoRig {
  root: THREE.Group;
  body: THREE.Group;
  pulseRing: THREE.Mesh;
  orbitalFilaments?: THREE.Group;
  crownSigil?: THREE.Group;
  legHips?: THREE.Group[];
  echoTimeUniform?: { value: number };
  glowMat: THREE.MeshPhysicalMaterial;
  auraMat: THREE.MeshBasicMaterial;
  ringMat: THREE.MeshStandardMaterial;
  echoLight: THREE.PointLight;
  dispose: () => void;
}

export interface ForestWorldHandle {
  anchors: AnchorNode[];
  anchorDewInst: THREE.InstancedMesh;
  anchorIndexById: Map<string, number>;
  colliders: ObstacleCollider[];
  nettleZones: { x: number; z: number; radius: number }[];
  nettleLeafInstances: THREE.InstancedMesh;
  fernInstances: THREE.InstancedMesh;
  terrainManager: ChunkTerrainManager;
  windStreaksInst: THREE.InstancedMesh;
  lodRocks: THREE.LOD[];
  cloverInstances: THREE.InstancedMesh;
  fallenLeafInstances: THREE.InstancedMesh;
  mistInstances: THREE.InstancedMesh;
  pondWaterMesh: THREE.Mesh;
  pondMistInst: THREE.InstancedMesh;
  pondRipplesInst: THREE.InstancedMesh;
  pondWaterUniforms: {
    uTime: { value: number };
    uWindStrength: { value: number };
    uRainIntensity: { value: number };
    uSpiderPos: { value: THREE.Vector3 };
    uResolution: { value: THREE.Vector2 };
    uFogColor: { value: THREE.Color };
    uFogDensity: { value: number };
    uFireflyPos: { value: THREE.Vector3[] };
    uReflectMap: { value: THREE.Texture | null };
    uHasPlanarReflect: { value: number };
    uReflectMatrix: { value: THREE.Matrix4 };
  };
  pondMistUniforms: {
    uTime: { value: number };
    uWindStrength: { value: number };
    uFogColor: { value: THREE.Color };
    uFogDensity: { value: number };
    uFireflyPos: { value: THREE.Vector3[] };
  };
  pondFireflyPositions: THREE.Vector3[];
  pondFireflyLight: THREE.PointLight;
  uspokh: PavutinRig;
  windTimeUniform: { value: number };
  windStrengthUniform: { value: number };
  windEnabledUniform: { value: number };
  spiderBrushUniform: { value: THREE.Vector3 };
  moonBeamsGroup: THREE.Group;
  moonBeamMat: THREE.MeshStandardMaterial;
  anchorDewMat: THREE.MeshPhysicalMaterial;
  sacredFrameLight: THREE.PointLight;
  greatFrameGlade: THREE.Mesh;
  moonMesh: THREE.Mesh;
  pantryLight: THREE.PointLight;
  uspokhLeafShadow: THREE.Mesh;
  moonBudCalyxInst: THREE.InstancedMesh;
  moonBudGlowInst: THREE.InstancedMesh;
  rootCacheBarkInst: THREE.InstancedMesh;
  rootCacheAmberInst: THREE.InstancedMesh;
  mothCocoonShellInst: THREE.InstancedMesh;
  mothCocoonCoreInst: THREE.InstancedMesh;
  rainInstances: THREE.InstancedMesh;
  greatAnchorBeacons: {
    id: string;
    group: THREE.Group;
    beamMat: THREE.MeshBasicMaterial;
    haloMat: THREE.MeshStandardMaterial;
    crown: THREE.Mesh;
  }[];
  realmVistas: RealmVistasHandle;
  setActiveRealm: (realm: ActRealm) => void;
  applyQualityBudget: (tier: GraphicsQuality, perfScale?: number) => void;
  dispose: () => void;
}

function applyFoliageWindShader(
  material: THREE.Material,
  windTimeUniform: { value: number },
  windStrengthUniform: { value: number },
  windEnabledUniform: { value: number },
  swayFactor: number,
  centeredCard = false,
  subsurfaceRim = false,
  spiderBrushUniform?: { value: THREE.Vector3 },
): void {
  const hasBrush = Boolean(spiderBrushUniform);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.uniforms.uWindStrength = windStrengthUniform;
    shader.uniforms.uWindEnabled = windEnabledUniform;
    if (spiderBrushUniform) {
      shader.uniforms.uSpiderBrush = spiderBrushUniform;
    }
    shader.vertexShader =
      `uniform float uWindTime;\nuniform float uWindStrength;\nuniform float uWindEnabled;\n` +
      (hasBrush ? `uniform vec3 uSpiderBrush;\n` : '') +
      shader.vertexShader;
    const heightExpr = centeredCard
      ? 'clamp(length(position.xy) * 0.55, 0.12, 2.4)'
      : 'clamp(position.y, 0.0, 2.4)';
    const brushSnippet = hasBrush
      ? `
        #ifdef USE_INSTANCING
          vec4 bWorldPos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        #else
          vec4 bWorldPos = modelMatrix * vec4(transformed, 1.0);
        #endif
        vec2 bDiff = bWorldPos.xz - uSpiderBrush.xz;
        float bDistSq = dot(bDiff, bDiff);
        float bHeightDiff = abs(bWorldPos.y - uSpiderBrush.y);
        if (bDistSq < 1.96 && bHeightDiff < 1.35) {
          float bDist = max(sqrt(bDistSq), 0.001);
          float bFalloff = smoothstep(1.4, 0.16, bDist) * smoothstep(1.35, 0.15, bHeightDiff);
          float bPush = bFalloff * clamp(position.y, 0.0, 1.55) * 0.68;
          vec3 bWorldPush = vec3((bDiff.x / bDist) * bPush, -bPush * 0.24, (bDiff.y / bDist) * bPush);
          #ifdef USE_INSTANCING
            vec3 bAxisX = instanceMatrix[0].xyz;
            vec3 bAxisY = instanceMatrix[1].xyz;
            vec3 bAxisZ = instanceMatrix[2].xyz;
            transformed.x += dot(bWorldPush, bAxisX) / max(dot(bAxisX, bAxisX), 0.001);
            transformed.y += dot(bWorldPush, bAxisY) / max(dot(bAxisY, bAxisY), 0.001);
            transformed.z += dot(bWorldPush, bAxisZ) / max(dot(bAxisZ, bAxisZ), 0.001);
          #else
            transformed += bWorldPush;
          #endif
        }`
      : '';
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      if (uWindEnabled > 0.5) {
        float windHeight = ${heightExpr};
        float windPhase = uWindTime * 2.25;
        #ifdef USE_INSTANCING
          windPhase += instanceMatrix[3][0] * 0.62 + instanceMatrix[3][2] * 0.47;
        #else
          windPhase += position.x * 0.62 + position.z * 0.47;
        #endif
        float gustWave = sin(windPhase) * 0.64 + sin(windPhase * 2.35 + 1.15) * 0.36;
        float flutter = sin(windPhase * 3.1 + position.x * 2.4) * 0.14;
        float amp = windHeight * (0.26 + uWindStrength * 1.18) * ${swayFactor.toFixed(3)} * uWindEnabled;
        transformed.x += gustWave * amp;
        transformed.y += flutter * amp;
        transformed.z += cos(windPhase * 0.9) * amp * 0.72;
      }${brushSnippet}`,
    );
    if (subsurfaceRim) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        vec3 ssViewDir = normalize(vViewPosition);
        float ssRim = pow(1.0 - abs(dot(normal, ssViewDir)), 2.35);
        gl_FragColor.rgb += diffuseColor.rgb * vec3(0.36, 0.78, 0.58) * ssRim * 0.34;`,
      );
    }
  };
  material.customProgramCacheKey = () =>
    `foliage_wind_v4_${swayFactor.toFixed(2)}_${centeredCard ? 1 : 0}_${subsurfaceRim ? 1 : 0}_${hasBrush ? 1 : 0}`;
}

/**
 * Animates sensory setae tips in vertex space via sinusoidal wave displacement
 * while keeping hair roots (aTip = 0.0) anchored firmly to the spider carapace & legs.
 */
function applySetaeVibrationShader(
  material: THREE.Material,
  setaeTimeUniform: { value: number },
  setaeAmpUniform: { value: number },
  cacheTag: string,
): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSetaeTime = setaeTimeUniform;
    shader.uniforms.uSetaeAmp = setaeAmpUniform;
    shader.vertexShader =
      `attribute float aTip;\nuniform float uSetaeTime;\nuniform float uSetaeAmp;\n` +
      shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float sPhase = uSetaeTime * 9.5 + position.x * 28.0 + position.y * 22.0 + position.z * 26.0;
      float sBurst = 0.68 + 0.32 * sin(uSetaeTime * 3.1 + position.z * 9.0);
      float sScale = aTip * uSetaeAmp * sBurst;
      transformed.x += sin(sPhase) * sScale;
      transformed.y += cos(sPhase * 1.27 + 0.8) * sScale * 0.72;
      transformed.z += sin(sPhase * 1.43 + 1.9) * sScale;`,
    );
  };
  material.customProgramCacheKey = () => `setae_vibe_${cacheTag}`;
}

/**
 * Adds a grazing-angle nocturnal moonlight Fresnel rim-light shader hook onto
 * MeshStandardMaterial / MeshPhysicalMaterial while preserving unique program cache keys.
 */
function applyNocturnalFresnelShader(
  material: THREE.Material,
  rimColorHex: number,
  power: number,
  strength: number,
  _cacheTag: string,
): void {
  const c = new THREE.Color(rimColorHex);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNocRimColor = { value: c };
    shader.uniforms.uNocRimPower = { value: power };
    shader.uniforms.uNocRimStrength = { value: strength };
    shader.fragmentShader =
      `uniform vec3 uNocRimColor;\nuniform float uNocRimPower;\nuniform float uNocRimStrength;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
      vec3 fresView = normalize(vViewPosition);
      float fresTerm = pow(1.0 - clamp(dot(normalize(normal), fresView), 0.0, 1.0), uNocRimPower);
      gl_FragColor.rgb += uNocRimColor * fresTerm * uNocRimStrength;`,
      );
  };
  material.customProgramCacheKey = () => 'noc_fresnel_shared_v1';
}

/**
 * Merges multiple sub-geometries into one single BufferGeometry for zero-overhead rendering/instancing.
 */
function mergeSimpleGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const totalVerts = geometries.reduce((acc, g) => acc + g.attributes.position.count, 0);
  const mergedPos = new Float32Array(totalVerts * 3);
  const mergedNorm = new Float32Array(totalVerts * 3);
  const mergedUv = new Float32Array(totalVerts * 2);
  const indices: number[] = [];

  let vOffset = 0;
  for (const g of geometries) {
    const vCount = g.attributes.position.count;
    mergedPos.set(g.attributes.position.array as Float32Array, vOffset * 3);
    if (g.attributes.normal) {
      mergedNorm.set(g.attributes.normal.array as Float32Array, vOffset * 3);
    }
    if (g.attributes.uv) {
      mergedUv.set(g.attributes.uv.array as Float32Array, vOffset * 2);
    }
    const idx = g.getIndex();
    if (idx) {
      for (let k = 0; k < idx.count; k++) {
        indices.push(idx.getX(k) + vOffset);
      }
    } else {
      for (let k = 0; k < vCount; k++) {
        indices.push(vOffset + k);
      }
    }
    vOffset += vCount;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(mergedUv, 2));
  merged.setIndex(indices);
  return merged;
}

interface BakePart {
  geo: THREE.BufferGeometry;
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
}

function bakeAndMergeParts(parts: BakePart[]): THREE.BufferGeometry {
  const obj = new THREE.Object3D();
  const baked: THREE.BufferGeometry[] = [];
  for (const part of parts) {
    const clone = part.geo.clone();
    obj.position.set(...(part.pos ?? [0, 0, 0]));
    obj.rotation.set(...(part.rot ?? [0, 0, 0]));
    obj.scale.set(...(part.scale ?? [1, 1, 1]));
    obj.updateMatrix();
    clone.applyMatrix4(obj.matrix);
    if (!clone.attributes.uv) {
      clone.setAttribute(
        'uv',
        new THREE.BufferAttribute(new Float32Array(clone.attributes.position.count * 2), 2),
      );
    }
    if (!clone.getIndex()) {
      const count = clone.attributes.position.count;
      const idx = new Uint16Array(count);
      for (let k = 0; k < count; k++) idx[k] = k;
      clone.setIndex(new THREE.BufferAttribute(idx, 1));
    }
    baked.push(clone);
  }
  return mergeSimpleGeometries(baked);
}

function fillUniformVertexColor(geo: THREE.BufferGeometry, shade: number): THREE.BufferGeometry {
  const count = geo.attributes.position.count;
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    col[i * 3] = shade;
    col[i * 3 + 1] = shade;
    col[i * 3 + 2] = shade * 1.03;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

function applyVerticalCreaseAo(
  geo: THREE.BufferGeometry,
  minY: number,
  maxY: number,
  minShade = 0.72,
): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const span = Math.max(0.001, maxY - minY);
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) - minY) / span, 0, 1);
    const jointMask = Math.sin(t * Math.PI);
    const shade = THREE.MathUtils.lerp(minShade, 1.0, 0.35 + jointMask * 0.65);
    col[i * 3] = shade;
    col[i * 3 + 1] = shade * 0.99;
    col[i * 3 + 2] = Math.min(1, shade * 1.02);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/**
 * Creates a cupped, intersecting 2-plane 3D foliage cluster geometry so tree crowns
 * never read as single flat cardboard billboards from any camera angle.
 */
function createCurvedFoliageClusterGeo(size: number): THREE.BufferGeometry {
  const buildCupped = (rotY: number, tiltX: number, yOff = 0, scale = 1): THREE.BufferGeometry => {
    const s = size * scale;
    const p = new THREE.PlaneGeometry(s, s, 3, 3);
    const pos = p.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const r2 = (vx * vx + vy * vy) / (s * s * 0.5);
      pos.setZ(i, (0.15 - r2 * 0.36) * s);
    }
    p.computeVertexNormals();
    p.rotateX(tiltX);
    p.rotateY(rotY);
    if (yOff !== 0) p.translate(0, yOff, 0);
    return p;
  };
  return mergeSimpleGeometries([
    buildCupped(0, -0.22, 0, 1.0),
    buildCupped(Math.PI * 0.36, 0.24, size * 0.06, 0.94),
    buildCupped(Math.PI * 0.72, 0.68, size * 0.14, 0.88),
  ]);
}

/**
 * Generates a heavy, ancient fractured granite boulder BufferGeometry
 * with angular spalled chips, cleavage facets, and natural strata ledges.
 */
function createDisplacedRockGeometry(
  seedOffset: number,
  detail = 2,
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, detail);
  const pos = geo.attributes.position;
  // Deterministic cleavage plane normals to create sharp ancient spalled stone facets
  const p1 = new THREE.Vector3(Math.sin(seedOffset), 0.55, Math.cos(seedOffset)).normalize();
  const p2 = new THREE.Vector3(-Math.cos(seedOffset * 1.4), 0.35, Math.sin(seedOffset * 1.4)).normalize();
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    v.set(x, y, z).normalize();

    const n1 =
      Math.sin(x * 2.9 + seedOffset) *
      Math.cos(z * 2.7 - seedOffset * 0.7) *
      Math.sin(y * 3.1 + 0.6);
    const n2 =
      Math.sin((x + y) * 6.2 + seedOffset * 1.7) *
      Math.cos((z - y) * 5.7) *
      0.34;
    const strata = Math.sin(y * 8.4 + n1 * 1.6) * 0.055;
    let disp = 0.9 + n1 * 0.22 + n2 * 0.13 + strata;

    // Angular chips / planar cleavage bevels
    const d1 = v.dot(p1);
    const d2 = v.dot(p2);
    if (d1 > 0.56) disp -= (d1 - 0.56) * 0.55;
    if (d2 > 0.6) disp -= (d2 - 0.6) * 0.48;

    const yMul = y > 0.45 ? 0.8 : y < -0.5 ? 0.54 : 0.94;
    pos.setXYZ(i, x * disp, y * disp * yMul, z * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Redrawn Maximally Realistic Composite Spider Rig (Pavutin & Elder Uspokh):
 * - Sculpted prosoma + fovea + velvety micro-setae fur & lunar chevron texture
 * - 8 glossy wet-look eyes (2 large AME + 6 secondary ocelli catching moonlight)
 * - Articulated chelicerae with fangs + 2 segmented pedipalps + 3-nozzle spinnerets
 * - 8 true 4-segment articulated legs (Coxa, Femur, Patella/Tibia, Metatarsus/Tarsus + hooked claws + sensory spines)
 */
/**
 * Generates deterministic fine sensory setae bristles (LineSegments) and fuzzy micro-hair mist (Points)
 * anchored in the local space of an ellipsoid/cylinder body part so they move & breathe seamlessly with the rig.
 */
function createEllipsoidSetae(
  rx: number,
  ry: number,
  rz: number,
  hairCount: number,
  hairLen: number,
  seed: number,
  rootColorHex: number,
  tipColorHex: number,
  lineMat: THREE.LineBasicMaterial,
  pointMat: THREE.PointsMaterial,
  minNormalY = -0.35,
  pointCount = 0,
): { lines: THREE.LineSegments; points?: THREE.Points } {
  const positions = new Float32Array(hairCount * 6);
  const colors = new Float32Array(hairCount * 6);
  const tips = new Float32Array(hairCount * 2);
  const rootCol = new THREE.Color(rootColorHex);
  const tipCol = new THREE.Color(tipColorHex);

  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  let written = 0;
  let attempts = 0;
  while (written < hairCount && attempts < hairCount * 5) {
    attempts++;
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);
    if (ny < minNormalY) continue;

    const px = nx * rx;
    const py = ny * ry;
    const pz = nz * rz;

    // Slight sweep backward (-Z) and upward (+Y) like organic spider/insect setae
    const len = hairLen * (0.68 + rnd() * 0.65);
    const dx = nx * 0.82 + (rnd() - 0.5) * 0.25;
    const dy = ny * 0.78 + 0.16;
    const dz = nz * 0.72 - 0.34;
    const invD = len / Math.max(0.001, Math.hypot(dx, dy, dz));

    const off = written * 6;
    positions[off] = px;
    positions[off + 1] = py;
    positions[off + 2] = pz;
    positions[off + 3] = px + dx * invD;
    positions[off + 4] = py + dy * invD;
    positions[off + 5] = pz + dz * invD;

    colors[off] = rootCol.r;
    colors[off + 1] = rootCol.g;
    colors[off + 2] = rootCol.b;
    colors[off + 3] = tipCol.r;
    colors[off + 4] = tipCol.g;
    colors[off + 5] = tipCol.b;

    const tOff = written * 2;
    tips[tOff] = 0.0;
    tips[tOff + 1] = 1.0;
    written++;
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, written * 6), 3));
  lineGeo.setAttribute('color', new THREE.BufferAttribute(colors.subarray(0, written * 6), 3));
  lineGeo.setAttribute('aTip', new THREE.BufferAttribute(tips.subarray(0, written * 2), 1));
  const lines = new THREE.LineSegments(lineGeo, lineMat);

  if (pointCount <= 0) {
    return { lines };
  }

  const ptPos = new Float32Array(pointCount * 3);
  const ptTips = new Float32Array(pointCount);
  let pWritten = 0;
  let pAtt = 0;
  while (pWritten < pointCount && pAtt < pointCount * 4) {
    pAtt++;
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(2 * rnd() - 1);
    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);
    if (ny < -0.15) continue;
    const lift = 1.02 + rnd() * 0.04;
    const pOff = pWritten * 3;
    ptPos[pOff] = nx * rx * lift;
    ptPos[pOff + 1] = ny * ry * lift;
    ptPos[pOff + 2] = nz * rz * lift;
    ptTips[pWritten] = 0.85;
    pWritten++;
  }
  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos.subarray(0, pWritten * 3), 3));
  ptGeo.setAttribute('aTip', new THREE.BufferAttribute(ptTips.subarray(0, pWritten), 1));
  const points = new THREE.Points(ptGeo, pointMat);
  return { lines, points };
}

function createLegSegmentSetaeGeo(
  len: number,
  radius: number,
  side: -1 | 1,
  count: number,
  hairLen: number,
  seed: number,
): THREE.BufferGeometry {
  const positions = new Float32Array(count * 6);
  const colors = new Float32Array(count * 6);
  const tips = new Float32Array(count * 2);
  const rootCol = new THREE.Color(0x4a3d33);
  const tipCol = new THREE.Color(0xc8deff);
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const t = 0.08 + rnd() * 0.84;
    const ang = rnd() * Math.PI * 2;
    const yPos = t * len;
    const rAtT = radius * (1 - t * 0.25);
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const bx = nx * rAtT;
    const bz = nz * rAtT;

    const hl = hairLen * (0.65 + rnd() * 0.7);
    const dx = nx * 0.72 - side * 0.24;
    const dy = 0.56 + rnd() * 0.32;
    const dz = nz * 0.72;
    const inv = hl / Math.max(0.001, Math.hypot(dx, dy, dz));

    const off = i * 6;
    positions[off] = bx;
    positions[off + 1] = yPos;
    positions[off + 2] = bz;
    positions[off + 3] = bx + dx * inv;
    positions[off + 4] = yPos + dy * inv;
    positions[off + 5] = bz + dz * inv;

    colors[off] = rootCol.r;
    colors[off + 1] = rootCol.g;
    colors[off + 2] = rootCol.b;
    colors[off + 3] = tipCol.r;
    colors[off + 4] = tipCol.g;
    colors[off + 5] = tipCol.b;

    const tOff = i * 2;
    tips[tOff] = 0.0;
    tips[tOff + 1] = 1.0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aTip', new THREE.BufferAttribute(tips, 1));
  return geo;
}

/**
 * Pass 1-3 Hero Anatomy: Builds sculpted prosoma carapace geometry with sharper
 * cervical V-groove separating the raised ocular cephalic cap and overhanging clypeus visor
 * from 4 pairs of radial thoracic muscular domes, deep dorsal fovea pit,
 * scalloped marginal chitin rim lip, and sternum coxal embossings.
 */
function createSculptedProsomaGeo(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.185, 44, 30);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / 0.185;
    const ny = y / 0.185;
    const nz = z / 0.185;

    // Narrow anterior cephalic head + broader posterior thoracic dome
    const widthProfile = nz > 0 ? 1.0 - nz * 0.27 : 1.0 + Math.abs(nz) * 0.15;
    x *= widthProfile;

    if (ny > 0) {
      // Raised cephalic hump + cervical V-groove separating head from thorax
      const headLift = Math.max(0, nz) * 0.04;
      const cervicalDist = Math.abs(nz - 0.18 + Math.abs(nx) * 0.42);
      const cervicalGroove = Math.exp(-cervicalDist * cervicalDist * 48.0) * 0.017;
      // Central dorsal fovea dimple (Y-shaped apodeme pit)
      const foveaDist = Math.hypot(nx * 1.18, (nz + 0.17) * 1.48);
      const foveaDip = Math.exp(-foveaDist * foveaDist * 11.5) * 0.032;
      // 4 pairs of radiating thoracic sulci grooves & muscular inter-sulci domes
      const ang = Math.atan2(Math.abs(nx), nz - 0.04);
      const sulcusWave =
        Math.pow(Math.abs(Math.sin(ang * 4.0)), 6) *
        Math.max(0, 0.88 - foveaDist) *
        0.014;
      const muscleDome =
        Math.pow(Math.abs(Math.cos(ang * 4.0)), 3) *
        Math.max(0, 0.74 - Math.abs(foveaDist - 0.48)) *
        0.0095;
      y += headLift - cervicalGroove - foveaDip - sulcusWave + muscleDome;
    } else {
      // Flatter sternum underside with subtle coxal ridge relief
      y *= 0.58;
    }

    // Anterior clypeus visor hood overhanging cheliceral base
    if (nz > 0.74 && Math.abs(nx) < 0.56 && ny > -0.18 && ny < 0.34) {
      z += (nz - 0.74) * 0.048;
      y -= Math.max(0, 0.16 - ny) * 0.016;
    }

    // Scalloped marginal chitin rim lip above coxal sockets
    if (Math.abs(ny) < 0.25) {
      const scallop = 0.78 + 0.22 * Math.cos(Math.atan2(nx, nz) * 8.0);
      const flare = (1 - Math.abs(ny) / 0.25) * 0.021 * scallop;
      x += Math.sign(x) * flare;
      z += Math.sign(z) * flare * 0.42;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  // Pass 2 Realism: Subtle anatomical Vertex AO in fovea, cervical sulcus & ventral sternum
  const aoColors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i) / 0.185;
    const vy = pos.getY(i) / 0.185;
    const vz = pos.getZ(i) / 0.185;
    const ventralAo = vy < 0 ? 0.72 + Math.max(0, 1 + vy) * 0.16 : 0.9 + Math.min(0.1, vy * 0.14);
    const foveaDist = Math.hypot(vx * 1.18, (vz + 0.17) * 1.48);
    const pitAo = 1.0 - Math.exp(-foveaDist * foveaDist * 10.0) * 0.16;
    const shade = THREE.MathUtils.clamp(ventralAo * pitAo, 0.64, 1.0);
    aoColors[i * 3] = shade;
    aoColors[i * 3 + 1] = shade;
    aoColors[i * 3 + 2] = Math.min(1.0, shade * 1.04);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(aoColors, 3));
  return geo;
}

/**
 * Builds sculpted orb-weaver teardrop opisthosoma geometry with dorsal cardiac ridge,
 * subtle lateral pleural pleats, and 8 recessed paired dorsal sigilla apodeme dimples.
 */
function createSculptedAbdomenGeo(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.255, 48, 34);
  const pos = geo.attributes.position;
  const sigillaCoords: [number, number][] = [
    [-0.36, 0.36], [0.36, 0.36],
    [-0.43, 0.06], [0.43, 0.06],
    [-0.34, -0.24], [0.34, -0.24],
    [-0.22, -0.48], [0.22, -0.48],
  ];
  const sigillaDepths = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / 0.255;
    const ny = y / 0.255;
    const nz = z / 0.255;

    // Orb-weaver taper toward posterior spinnerets (nz < 0) & broad shoulders (nz > 0)
    const taper = nz > 0 ? 1.0 + nz * 0.12 : 1.0 + nz * 0.29;
    x *= taper;
    y *= nz < -0.24 ? 0.94 + nz * 0.16 : 1.0;

    if (ny > 0.12) {
      // Subtle dorsal cardiac ridge + folium border swell
      const ridge = Math.exp(-nx * nx * 20) * Math.max(0, 1 - Math.abs(nz)) * 0.015;
      let dimple = 0;
      for (const [sx, sz] of sigillaCoords) {
        const d2 = (nx - sx) * (nx - sx) + (nz - sz) * (nz - sz);
        if (d2 < 0.032) {
          dimple += (1 - d2 / 0.032) * 0.019;
        }
      }
      sigillaDepths[i] = dimple;
      y += ridge - dimple;
    } else if (ny < -0.2) {
      // Slightly tucked underside near petiole & spinnerets
      y *= 0.84;
    }

    // Subtle lateral pleural pleats along the flanks
    if (Math.abs(nx) > 0.55 && ny > -0.35 && ny < 0.35) {
      const pleat = Math.sin(nz * 14.0) * 0.0046 * (Math.abs(nx) - 0.55);
      x += Math.sign(x) * pleat;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  // Pass 2 Realism: Soft Vertex AO darkening underside & recessed sigilla pits
  const aoColors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const vy = pos.getY(i) / 0.255;
    const ventralAo = vy < 0 ? 0.68 + Math.max(0, 1 + vy) * 0.2 : 0.9 + Math.min(0.1, vy * 0.12);
    const sigAo = 1.0 - Math.min(0.2, sigillaDepths[i] * 8.5);
    const shade = THREE.MathUtils.clamp(ventralAo * sigAo, 0.64, 1.0);
    aoColors[i * 3] = shade;
    aoColors[i * 3 + 1] = shade;
    aoColors[i * 3 + 2] = Math.min(1.0, shade * 1.04);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(aoColors, 3));
  return geo;
}

/**
 * Builds a muscular, organically arched chitin leg segment geometry with
 * flared articular condyle ends, subtle longitudinal cuticular fluting, and mid-belly swell.
 */
function createMuscularLegSegGeo(
  radiusTop: number,
  radiusBot: number,
  len: number,
  archAmp = 0.022,
  bellyFlare = 0.16,
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBot, len, 16, 10);
  geo.translate(0, len * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(y / len, 0, 1);
    const ang = Math.atan2(z, x);
    const fluting = 1 + Math.sin(ang * 6.0) * 0.025 * Math.sin(t * Math.PI);
    const arch = Math.sin(t * Math.PI) * archAmp;
    const condyle = (Math.exp(-t * t * 38) + Math.exp(-(1 - t) * (1 - t) * 38)) * 0.12;
    const swell = (1 + Math.sin(t * Math.PI) * bellyFlare + condyle) * fluting;
    pos.setXYZ(i, x * swell, y, z * swell + arch);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted anatomical wasp thorax with dorsal mesoscutum flight-muscle dome,
 * mesopleural lateral swells, and narrowed posterior propodeum waist.
 */
function createSculptedWaspThoraxGeo(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.28, 24, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / 0.28;
    const ny = y / 0.28;
    const nz = z / 0.28;

    // Taper rearward toward the petiole waist and raise dorsal flight-muscle dome
    const rearTaper = nz < 0 ? 1.0 - Math.pow(-nz, 1.5) * 0.36 : 1.0 - Math.pow(nz, 2) * 0.14;
    x *= 0.92 * rearTaper;
    z *= 1.38;
    y *= 0.86;
    if (ny > 0.2) {
      y += Math.cos(nx * 1.4) * Math.cos(nz * 1.2) * 0.036;
    }
    // Subtle mesopleural ridge groove along flanks
    if (Math.abs(nx) > 0.45 && ny < 0.25 && ny > -0.45) {
      x += Math.sign(x) * Math.sin(nz * 6.5) * 0.008;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted triangular wasp cranium with angular frons brow, cheek genae, and mandibular jaw sockets.
 */
function createSculptedWaspHeadGeo(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.19, 18, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.19;
    const nz = z / 0.19;

    const jawTaper = ny < 0 ? 1.0 - Math.pow(-ny, 1.35) * 0.38 : 1.0 + ny * 0.08;
    x *= 1.12 * jawTaper;
    y *= 0.96;
    z *= 0.82;
    if (nz > 0.25 && ny < 0.35 && ny > -0.45) {
      z += 0.018 * Math.cos((x / 0.19) * 1.6);
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a cambered 3D airfoil wing plane arched slightly upward along chord and span.
 */
function createCamberedWingGeo(
  length: number,
  width: number,
  segsX = 8,
  segsY = 4,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(length, width, segsX, segsY);
  geo.translate(length * 0.5, 0, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const u = THREE.MathUtils.clamp(px / length, 0, 1);
    const v = THREE.MathUtils.clamp(py / (width * 0.5), -1, 1);
    const camber = Math.sin(u * Math.PI) * 0.032 * length + (1 - v * v) * 0.014 * length;
    pos.setZ(i, camber);
  }
  geo.computeVertexNormals();
  return geo;
}

function swiftWingSpanX(side: -1 | 1, u: number): number {
  return side * (0.04 + u * 1.12);
}

function swiftWingLeadZ(u: number): number {
  return 0.08 + Math.sin(u * Math.PI * 0.72) * 0.14 - Math.pow(u, 1.85) * 0.62;
}

function swiftWingChord(u: number): number {
  return (0.34 * (1 - Math.pow(u, 1.35) * 0.86) + 0.035) * (1 - 0.14 * Math.sin(u * Math.PI));
}

function swiftWingDihedralY(u: number): number {
  return Math.sin(u * Math.PI * 0.85) * 0.055 + Math.pow(u, 2.2) * 0.075;
}

/**
 * Builds a cambered crescent scythe wing airfoil directly in Swift local space (side: -1 = left, +1 = right).
 */
function createSwiftWingMembraneGeo(side: -1 | 1, segU = 14, segV = 5): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const cols = segU + 1;
  const rows = segV + 1;
  const vertCount = cols * rows;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU;
    const spanX = swiftWingSpanX(side, u);
    const leadZ = swiftWingLeadZ(u);
    const chord = swiftWingChord(u);
    const dihedralY = swiftWingDihedralY(u);

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 = leading edge, 1 = trailing edge
      const idx = iu * rows + iv;
      const z = leadZ - v * chord;
      const camber = Math.sin(v * Math.PI) * 0.028 * (1 - u * 0.55) - v * 0.012 * (1 - u);
      const y = dihedralY + camber;
      positions[idx * 3] = spanX;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * rows + iv;
      const b = (iu + 1) * rows + iv;
      const c = (iu + 1) * rows + (iv + 1);
      const d = iu * rows + (iv + 1);
      if (side === 1) {
        indices.push(a, b, d, b, c, d);
      } else {
        indices.push(a, d, b, b, d, c);
      }
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Mirrors a cambered left-wing BufferGeometry across local Y (chord) and V texture coordinate
 * while reversing triangle winding so outward normals and upward camber stay positive on the right wing.
 */
function createMirroredRightWingGeo(leftWingGeo: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = leftWingGeo.clone();
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, -pos.getY(i));
  }
  const index = geo.getIndex();
  if (index) {
    for (let k = 0; k < index.count; k += 3) {
      const b = index.getX(k + 1);
      const c = index.getX(k + 2);
      index.setX(k + 1, c);
      index.setX(k + 2, b);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

interface PavutinStaticGeoCache {
  prosomaGeo: THREE.BufferGeometry;
  staticDarkBodyGeo: THREE.BufferGeometry;
  labiumGeo: THREE.BufferGeometry;
  labrumRimGeo: THREE.BufferGeometry;
  pedicelMembraneGeo: THREE.BufferGeometry;
  abdomenGeo: THREE.BufferGeometry;
  dorsalDewdropsGeo: THREE.BufferGeometry;
  staticAbdWarmGeo: THREE.BufferGeometry;
  epigastricFurrowGeo: THREE.BufferGeometry;
  staticAbdDarkGeo: THREE.BufferGeometry;
  spinneretConesGeo: THREE.BufferGeometry[];
  silkBeadGeo: THREE.BufferGeometry;
  sailCanopyGeo: THREE.BufferGeometry;
  sailRibGeo: THREE.BufferGeometry;
  parryRibbonGeo: THREE.BufferGeometry;
  mainEyeGeo: THREE.BufferGeometry;
  mainIrisGeo: THREE.BufferGeometry;
  mainTapetumGeo: THREE.BufferGeometry;
  mainCorneaGeo: THREE.BufferGeometry;
  mainSocketGeo: THREE.BufferGeometry;
  midEyeGeo: THREE.BufferGeometry;
  midIrisGeo: THREE.BufferGeometry;
  midTapetumGeo: THREE.BufferGeometry;
  midCorneaGeo: THREE.BufferGeometry;
  smallEyeGeo: THREE.BufferGeometry;
  smallTapetumGeo: THREE.BufferGeometry;
  smallCorneaGeo: THREE.BufferGeometry;
  smallSocketGeo: THREE.BufferGeometry;
  eyeRidgeGeo: THREE.BufferGeometry;
  browLashGeo: THREE.BufferGeometry;
  eyelidGeo: THREE.BufferGeometry;
  staticChelWarmGeos: [THREE.BufferGeometry, THREE.BufferGeometry];
  chelGeo: THREE.BufferGeometry;
  fangBaseGeo: THREE.BufferGeometry;
  fangMidGeo: THREE.BufferGeometry;
  fangTipGeo: THREE.BufferGeometry;
  venomNotchGeo: THREE.BufferGeometry;
  palpCoxaGeo: THREE.BufferGeometry;
  palpTrochGeo: THREE.BufferGeometry;
  palpFemurGeo: THREE.BufferGeometry;
  palpPatellaGeo: THREE.BufferGeometry;
  palpTibiaGeo: THREE.BufferGeometry;
  palpBulbGeo: THREE.BufferGeometry;
  palpClawGeo: THREE.BufferGeometry;
  palpFingerGeo: THREE.BufferGeometry;
  palpSetaeGeo: THREE.BufferGeometry;
  coxaGeo: THREE.BufferGeometry;
  trochanterGeo: THREE.BufferGeometry;
  femurGeo: THREE.BufferGeometry;
  patellaWithCrestGeo: THREE.BufferGeometry;
  patellaMembraneGeo: THREE.BufferGeometry;
  tibiaGeo: THREE.BufferGeometry;
  ankleJointGeo: THREE.BufferGeometry;
  ankleMembraneGeo: THREE.BufferGeometry;
  metatarsusGeo: THREE.BufferGeometry;
  elderSpoolCoilGeo: THREE.BufferGeometry;
  tarsusJointGeo: THREE.BufferGeometry;
  tarsusGeo: THREE.BufferGeometry;
  scopulaGeo: THREE.BufferGeometry;
  medianClawGeo: THREE.BufferGeometry;
  femurSpinesGeoL: THREE.BufferGeometry;
  femurSpinesGeoR: THREE.BufferGeometry;
  tibiaSpinesGeoL: THREE.BufferGeometry;
  tibiaSpinesGeoR: THREE.BufferGeometry;
  calamistrumGeoL: THREE.BufferGeometry;
  calamistrumGeoR: THREE.BufferGeometry;
  clawsGeoL: THREE.BufferGeometry;
  clawsGeoR: THREE.BufferGeometry;
  femurSetaeGeoL: THREE.BufferGeometry;
  femurSetaeGeoR: THREE.BufferGeometry;
  tibiaSetaeGeoL: THREE.BufferGeometry;
  tibiaSetaeGeoR: THREE.BufferGeometry;
  metaSetaeGeoL: THREE.BufferGeometry;
  metaSetaeGeoR: THREE.BufferGeometry;
  trichoWhiskerGeoL: THREE.BufferGeometry;
  trichoWhiskerGeoR: THREE.BufferGeometry;
  shadowDiscGeo: THREE.BufferGeometry;
  araneaDiademGeo: THREE.BufferGeometry;
  araneaDiademCrestGeo: THREE.BufferGeometry;
  araneaSashGeo: THREE.BufferGeometry;
  araneaSpinneretHaloGeo: THREE.BufferGeometry;
  araneaSilkPearlGeo: THREE.BufferGeometry;
  elderCordLoopGeo: THREE.BufferGeometry;
  elderTalismanFrameGeo: THREE.BufferGeometry;
  elderTalismanCoreGeo: THREE.BufferGeometry;
  elderBeardGeo: THREE.BufferGeometry;
  elderCrownGeo: THREE.BufferGeometry;
  elderLichenTuftGeo: THREE.BufferGeometry;
  mantleCollarCordGeo: THREE.BufferGeometry;
  mantleClaspDewGeo: THREE.BufferGeometry;
  spinneretGlandRingGeo: THREE.BufferGeometry;
}

interface PavutinVariantGeoCache {
  staticWarmBodyGeo: THREE.BufferGeometry;
  abdSetaeLinesGeo: THREE.BufferGeometry;
  abdSetaePointsGeo: THREE.BufferGeometry | null;
  cephSetaeLinesGeo: THREE.BufferGeometry;
  cephSetaePointsGeo: THREE.BufferGeometry | null;
}

let cachedPavutinStaticGeos: PavutinStaticGeoCache | null = null;
const cachedPavutinVariantGeos: {
  hero?: PavutinVariantGeoCache;
  elder?: PavutinVariantGeoCache;
} = {};

function getSharedPavutinStaticGeos(): PavutinStaticGeoCache {
  if (cachedPavutinStaticGeos) return cachedPavutinStaticGeos;

  const zOffsets = [0.16, 0.075, -0.02, -0.11];
  const baseYawSpread = [0.76, 0.28, -0.26, -0.78];

  const sternumPlateGeo = new THREE.SphereGeometry(0.118, 18, 12);
  const sternalBossGeo = new THREE.SphereGeometry(0.022, 8, 6);
  const foveaCapGeo = new THREE.SphereGeometry(0.048, 16, 10);
  const pedicelGeo = new THREE.CylinderGeometry(0.052, 0.064, 0.13, 14);
  const coxalSocketGeo = new THREE.TorusGeometry(0.035, 0.008, 6, 14);
  const foveaSeamGeo = new THREE.CapsuleGeometry(0.0055, 0.072, 4, 6);
  const staticDarkBodyParts: BakePart[] = [
    { geo: sternumPlateGeo, pos: [0, -0.056, 0.125], scale: [0.94, 0.24, 1.34] },
    { geo: foveaCapGeo, pos: [0, 0.132, 0.088], scale: [0.95, 0.22, 1.5] },
    { geo: pedicelGeo, pos: [0, 0.012, -0.04], rot: [Math.PI / 2, 0, 0] },
    { geo: foveaSeamGeo, pos: [-0.028, 0.138, 0.105], rot: [Math.PI * 0.48, 0.24, 0] },
    { geo: foveaSeamGeo, pos: [0.028, 0.138, 0.105], rot: [Math.PI * 0.48, -0.24, 0] },
  ];
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1] as const) {
      staticDarkBodyParts.push(
        {
          geo: coxalSocketGeo,
          pos: [side * 0.128, -0.015, zOffsets[i]],
          rot: [0, side * (Math.PI / 2) + side * baseYawSpread[i] * 0.5, 0],
        },
        {
          geo: sternalBossGeo,
          pos: [side * 0.072, -0.062, zOffsets[i] + 0.02],
          scale: [1.15, 0.48, 0.85],
        },
      );
    }
  }
  const staticDarkBodyGeo = bakeAndMergeParts(staticDarkBodyParts);
  sternumPlateGeo.dispose();
  sternalBossGeo.dispose();
  foveaCapGeo.dispose();
  pedicelGeo.dispose();
  coxalSocketGeo.dispose();
  foveaSeamGeo.dispose();

  // Elder Uspokh flowing multi-strand braided lichen beard (CatmullRomCurve3 + tapered TubeGeometry)
  const elderBeardParts: BakePart[] = [];
  for (const side of [-1, 1] as const) {
    // Sweeping outer whisker tendrils curving gracefully alongside chelicerae & pedipalps
    const outerTendril = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.036, -0.008, 0.312),
      new THREE.Vector3(side * 0.068, -0.036, 0.332),
      new THREE.Vector3(side * 0.095, -0.072, 0.318),
      new THREE.Vector3(side * 0.082, -0.104, 0.285),
    ]);
    elderBeardParts.push({
      geo: createTaperedCurveTubeGeo(outerTendril, 10, 0.0082, 0.0018, 6),
    });
    // Mid-braid frosted beard tresses descending beneath labium
    const midBraid = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.022, -0.022, 0.305),
      new THREE.Vector3(side * 0.044, -0.056, 0.318),
      new THREE.Vector3(side * 0.054, -0.094, 0.304),
      new THREE.Vector3(side * 0.036, -0.124, 0.278),
    ]);
    elderBeardParts.push({
      geo: createTaperedCurveTubeGeo(midBraid, 10, 0.0072, 0.0016, 6),
    });
    // Fine inner chin wisps braiding near sternum
    const chinWisp = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.011, -0.034, 0.292),
      new THREE.Vector3(side * 0.018, -0.068, 0.296),
      new THREE.Vector3(side * 0.014, -0.108, 0.276),
      new THREE.Vector3(side * 0.005, -0.132, 0.252),
    ]);
    elderBeardParts.push({
      geo: createTaperedCurveTubeGeo(chinWisp, 9, 0.0055, 0.0014, 5),
    });
  }
  const elderBeardGeo = bakeAndMergeParts(elderBeardParts);
  for (let i = 0; i < elderBeardParts.length; i++) elderBeardParts[i].geo.dispose();

  const dewBeadGeo = new THREE.SphereGeometry(0.011, 7, 6);
  const dewBeadParts: BakePart[] = [];
  const dewRingCoords: [number, number, number, number][] = [
    [0, 0.228, 0.08, 1.2],
    [-0.085, 0.205, 0.04, 0.9],
    [0.085, 0.205, 0.04, 0.9],
    [-0.12, 0.165, -0.04, 0.85],
    [0.12, 0.165, -0.04, 0.85],
    [0, 0.21, -0.07, 1.05],
    [-0.065, 0.18, -0.14, 0.8],
    [0.065, 0.18, -0.14, 0.8],
    [0, 0.145, -0.2, 0.95],
  ];
  for (let i = 0; i < dewRingCoords.length; i++) {
    const [dx, dy, dz, sc] = dewRingCoords[i];
    dewBeadParts.push({
      geo: dewBeadGeo,
      pos: [dx, dy, dz],
      scale: [sc, sc * 1.15, sc],
    });
  }
  const dorsalDewdropsGeo = bakeAndMergeParts(dewBeadParts);
  dewBeadGeo.dispose();

  const dorsalPlateGeo = new THREE.SphereGeometry(0.145, 18, 12);
  const tergiteArcGeo = new THREE.TorusGeometry(0.118, 0.011, 6, 16, Math.PI * 0.86);
  const staticAbdWarmParts: BakePart[] = [
    { geo: dorsalPlateGeo, pos: [0, 0.165, 0.015], scale: [0.68, 0.28, 0.9] },
  ];
  for (let t = 0; t < 3; t++) {
    const tScale = 1.0 - t * 0.15;
    staticAbdWarmParts.push({
      geo: tergiteArcGeo,
      pos: [0, 0.174 - t * 0.022, -0.02 - t * 0.055],
      rot: [Math.PI * 0.44, 0, -Math.PI * 0.43],
      scale: [tScale, tScale, 1],
    });
  }
  const staticAbdWarmGeo = bakeAndMergeParts(staticAbdWarmParts);
  dorsalPlateGeo.dispose();
  tergiteArcGeo.dispose();

  const bookLungGeo = new THREE.SphereGeometry(0.068, 12, 8);
  const gillLouverGeo = new THREE.CapsuleGeometry(0.0055, 0.056, 4, 6);
  const colulusGeo = new THREE.ConeGeometry(0.016, 0.026, 8);
  const spCollarGeo = new THREE.TorusGeometry(0.058, 0.014, 8, 20);
  const spBasalPlateGeo = new THREE.SphereGeometry(0.034, 10, 8);
  const spigotRingGeo = new THREE.TorusGeometry(0.0115, 0.0034, 6, 12);
  const fusuleSpigotGeo = new THREE.ConeGeometry(0.0028, 0.014, 5);
  const staticAbdDarkParts: BakePart[] = [
    { geo: colulusGeo, pos: [0, -0.105, -0.228], rot: [-Math.PI * 0.65, 0, 0] },
    { geo: spCollarGeo, pos: [0, -0.052, -0.232] },
    { geo: spBasalPlateGeo, pos: [-0.046, -0.048, -0.244], scale: [0.88, 1.12, 0.52] },
    { geo: spBasalPlateGeo, pos: [0.046, -0.048, -0.244], scale: [0.88, 1.12, 0.52] },
    { geo: spBasalPlateGeo, pos: [0, -0.024, -0.246], scale: [1.18, 0.68, 0.5] },
  ];
  for (const side of [-1, 1] as const) {
    staticAbdDarkParts.push({
      geo: bookLungGeo,
      pos: [side * 0.09, -0.175, 0.115],
      scale: [0.85, 0.28, 1.24],
    });
    for (let g = 0; g < 3; g++) {
      staticAbdDarkParts.push({
        geo: gillLouverGeo,
        pos: [side * 0.09, -0.188, 0.088 + g * 0.026],
        rot: [0, 0, Math.PI / 2],
      });
    }
  }
  const spinneretRadii = [0.029, 0.029, 0.041, 0.021, 0.021, 0.023];
  const spinneretOffsets: [number, number, number][] = [
    [-0.036, -0.001, -0.018],
    [0.036, -0.001, -0.018],
    [0, 0.017, -0.024],
    [-0.022, -0.017, -0.012],
    [0.022, -0.017, -0.012],
    [0, -0.025, -0.008],
  ];
  // Sculpted two-segmented LatheGeometry spinneret mamillae with pinched articular waist & beveled spinning tip
  const buildSpinneretNozzleGeo = (rad: number, len = 0.098): THREE.BufferGeometry => {
    const profile = [
      new THREE.Vector2(rad * 0.18, -len * 0.5),
      new THREE.Vector2(rad * 1.05, -len * 0.42),
      new THREE.Vector2(rad * 0.94, -len * 0.12),
      new THREE.Vector2(rad * 0.64, len * 0.06),
      new THREE.Vector2(rad * 0.78, len * 0.24),
      new THREE.Vector2(rad * 0.54, len * 0.44),
      new THREE.Vector2(rad * 0.24, len * 0.5),
    ];
    return new THREE.LatheGeometry(profile, 12);
  };
  const spinneretConesGeo = spinneretRadii.map((rad, idx) =>
    buildSpinneretNozzleGeo(rad, idx === 2 ? 0.105 : 0.095),
  );
  for (let si = 0; si < 4; si++) {
    const [sx, sy, sz] = spinneretOffsets[si];
    staticAbdDarkParts.push({
      geo: spigotRingGeo,
      pos: [sx, sy - 0.063, sz - 0.288],
    });
    for (let f = 0; f < 3; f++) {
      const fAng = (f / 3) * Math.PI * 2;
      staticAbdDarkParts.push({
        geo: fusuleSpigotGeo,
        pos: [
          sx + Math.cos(fAng) * 0.0055,
          sy - 0.063 + Math.sin(fAng) * 0.0055,
          sz - 0.296,
        ],
        rot: [-Math.PI / 2, 0, 0],
      });
    }
  }
  const staticAbdDarkGeo = bakeAndMergeParts(staticAbdDarkParts);
  bookLungGeo.dispose();
  gillLouverGeo.dispose();
  colulusGeo.dispose();
  spCollarGeo.dispose();
  spBasalPlateGeo.dispose();
  spigotRingGeo.dispose();
  fusuleSpigotGeo.dispose();

  const sailCanopyGeo = new THREE.PlaneGeometry(0.76, 0.62, 10, 8);
  sailCanopyGeo.translate(0, 0.34, 0);
  const scPos = sailCanopyGeo.attributes.position;
  for (let i = 0; i < scPos.count; i++) {
    const sx = scPos.getX(i);
    const sy = scPos.getY(i);
    const vNorm = THREE.MathUtils.clamp(sy / 0.62, 0, 1);
    const fanWidth = 0.08 + vNorm * 0.92;
    const billow = Math.sin(vNorm * Math.PI) * 0.14 - Math.abs(sx) * 0.12;
    scPos.setXYZ(i, sx * fanWidth, sy, billow);
  }
  sailCanopyGeo.computeVertexNormals();

  const sailRibGeo = new THREE.CylinderGeometry(0.004, 0.007, 0.64, 6);
  sailRibGeo.translate(0, 0.32, 0);

  const keelGeo = new THREE.CapsuleGeometry(0.0115, 0.056, 6, 8);
  const bossGeo = new THREE.SphereGeometry(0.023, 10, 8);
  const chelCollarGeo = new THREE.TorusGeometry(0.031, 0.006, 6, 12);
  const toothGeo = new THREE.ConeGeometry(0.0045, 0.014, 6);
  const buildStaticChelWarm = (side: -1 | 1): THREE.BufferGeometry => {
    const staticChelParts: BakePart[] = [
      { geo: bossGeo, pos: [0, 0.02, -0.007] },
      { geo: chelCollarGeo, pos: [0, 0.022, -0.004], rot: [Math.PI / 2.8, 0, 0] },
      { geo: keelGeo, pos: [side * 0.008, 0.011, 0.016], rot: [Math.PI / 2.8, 0, 0] },
    ];
    for (let t = 0; t < 5; t++) {
      staticChelParts.push({
        geo: toothGeo,
        pos: [-side * 0.022, -0.012 - t * 0.0085, 0.014 + t * 0.0045],
        rot: [0, 0, side * (Math.PI / 2)],
      });
    }
    return bakeAndMergeParts(staticChelParts);
  };
  const staticChelWarmGeos: [THREE.BufferGeometry, THREE.BufferGeometry] = [
    buildStaticChelWarm(-1),
    buildStaticChelWarm(1),
  ];
  keelGeo.dispose();
  bossGeo.dispose();
  chelCollarGeo.dispose();
  toothGeo.dispose();

  const patellaBaseGeo = new THREE.SphereGeometry(0.025, 12, 10);
  const slitSensillaCrestGeo = new THREE.CapsuleGeometry(0.006, 0.024, 4, 6);
  const patellaWithCrestGeo = bakeAndMergeParts([
    { geo: patellaBaseGeo, scale: [1.0, 1.18, 1.0] },
    { geo: slitSensillaCrestGeo, pos: [0, 0.016, 0.016], rot: [0.35, 0, 0] },
  ]);
  patellaBaseGeo.dispose();
  slitSensillaCrestGeo.dispose();

  const tarsusBaseGeo = new THREE.CylinderGeometry(0.0042, 0.009, 0.075, 10);
  tarsusBaseGeo.translate(0, 0.0375, 0);
  const tarsusGeo = applyVerticalCreaseAo(tarsusBaseGeo, 0, 0.075, 0.72);

  const clawGeo = new THREE.ConeGeometry(0.0038, 0.031, 6);
  const clawPectinateToothGeo = new THREE.ConeGeometry(0.0018, 0.0085, 4);
  const bristleGeo = new THREE.ConeGeometry(0.0036, 0.056, 6);
  const calamistrumToothGeo = new THREE.ConeGeometry(0.0021, 0.019, 4);

  const femurSpinesGeoL = bakeAndMergeParts(
    [0, 1, 2, 3].map((b) => ({
      geo: bristleGeo,
      pos: [0.016, 0.055 + b * 0.072, b % 2 === 0 ? 0.012 : -0.009] as [number, number, number],
      rot: [0, 0, -0.74] as [number, number, number],
    })),
  );
  const femurSpinesGeoR = bakeAndMergeParts(
    [0, 1, 2, 3].map((b) => ({
      geo: bristleGeo,
      pos: [-0.016, 0.055 + b * 0.072, b % 2 === 0 ? 0.012 : -0.009] as [number, number, number],
      rot: [0, 0, 0.74] as [number, number, number],
    })),
  );
  const tibiaSpinesGeoL = bakeAndMergeParts([
    { geo: bristleGeo, pos: [0.012, 0.08, 0.01], rot: [0, 0, -0.76] },
    { geo: bristleGeo, pos: [0.012, 0.15, -0.01], rot: [0, 0, -0.72] },
    { geo: bristleGeo, pos: [0.011, 0.21, 0.009], rot: [0, 0, -0.8] },
    { geo: bristleGeo, pos: [0.01, 0.26, -0.008], rot: [0, 0, -0.82] },
  ]);
  const tibiaSpinesGeoR = bakeAndMergeParts([
    { geo: bristleGeo, pos: [-0.012, 0.08, 0.01], rot: [0, 0, 0.76] },
    { geo: bristleGeo, pos: [-0.012, 0.15, -0.01], rot: [0, 0, 0.72] },
    { geo: bristleGeo, pos: [-0.011, 0.21, 0.009], rot: [0, 0, 0.8] },
    { geo: bristleGeo, pos: [-0.01, 0.26, -0.008], rot: [0, 0, 0.82] },
  ]);
  const calamistrumGeoL = bakeAndMergeParts(
    [0, 1, 2, 3, 4].map((c) => ({
      geo: calamistrumToothGeo,
      pos: [0.0095, 0.025 + c * 0.017, 0.004] as [number, number, number],
      rot: [0.12, 0, -0.62] as [number, number, number],
    })),
  );
  const calamistrumGeoR = bakeAndMergeParts(
    [0, 1, 2, 3, 4].map((c) => ({
      geo: calamistrumToothGeo,
      pos: [-0.0095, 0.025 + c * 0.017, 0.004] as [number, number, number],
      rot: [0.12, 0, 0.62] as [number, number, number],
    })),
  );
  const buildSerratedClawsGeo = (side: -1 | 1) => {
    const parts: BakePart[] = [];
    for (const cSide of [-1, 1] as const) {
      parts.push({
        geo: clawGeo,
        pos: [-side * 0.006, 0, cSide * 0.0042],
        rot: [cSide * 0.16, 0, side * 0.58],
      });
      parts.push({
        geo: clawPectinateToothGeo,
        pos: [-side * 0.01, -0.004, cSide * 0.0046],
        rot: [cSide * 0.16, 0, side * 1.1],
      });
    }
    return bakeAndMergeParts(parts);
  };
  const clawsGeoL = buildSerratedClawsGeo(-1);
  const clawsGeoR = buildSerratedClawsGeo(1);
  clawGeo.dispose();
  clawPectinateToothGeo.dispose();
  bristleGeo.dispose();
  calamistrumToothGeo.dispose();

  cachedPavutinStaticGeos = {
    prosomaGeo: createSculptedProsomaGeo(),
    staticDarkBodyGeo,
    labiumGeo: new THREE.SphereGeometry(0.036, 12, 8),
    labrumRimGeo: new THREE.TorusGeometry(0.026, 0.0045, 5, 12, Math.PI),
    pedicelMembraneGeo: new THREE.TorusGeometry(0.054, 0.0095, 6, 16),
    abdomenGeo: createSculptedAbdomenGeo(),
    dorsalDewdropsGeo,
    staticAbdWarmGeo,
    epigastricFurrowGeo: new THREE.CapsuleGeometry(0.012, 0.14, 6, 8),
    staticAbdDarkGeo,
    spinneretConesGeo,
    silkBeadGeo: new THREE.SphereGeometry(0.024, 14, 10),
    sailCanopyGeo,
    sailRibGeo,
    parryRibbonGeo: new THREE.RingGeometry(0.32, 0.5, 24, 1, -Math.PI * 0.44, Math.PI * 0.88),
    mainEyeGeo: new THREE.SphereGeometry(0.036, 18, 14),
    mainIrisGeo: new THREE.TorusGeometry(0.027, 0.0052, 6, 16),
    mainTapetumGeo: new THREE.SphereGeometry(0.022, 12, 10),
    mainCorneaGeo: new THREE.SphereGeometry(0.041, 18, 14),
    mainSocketGeo: new THREE.TorusGeometry(0.038, 0.0075, 8, 16),
    midEyeGeo: new THREE.SphereGeometry(0.021, 12, 10),
    midIrisGeo: new THREE.TorusGeometry(0.0155, 0.0034, 6, 12),
    midTapetumGeo: new THREE.SphereGeometry(0.013, 10, 8),
    midCorneaGeo: new THREE.SphereGeometry(0.0245, 12, 10),
    smallEyeGeo: new THREE.SphereGeometry(0.015, 10, 8),
    smallTapetumGeo: new THREE.SphereGeometry(0.009, 8, 8),
    smallCorneaGeo: new THREE.SphereGeometry(0.0175, 10, 8),
    smallSocketGeo: new THREE.TorusGeometry(0.0165, 0.0036, 6, 12),
    eyeRidgeGeo: new THREE.TorusGeometry(0.04, 0.0088, 6, 16, Math.PI),
    browLashGeo: new THREE.ConeGeometry(0.0022, 0.024, 5),
    eyelidGeo: new THREE.SphereGeometry(0.039, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
    staticChelWarmGeos,
    chelGeo: new THREE.CapsuleGeometry(0.031, 0.068, 8, 12),
    fangBaseGeo: new THREE.ConeGeometry(0.013, 0.042, 10),
    fangMidGeo: new THREE.ConeGeometry(0.0092, 0.033, 10),
    fangTipGeo: new THREE.ConeGeometry(0.0052, 0.027, 8),
    venomNotchGeo: new THREE.SphereGeometry(0.0028, 6, 6),
    palpCoxaGeo: new THREE.SphereGeometry(0.021, 10, 8),
    palpTrochGeo: new THREE.SphereGeometry(0.014, 8, 8),
    palpFemurGeo: new THREE.CapsuleGeometry(0.017, 0.056, 6, 8),
    palpPatellaGeo: new THREE.SphereGeometry(0.018, 8, 8),
    palpTibiaGeo: applyVerticalCreaseAo(
      new THREE.CapsuleGeometry(0.014, 0.048, 6, 8),
      -0.038,
      0.038,
      0.76,
    ),
    palpBulbGeo: (() => {
      // Sculpted ergonomic sensory cymbium palp (LatheGeometry + dorsal tactile keel + basal collar)
      const cymbProfile = [
        new THREE.Vector2(0.004, -0.034),
        new THREE.Vector2(0.016, -0.022),
        new THREE.Vector2(0.019, -0.004),
        new THREE.Vector2(0.014, 0.018),
        new THREE.Vector2(0.006, 0.034),
        new THREE.Vector2(0.0, 0.038),
      ];
      const coreCymb = new THREE.LatheGeometry(cymbProfile, 12);
      const keelGeo = new THREE.CapsuleGeometry(0.0045, 0.036, 4, 6);
      const collarRing = new THREE.TorusGeometry(0.014, 0.0032, 6, 12);
      const builtBulb = bakeAndMergeParts([
        { geo: coreCymb, scale: [1.06, 1.0, 0.84] },
        { geo: keelGeo, pos: [0, 0.004, -0.011] },
        { geo: collarRing, pos: [0, -0.026, 0], rot: [Math.PI / 2, 0, 0] },
      ]);
      coreCymb.dispose();
      keelGeo.dispose();
      collarRing.dispose();
      return builtBulb;
    })(),
    palpClawGeo: new THREE.ConeGeometry(0.0028, 0.018, 6),
    palpFingerGeo: new THREE.ConeGeometry(0.0022, 0.015, 5),
    palpSetaeGeo: createLegSegmentSetaeGeo(0.068, 0.015, 1, 22, 0.03, 733),
    coxaGeo: new THREE.SphereGeometry(0.033, 12, 10),
    trochanterGeo: createMuscularLegSegGeo(0.022, 0.025, 0.042, 0.004, 0.08),
    femurGeo: createMuscularLegSegGeo(0.0185, 0.0255, 0.34, 0.024, 0.18),
    patellaWithCrestGeo,
    patellaMembraneGeo: new THREE.TorusGeometry(0.02, 0.0055, 6, 12),
    tibiaGeo: applyVerticalCreaseAo(
      createMuscularLegSegGeo(0.013, 0.0195, 0.3, 0.012, 0.12),
      0,
      0.3,
      0.72,
    ),
    ankleJointGeo: new THREE.SphereGeometry(0.016, 10, 8),
    ankleMembraneGeo: new THREE.TorusGeometry(0.0135, 0.004, 6, 10),
    metatarsusGeo: applyVerticalCreaseAo(
      createMuscularLegSegGeo(0.009, 0.013, 0.115, 0.004, 0.08),
      0,
      0.115,
      0.74,
    ),
    elderSpoolCoilGeo: new THREE.TorusGeometry(0.0135, 0.0036, 5, 12),
    tarsusJointGeo: new THREE.SphereGeometry(0.01, 8, 8),
    tarsusGeo,
    scopulaGeo: fillUniformVertexColor(new THREE.SphereGeometry(0.013, 8, 6), 0.74),
    medianClawGeo: new THREE.ConeGeometry(0.0028, 0.022, 6),
    femurSpinesGeoL,
    femurSpinesGeoR,
    tibiaSpinesGeoL,
    tibiaSpinesGeoR,
    calamistrumGeoL,
    calamistrumGeoR,
    clawsGeoL,
    clawsGeoR,
    femurSetaeGeoL: createLegSegmentSetaeGeo(0.34, 0.021, -1, 36, 0.046, 613),
    femurSetaeGeoR: createLegSegmentSetaeGeo(0.34, 0.021, 1, 36, 0.046, 617),
    tibiaSetaeGeoL: createLegSegmentSetaeGeo(0.3, 0.016, -1, 28, 0.042, 631),
    tibiaSetaeGeoR: createLegSegmentSetaeGeo(0.3, 0.016, 1, 28, 0.042, 641),
    metaSetaeGeoL: createLegSegmentSetaeGeo(0.115, 0.011, -1, 16, 0.034, 653),
    metaSetaeGeoR: createLegSegmentSetaeGeo(0.115, 0.011, 1, 16, 0.034, 661),
    trichoWhiskerGeoL: createLegSegmentSetaeGeo(0.28, 0.015, -1, 4, 0.082, 811),
    trichoWhiskerGeoR: createLegSegmentSetaeGeo(0.28, 0.015, 1, 4, 0.082, 823),
    shadowDiscGeo: new THREE.CircleGeometry(0.64, 24),
    araneaDiademGeo: (() => {
      const hornParts: BakePart[] = [];
      for (const side of [-1, 1] as const) {
        const hornCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.014, 0.126, 0.238),
          new THREE.Vector3(side * 0.048, 0.156, 0.228),
          new THREE.Vector3(side * 0.084, 0.172, 0.198),
          new THREE.Vector3(side * 0.098, 0.162, 0.162),
        ]);
        hornParts.push({ geo: createTaperedCurveTubeGeo(hornCurve, 12, 0.0072, 0.0018, 6) });
        const minorBranch = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.042, 0.146, 0.224),
          new THREE.Vector3(side * 0.064, 0.182, 0.214),
          new THREE.Vector3(side * 0.072, 0.198, 0.192),
        ]);
        hornParts.push({ geo: createTaperedCurveTubeGeo(minorBranch, 8, 0.0048, 0.0012, 5) });
      }
      const merged = bakeAndMergeParts(hornParts);
      for (let i = 0; i < hornParts.length; i++) hornParts[i].geo.dispose();
      return merged;
    })(),
    araneaDiademCrestGeo: (() => {
      const crestShape = new THREE.Shape();
      crestShape.moveTo(0, 0.044);
      crestShape.lineTo(0.014, 0.014);
      crestShape.lineTo(0.028, 0.022);
      crestShape.lineTo(0.012, -0.012);
      crestShape.lineTo(0, -0.024);
      crestShape.lineTo(-0.012, -0.012);
      crestShape.lineTo(-0.028, 0.022);
      crestShape.lineTo(-0.014, 0.014);
      crestShape.closePath();
      const geo = new THREE.ExtrudeGeometry(crestShape, {
        depth: 0.007,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.0028,
        bevelSegments: 2,
      });
      geo.center();
      return geo;
    })(),
    araneaSashGeo: (() => {
      const sashParts: BakePart[] = [];
      for (const side of [-1, 1] as const) {
        // Woven silk shawl draping gracefully from front chest lapel across shoulder blades, pedicel waist & abdomen flanks
        const sashCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.018, -0.028, 0.228),
          new THREE.Vector3(side * 0.082, 0.028, 0.194),
          new THREE.Vector3(side * 0.132, 0.098, 0.088),
          new THREE.Vector3(side * 0.094, 0.09, -0.018),
          new THREE.Vector3(side * 0.138, 0.056, -0.108),
          new THREE.Vector3(side * 0.15, -0.012, -0.168),
        ]);
        sashParts.push({ geo: createTaperedCurveTubeGeo(sashCurve, 20, 0.0145, 0.0062, 7) });
      }
      const waistCollar = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.088, 0.064, -0.006),
        new THREE.Vector3(-0.05, 0.094, -0.022),
        new THREE.Vector3(0, 0.102, -0.028),
        new THREE.Vector3(0.05, 0.094, -0.022),
        new THREE.Vector3(0.088, 0.064, -0.006),
      ]);
      sashParts.push({ geo: createTaperedCurveTubeGeo(waistCollar, 14, 0.0135, 0.0135, 7) });
      const frontCollar = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.086, 0.022, 0.198),
        new THREE.Vector3(-0.044, -0.026, 0.232),
        new THREE.Vector3(0, -0.036, 0.242),
        new THREE.Vector3(0.044, -0.026, 0.232),
        new THREE.Vector3(0.086, 0.022, 0.198),
      ]);
      sashParts.push({ geo: createTaperedCurveTubeGeo(frontCollar, 14, 0.012, 0.012, 7) });
      const merged = bakeAndMergeParts(sashParts);
      for (let i = 0; i < sashParts.length; i++) sashParts[i].geo.dispose();
      return merged;
    })(),
    araneaSpinneretHaloGeo: (() => {
      const haloCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.078, -0.012, -0.015),
        new THREE.Vector3(-0.055, 0.058, -0.048),
        new THREE.Vector3(0, 0.088, -0.064),
        new THREE.Vector3(0.055, 0.058, -0.048),
        new THREE.Vector3(0.078, -0.012, -0.015),
      ]);
      return createTaperedCurveTubeGeo(haloCurve, 16, 0.0032, 0.0032, 6);
    })(),
    araneaSilkPearlGeo: new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0005, -0.014),
        new THREE.Vector2(0.0075, -0.006),
        new THREE.Vector2(0.0105, 0.0),
        new THREE.Vector2(0.0075, 0.006),
        new THREE.Vector2(0.0005, 0.014),
      ],
      8,
    ),
    elderCordLoopGeo: (() => {
      const cordParts: BakePart[] = [];
      for (const strand of [0, 1] as const) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const twist = a * 5 + strand * Math.PI;
          const r = 0.072 + Math.cos(twist) * 0.0042;
          const y = Math.sin(twist) * 0.0042;
          pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
        }
        const curve = new THREE.CatmullRomCurve3(pts, true);
        cordParts.push({ geo: new THREE.TubeGeometry(curve, 24, 0.0044, 5, true) });
      }
      const merged = bakeAndMergeParts(cordParts);
      for (let i = 0; i < cordParts.length; i++) cordParts[i].geo.dispose();
      return merged;
    })(),
    elderTalismanFrameGeo: (() => {
      const frameShape = new THREE.Shape();
      frameShape.moveTo(0, 0.046);
      frameShape.quadraticCurveTo(0.036, 0.02, 0.032, -0.018);
      frameShape.quadraticCurveTo(0.016, -0.048, 0, -0.056);
      frameShape.quadraticCurveTo(-0.016, -0.048, -0.032, -0.018);
      frameShape.quadraticCurveTo(-0.036, 0.02, 0, 0.046);
      const hole = new THREE.Path();
      hole.moveTo(0, 0.028);
      hole.quadraticCurveTo(0.018, 0.008, 0.016, -0.014);
      hole.quadraticCurveTo(0, -0.036, -0.016, -0.014);
      hole.quadraticCurveTo(-0.018, 0.008, 0, 0.028);
      frameShape.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(frameShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.0035,
        bevelSegments: 2,
      });
      geo.center();
      return geo;
    })(),
    elderTalismanCoreGeo: new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0005, -0.032),
        new THREE.Vector2(0.014, -0.012),
        new THREE.Vector2(0.017, 0.005),
        new THREE.Vector2(0.011, 0.022),
        new THREE.Vector2(0.0005, 0.034),
      ],
      8,
    ),
    elderBeardGeo,
    elderCrownGeo: (() => {
      const crownShape = new THREE.Shape();
      crownShape.moveTo(-0.068, -0.012);
      crownShape.quadraticCurveTo(-0.054, 0.028, -0.028, 0.018);
      crownShape.quadraticCurveTo(-0.014, 0.044, 0, 0.048);
      crownShape.quadraticCurveTo(0.014, 0.044, 0.028, 0.018);
      crownShape.quadraticCurveTo(0.054, 0.028, 0.068, -0.012);
      crownShape.quadraticCurveTo(0, 0.004, -0.068, -0.012);
      const geo = new THREE.ExtrudeGeometry(crownShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.0045,
        bevelSize: 0.004,
        bevelSegments: 2,
      });
      geo.center();
      return geo;
    })(),
    elderLichenTuftGeo: (() => {
      const frond = new THREE.Shape();
      frond.moveTo(0, 0);
      frond.quadraticCurveTo(0.012, 0.018, 0.006, 0.042);
      frond.lineTo(0, 0.054);
      frond.lineTo(-0.006, 0.042);
      frond.quadraticCurveTo(-0.012, 0.018, 0, 0);
      const geo = new THREE.ExtrudeGeometry(frond, {
        depth: 0.004,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.002,
        bevelSegments: 1,
      });
      return geo;
    })(),
    mantleCollarCordGeo: (() => {
      const collarCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.078, 0.095, 0.028),
        new THREE.Vector3(-0.042, 0.112, 0.014),
        new THREE.Vector3(0, 0.118, 0.008),
        new THREE.Vector3(0.042, 0.112, 0.014),
        new THREE.Vector3(0.078, 0.095, 0.028),
      ]);
      return createTaperedCurveTubeGeo(collarCurve, 14, 0.0075, 0.0075, 7);
    })(),
    mantleClaspDewGeo: (() => {
      const dewShape = new THREE.Shape();
      dewShape.moveTo(0, 0.018);
      dewShape.lineTo(0.013, 0.002);
      dewShape.lineTo(0, -0.02);
      dewShape.lineTo(-0.013, 0.002);
      dewShape.closePath();
      const claspGeo = new THREE.ExtrudeGeometry(dewShape, {
        depth: 0.006,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.003,
        bevelSegments: 2,
      });
      claspGeo.center();
      return claspGeo;
    })(),
    spinneretGlandRingGeo: new THREE.TorusGeometry(0.021, 0.0045, 7, 16),
  };
  return cachedPavutinStaticGeos;
}

function getSharedPavutinVariantGeos(
  isElder: boolean,
  dummyLineMat: THREE.LineBasicMaterial,
  dummyPointMat: THREE.PointsMaterial,
): PavutinVariantGeoCache {
  const key = isElder ? 'elder' : 'hero';
  const existing = cachedPavutinVariantGeos[key];
  if (existing) return existing;

  const zOffsets = [0.16, 0.075, -0.02, -0.11];
  const enditeGeo = new THREE.SphereGeometry(0.026, 10, 8);
  const browGeo = new THREE.SphereGeometry(0.114, 20, 14);
  const pedicelRingGeo = new THREE.TorusGeometry(0.06, 0.013, 8, 18);
  const thoraxRibGeo = new THREE.CapsuleGeometry(0.011, 0.052, 5, 8);
  const staticWarmBodyParts: BakePart[] = [
    { geo: browGeo, pos: [0, 0.066, 0.245], scale: [1.04, 0.64, 0.88] },
    { geo: pedicelRingGeo, pos: [0, 0.014, -0.04] },
  ];
  let scarPlateGeo: THREE.CapsuleGeometry | null = null;
  if (isElder) {
    scarPlateGeo = new THREE.CapsuleGeometry(0.014, 0.088, 5, 8);
    staticWarmBodyParts.push({
      geo: scarPlateGeo,
      pos: [-0.072, 0.118, 0.175],
      rot: [0.42, 0.24, 0.68],
      scale: [1.2, 0.52, 1.0],
    });
  }
  for (const side of [-1, 1] as const) {
    staticWarmBodyParts.push({
      geo: enditeGeo,
      pos: [side * 0.044, -0.046, 0.268],
      rot: [0, -side * 0.28, 0],
      scale: [0.84, 0.56, 1.35],
    });
    for (let i = 0; i < 4; i++) {
      staticWarmBodyParts.push({
        geo: thoraxRibGeo,
        pos: [side * 0.142, 0.026, zOffsets[i] + 0.01],
        rot: [0.14 * (1.5 - i), side * 0.25, side * 1.12],
      });
    }
  }
  const staticWarmBodyGeo = bakeAndMergeParts(staticWarmBodyParts);
  enditeGeo.dispose();
  browGeo.dispose();
  pedicelRingGeo.dispose();
  thoraxRibGeo.dispose();
  scarPlateGeo?.dispose();

  const abdSetae = createEllipsoidSetae(
    0.254,
    0.254,
    0.254,
    isElder ? 255 : 245,
    isElder ? 0.046 : 0.043,
    isElder ? 701 : 401,
    isElder ? 0x627086 : 0x3b4863,
    isElder ? 0xf2f7ff : 0xd6eaff,
    dummyLineMat,
    dummyPointMat,
    -0.4,
    isElder ? 156 : 148,
  );
  const cephSetae = createEllipsoidSetae(
    0.184,
    0.184,
    0.184,
    132,
    0.035,
    isElder ? 809 : 509,
    0x45403a,
    isElder ? 0xe8f2ff : 0xcbe2ff,
    dummyLineMat,
    dummyPointMat,
    -0.22,
    88,
  );

  const built: PavutinVariantGeoCache = {
    staticWarmBodyGeo,
    abdSetaeLinesGeo: abdSetae.lines.geometry,
    abdSetaePointsGeo: abdSetae.points ? abdSetae.points.geometry : null,
    cephSetaeLinesGeo: cephSetae.lines.geometry,
    cephSetaePointsGeo: cephSetae.points ? cephSetae.points.geometry : null,
  };
  cachedPavutinVariantGeos[key] = built;
  return built;
}

export function createPavutinModel(
  textures: ProceduralTextureSet,
  isElder = false,
  roleVariant: 'pavutin' | 'uspokh' | 'aranea' = isElder ? 'uspokh' : 'pavutin',
): PavutinRig {
  const isAranea = roleVariant === 'aranea';
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.24;
  root.add(body);

  // Pass 2 & 3 Material Calibration + Nocturnal Fresnel Rim Separation + Iridescent Sheen
  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: isElder ? 0xe0e9f6 : isAranea ? 0xe2fff4 : 0xffffff,
    map: isElder ? textures.uspokhChitinMap : textures.spiderChitinMap,
    normalMap: textures.spiderChitinNormal,
    normalScale: new THREE.Vector2(isElder ? 1.68 : 1.6, isElder ? 1.68 : 1.6),
    roughnessMap: textures.spiderChitinRoughness,
    roughness: isElder ? 0.94 : isAranea ? 0.84 : 0.9,
    metalness: 0.09,
    sheen: 1.0,
    sheenRoughness: 0.36,
    sheenColor: new THREE.Color(isElder ? 0xe8f2ff : isAranea ? 0x7effcf : 0xcfe8ff),
    iridescence: isElder ? 0.28 : isAranea ? 0.56 : 0.42,
    iridescenceIOR: 1.36,
    vertexColors: true,
  });
  applyNocturnalFresnelShader(
    velvetMat,
    isElder ? 0xd9cb9e : isAranea ? 0x4ef0b0 : 0x79c2ff,
    2.85,
    isElder ? 0.42 : 0.48,
    isElder ? 'elder_velvet' : isAranea ? 'aranea_velvet' : 'hero_velvet',
  );

  const warmChitinMat = new THREE.MeshPhysicalMaterial({
    color: isElder ? 0xcfd7e4 : isAranea ? 0xd9f7ec : 0xffffff,
    map: textures.spiderLegBandMap,
    normalMap: textures.spiderLegBandNormal,
    normalScale: new THREE.Vector2(1.22, 1.22),
    roughnessMap: textures.chitinMicroScratchMap,
    roughness: 0.28,
    metalness: 0.17,
    clearcoat: 0.9,
    clearcoatRoughness: 0.13,
    sheen: 0.46,
    sheenColor: new THREE.Color(isElder ? 0xe6effc : isAranea ? 0x8dffcf : 0xc0dcfa),
    iridescence: 0.3,
    iridescenceIOR: 1.37,
  });
  applyNocturnalFresnelShader(
    warmChitinMat,
    isElder ? 0xdac896 : isAranea ? 0x62f5bc : 0x8ad0ff,
    3.1,
    0.34,
    isElder ? 'elder_chitin' : isAranea ? 'aranea_chitin' : 'hero_chitin',
  );

  const legDistalMat = new THREE.MeshPhysicalMaterial({
    color: isElder ? 0xa5b0c4 : isAranea ? 0xc2eedc : 0xe5d8cd,
    map: textures.spiderLegBandMap,
    normalMap: textures.spiderLegBandNormal,
    normalScale: new THREE.Vector2(1.04, 1.04),
    roughnessMap: textures.chitinMicroScratchMap,
    roughness: 0.24,
    metalness: 0.2,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
    iridescence: 0.26,
    iridescenceIOR: 1.34,
    vertexColors: true,
  });
  applyNocturnalFresnelShader(
    legDistalMat,
    isElder ? 0xcfdcf0 : isAranea ? 0x6ef0c2 : 0x8acfff,
    3.2,
    0.28,
    isElder ? 'elder_leg' : isAranea ? 'aranea_leg' : 'hero_leg',
  );

  const darkJointMat = new THREE.MeshPhysicalMaterial({
    color: isElder ? 0x282d38 : isAranea ? 0x162421 : 0x191721,
    roughnessMap: textures.chitinMicroScratchMap,
    roughness: 0.17,
    metalness: 0.27,
    clearcoat: 0.96,
    clearcoatRoughness: 0.09,
  });

  // Translucent amber-ochre articular joint membranes with soft warm backlit bounce
  const membraneMat = new THREE.MeshPhysicalMaterial({
    color: isElder ? 0x9ca5b6 : isAranea ? 0x5ab595 : 0x9e7959,
    emissive: isElder ? 0x1e2836 : isAranea ? 0x114533 : 0x381d09,
    emissiveIntensity: 0.42,
    roughness: 0.34,
    metalness: 0.04,
    sheen: 0.65,
    sheenColor: new THREE.Color(isElder ? 0xcce0f8 : isAranea ? 0x9effda : 0xf0c99e),
    clearcoat: 0.42,
  });

  const fangAmberMat = new THREE.MeshPhysicalMaterial({
    color: 0x42150c,
    emissive: 0x1a0602,
    emissiveIntensity: 0.38,
    roughness: 0.11,
    metalness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    iridescence: 0.26,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x020306,
    emissive: 0x091326,
    emissiveIntensity: 0.26,
    roughness: 0.018,
    metalness: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    reflectivity: 1.0,
    envMapIntensity: 3.1,
  });

  const irisMat = new THREE.MeshPhysicalMaterial({
    color: isAranea ? 0x07261f : 0x09152a,
    emissive: isAranea ? 0x145e49 : 0x10284d,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const tapetumMat = new THREE.MeshBasicMaterial({
    color: isElder ? 0xb8e2ff : isAranea ? 0x52ffbb : 0x62d0ff,
    transparent: true,
    opacity: 0.56,
  });

  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8ecff,
    roughness: 0.02,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    ior: 1.56,
    reflectivity: 1.0,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    envMapIntensity: 3.2,
  });

  const silkGlowMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    emissive: isElder ? 0x9ec0e8 : 0x82beff,
    emissiveIntensity: isElder ? 0.54 : 0.78,
    roughness: 0.16,
    metalness: 0.16,
    clearcoat: 0.88,
    clearcoatRoughness: 0.08,
    iridescence: 0.56,
    iridescenceIOR: 1.38,
  });

  const dewSheenMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf6ff,
    emissive: isElder ? 0x94b8de : 0x66b8ff,
    emissiveIntensity: 0.38,
    roughness: 0.03,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.88,
    iridescence: 0.9,
  });

  let amuletMat: THREE.MeshPhysicalMaterial | undefined;

  const setaeUniforms = {
    uSetaeTime: { value: 0 },
    uSetaeAmp: { value: 0.0055 },
  };

  const setaeLineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: isElder ? 0.88 : 0.84,
  });
  applySetaeVibrationShader(
    setaeLineMat,
    setaeUniforms.uSetaeTime,
    setaeUniforms.uSetaeAmp,
    isElder ? 'elder_line' : 'hero_line',
  );

  const setaePointMat = new THREE.PointsMaterial({
    color: isElder ? 0xf0f7ff : 0xd8ebff,
    map: textures.setaeHairMap,
    size: isElder ? 0.049 : 0.044,
    sizeAttenuation: true,
    transparent: true,
    opacity: isElder ? 0.74 : 0.68,
    alphaTest: 0.08,
    depthWrite: false,
  });
  applySetaeVibrationShader(
    setaePointMat,
    setaeUniforms.uSetaeTime,
    setaeUniforms.uSetaeAmp,
    isElder ? 'elder_pts' : 'hero_pts',
  );

  const perRigMats: THREE.Material[] = [
    velvetMat,
    warmChitinMat,
    legDistalMat,
    darkJointMat,
    membraneMat,
    fangAmberMat,
    eyeMat,
    irisMat,
    tapetumMat,
    corneaMat,
    silkGlowMat,
    dewSheenMat,
    setaeLineMat,
    setaePointMat,
  ];

  const staticGeo = getSharedPavutinStaticGeos();
  const variantGeo = getSharedPavutinVariantGeos(isElder, setaeLineMat, setaePointMat);

  // 1. Sculpted Cephalothorax (Prosoma) + Thoracic Marginal Ribs + Sternum Coxal Bosses (Static Parts Merged)
  const cephalo = new THREE.Mesh(staticGeo.prosomaGeo, velvetMat);
  cephalo.scale.set(0.94, 0.68, 1.18);
  cephalo.position.set(0, 0.022, 0.145);
  cephalo.castShadow = true;
  cephalo.receiveShadow = true;
  body.add(cephalo);

  const zOffsets = [0.16, 0.075, -0.02, -0.11];
  const baseYawSpread = [0.76, 0.28, -0.26, -0.78];
  const lengthScale = [1.14, 1.0, 0.95, 1.12];

  const staticDarkBodyMesh = new THREE.Mesh(staticGeo.staticDarkBodyGeo, darkJointMat);
  staticDarkBodyMesh.castShadow = true;
  body.add(staticDarkBodyMesh);

  const labiumGroup = new THREE.Group();
  labiumGroup.position.set(0, -0.048, 0.258);
  const labrumMesh = new THREE.Mesh(staticGeo.labiumGeo, membraneMat);
  labrumMesh.scale.set(1.16, 0.44, 0.92);
  labiumGroup.add(labrumMesh);
  const labrumRim = new THREE.Mesh(staticGeo.labrumRimGeo, warmChitinMat);
  labrumRim.rotation.x = Math.PI * 0.45;
  labrumRim.position.set(0, 0.004, 0.014);
  labiumGroup.add(labrumRim);
  body.add(labiumGroup);

  const staticWarmBodyMesh = new THREE.Mesh(variantGeo.staticWarmBodyGeo, warmChitinMat);
  staticWarmBodyMesh.castShadow = true;
  staticWarmBodyMesh.receiveShadow = true;
  body.add(staticWarmBodyMesh);

  const pedicelMembrane = new THREE.Mesh(staticGeo.pedicelMembraneGeo, membraneMat);
  pedicelMembrane.position.set(0, 0.014, -0.015);
  body.add(pedicelMembrane);

  const perRigInstanced: THREE.InstancedMesh[] = [];
  const allyDummy = new THREE.Object3D();

  if (isAranea) {
    // Aranea distinct woven emerald-gold mantle collar, spinneret diadem, and fortress captivity silk-wax pearls
    const araneaScarfMat = new THREE.MeshPhysicalMaterial({
      color: 0x7effcf,
      emissive: 0x1a8f68,
      emissiveIntensity: 0.65,
      roughness: 0.28,
      sheen: 1.0,
      sheenColor: new THREE.Color(0xd9fff0),
      iridescence: 0.76,
    });
    const araneaGoldWaxMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6b458,
      emissive: 0x5c360c,
      emissiveIntensity: 0.36,
      roughness: 0.22,
      metalness: 0.38,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
    });
    perRigMats.push(araneaScarfMat, araneaGoldWaxMat);

    const sashMesh = new THREE.Mesh(staticGeo.araneaSashGeo, araneaScarfMat);
    sashMesh.castShadow = true;
    body.add(sashMesh);

    const diademHorns = new THREE.Mesh(staticGeo.araneaDiademGeo, araneaGoldWaxMat);
    body.add(diademHorns);

    const diademCrest = new THREE.Mesh(staticGeo.araneaDiademCrestGeo, dewSheenMat);
    diademCrest.position.set(0, 0.145, 0.236);
    diademCrest.rotation.x = -0.32;
    body.add(diademCrest);

    const chestBrooch = new THREE.Mesh(staticGeo.araneaDiademCrestGeo, araneaScarfMat);
    chestBrooch.position.set(0, -0.036, 0.244);
    chestBrooch.rotation.x = 0.38;
    chestBrooch.scale.setScalar(0.88);
    body.add(chestBrooch);

    const araneaPearlsInst = new THREE.InstancedMesh(staticGeo.araneaSilkPearlGeo, araneaGoldWaxMat, 24);
    let apIdx = 0;
    // 10 golden-wax captivity beads along pedicel sash & shoulder wrap
    for (let i = 0; i < 10; i++) {
      const ang = -1.2 + (i / 9) * 2.4;
      allyDummy.position.set(Math.sin(ang) * 0.092, 0.092 - Math.abs(ang) * 0.022, -0.02 + Math.cos(ang) * 0.018);
      allyDummy.rotation.set(0.3, ang, 0);
      allyDummy.scale.setScalar((0.92 + (i % 2) * 0.28) * 1.22);
      allyDummy.updateMatrix();
      araneaPearlsInst.setMatrixAt(apIdx++, allyDummy.matrix);
    }
    // 6 crown-diadem pearls along weaver horns
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1;
      const step = i % 3;
      allyDummy.position.set(side * (0.044 + step * 0.022), 0.156 + step * 0.014, 0.226 - step * 0.024);
      allyDummy.rotation.set(0.4, side * 0.5, 0);
      allyDummy.scale.setScalar((0.75 - step * 0.1) * 1.22);
      allyDummy.updateMatrix();
      araneaPearlsInst.setMatrixAt(apIdx++, allyDummy.matrix);
    }
    // 8 delicate silk-and-wax cocoon binding droplets draping along upper shawl & flanks
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const step = i % 4;
      allyDummy.position.set(side * (0.122 + step * 0.008), 0.068 - step * 0.014, 0.14 - step * 0.068);
      allyDummy.rotation.set(0.8, 0, side * 0.35);
      allyDummy.scale.setScalar(1.22);
      allyDummy.updateMatrix();
      araneaPearlsInst.setMatrixAt(apIdx++, allyDummy.matrix);
    }
    araneaPearlsInst.instanceMatrix.needsUpdate = true;
    araneaPearlsInst.computeBoundingSphere();
    perRigInstanced.push(araneaPearlsInst);
    body.add(araneaPearlsInst);
  }

  if (isElder) {
    // Elder Uspokh: Glowing Fossilized Amber Moon-Talisman Pendant + Braided Silk Neck Collar + Lichen Sage Crown & Cascading Beard
    amuletMat = new THREE.MeshPhysicalMaterial({
      color: 0xffc663,
      emissive: 0xd97d1a,
      emissiveIntensity: 0.92,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 0.45,
    });
    const elderMossMat = new THREE.MeshPhysicalMaterial({
      color: 0x8db099,
      emissive: 0x1a382c,
      emissiveIntensity: 0.32,
      normalMap: textures.spiderChitinNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.86,
      metalness: 0.04,
      sheen: 0.92,
      sheenColor: new THREE.Color(0xdaf4e6),
    });
    perRigMats.push(amuletMat, elderMossMat);

    const cordLoop = new THREE.Mesh(staticGeo.elderCordLoopGeo, silkGlowMat);
    cordLoop.position.set(0, 0.008, 0.005);
    cordLoop.rotation.x = 0.35;
    body.add(cordLoop);

    const talismanGroup = new THREE.Group();
    talismanGroup.position.set(0, -0.084, 0.236);
    talismanGroup.rotation.x = -0.32;
    talismanGroup.scale.setScalar(1.24);
    const talismanFrame = new THREE.Mesh(staticGeo.elderTalismanFrameGeo, warmChitinMat);
    const talismanCore = new THREE.Mesh(staticGeo.elderTalismanCoreGeo, amuletMat);
    talismanGroup.add(talismanFrame, talismanCore);
    body.add(talismanGroup);

    const elderCrownMesh = new THREE.Mesh(staticGeo.elderCrownGeo, elderMossMat);
    elderCrownMesh.position.set(0, 0.148, 0.214);
    elderCrownMesh.rotation.x = -0.32;
    elderCrownMesh.scale.setScalar(1.18);
    body.add(elderCrownMesh);

    // Elder Frosted Silver Braided Beard / Whisker Tendrils curving beside chelicerae
    const elderBeardMesh = new THREE.Mesh(staticGeo.elderBeardGeo, silkGlowMat);
    body.add(elderBeardMesh);

    const elderLichenInst = new THREE.InstancedMesh(staticGeo.elderLichenTuftGeo, elderMossMat, 28);
    let elIdx = 0;
    // 12 frosted lichen fronds framing the cephalothorax mantle rim
    for (let i = 0; i < 12; i++) {
      const side = i < 6 ? -1 : 1;
      const step = i % 6;
      const z = 0.215 - step * 0.048;
      allyDummy.position.set(side * (0.132 - step * 0.006), 0.102 + Math.sin(step) * 0.012, z);
      allyDummy.rotation.set(-0.52 - step * 0.08, side * 0.45, side * (-0.58 - step * 0.06));
      allyDummy.scale.setScalar(1.05 + (step % 2) * 0.32);
      allyDummy.updateMatrix();
      elderLichenInst.setMatrixAt(elIdx++, allyDummy.matrix);
    }
    // 16 ancient moss-lichen scales along dorsal carapace & pedicel collar (imbricated flush)
    for (let i = 0; i < 16; i++) {
      const ang = (i / 15) * Math.PI * 1.4 - Math.PI * 0.7;
      allyDummy.position.set(Math.sin(ang) * 0.095, 0.114 + Math.cos(ang) * 0.02, 0.028 + Math.cos(ang) * 0.045);
      allyDummy.rotation.set(-1.35, ang * 0.55, 0);
      allyDummy.scale.set(1.12, 0.65, 0.85 + (i % 3) * 0.18);
      allyDummy.updateMatrix();
      elderLichenInst.setMatrixAt(elIdx++, allyDummy.matrix);
    }
    elderLichenInst.instanceMatrix.needsUpdate = true;
    elderLichenInst.computeBoundingSphere();
    perRigInstanced.push(elderLichenInst);
    body.add(elderLichenInst);
  }

  // 2. Sculpted Teardrop Abdomen + Segmented Dorsal Tergite Plates + Micro-Dewdrop Beads + Ventral Book-Lung Gill Louvers + 6-Nozzle Spinneret Rosette + Lunar Silk Sail
  const abdomen = new THREE.Mesh(staticGeo.abdomenGeo, velvetMat);
  abdomen.scale.set(isElder ? 1.04 : 0.97, isElder ? 0.88 : 0.85, 1.25);
  abdomen.position.set(0, 0.09, -0.26);
  abdomen.castShadow = true;
  abdomen.receiveShadow = true;
  body.add(abdomen);

  const dorsalDewdrops = new THREE.Mesh(staticGeo.dorsalDewdropsGeo, dewSheenMat);
  abdomen.add(dorsalDewdrops);

  const abdSetaeGroup = new THREE.Group();
  abdSetaeGroup.add(new THREE.LineSegments(variantGeo.abdSetaeLinesGeo, setaeLineMat));
  if (variantGeo.abdSetaePointsGeo) {
    abdSetaeGroup.add(new THREE.Points(variantGeo.abdSetaePointsGeo, setaePointMat));
  }
  abdomen.add(abdSetaeGroup);

  const cephSetaeGroup = new THREE.Group();
  cephSetaeGroup.add(new THREE.LineSegments(variantGeo.cephSetaeLinesGeo, setaeLineMat));
  if (variantGeo.cephSetaePointsGeo) {
    cephSetaeGroup.add(new THREE.Points(variantGeo.cephSetaePointsGeo, setaePointMat));
  }
  cephalo.add(cephSetaeGroup);

  const staticAbdWarmMesh = new THREE.Mesh(staticGeo.staticAbdWarmGeo, warmChitinMat);
  staticAbdWarmMesh.castShadow = true;
  staticAbdWarmMesh.receiveShadow = true;
  abdomen.add(staticAbdWarmMesh);

  const epigastricFurrow = new THREE.Mesh(staticGeo.epigastricFurrowGeo, membraneMat);
  epigastricFurrow.rotation.z = Math.PI / 2;
  epigastricFurrow.position.set(0, -0.188, 0.075);
  abdomen.add(epigastricFurrow);

  // 6-Nozzle Spinneret Rosette + Basal Silk Collar + Fusule Spigots + Pulsating Silk-Dew Drop
  const spinneretGroup = new THREE.Group();
  spinneretGroup.position.set(0, -0.055, -0.25);
  abdomen.add(spinneretGroup);

  const spinneretLayout: [number, number, number, number][] = [
    [-0.036, -0.001, -0.018, 0.26],
    [0.036, -0.001, -0.018, -0.26],
    [0, 0.017, -0.024, 0],
    [-0.022, -0.017, -0.012, 0.18],
    [0.022, -0.017, -0.012, -0.18],
    [0, -0.025, -0.008, 0],
  ];
  for (let si = 0; si < spinneretLayout.length; si++) {
    const [sx, sy, sz, rz] = spinneretLayout[si];
    const sp = new THREE.Mesh(staticGeo.spinneretConesGeo[si], silkGlowMat);
    sp.rotation.x = -Math.PI / 2 - 0.18;
    sp.rotation.z = rz;
    sp.position.set(sx, sy, sz);
    spinneretGroup.add(sp);
  }
  abdomen.add(new THREE.Mesh(staticGeo.staticAbdDarkGeo, darkJointMat));

  const silkBead = new THREE.Mesh(staticGeo.silkBeadGeo, silkGlowMat);
  silkBead.position.set(0, -0.005, -0.066);
  spinneretGroup.add(silkBead);

  const spinneretGlandRing = new THREE.Mesh(staticGeo.spinneretGlandRingGeo, dewSheenMat);
  spinneretGlandRing.position.set(0, -0.005, -0.052);
  spinneretGroup.add(spinneretGlandRing);
  if (isAranea) {
    const araneaHaloMesh = new THREE.Mesh(staticGeo.araneaSpinneretHaloGeo, silkGlowMat);
    spinneretGroup.add(araneaHaloMesh);
  }

  // Foldable Lunar Silk Sail ("Парус") anchored to spinneret rosette — unfurls during airborne wind-gliding
  const sailGroup = new THREE.Group();
  sailGroup.position.set(0, -0.035, -0.295);
  sailGroup.visible = false;
  sailGroup.scale.set(0.01, 0.01, 0.01);

  const sailMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff,
    map: textures.flyWingMap,
    alphaMap: textures.flyWingAlpha,
    emissive: 0x72bfff,
    emissiveIntensity: 0.78,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.72,
    iridescence: 0.88,
    iridescenceIOR: 1.38,
    transparent: true,
    opacity: 0.76,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  perRigMats.push(sailMat);

  const isHeroPavutin = !isElder && !isAranea;
  const sailGeo = isHeroPavutin
    ? staticGeo.sailCanopyGeo.clone()
    : staticGeo.sailCanopyGeo;
  const sailCanopy = new THREE.Mesh(sailGeo, sailMat);
  sailCanopy.rotation.x = -0.38;
  sailGroup.add(sailCanopy);

  const sailClothSim = isHeroPavutin
    ? new SilkClothSim(sailGeo, {
        segX: 10,
        segY: 8,
        pinMode: 'bottom_edge',
        damping: 0.94,
        gravityY: -1.5,
        restoreStiffness: 0.16,
        maxDisplacement: 0.32,
      })
    : undefined;

  let mantleMesh: THREE.Mesh | undefined;
  let mantleClothSim: SilkClothSim | undefined;
  let mantleGeo: THREE.PlaneGeometry | undefined;
  let mantleMat: THREE.MeshPhysicalMaterial | undefined;
  if (isHeroPavutin) {
    // Delicate translucent Moon-Silk Mantle / Scarf anchored cleanly along cephalothorax waist
    mantleGeo = new THREE.PlaneGeometry(0.24, 0.34, 6, 8);
    mantleGeo.translate(0, -0.17, 0);
    const mPos = mantleGeo.attributes.position;
    const mCols = new Float32Array(mPos.count * 3);
    for (let mi = 0; mi < mPos.count; mi++) {
      const mx = mPos.getX(mi);
      const my = mPos.getY(mi);
      const vFrac = THREE.MathUtils.clamp(-my / 0.34, 0, 1);
      const uAbs = THREE.MathUtils.clamp(Math.abs(mx) / 0.12, 0, 1);
      // Taper gracefully near collar and flare toward scalloped moon-lace hem
      const taper = 0.56 + vFrac * 0.56;
      const hemScallop = vFrac > 0.78 ? Math.cos(uAbs * Math.PI * 2.5) * 0.011 * ((vFrac - 0.78) / 0.22) : 0;
      const spinePleat = Math.exp(-uAbs * uAbs * 14) * 0.011 * Math.sin(vFrac * Math.PI);
      const arcZ =
        -Math.pow(vFrac, 1.35) * 0.08 +
        Math.cos((mx / 0.12) * Math.PI * 0.5) * 0.018 +
        spinePleat;
      mPos.setXYZ(mi, mx * taper, my - hemScallop, arcZ);

      // Decorative silk-thread border & dorsal spine embroidery tint
      const seamFactor = Math.max(
        Math.pow(uAbs, 3.0) * 0.9,
        Math.exp(-uAbs * uAbs * 16) * 0.7,
        vFrac > 0.84 ? (vFrac - 0.84) / 0.16 : 0,
      );
      mCols[mi * 3] = 0.84 + seamFactor * 0.16;
      mCols[mi * 3 + 1] = 0.92 + seamFactor * 0.08;
      mCols[mi * 3 + 2] = 1.0;
    }
    mantleGeo.setAttribute('color', new THREE.BufferAttribute(mCols, 3));
    mantleGeo.computeVertexNormals();

    mantleMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcf0ff,
      map: textures.flyWingMap,
      alphaMap: textures.flyWingAlpha,
      emissive: 0x62b4ff,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.54,
      iridescence: 0.72,
      iridescenceIOR: 1.36,
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    perRigMats.push(mantleMat);

    mantleMesh = new THREE.Mesh(mantleGeo, mantleMat);
    mantleMesh.position.set(0, 0.115, 0.01);
    mantleMesh.rotation.x = -Math.PI * 0.45;
    body.add(mantleMesh);

    const mantleCollarCord = new THREE.Mesh(staticGeo.mantleCollarCordGeo, silkGlowMat);
    body.add(mantleCollarCord);
    for (const cSide of [-1, 1] as const) {
      const claspDew = new THREE.Mesh(staticGeo.mantleClaspDewGeo, dewSheenMat);
      claspDew.position.set(cSide * 0.056, 0.112, 0.016);
      claspDew.rotation.set(0.55, cSide * 0.32, cSide * 0.25);
      body.add(claspDew);
    }

    mantleClothSim = new SilkClothSim(mantleGeo, {
      segX: 6,
      segY: 8,
      pinMode: 'top_row',
      damping: 0.925,
      gravityY: -1.75,
      restoreStiffness: 0.16,
      maxDisplacement: 0.22,
    });
  }

  const sailRibs: THREE.Mesh[] = [];
  for (const ribAngle of [-0.46, 0, 0.46]) {
    const rib = new THREE.Mesh(staticGeo.sailRibGeo, silkGlowMat);
    rib.rotation.x = -0.38;
    rib.rotation.z = ribAngle;
    sailGroup.add(rib);
    sailRibs.push(rib);
  }
  abdomen.add(sailGroup);

  const parryMat = new THREE.MeshBasicMaterial({
    color: 0xa2eeff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  perRigMats.push(parryMat);
  const parryRibbon = new THREE.Mesh(staticGeo.parryRibbonGeo, parryMat);
  parryRibbon.rotation.x = -Math.PI * 0.42;
  parryRibbon.position.set(0, 0.05, 0.28);
  parryRibbon.visible = false;
  body.add(parryRibbon);

  // 3. All 8 Multi-Layer Optical Ocelli Eyes
  const eyelids: THREE.Mesh[] = [];
  const brows: THREE.Mesh[] = [];
  const pupils: THREE.Group[] = [];

  for (const side of [-1, 1] as const) {
    const ame = new THREE.Mesh(staticGeo.mainEyeGeo, eyeMat);
    ame.position.set(side * 0.048, 0.074, 0.326);
    const ameSocket = new THREE.Mesh(staticGeo.mainSocketGeo, darkJointMat);
    ameSocket.position.set(side * 0.048, 0.074, 0.316);

    const amePupilPivot = new THREE.Group();
    amePupilPivot.position.copy(ame.position);
    const ameIris = new THREE.Mesh(staticGeo.mainIrisGeo, irisMat);
    ameIris.position.set(0, 0.001, 0.015);
    const ameGlint = new THREE.Mesh(staticGeo.mainTapetumGeo, tapetumMat);
    ameGlint.position.set(-side * 0.001, 0.006, 0.017);
    amePupilPivot.add(ameIris, ameGlint);
    pupils.push(amePupilPivot);

    const ameCornea = new THREE.Mesh(staticGeo.mainCorneaGeo, corneaMat);
    ameCornea.position.copy(ame.position);
    ameCornea.position.z += 0.003;

    const ameEyelid = new THREE.Mesh(staticGeo.eyelidGeo, velvetMat);
    ameEyelid.position.set(side * 0.048, 0.076, 0.327);
    ameEyelid.rotation.x = -Math.PI * 0.42;
    ameEyelid.scale.set(1.06, 0.16, 1.06);
    eyelids.push(ameEyelid);

    body.add(ameSocket, ame, amePupilPivot, ameCornea, ameEyelid);

    const ridge = new THREE.Mesh(staticGeo.eyeRidgeGeo, warmChitinMat);
    ridge.position.set(side * 0.048, 0.082, 0.322);
    ridge.rotation.z = -side * 0.18;
    body.add(ridge);
    brows.push(ridge);

    for (let l = 0; l < 3; l++) {
      const lash = new THREE.Mesh(staticGeo.browLashGeo, darkJointMat);
      lash.position.set(side * (0.036 + l * 0.014), 0.106 - l * 0.004, 0.325);
      lash.rotation.x = 0.72;
      lash.rotation.z = -side * (0.14 + l * 0.12);
      body.add(lash);
    }

    const ale = new THREE.Mesh(staticGeo.midEyeGeo, eyeMat);
    ale.position.set(side * 0.098, 0.065, 0.293);
    const aleSocket = new THREE.Mesh(staticGeo.smallSocketGeo, darkJointMat);
    aleSocket.position.set(side * 0.096, 0.065, 0.289);
    aleSocket.scale.setScalar(1.25);

    const alePupilPivot = new THREE.Group();
    alePupilPivot.position.copy(ale.position);
    const aleIris = new THREE.Mesh(staticGeo.midIrisGeo, irisMat);
    aleIris.position.set(side * 0.002, 0.001, 0.009);
    aleIris.rotation.y = side * 0.32;
    const aleGlint = new THREE.Mesh(staticGeo.midTapetumGeo, tapetumMat);
    aleGlint.position.set(side * 0.004, 0.004, 0.011);
    alePupilPivot.add(aleIris, aleGlint);
    pupils.push(alePupilPivot);

    const aleCornea = new THREE.Mesh(staticGeo.midCorneaGeo, corneaMat);
    aleCornea.position.copy(ale.position);
    aleCornea.position.z += 0.002;
    body.add(aleSocket, ale, alePupilPivot, aleCornea);

    const pme = new THREE.Mesh(staticGeo.smallEyeGeo, eyeMat);
    pme.position.set(side * 0.046, 0.114, 0.286);
    const pmeSocket = new THREE.Mesh(staticGeo.smallSocketGeo, darkJointMat);
    pmeSocket.position.set(side * 0.046, 0.112, 0.283);
    pmeSocket.rotation.x = -0.35;
    const pmeGlint = new THREE.Mesh(staticGeo.smallTapetumGeo, tapetumMat);
    pmeGlint.position.set(side * 0.046, 0.119, 0.294);
    const pmeCornea = new THREE.Mesh(staticGeo.smallCorneaGeo, corneaMat);
    pmeCornea.position.copy(pme.position);
    body.add(pmeSocket, pme, pmeGlint, pmeCornea);

    const ple = new THREE.Mesh(staticGeo.smallEyeGeo, eyeMat);
    ple.position.set(side * 0.112, 0.094, 0.252);
    const pleSocket = new THREE.Mesh(staticGeo.smallSocketGeo, darkJointMat);
    pleSocket.position.set(side * 0.108, 0.093, 0.249);
    pleSocket.rotation.y = side * 0.5;
    const pleGlint = new THREE.Mesh(staticGeo.smallTapetumGeo, tapetumMat);
    pleGlint.position.set(side * 0.117, 0.097, 0.256);
    const pleCornea = new THREE.Mesh(staticGeo.smallCorneaGeo, corneaMat);
    pleCornea.position.copy(ple.position);
    body.add(pleSocket, ple, pleGlint, pleCornea);
  }

  // 4. Articulated Chelicerae
  const chelicerae: [THREE.Group, THREE.Group] = [
    new THREE.Group(),
    new THREE.Group(),
  ];
  ([-1, 1] as const).forEach((side, idx) => {
    const cg = chelicerae[idx];
    cg.position.set(side * 0.038, -0.014, 0.306);

    const staticChelWarm = new THREE.Mesh(staticGeo.staticChelWarmGeos[idx], warmChitinMat);
    cg.add(staticChelWarm);

    const basal = new THREE.Mesh(staticGeo.chelGeo, darkJointMat);
    basal.rotation.x = Math.PI / 2.8;
    cg.add(basal);

    const fangBase = new THREE.Mesh(staticGeo.fangBaseGeo, fangAmberMat);
    fangBase.position.set(-side * 0.008, -0.04, 0.03);
    fangBase.rotation.x = Math.PI * 0.92;
    fangBase.rotation.z = side * 0.28;
    cg.add(fangBase);

    const fangMid = new THREE.Mesh(staticGeo.fangMidGeo, fangAmberMat);
    fangMid.position.set(-side * 0.017, -0.058, 0.028);
    fangMid.rotation.x = Math.PI * 1.04;
    fangMid.rotation.z = side * 0.48;
    cg.add(fangMid);

    const fangTip = new THREE.Mesh(staticGeo.fangTipGeo, eyeMat);
    fangTip.position.set(-side * 0.025, -0.072, 0.021);
    fangTip.rotation.x = Math.PI * 1.18;
    fangTip.rotation.z = side * 0.72;
    cg.add(fangTip);

    const venomNotch = new THREE.Mesh(staticGeo.venomNotchGeo, tapetumMat);
    venomNotch.position.set(-side * 0.026, -0.075, 0.022);
    cg.add(venomNotch);

    body.add(cg);
  });

  // 5. 6-Part Articulated Setose Pedipalps + Articulated Distal Cymbium Finger-Claws
  const pedipalps: [THREE.Group, THREE.Group] = [
    new THREE.Group(),
    new THREE.Group(),
  ];
  const pedipalpClaws: [THREE.Group, THREE.Group] = [
    new THREE.Group(),
    new THREE.Group(),
  ];
  ([-1, 1] as const).forEach((side, idx) => {
    const pGroup = pedipalps[idx];
    pGroup.position.set(side * 0.095, -0.015, 0.28);

    const pCoxa = new THREE.Mesh(staticGeo.palpCoxaGeo, darkJointMat);
    pCoxa.scale.set(1.15, 0.9, 1.1);
    pGroup.add(pCoxa);

    const pTroch = new THREE.Mesh(staticGeo.palpTrochGeo, membraneMat);
    pTroch.position.set(side * 0.008, -0.005, 0.014);
    pGroup.add(pTroch);

    const pFemur = new THREE.Mesh(staticGeo.palpFemurGeo, warmChitinMat);
    pFemur.rotation.x = Math.PI / 2.8;
    pFemur.rotation.z = side * -0.28;
    pFemur.position.set(side * 0.018, -0.015, 0.038);
    pGroup.add(pFemur);

    const pPatella = new THREE.Mesh(staticGeo.palpPatellaGeo, darkJointMat);
    pPatella.position.set(side * 0.03, -0.028, 0.072);
    pGroup.add(pPatella);

    const pTibia = new THREE.Mesh(staticGeo.palpTibiaGeo, legDistalMat);
    pTibia.rotation.x = Math.PI / 2.2;
    pTibia.rotation.z = side * 0.16;
    pTibia.position.set(side * 0.034, -0.046, 0.105);
    pGroup.add(pTibia);

    const pHand = pedipalpClaws[idx];
    pHand.position.set(side * 0.035, -0.066, 0.146);

    const pBulb = new THREE.Mesh(staticGeo.palpBulbGeo, darkJointMat);
    pBulb.rotation.x = Math.PI / 1.75;
    pHand.add(pBulb);

    const pClaw = new THREE.Mesh(staticGeo.palpClawGeo, fangAmberMat);
    pClaw.rotation.x = Math.PI * 0.92;
    pClaw.position.set(-side * 0.002, -0.016, 0.028);
    pHand.add(pClaw);

    for (const fSide of [-1, 1] as const) {
      const fSpur = new THREE.Mesh(staticGeo.palpFingerGeo, fangAmberMat);
      fSpur.rotation.x = Math.PI * 0.88;
      fSpur.rotation.z = fSide * 0.35;
      fSpur.position.set(fSide * 0.007, -0.012, 0.025);
      pHand.add(fSpur);
    }
    pGroup.add(pHand);

    const pHairs = new THREE.LineSegments(staticGeo.palpSetaeGeo, setaeLineMat);
    pHairs.position.copy(pTibia.position);
    pHairs.rotation.x = Math.PI / 2.2;
    pGroup.add(pHairs);
    body.add(pGroup);
  });

  // 6. True 7-Part Anatomical Articulated Legs w/ Shared Cached BufferGeometries
  const legs: PavutinRig['legs'] = [];

  for (let i = 0; i < 4; i++) {
    const ls = lengthScale[i];
    for (const side of [-1, 1] as const) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.135, -0.015, zOffsets[i]);
      hip.rotation.y = side * baseYawSpread[i];

      const coxa = new THREE.Mesh(staticGeo.coxaGeo, darkJointMat);
      coxa.scale.set(1.08, 0.94, 1.04);
      hip.add(coxa);

      const femurPivot = new THREE.Group();
      femurPivot.rotation.z = -side * 0.92;
      hip.add(femurPivot);

      const trochanter = new THREE.Mesh(staticGeo.trochanterGeo, darkJointMat);
      femurPivot.add(trochanter);

      const femur = new THREE.Mesh(staticGeo.femurGeo, warmChitinMat);
      femur.scale.set(1, ls, 1);
      femur.castShadow = true;
      femur.receiveShadow = true;
      femurPivot.add(femur);

      const femSetae = new THREE.LineSegments(
        side === -1 ? staticGeo.femurSetaeGeoL : staticGeo.femurSetaeGeoR,
        setaeLineMat,
      );
      femur.add(femSetae);

      const femSpines = new THREE.Mesh(
        side === -1 ? staticGeo.femurSpinesGeoL : staticGeo.femurSpinesGeoR,
        darkJointMat,
      );
      femur.add(femSpines);

      const kneeRest = new THREE.Group();
      kneeRest.position.set(0, 0.34 * ls, 0);
      kneeRest.rotation.z = -side * 1.66;
      femurPivot.add(kneeRest);

      const knee = new THREE.Group();
      kneeRest.add(knee);

      const patella = new THREE.Mesh(staticGeo.patellaWithCrestGeo, darkJointMat);
      knee.add(patella);

      const patellaMembrane = new THREE.Mesh(staticGeo.patellaMembraneGeo, membraneMat);
      patellaMembrane.rotation.x = Math.PI / 2;
      patellaMembrane.position.set(0, -0.008, 0);
      knee.add(patellaMembrane);

      const tibia = new THREE.Mesh(staticGeo.tibiaGeo, legDistalMat);
      tibia.scale.set(1, ls, 1);
      tibia.castShadow = true;
      tibia.receiveShadow = true;
      knee.add(tibia);

      const tibSetae = new THREE.LineSegments(
        side === -1 ? staticGeo.tibiaSetaeGeoL : staticGeo.tibiaSetaeGeoR,
        setaeLineMat,
      );
      tibia.add(tibSetae);

      const tibWhiskers = new THREE.LineSegments(
        side === -1 ? staticGeo.trichoWhiskerGeoL : staticGeo.trichoWhiskerGeoR,
        setaeLineMat,
      );
      tibia.add(tibWhiskers);

      const tibSpines = new THREE.Mesh(
        side === -1 ? staticGeo.tibiaSpinesGeoL : staticGeo.tibiaSpinesGeoR,
        darkJointMat,
      );
      tibia.add(tibSpines);

      const ankleRest = new THREE.Group();
      ankleRest.position.set(0, 0.3 * ls, 0);
      ankleRest.rotation.z = -side * 0.42;
      knee.add(ankleRest);

      const ankle = new THREE.Group();
      ankleRest.add(ankle);

      const ankleJoint = new THREE.Mesh(staticGeo.ankleJointGeo, darkJointMat);
      ankle.add(ankleJoint);

      const ankleMembrane = new THREE.Mesh(staticGeo.ankleMembraneGeo, membraneMat);
      ankleMembrane.rotation.x = Math.PI / 2;
      ankleMembrane.position.set(0, -0.006, 0);
      ankle.add(ankleMembrane);

      const metatarsus = new THREE.Mesh(staticGeo.metatarsusGeo, legDistalMat);
      metatarsus.scale.set(1, ls, 1);
      ankle.add(metatarsus);

      if (isElder && i === 3) {
        for (let coil = 0; coil < 3; coil++) {
          const coilRing = new THREE.Mesh(staticGeo.elderSpoolCoilGeo, silkGlowMat);
          coilRing.rotation.x = Math.PI / 2;
          coilRing.position.set(0, 0.036 + coil * 0.022, 0);
          metatarsus.add(coilRing);
        }
      }

      const metaSetae = new THREE.LineSegments(
        side === -1 ? staticGeo.metaSetaeGeoL : staticGeo.metaSetaeGeoR,
        setaeLineMat,
      );
      metatarsus.add(metaSetae);

      const calamistrum = new THREE.Mesh(
        side === -1 ? staticGeo.calamistrumGeoL : staticGeo.calamistrumGeoR,
        darkJointMat,
      );
      metatarsus.add(calamistrum);

      const tarsalBridge = new THREE.Group();
      tarsalBridge.position.set(0, 0.115 * ls, 0);
      tarsalBridge.rotation.z = -side * 0.14;
      ankle.add(tarsalBridge);

      const tarsusJoint = new THREE.Mesh(staticGeo.tarsusJointGeo, darkJointMat);
      tarsalBridge.add(tarsusJoint);

      const tarsus = new THREE.Mesh(staticGeo.tarsusGeo, legDistalMat);
      tarsus.scale.set(1, ls, 1);
      tarsalBridge.add(tarsus);

      const scopula = new THREE.Mesh(staticGeo.scopulaGeo, velvetMat);
      scopula.scale.set(0.92, 1.44, 0.92);
      scopula.position.set(0, 0.056 * ls, 0);
      tarsalBridge.add(scopula);

      const lateralClaws = new THREE.Mesh(side === -1 ? staticGeo.clawsGeoL : staticGeo.clawsGeoR, eyeMat);
      lateralClaws.position.set(0, 0.075 * ls, 0);
      tarsalBridge.add(lateralClaws);

      const medianClaw = new THREE.Mesh(staticGeo.medianClawGeo, fangAmberMat);
      medianClaw.position.set(-side * 0.009, 0.071 * ls, 0);
      medianClaw.rotation.z = side * 0.92;
      tarsalBridge.add(medianClaw);

      body.add(hip);
      legs.push({ hip, knee, ankle, tarsus: tarsalBridge, side, index: i });
    }
  }

  const shadowDiscMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.58,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0,
    depthWrite: false,
  });
  perRigMats.push(shadowDiscMat);
  const shadowDisc = new THREE.Mesh(staticGeo.shadowDiscGeo, shadowDiscMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  if (isElder) {
    root.scale.setScalar(1.16);
  }

  return {
    root,
    body,
    abdomen,
    spinneretGroup,
    labrum: labiumGroup,
    eyelids: [eyelids[0], eyelids[1]],
    brows: [brows[0], brows[1]],
    pupils,
    chelicerae,
    pedipalps,
    pedipalpClaws,
    legs,
    shadowDisc,
    silkGlowMat,
    tapetumMat,
    membraneMat,
    amuletMat,
    silkBead,
    sailGroup,
    sailMat,
    sailRibs,
    parryRibbon,
    parryMat,
    setaeUniforms,
    abdSetaeGroup,
    cephSetaeGroup,
    sailClothSim,
    mantleClothSim,
    mantleMesh,
    dispose: () => {
      if (isHeroPavutin) sailGeo.dispose();
      mantleGeo?.dispose();
      for (let i = 0; i < perRigInstanced.length; i++) {
        perRigInstanced[i].dispose();
      }
      for (let i = 0; i < perRigMats.length; i++) {
        perRigMats[i].dispose();
      }
    },
  };
}

/**
 * Realistic Cinematic Ichneumonid Wasp Model (Хряж-Сякая — Оса-наездник / Ichneumonidae)
 * Slender sculpted mesosoma, long white-banded filamentous antennae, arched petiole waist,
 * sickle-curved amber-and-ebony compressed metasoma, long gleaming ovipositor w/ paired sheaths,
 * trochantellus-jointed dangling legs, and hyaline pterostigma wings.
 */
export function createKhryazhSyakayaModel(
  textures: ProceduralTextureSet,
): WaspRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const chitinDark = new THREE.MeshPhysicalMaterial({
    color: 0x18110e,
    normalMap: textures.spiderChitinNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughnessMap: textures.chitinMicroScratchMap,
    roughness: 0.17,
    metalness: 0.36,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    sheen: 0.38,
    sheenRoughness: 0.36,
    sheenColor: new THREE.Color(0xd99244),
    iridescence: 0.44,
    iridescenceIOR: 1.36,
  });
  applyNocturnalFresnelShader(chitinDark, 0xe89b44, 3.0, 0.36, 'ichn_dark');

  const amberCarapaceMat = new THREE.MeshPhysicalMaterial({
    color: 0xd16c22,
    normalMap: textures.spiderChitinNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap: textures.chitinMicroScratchMap,
    roughness: 0.18,
    metalness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xffca7a),
    iridescence: 0.52,
    iridescenceIOR: 1.35,
  });
  applyNocturnalFresnelShader(amberCarapaceMat, 0xffb85c, 2.8, 0.34, 'ichn_amber');

  const scaleArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.waspScaleMap,
    normalMap: textures.waspScaleNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: textures.waspScaleRoughness,
    roughness: 0.24,
    metalness: 0.3,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
    iridescence: 0.58,
    iridescenceIOR: 1.38,
  });
  applyNocturnalFresnelShader(scaleArmorMat, 0xffc668, 2.9, 0.34, 'ichn_armor');

  const antennaBandMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4ecd8,
    emissive: 0x3b3526,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.6,
  });

  const waspMembraneMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2681f,
    emissive: 0x421c06,
    emissiveIntensity: 0.42,
    roughness: 0.3,
    metalness: 0.06,
    clearcoat: 0.58,
  });

  const stingerTipMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c180c,
    emissive: 0xc93b1a,
    emissiveIntensity: 0.52,
    roughness: 0.09,
    metalness: 0.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });

  const waspSetaeLineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
  });
  const waspSetaePointMat = new THREE.PointsMaterial({
    color: 0xffcf82,
    map: textures.setaeHairMap,
    size: 0.028,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.46,
    alphaTest: 0.08,
    depthWrite: false,
  });

  const compoundEyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b120c,
    normalMap: textures.compoundEyeNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughness: 0.09,
    metalness: 0.26,
    clearcoat: 1.0,
    iridescence: 0.82,
  });

  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.waspWingMap,
    alphaMap: textures.waspWingAlpha,
    emissive: 0x5c441c,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.94,
    roughness: 0.08,
    metalness: 0.1,
    iridescence: 1.0,
    iridescenceIOR: 1.44,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const blurMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    map: textures.flightBlurMap,
    emissive: 0xffe2ad,
    emissiveMap: textures.flightBlurMap,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.34,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // 1. High-Humped Sculpted Ichneumonid Mesosoma (Mesonotum + Lathe Scutellum + Propodeum + Beveled Pronotum Collar + Sutures + Instanced Velvet & Scales)
  const waspThoraxGeo = createSculptedWaspThoraxGeo();
  waspThoraxGeo.computeTangents();
  const thorax = new THREE.Mesh(waspThoraxGeo, chitinDark);
  thorax.scale.set(0.86, 1.08, 1.06);
  thorax.castShadow = true;
  thorax.receiveShadow = true;
  body.add(thorax);

  const thoraxFuzz = createEllipsoidSetae(
    0.225,
    0.255,
    0.26,
    56,
    0.022,
    937,
    0x3b2412,
    0xf2bd6b,
    waspSetaeLineMat,
    waspSetaePointMat,
    0.05,
    36,
  );
  thorax.add(thoraxFuzz.lines);
  if (thoraxFuzz.points) thorax.add(thoraxFuzz.points);

  // Sculpted Lathe Scutellum Crest (dorsal dome + narrowed posterior flange)
  const scutellumProfile = [
    new THREE.Vector2(0.012, -0.145),
    new THREE.Vector2(0.088, -0.09),
    new THREE.Vector2(0.132, -0.015),
    new THREE.Vector2(0.118, 0.068),
    new THREE.Vector2(0.072, 0.128),
    new THREE.Vector2(0.018, 0.148),
  ];
  const scutellumGeo = new THREE.LatheGeometry(scutellumProfile, 18);
  scutellumGeo.rotateX(Math.PI / 2);
  scutellumGeo.scale(0.95, 0.72, 1.08);
  scutellumGeo.computeVertexNormals();
  scutellumGeo.computeTangents();
  const scutellum = new THREE.Mesh(scutellumGeo, amberCarapaceMat);
  scutellum.position.set(0, 0.255, -0.11);
  body.add(scutellum);

  // Tapered Propodeum Plate with Longitudinal Dorsal Ridge
  const propProfile = [
    new THREE.Vector2(0.054, -0.125),
    new THREE.Vector2(0.104, -0.06),
    new THREE.Vector2(0.142, 0.04),
    new THREE.Vector2(0.15, 0.12),
  ];
  const propodeumGeo = new THREE.LatheGeometry(propProfile, 16);
  propodeumGeo.rotateX(Math.PI * 0.42);
  propodeumGeo.scale(0.94, 0.86, 1.0);
  propodeumGeo.computeVertexNormals();
  propodeumGeo.computeTangents();
  const propodeum = new THREE.Mesh(propodeumGeo, scaleArmorMat);
  propodeum.position.set(0, 0.02, -0.34);
  body.add(propodeum);

  // Swept Anatomical Pronotum Collar Arch
  const pronotumArc = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.175, -0.04, 0.205),
    new THREE.Vector3(-0.13, 0.108, 0.25),
    new THREE.Vector3(0, 0.16, 0.27),
    new THREE.Vector3(0.13, 0.108, 0.25),
    new THREE.Vector3(0.175, -0.04, 0.205),
  ]);
  const pronotum = new THREE.Mesh(
    createTaperedCurveTubeGeo(pronotumArc, 16, 0.028, 0.028, 7),
    amberCarapaceMat,
  );
  body.add(pronotum);

  // Flush Bilateral Mesopleural Suture Carinae & Tegulae Wing-Base Shields
  const mesopleuralSutureCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.172, 0.132, 0.145),
    new THREE.Vector3(-0.205, 0.005, -0.02),
    new THREE.Vector3(-0.145, -0.105, -0.22),
  ]);
  const mesopleuralSutureCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.172, 0.132, 0.145),
    new THREE.Vector3(0.205, 0.005, -0.02),
    new THREE.Vector3(0.145, -0.105, -0.22),
  ]);
  body.add(
    new THREE.Mesh(createTaperedCurveTubeGeo(mesopleuralSutureCurveL, 10, 0.0068, 0.0045, 6), waspMembraneMat),
    new THREE.Mesh(createTaperedCurveTubeGeo(mesopleuralSutureCurveR, 10, 0.0068, 0.0045, 6), waspMembraneMat),
  );

  const tegulaShape = new THREE.Shape();
  tegulaShape.moveTo(0, -0.068);
  tegulaShape.quadraticCurveTo(0.045, -0.02, 0.038, 0.045);
  tegulaShape.quadraticCurveTo(0, 0.075, -0.038, 0.045);
  tegulaShape.quadraticCurveTo(-0.045, -0.02, 0, -0.068);
  const tegulaGeo = new THREE.ExtrudeGeometry(tegulaShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  tegulaGeo.center();
  tegulaGeo.rotateX(Math.PI * 0.42);
  for (const s of [-1, 1] as const) {
    const tegula = new THREE.Mesh(tegulaGeo, amberCarapaceMat);
    tegula.position.set(s * 0.155, 0.235, 0.14);
    tegula.rotation.z = -s * 0.28;
    body.add(tegula);
  }

  // Instanced Golden Thoracic Velvet Bristles (112 fine swept micro-setae, 1 draw-call)
  const waspVelvetGeo = new THREE.ConeGeometry(0.0042, 0.036, 4);
  waspVelvetGeo.translate(0, 0.018, 0);
  const waspVelvetMat = new THREE.MeshStandardMaterial({
    color: 0xffd178,
    emissive: 0x522e08,
    emissiveIntensity: 0.24,
    roughness: 0.56,
    metalness: 0.08,
  });
  const waspVelvetCount = 112;
  const waspVelvetInst = new THREE.InstancedMesh(waspVelvetGeo, waspVelvetMat, waspVelvetCount);
  const wDummy = new THREE.Object3D();
  const wUp = new THREE.Vector3(0, 1, 0);
  const wDir = new THREE.Vector3();
  const wTint = new THREE.Color();
  let wSeed = 4219;
  const wRnd = () => {
    wSeed = (wSeed * 16807) % 2147483647;
    return (wSeed - 1) / 2147483646;
  };
  let wWritten = 0;
  let wTries = 0;
  while (wWritten < waspVelvetCount && wTries < 600) {
    wTries++;
    const th = wRnd() * Math.PI * 2;
    const ph = Math.acos(2 * wRnd() - 1);
    const nx = Math.sin(ph) * Math.cos(th);
    const ny = Math.cos(ph);
    const nz = Math.sin(ph) * Math.sin(th);
    if (ny < 0.05) continue;
    wDummy.position.set(nx * 0.21, ny * 0.245 + 0.015, nz * 0.33);
    wDir.set(nx * 0.36, ny * 0.42 + 0.18, nz * 0.3 - 0.78).normalize();
    wDummy.quaternion.setFromUnitVectors(wUp, wDir);
    const ws = 0.75 + wRnd() * 0.45;
    wDummy.scale.setScalar(ws);
    wDummy.updateMatrix();
    waspVelvetInst.setMatrixAt(wWritten, wDummy.matrix);
    wTint.setHSL(0.095 + wRnd() * 0.03, 0.72, 0.6 + wRnd() * 0.14);
    waspVelvetInst.setColorAt(wWritten, wTint);
    wWritten++;
  }
  waspVelvetInst.count = wWritten;
  if (waspVelvetInst.instanceColor) waspVelvetInst.instanceColor.needsUpdate = true;
  waspVelvetInst.computeBoundingSphere();
  body.add(waspVelvetInst);

  // Instanced Overlapping Chitin Scales on Propodeum & Dorsal Mesonotum (64 flush armor micro-plates)
  const waspScalePlateShape = new THREE.Shape();
  waspScalePlateShape.moveTo(0, -0.014);
  waspScalePlateShape.quadraticCurveTo(0.013, 0.002, 0.01, 0.018);
  waspScalePlateShape.lineTo(0, 0.025);
  waspScalePlateShape.lineTo(-0.01, 0.018);
  waspScalePlateShape.quadraticCurveTo(-0.013, 0.002, 0, -0.014);
  const waspScalePlateGeo = new THREE.ExtrudeGeometry(waspScalePlateShape, {
    depth: 0.004,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 1,
  });
  waspScalePlateGeo.center();
  const waspScaleCount = 64;
  const waspScaleInst = new THREE.InstancedMesh(waspScalePlateGeo, scaleArmorMat, waspScaleCount);
  let scWritten = 0;
  for (let row = 0; row < 8; row++) {
    const tRow = row / 7;
    const zPos = 0.17 - tRow * 0.52;
    const archW = 0.125 * (1 - tRow * 0.34);
    for (let col = 0; col < 8; col++) {
      const u = (col / 7 - 0.5) * 2;
      const xPos = u * archW;
      const yPos = 0.228 - u * u * 0.088 - tRow * 0.082;
      wDummy.position.set(xPos, yPos, zPos);
      wDummy.rotation.set(-Math.PI * 0.42 + tRow * 0.16, 0, -u * 0.48);
      const scScale = 0.8 + ((row + col) % 3) * 0.12;
      wDummy.scale.setScalar(scScale);
      wDummy.updateMatrix();
      waspScaleInst.setMatrixAt(scWritten, wDummy.matrix);
      wTint.setHSL(0.078 + (row % 2) * 0.016, 0.72, 0.45 + (1 - Math.abs(u)) * 0.22);
      waspScaleInst.setColorAt(scWritten, wTint);
      scWritten++;
    }
  }
  waspScaleInst.count = scWritten;
  if (waspScaleInst.instanceColor) waspScaleInst.instanceColor.needsUpdate = true;
  waspScaleInst.computeBoundingSphere();
  body.add(waspScaleInst);

  // 2. Triangular Hypognathous Head w/ Vertex Ocelli, Faceted Kidney Eyes, Supraorbital Brow Ridges, Mandibles & White-Banded Antennae
  const head = new THREE.Group();
  head.position.set(0, 0.05, 0.5);
  body.add(head);

  const waspHeadGeo = createSculptedWaspHeadGeo();
  waspHeadGeo.computeTangents();
  const cranium = new THREE.Mesh(waspHeadGeo, chitinDark);
  cranium.scale.set(0.96, 1.02, 0.9);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  head.add(cranium);

  const clypeus = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 10, 8),
    amberCarapaceMat,
  );
  clypeus.scale.set(1.18, 0.75, 0.85);
  clypeus.position.set(0, -0.075, 0.125);
  head.add(clypeus);

  const ocellusGeo = new THREE.SphereGeometry(0.017, 8, 8);
  [
    [0, 0.174, 0.068],
    [-0.036, 0.168, 0.026],
    [0.036, 0.168, 0.026],
  ].forEach(([ox, oy, oz]) => {
    const oc = new THREE.Mesh(ocellusGeo, compoundEyeMat);
    oc.position.set(ox, oy, oz);
    head.add(oc);
  });

  const eyeGeo = new THREE.SphereGeometry(0.098, 18, 14);
  eyeGeo.computeTangents();
  const antScapeGeo = new THREE.CylinderGeometry(0.015, 0.012, 0.13, 8);
  const antPedicelGeo = new THREE.SphereGeometry(0.016, 8, 8);
  const mandibleGeo = new THREE.ConeGeometry(0.025, 0.11, 7);
  const mandToothGeo = new THREE.ConeGeometry(0.008, 0.024, 5);

  const antennae: [THREE.Group, THREE.Group] = [
    new THREE.Group(),
    new THREE.Group(),
  ];
  const mandibles: [THREE.Group, THREE.Group] = [
    new THREE.Group(),
    new THREE.Group(),
  ];

  ([-1, 1] as const).forEach((s, idx) => {
    const eye = new THREE.Mesh(eyeGeo, compoundEyeMat);
    eye.scale.set(0.72, 1.32, 0.94);
    eye.position.set(s * 0.145, 0.028, 0.045);
    head.add(eye);

    // Supraorbital Brow Ridge (chitin carina rim shielding each compound eye)
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.072, 0.145, 0.092),
      new THREE.Vector3(s * 0.142, 0.158, 0.064),
      new THREE.Vector3(s * 0.195, 0.088, 0.018),
    ]);
    head.add(
      new THREE.Mesh(
        createTaperedCurveTubeGeo(browCurve, 8, 0.014, 0.006, 6),
        amberCarapaceMat,
      ),
    );

    // Sweeping curved multisegment Ichneumonid filamentous antenna (basal dark, creamy white subapical ring, curling tip)
    const antGroup = antennae[idx];
    antGroup.position.set(s * 0.048, 0.072, 0.13);
    const scape = new THREE.Mesh(antScapeGeo, amberCarapaceMat);
    scape.position.set(s * 0.02, 0.048, 0.038);
    scape.rotation.z = -s * 0.34;
    scape.rotation.x = 0.52;
    antGroup.add(scape);

    const pedicel = new THREE.Mesh(antPedicelGeo, waspMembraneMat);
    pedicel.position.set(s * 0.038, 0.095, 0.074);
    antGroup.add(pedicel);

    const antBaseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.038, 0.095, 0.074),
      new THREE.Vector3(s * 0.095, 0.14, 0.24),
      new THREE.Vector3(s * 0.175, 0.155, 0.42),
    ]);
    const antBandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.175, 0.155, 0.42),
      new THREE.Vector3(s * 0.23, 0.132, 0.56),
      new THREE.Vector3(s * 0.265, 0.092, 0.66),
    ]);
    const antTipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.265, 0.092, 0.66),
      new THREE.Vector3(s * 0.285, 0.035, 0.74),
      new THREE.Vector3(s * 0.27, -0.028, 0.78),
    ]);
    antGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(antBaseCurve, 8, 0.0095, 6, false), chitinDark),
      new THREE.Mesh(new THREE.TubeGeometry(antBandCurve, 6, 0.0082, 6, false), antennaBandMat),
      new THREE.Mesh(new THREE.TubeGeometry(antTipCurve, 6, 0.0052, 5, false), chitinDark),
    );
    head.add(antGroup);

    const mandPivot = mandibles[idx];
    mandPivot.position.set(s * 0.056, -0.105, 0.095);
    const mandible = new THREE.Mesh(mandibleGeo, chitinDark);
    mandible.position.set(0, -0.017, 0.005);
    mandible.rotation.x = Math.PI * 0.78;
    mandible.rotation.z = s * 0.45;
    mandPivot.add(mandible);

    const mTooth = new THREE.Mesh(mandToothGeo, chitinDark);
    mTooth.position.set(-s * 0.022, -0.036, 0.017);
    mTooth.rotation.z = -s * 1.1;
    mandPivot.add(mTooth);
    head.add(mandPivot);
  });

  // 3. Classic Ichneumonid Elongated Petiole Stalk + Laterally Compressed Sickle-Arched Amber-and-Ebony Metasoma + Long Ovipositor
  const abdomen = new THREE.Group();
  abdomen.position.set(0, -0.01, -0.44);
  body.add(abdomen);

  // Narrow arched petiole (стебелёк) widening gently into the gaster
  const petioleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0.04),
    new THREE.Vector3(0, 0.01, -0.14),
    new THREE.Vector3(0, 0.025, -0.34),
  ]);
  const petioleMesh = new THREE.Mesh(
    new THREE.TubeGeometry(petioleCurve, 10, 0.036, 9, false),
    chitinDark,
  );
  petioleMesh.castShadow = true;
  abdomen.add(petioleMesh);

  const postpetiole = new THREE.Mesh(
    new THREE.ConeGeometry(0.088, 0.24, 12),
    amberCarapaceMat,
  );
  postpetiole.rotation.x = Math.PI / 2;
  postpetiole.scale.set(0.76, 1.0, 0.94);
  postpetiole.position.set(0, 0.03, -0.41);
  abdomen.add(postpetiole);

  // 7 laterally compressed sickle-arched metasoma tergites (LatheGeometry overlapping armor plates with sealed front/rear caps)
  const createIchnTergiteGeo = (
    r: number,
    sx: number,
    sy: number,
    sz: number,
    capFront = false,
    capBack = false,
  ): THREE.BufferGeometry => {
    const hl = r * sz;
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(r * 0.62, -hl),
      new THREE.Vector2(r * 0.94, -hl * 0.45),
      new THREE.Vector2(r * 1.03, 0.0),
      new THREE.Vector2(r * 0.96, hl * 0.54),
      new THREE.Vector2(r * 0.78, hl * 0.95),
      new THREE.Vector2(r * 0.68, hl),
    ];
    if (capBack) pts.unshift(new THREE.Vector2(0.004, -hl * 1.05));
    if (capFront) pts.push(new THREE.Vector2(0.004, hl * 1.05));
    const geo = new THREE.LatheGeometry(pts, 18);
    geo.rotateX(Math.PI / 2);
    geo.scale(sx, sy, 1.0);
    geo.computeVertexNormals();
    geo.computeTangents();
    return geo;
  };
  const tergiteSpecs = [
    { z: -0.54, y: 0.04, r: 0.145, sx: 0.72, sy: 0.96, sz: 1.05, mat: amberCarapaceMat },
    { z: -0.71, y: 0.045, r: 0.182, sx: 0.68, sy: 1.04, sz: 1.08, mat: amberCarapaceMat },
    { z: -0.89, y: 0.036, r: 0.194, sx: 0.64, sy: 1.08, sz: 1.06, mat: scaleArmorMat },
    { z: -1.07, y: 0.015, r: 0.174, sx: 0.6, sy: 1.04, sz: 1.0, mat: scaleArmorMat },
    { z: -1.23, y: -0.02, r: 0.138, sx: 0.56, sy: 0.96, sz: 0.94, mat: chitinDark },
    { z: -1.36, y: -0.062, r: 0.094, sx: 0.54, sy: 0.88, sz: 0.88, mat: chitinDark },
    { z: -1.46, y: -0.105, r: 0.056, sx: 0.56, sy: 0.82, sz: 0.9, mat: chitinDark },
  ];
  const ringMembraneGeo = new THREE.TorusGeometry(1, 0.042, 6, 16);
  tergiteSpecs.forEach((tg, i) => {
    const seg = new THREE.Mesh(
      createIchnTergiteGeo(tg.r, tg.sx, tg.sy, tg.sz, i === 0, i === tergiteSpecs.length - 1),
      tg.mat,
    );
    seg.position.set(0, tg.y, tg.z);
    if (i >= 1 && i <= 3) {
      seg.castShadow = true;
      seg.receiveShadow = true;
    }
    abdomen.add(seg);

    if (i < 5) {
      const mRing = new THREE.Mesh(ringMembraneGeo, waspMembraneMat);
      mRing.scale.set(tg.r * tg.sx * 0.92, tg.r * tg.sy * 0.92, tg.r * 0.65);
      mRing.position.set(0, tg.y - 0.004, tg.z - 0.085);
      abdomen.add(mRing);
    }
  });

  // Iconic Long Slender Ichneumonid Ovipositor (яйцеклад) & Paired Outer Protective Sheaths (створки)
  const ovipositorGroup = new THREE.Group();
  ovipositorGroup.position.set(0, -0.11, -1.49);
  ovipositorGroup.rotation.x = 0.08;
  abdomen.add(ovipositorGroup);

  const ovipositorShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.0032, 0.84, 9),
    stingerTipMat,
  );
  ovipositorShaft.rotation.x = -Math.PI / 2;
  ovipositorShaft.position.set(0, 0.0, -0.42);
  ovipositorGroup.add(ovipositorShaft);

  const ovipositorTipNode = new THREE.Mesh(
    new THREE.ConeGeometry(0.007, 0.09, 7),
    stingerTipMat,
  );
  ovipositorTipNode.rotation.x = -Math.PI / 2;
  ovipositorTipNode.position.set(0, 0.0, -0.86);
  ovipositorGroup.add(ovipositorTipNode);

  for (const s of [-1, 1] as const) {
    const sheathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.018, 0.006, 0.0),
      new THREE.Vector3(s * 0.032, 0.02, -0.42),
      new THREE.Vector3(s * 0.022, 0.036, -0.82),
    ]);
    const sheathMesh = new THREE.Mesh(
      new THREE.TubeGeometry(sheathCurve, 9, 0.0072, 6, false),
      chitinDark,
    );
    ovipositorGroup.add(sheathMesh);
  }

  // 4. Continuous Articulated Ichneumonid Legs (Coxa -> Trochantellus -> Femur Pivot -> Knee Cuff + Tibia + Spur -> Tarsus Pivot)
  const legs: THREE.Group[] = [];
  const wCoxaGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const wTrochantGeo = new THREE.SphereGeometry(0.022, 7, 7);
  const wFemurGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.018, -0.13, 0.02),
      new THREE.Vector3(0.01, -0.27, -0.005),
    ]),
    8,
    0.021,
    0.014,
    7,
  );
  const wTibiaGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.008, -0.17, -0.014),
      new THREE.Vector3(0, -0.35, -0.02),
    ]),
    8,
    0.013,
    0.0075,
    7,
  );
  const wTarsusGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.10, -0.028),
      new THREE.Vector3(0, -0.20, -0.075),
    ]),
    7,
    0.0068,
    0.0022,
    6,
  );
  const spurGeo = new THREE.ConeGeometry(0.0045, 0.052, 5);
  const kneeCuffGeo = new THREE.TorusGeometry(0.015, 0.0048, 6, 10);
  for (let i = 0; i < 3; i++) {
    const isHind = i === 2;
    const lenMult = isHind ? 1.32 : i === 1 ? 1.1 : 0.94;
    for (const s of [-1, 1] as const) {
      const leg = new THREE.Group();
      leg.position.set(s * (0.142 + (isHind ? -0.018 : 0)), -0.135, 0.175 - i * 0.2);

      const coxa = new THREE.Mesh(wCoxaGeo, isHind ? amberCarapaceMat : chitinDark);
      coxa.scale.set(0.9, 1.32 * (isHind ? 1.2 : 1), 0.9);
      leg.add(coxa);

      const trochant = new THREE.Mesh(wTrochantGeo, waspMembraneMat);
      trochant.position.set(s * 0.016, -0.036, -0.01);
      leg.add(trochant);

      // Femur pivot rooted directly at trochantellus socket
      const femPivot = new THREE.Group();
      femPivot.position.set(s * 0.016, -0.036, -0.01);
      femPivot.rotation.z = s * (isHind ? 0.42 : 0.56);
      femPivot.rotation.x = -0.28 - i * 0.14;
      leg.add(femPivot);

      const fem = new THREE.Mesh(wFemurGeo, isHind ? amberCarapaceMat : chitinDark);
      fem.scale.set(s, lenMult, 1);
      fem.castShadow = true;
      femPivot.add(fem);

      // Knee joint anchored cleanly at distal tip of scaled femur (s * 0.01, -0.27 * lenMult, -0.005)
      const kneePivot = new THREE.Group();
      kneePivot.position.set(s * 0.01, -0.27 * lenMult, -0.005);
      kneePivot.rotation.z = -s * (isHind ? 0.22 : 0.3);
      kneePivot.rotation.x = -0.34 - i * 0.12;
      femPivot.add(kneePivot);

      const kneeCuff = new THREE.Mesh(kneeCuffGeo, waspMembraneMat);
      kneeCuff.rotation.x = Math.PI * 0.48;
      kneePivot.add(kneeCuff);

      const tib = new THREE.Mesh(wTibiaGeo, isHind ? chitinDark : amberCarapaceMat);
      tib.scale.set(s, lenMult, 1);
      kneePivot.add(tib);

      const spur = new THREE.Mesh(spurGeo, amberCarapaceMat);
      spur.position.set(s * 0.006, -0.33 * lenMult, -0.012);
      spur.rotation.z = -s * 0.52;
      spur.rotation.x = -0.35;
      kneePivot.add(spur);

      // Tarsus pivot seated directly at apical tip of tibia (0, -0.35 * lenMult, -0.02)
      const tarsPivot = new THREE.Group();
      tarsPivot.position.set(0, -0.35 * lenMult, -0.02);
      tarsPivot.rotation.x = -0.22;
      kneePivot.add(tarsPivot);

      const tars = new THREE.Mesh(wTarsusGeo, isHind ? waspMembraneMat : chitinDark);
      tars.scale.setScalar(lenMult);
      tarsPivot.add(tars);

      body.add(leg);
      legs.push(leg);
    }
  }

  // 5. Elongated Cambered Ichneumonid Forewings & Hindwings w/ Symmetric Leading Costal Veins & Pterostigma
  const forewingGeo = createCamberedWingGeo(1.38, 0.48, 8, 4);
  const forewingGeoR = createMirroredRightWingGeo(forewingGeo);
  const hindwingGeo = createCamberedWingGeo(0.94, 0.33, 6, 3);
  const hindwingGeoR = createMirroredRightWingGeo(hindwingGeo);
  const blurGeo = new THREE.PlaneGeometry(1.46, 0.66);
  blurGeo.translate(0.73, 0, 0);

  const makeWaspForewingRibs = (ySign: 1 | -1) => {
    const costalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.0, 0.014),
      new THREE.Vector3(0.42, ySign * 0.132, 0.044),
      new THREE.Vector3(0.88, ySign * 0.155, 0.046),
      new THREE.Vector3(1.28, ySign * 0.102, 0.022),
    ]);
    const costalTube = createTaperedCurveTubeGeo(costalCurve, 10, 0.0048, 0.002, 6);
    const radialCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.055, 0.0, 0.014),
      new THREE.Vector3(0.52, ySign * 0.05, 0.048),
      new THREE.Vector3(1.18, ySign * 0.075, 0.026),
    ]);
    const radialTube = createTaperedCurveTubeGeo(radialCurve, 8, 0.0032, 0.0014, 5);
    const stigmaShape = new THREE.Shape();
    stigmaShape.moveTo(-0.082, 0);
    stigmaShape.lineTo(0, 0.016);
    stigmaShape.lineTo(0.082, 0);
    stigmaShape.lineTo(0, -0.014);
    stigmaShape.closePath();
    const rawStigma = new THREE.ExtrudeGeometry(stigmaShape, {
      depth: 0.005,
      bevelEnabled: true,
      bevelThickness: 0.0016,
      bevelSize: 0.0016,
      bevelSegments: 1,
    });
    rawStigma.center();
    const merged = bakeAndMergeParts([
      { geo: costalTube },
      { geo: radialTube },
      { geo: rawStigma, pos: [0.89, ySign * 0.144, 0.045] },
    ]);
    costalTube.dispose();
    radialTube.dispose();
    rawStigma.dispose();
    return merged;
  };
  const forewingRibsGeoL = makeWaspForewingRibs(1);
  const forewingRibsGeoR = makeWaspForewingRibs(-1);

  const foreLeft = new THREE.Mesh(forewingGeo, wingMat);
  foreLeft.position.set(-0.14, 0.23, 0.13);
  foreLeft.rotation.x = -Math.PI / 2;
  foreLeft.rotation.z = Math.PI - 0.25;
  foreLeft.add(new THREE.Mesh(forewingRibsGeoL, chitinDark));
  body.add(foreLeft);

  const foreRight = new THREE.Mesh(forewingGeoR, wingMat);
  foreRight.position.set(0.14, 0.23, 0.13);
  foreRight.rotation.x = -Math.PI / 2;
  foreRight.rotation.z = 0.25;
  foreRight.add(new THREE.Mesh(forewingRibsGeoR, chitinDark));
  body.add(foreRight);

  const hindLeft = new THREE.Mesh(hindwingGeo, wingMat);
  hindLeft.position.set(-0.13, 0.2, -0.05);
  hindLeft.rotation.x = -Math.PI / 2;
  hindLeft.rotation.z = Math.PI - 0.52;
  body.add(hindLeft);

  const hindRight = new THREE.Mesh(hindwingGeoR, wingMat);
  hindRight.position.set(0.13, 0.2, -0.05);
  hindRight.rotation.x = -Math.PI / 2;
  hindRight.rotation.z = 0.52;
  body.add(hindRight);

  const blurLeft = new THREE.Mesh(blurGeo, blurMat);
  blurLeft.position.set(-0.13, 0.25, 0.09);
  blurLeft.rotation.x = -Math.PI / 2;
  blurLeft.rotation.z = Math.PI - 0.32;
  body.add(blurLeft);

  const blurRight = new THREE.Mesh(blurGeo, blurMat);
  blurRight.position.set(0.13, 0.25, 0.09);
  blurRight.rotation.x = -Math.PI / 2;
  blurRight.rotation.z = 0.32;
  body.add(blurRight);

  const shadowDiscMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.45,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 22),
    shadowDiscMat,
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  root.add(shadowDisc);

  return {
    root,
    body,
    head,
    antennae,
    mandibles,
    forewings: [foreLeft, foreRight],
    hindwings: [hindLeft, hindRight],
    blurFans: [blurLeft, blurRight],
    abdomen,
    ovipositorGroup,
    legs,
    shadowDisc,
    wingMat,
    blurMat,
    shadowDiscMat,
    stingerTipMat,
    dispose: () => {
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      root.traverse((obj) => {
        if (obj instanceof THREE.InstancedMesh) {
          obj.dispose();
        }
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.LineSegments ||
          obj instanceof THREE.Points
        ) {
          if (obj.geometry && !disposedGeos.has(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          const mat = obj.material;
          if (Array.isArray(mat)) {
            for (const m of mat) {
              if (!disposedMats.has(m)) {
                disposedMats.add(m);
                m.dispose();
              }
            }
          } else if (mat && !disposedMats.has(mat)) {
            disposedMats.add(mat);
            mat.dispose();
          }
        }
      });
    },
  };
}

/**
 * Shared unit geometries & materials for pooled fly instances.
 */
export function createFlyResourcePool(
  textures: ProceduralTextureSet,
): FlyResourcePool {
  const sharedGeos: THREE.BufferGeometry[] = [];
  const sharedMats: THREE.Material[] = [];

  const bodyColors: Record<FlySpecies, number> = {
    fatbelly: 0x94795d,
    nimble: 0x5c7da8,
    greenie: 0x52c48c,
    tearbearer: 0x7ab4e8,
    false_fly: 0x3b2c4a,
    dew_moth: 0xc2d8c8,
    wind_skipper: 0x92ba5e,
    amber_drone: 0xc88a32,
    mist_gnat: 0x628098,
    wax_borer: 0xd9a84e,
    storm_beetle: 0x4560a8,
    moon_midge: 0xdbeeff,
  };
  const rimColors: Record<FlySpecies, number> = {
    fatbelly: 0xe6bf82,
    nimble: 0x92c8ff,
    greenie: 0x7effc6,
    tearbearer: 0xb2e6ff,
    false_fly: 0xff4f8b,
    dew_moth: 0xbef5d8,
    wind_skipper: 0xd8ff96,
    amber_drone: 0xffcf6e,
    mist_gnat: 0x9bd6ff,
    wax_borer: 0xffe49c,
    storm_beetle: 0x8cb8ff,
    moon_midge: 0xffffff,
  };

  const carapaceBySpecies = {} as Record<FlySpecies, THREE.MeshPhysicalMaterial>;
  const bandBySpecies = {} as Record<FlySpecies, THREE.MeshPhysicalMaterial>;
  const blurBySpecies = {} as Record<FlySpecies, THREE.MeshStandardMaterial>;

  (Object.keys(bodyColors) as FlySpecies[]).forEach((sp) => {
    const isShiny =
      sp === 'greenie' || sp === 'tearbearer' || sp === 'moon_midge' || sp === 'storm_beetle';
    const cMat = new THREE.MeshPhysicalMaterial({
      color: bodyColors[sp],
      map: textures.flyScaleMap,
      normalMap: textures.flyScaleNormal,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughness: isShiny ? 0.14 : 0.3,
      metalness: isShiny ? 0.65 : 0.32,
      clearcoat: 0.94,
      clearcoatRoughness: 0.11,
      iridescence: isShiny || sp === 'false_fly' ? 1.0 : 0.68,
      iridescenceIOR: 1.4,
    });
    applyNocturnalFresnelShader(cMat, rimColors[sp], 2.7, 0.42, `fly_${sp}`);
    const bMat = new THREE.MeshPhysicalMaterial({
      color: sp === 'greenie' ? 0x224a38 : sp === 'false_fly' ? 0x1a0b24 : 0x24262e,
      normalMap: textures.flyScaleNormal,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughness: 0.34,
      metalness: 0.28,
      clearcoat: 0.82,
    });
    const flMat = new THREE.MeshStandardMaterial({
      color: 0x000000,
      map: textures.flightBlurMap,
      emissive: sp === 'greenie' ? 0xb5ffdf : sp === 'false_fly' ? 0xff78a6 : 0xd6ebff,
      emissiveMap: textures.flightBlurMap,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.3,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    carapaceBySpecies[sp] = cMat;
    bandBySpecies[sp] = bMat;
    blurBySpecies[sp] = flMat;
    sharedMats.push(cMat, bMat, flMat);
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8161a,
    emissive: 0x820b0e,
    emissiveIntensity: 0.98,
    normalMap: textures.compoundEyeNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughness: 0.06,
    metalness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 0.52,
    iridescenceIOR: 1.44,
  });
  applyNocturnalFresnelShader(eyeMat, 0xff7052, 2.5, 0.36, 'fly_eye');

  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.flyWingMap,
    alphaMap: textures.flyWingAlpha,
    emissive: 0x3b6794,
    emissiveIntensity: 0.44,
    transparent: true,
    opacity: 0.82,
    roughness: 0.07,
    metalness: 0.06,
    iridescence: 1.0,
    iridescenceIOR: 1.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const haltereMat = new THREE.MeshStandardMaterial({
    color: 0xf0c954,
    roughness: 0.4,
  });
  const darkLegMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.5 });
  const wingVeinMat = new THREE.MeshStandardMaterial({
    color: 0x526b82,
    emissive: 0x1e3850,
    emissiveIntensity: 0.32,
    roughness: 0.35,
    metalness: 0.12,
    transparent: true,
    opacity: 0.82,
  });

  const tearOrbMat = new THREE.MeshPhysicalMaterial({
    color: 0xbce6ff,
    emissive: 0x56b2ff,
    emissiveIntensity: 1.15,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    iridescence: 0.88,
    transparent: true,
    opacity: 0.88,
  });

  const silkWrapMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf5ff,
    emissive: 0x7cbfff,
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.42,
    roughness: 0.25,
    wireframe: true,
  });

  const shadowDiscMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.35,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0,
    depthWrite: false,
  });

  sharedMats.push(
    eyeMat,
    wingMat,
    haltereMat,
    darkLegMat,
    wingVeinMat,
    tearOrbMat,
    silkWrapMat,
    shadowDiscMat,
  );

  const unitSphereGeo = new THREE.SphereGeometry(1, 12, 10);
  const unitSphericalTorusGeo = new THREE.TorusGeometry(1, 0.32, 6, 12);
  const unitCylinderGeo = new THREE.CylinderGeometry(0.85, 1, 1, 6);

  // Sculpted Dipteran Mesothorax w/ dorsal scutum dome, humeral shoulders & mesopleural flanks
  const thoraxGeo = new THREE.SphereGeometry(1, 18, 14);
  const thPos = thoraxGeo.attributes.position;
  for (let i = 0; i < thPos.count; i++) {
    let x = thPos.getX(i);
    let y = thPos.getY(i);
    let z = thPos.getZ(i);
    const frontTaper = z > 0 ? 1.0 - Math.pow(z, 1.5) * 0.14 : 1.0 - Math.pow(-z, 1.4) * 0.24;
    x *= 0.94 * frontTaper;
    z *= 1.16;
    y *= 0.94;
    if (y > 0.18) y += Math.cos(x * 1.6) * Math.cos(z * 1.4) * 0.12;
    if (Math.abs(x) > 0.42 && y < 0.25 && y > -0.45) {
      x += Math.sign(x) * Math.sin(z * 5.2) * 0.045;
    }
    thPos.setXYZ(i, x, y, z);
  }
  thoraxGeo.computeVertexNormals();
  thoraxGeo.computeTangents();

  // Beveled Sculpted Dorsal Scutellum Shield
  const scutShape = new THREE.Shape();
  scutShape.moveTo(0, -0.78);
  scutShape.quadraticCurveTo(0.95, -0.25, 0.88, 0.55);
  scutShape.quadraticCurveTo(0, 0.85, -0.88, 0.55);
  scutShape.quadraticCurveTo(-0.95, -0.25, 0, -0.78);
  const scutellumGeo = new THREE.ExtrudeGeometry(scutShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  scutellumGeo.center();
  scutellumGeo.rotateX(Math.PI / 2);
  scutellumGeo.computeVertexNormals();

  // Pronotum Cervical Collar Arch
  const pronotumCollarGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.58, -0.34),
      new THREE.Vector2(0.95, -0.14),
      new THREE.Vector2(1.04, 0.0),
      new THREE.Vector2(0.92, 0.18),
      new THREE.Vector2(0.56, 0.34),
    ],
    14,
  );
  pronotumCollarGeo.rotateX(Math.PI / 2);
  pronotumCollarGeo.computeVertexNormals();

  // Ribbed Sculpted Dipteran Abdomen Tergite Shell (normalized radius ~1)
  const abdSegGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.68, -0.82),
      new THREE.Vector2(0.96, -0.42),
      new THREE.Vector2(1.04, 0.0),
      new THREE.Vector2(0.97, 0.44),
      new THREE.Vector2(0.74, 0.78),
      new THREE.Vector2(0.62, 0.84),
    ],
    16,
  );
  abdSegGeo.rotateX(Math.PI / 2);
  abdSegGeo.computeVertexNormals();
  abdSegGeo.computeTangents();

  // Inter-segmental Chitin Band Ring
  const abdBandGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.86, -0.22),
      new THREE.Vector2(1.02, 0.0),
      new THREE.Vector2(0.86, 0.22),
    ],
    14,
  );
  abdBandGeo.rotateX(Math.PI / 2);
  abdBandGeo.computeVertexNormals();

  // Flared Petiole Waist
  const waistPedicelGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(1.0, -0.5),
      new THREE.Vector2(0.66, 0.0),
      new THREE.Vector2(1.06, 0.5),
    ],
    10,
  );
  waistPedicelGeo.rotateX(Math.PI / 2);
  waistPedicelGeo.computeVertexNormals();

  // Dipteran Head Capsule w/ Flat Occiput & Facial Keel
  const headGeo = new THREE.SphereGeometry(1, 14, 12);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    if (z < 0) z *= 0.65;
    if (y < 0) x *= 1.0 - (-y) * 0.24;
    hPos.setXYZ(i, x, y * 0.96, z * 0.86);
  }
  headGeo.computeVertexNormals();

  // Kidney-Wrap Compound Eye Shell
  const eyeGeo = new THREE.SphereGeometry(1, 14, 12);
  const ePos = eyeGeo.attributes.position;
  for (let i = 0; i < ePos.count; i++) {
    let x = ePos.getX(i);
    let y = ePos.getY(i);
    const z = ePos.getZ(i);
    x *= y < -0.2 ? 0.88 : 1.0;
    y *= 1.14;
    ePos.setXYZ(i, x, y, z * 0.96);
  }
  eyeGeo.computeVertexNormals();
  eyeGeo.computeTangents();

  // Curved Aristate Antenna + Plumose Arista (bilateral positive-winding tubes)
  const makeAntennaGeo = (s: -1 | 1) =>
    createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(s * 0.008, 0.012, 0.022),
        new THREE.Vector3(s * 0.014, -0.006, 0.042),
      ]),
      6,
      0.0068,
      0.0038,
      6,
    );
  const antennaGeoL = makeAntennaGeo(-1);
  const antennaGeoR = makeAntennaGeo(1);
  const makeAristaGeo = (s: -1 | 1) =>
    createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.012, 0.004, 0.032),
        new THREE.Vector3(s * 0.024, 0.022, 0.048),
        new THREE.Vector3(s * 0.032, 0.032, 0.068),
      ]),
      6,
      0.0026,
      0.0009,
      5,
    );
  const aristaGeoL = makeAristaGeo(-1);
  const aristaGeoR = makeAristaGeo(1);

  // Articulated Elbowed Dipteran Proboscis + Bi-Lobed Grooved Labellum
  const proboscisGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.028, 0.018),
      new THREE.Vector3(0, -0.062, 0.034),
    ]),
    7,
    0.0095,
    0.0068,
    6,
  );
  const labellumGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.003, -0.009),
      new THREE.Vector2(0.015, -0.004),
      new THREE.Vector2(0.017, 0.003),
      new THREE.Vector2(0.009, 0.009),
      new THREE.Vector2(0.001, 0.011),
    ],
    12,
  );
  labellumGeo.scale(1.18, 0.85, 1.24);
  labellumGeo.computeVertexNormals();

  // Stalked Haltere Balancing Club (pedicel + capitellum knob)
  const haltereGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.003, 0.0),
      new THREE.Vector2(0.0028, 0.022),
      new THREE.Vector2(0.012, 0.034),
      new THREE.Vector2(0.014, 0.045),
      new THREE.Vector2(0.003, 0.054),
    ],
    10,
  );
  haltereGeo.computeVertexNormals();

  // Bent Multi-Segment Dipteran Legs (bilateral positive winding: coxa -> knee -> curved tibia -> tarsus)
  const makeLegGeo = (s: -1 | 1) =>
    createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(s * 0.036, 0.014, 0.004),
        new THREE.Vector3(s * 0.062, -0.052, -0.012),
        new THREE.Vector3(s * 0.088, -0.108, -0.022),
      ]),
      9,
      0.0072,
      0.0025,
      5,
    );
  const legGeoL = makeLegGeo(-1);
  const legGeoR = makeLegGeo(1);

  // Branching Costal + Radial Wing Venation Struts aligned inside 0.48x0.25 wingGeo silhouette
  const makeFlyWingVeinGeo = (ySign: 1 | -1) => {
    const costalTube = createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.024, ySign * -0.004, 0.008),
        new THREE.Vector3(0.22, ySign * 0.062, 0.022),
        new THREE.Vector3(0.435, ySign * 0.02, 0.009),
      ]),
      8,
      0.0025,
      0.001,
      5,
    );
    const radialTube = createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.03, ySign * -0.004, 0.008),
        new THREE.Vector3(0.23, ySign * 0.024, 0.022),
        new THREE.Vector3(0.42, ySign * 0.008, 0.009),
      ]),
      7,
      0.0019,
      0.0008,
      5,
    );
    const discoidalTube = createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.036, ySign * -0.006, 0.008),
        new THREE.Vector3(0.21, ySign * -0.015, 0.02),
        new THREE.Vector3(0.36, ySign * -0.02, 0.01),
      ]),
      6,
      0.0016,
      0.0007,
      5,
    );
    const merged = bakeAndMergeParts([
      { geo: costalTube },
      { geo: radialTube },
      { geo: discoidalTube },
    ]);
    costalTube.dispose();
    radialTube.dispose();
    discoidalTube.dispose();
    return merged;
  };
  const wingVeinGeoL = makeFlyWingVeinGeo(1);
  const wingVeinGeoR = makeFlyWingVeinGeo(-1);

  // Sculpted Tear-Crystal Dewdrop Geometry for Tearbearer Species
  const tearOrbGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.002, -0.044),
      new THREE.Vector2(0.032, -0.026),
      new THREE.Vector2(0.044, -0.004),
      new THREE.Vector2(0.035, 0.024),
      new THREE.Vector2(0.016, 0.048),
      new THREE.Vector2(0.002, 0.064),
    ],
    14,
  );
  tearOrbGeo.computeVertexNormals();

  // Woven Helical Silk Cocoon Mesh (replaces wireframe sphere when trapped)
  const silkLoopParts: BakePart[] = [];
  const tempSilkTubes: THREE.BufferGeometry[] = [];
  for (let loopIdx = 0; loopIdx < 5; loopIdx++) {
    const phi = (loopIdx / 5) * Math.PI;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const th = (s / 12) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(th) * 0.155,
          Math.sin(th) * 0.135,
          Math.sin(th * 2 + phi) * 0.215,
        ),
      );
    }
    const loopTube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 18, 0.0055, 4, true);
    tempSilkTubes.push(loopTube);
    silkLoopParts.push({ geo: loopTube, rot: [0, phi * 0.7, phi * 0.4] });
  }
  const silkWrapGeo = bakeAndMergeParts(silkLoopParts);
  tempSilkTubes.forEach((g) => g.dispose());

  // Sculpted Thoracic Macrochaeta Bristle Cone (instanced across mesonotum & scutellum)
  const bristleGeo = new THREE.ConeGeometry(0.0036, 0.032, 4);
  bristleGeo.translate(0, 0.016, 0);

  const wingGeo = createCamberedWingGeo(0.48, 0.25, 6, 3);
  const wingGeoR = createMirroredRightWingGeo(wingGeo);
  const blurGeo = new THREE.PlaneGeometry(0.52, 0.34);
  blurGeo.translate(0.26, 0, 0);
  const shadowDiscGeo = new THREE.CircleGeometry(0.24, 14);
  sharedGeos.push(
    unitSphereGeo,
    unitSphericalTorusGeo,
    unitCylinderGeo,
    thoraxGeo,
    scutellumGeo,
    pronotumCollarGeo,
    abdSegGeo,
    abdBandGeo,
    waistPedicelGeo,
    headGeo,
    eyeGeo,
    antennaGeoL,
    antennaGeoR,
    aristaGeoL,
    aristaGeoR,
    proboscisGeo,
    labellumGeo,
    haltereGeo,
    legGeoL,
    legGeoR,
    wingVeinGeoL,
    wingVeinGeoR,
    tearOrbGeo,
    silkWrapGeo,
    bristleGeo,
    wingGeo,
    wingGeoR,
    blurGeo,
    shadowDiscGeo,
  );

  return {
    sharedGeos,
    sharedMats,
    carapaceBySpecies,
    bandBySpecies,
    blurBySpecies,
    eyeMat,
    wingMat,
    haltereMat,
    darkLegMat,
    wingVeinMat,
    tearOrbMat,
    silkWrapMat,
    shadowDiscMat,
    unitSphereGeo,
    unitSphericalTorusGeo,
    unitCylinderGeo,
    thoraxGeo,
    scutellumGeo,
    pronotumCollarGeo,
    abdSegGeo,
    abdBandGeo,
    waistPedicelGeo,
    headGeo,
    eyeGeo,
    antennaGeoL,
    antennaGeoR,
    aristaGeoL,
    aristaGeoR,
    proboscisGeo,
    labellumGeo,
    haltereGeo,
    legGeoL,
    legGeoR,
    wingVeinGeoL,
    wingVeinGeoR,
    tearOrbGeo,
    silkWrapGeo,
    bristleGeo,
    wingGeo,
    wingGeoR,
    blurGeo,
    shadowDiscGeo,
    dispose: () => {
      sharedGeos.forEach((g) => g.dispose());
      sharedMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Builds a TubeGeometry along a CatmullRomCurve3 with smooth radial taper from rStart to rEnd.
 */
function createTaperedCurveTubeGeo(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  rStart: number,
  rEnd: number,
  radialSegments = 8,
): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1.0, radialSegments, false);
  const pos = geo.attributes.position;
  const ringStride = radialSegments + 1;
  const center = new THREE.Vector3();
  const offset = new THREE.Vector3();
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, center);
    const radius = rStart + (rEnd - rStart) * t;
    for (let j = 0; j < ringStride; j++) {
      const idx = i * ringStride + j;
      offset.set(pos.getX(idx) - center.x, pos.getY(idx) - center.y, pos.getZ(idx) - center.z);
      offset.multiplyScalar(radius);
      pos.setXYZ(idx, center.x + offset.x, center.y + offset.y, center.z + offset.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Animated AAA 3D Model for Translucent Lunar Silk Echo-Silhouette Decoy
 */
export function createSilkEchoModel(textures: ProceduralTextureSet): SilkEchoRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const instancedMeshes: THREE.InstancedMesh[] = [];
  const echoTimeUniform = { value: 0 };

  const glowMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c548c,
    emissive: 0x0d3b68,
    emissiveIntensity: 0.42,
    normalMap: textures.spiderChitinNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: textures.spiderChitinRoughness,
    transparent: true,
    opacity: 0.72,
    roughness: 0.2,
    metalness: 0.22,
    iridescence: 1.0,
    iridescenceIOR: 1.4,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    depthWrite: false,
  });
  glowMat.onBeforeCompile = (shader) => {
    shader.uniforms.uEchoTime = echoTimeUniform;
    shader.vertexShader =
      `varying vec3 vEchoLocal;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvEchoLocal = position;`,
      );
    shader.fragmentShader =
      `uniform float uEchoTime;\nvarying vec3 vEchoLocal;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        vec3 echoView = normalize(vViewPosition);
        float echoFresnel = pow(1.0 - clamp(dot(normalize(normal), echoView), 0.0, 1.0), 2.6);
        float silkBand = 0.5 + 0.5 * sin(vEchoLocal.y * 34.0 - uEchoTime * 5.4 + vEchoLocal.z * 14.0);
        gl_FragColor.rgb += vec3(0.42, 0.92, 1.0) * (echoFresnel * 0.72 + pow(silkBand, 4.0) * 0.16);`,
      );
  };
  glowMat.customProgramCacheKey = () => 'silk_echo_holo_v3';
  mats.push(glowMat);

  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x5be8ff,
    transparent: true,
    opacity: 0.06,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  mats.push(auraMat);

  const crestMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaffff,
    emissive: 0x76ecff,
    emissiveIntensity: 1.15,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  mats.push(crestMat);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0x86f2ff,
    emissiveIntensity: 2.0,
    transparent: true,
    opacity: 0.78,
    roughness: 0.25,
    metalness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  mats.push(ringMat);

  // Sculpted arachnid carapace & opisthosoma (zero raw spheres)
  const prosomaGeo = createSculptedProsomaGeo();
  prosomaGeo.scale(0.84, 0.84, 0.88);
  const abdomenGeo = createSculptedAbdomenGeo();
  abdomenGeo.scale(0.82, 0.82, 0.92);
  geos.push(prosomaGeo, abdomenGeo);

  const ceph = new THREE.Mesh(prosomaGeo, glowMat);
  ceph.position.set(0, 0.25, 0.08);
  body.add(ceph);

  const cephAura = new THREE.Mesh(prosomaGeo, auraMat);
  cephAura.scale.set(1.18, 1.18, 1.18);
  cephAura.position.copy(ceph.position);
  body.add(cephAura);

  const abd = new THREE.Mesh(abdomenGeo, glowMat);
  abd.position.set(0, 0.29, -0.19);
  abd.rotation.x = 0.08;
  body.add(abd);

  const abdAura = new THREE.Mesh(abdomenGeo, auraMat);
  abdAura.scale.set(1.16, 1.16, 1.18);
  abdAura.position.copy(abd.position);
  abdAura.rotation.copy(abd.rotation);
  body.add(abdAura);

  // Narrow waist pedicel joining thorax & abdomen
  const pedicelGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, -0.02),
      new THREE.Vector3(0, 0.25, -0.06),
      new THREE.Vector3(0, 0.26, -0.11),
    ]),
    6,
    0.036,
    0.042,
    8,
  );
  geos.push(pedicelGeo);
  body.add(new THREE.Mesh(pedicelGeo, glowMat));

  // Beveled ExtrudeGeometry Lunar Crescent Sigil hovering gracefully above carapace
  const crescentShape = new THREE.Shape();
  crescentShape.absarc(0, 0, 0.11, -Math.PI * 0.72, Math.PI * 0.72, false);
  crescentShape.absarc(0.036, 0, 0.084, Math.PI * 0.65, -Math.PI * 0.65, true);
  crescentShape.closePath();
  const crescentGeo = new THREE.ExtrudeGeometry(crescentShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 16,
  });
  crescentGeo.center();
  crescentGeo.rotateX(Math.PI / 2);
  crescentGeo.rotateY(Math.PI / 2);
  geos.push(crescentGeo);

  const crownSigil = new THREE.Group();
  crownSigil.position.set(0, 0.56, -0.06);
  const crescentMesh = new THREE.Mesh(crescentGeo, crestMat);
  crownSigil.add(crescentMesh);
  body.add(crownSigil);

  // Sculpted Posterior Spinneret Crown (4 tapered CatmullRom spinneret cones)
  const spinneretCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.014, 0.01, -0.04),
    new THREE.Vector3(0.022, 0.022, -0.085),
  ]);
  const spinneretGeo = createTaperedCurveTubeGeo(spinneretCurveA, 6, 0.022, 0.005, 7);
  geos.push(spinneretGeo);
  for (let sp = 0; sp < 4; sp++) {
    const spMesh = new THREE.Mesh(spinneretGeo, crestMat);
    const a = (sp / 4) * Math.PI * 2 + Math.PI * 0.25;
    spMesh.position.set(Math.cos(a) * 0.032, 0.24 + Math.sin(a) * 0.026, -0.37);
    spMesh.rotation.z = a;
    body.add(spMesh);
  }

  // Curved Chelicerae Fangs + Articulated Pedipalps (tapered tubes)
  const palpCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.045, 0.02, 0.07),
    new THREE.Vector3(-0.035, -0.04, 0.14),
    new THREE.Vector3(-0.012, -0.07, 0.18),
  ]);
  const palpCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.045, 0.02, 0.07),
    new THREE.Vector3(0.035, -0.04, 0.14),
    new THREE.Vector3(0.012, -0.07, 0.18),
  ]);
  const fangCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.014, -0.03, 0.022),
    new THREE.Vector3(0.004, -0.068, 0.008),
  ]);
  const fangCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.014, -0.03, 0.022),
    new THREE.Vector3(-0.004, -0.068, 0.008),
  ]);
  const palpGeoL = createTaperedCurveTubeGeo(palpCurveL, 8, 0.016, 0.006, 7);
  const palpGeoR = createTaperedCurveTubeGeo(palpCurveR, 8, 0.016, 0.006, 7);
  const fangGeoL = createTaperedCurveTubeGeo(fangCurveL, 7, 0.014, 0.003, 7);
  const fangGeoR = createTaperedCurveTubeGeo(fangCurveR, 7, 0.014, 0.003, 7);
  geos.push(palpGeoL, palpGeoR, fangGeoL, fangGeoR);

  for (const s of [-1, 1] as const) {
    const palp = new THREE.Mesh(s < 0 ? palpGeoL : palpGeoR, glowMat);
    palp.position.set(s * 0.058, 0.22, 0.16);
    body.add(palp);

    const fang = new THREE.Mesh(s < 0 ? fangGeoL : fangGeoR, crestMat);
    fang.position.set(s * 0.026, 0.205, 0.225);
    body.add(fang);
  }

  // Sculpted 3-Joint Tapered Tube Legs with Tarsal Lunar-Dew Tips
  const femurEchoGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.095, 0.115, 0.012),
      new THREE.Vector3(0.19, 0.155, 0.0),
    ]),
    8,
    0.019,
    0.013,
    8,
  );
  const tibiaEchoGeo = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.09, -0.095, 0.008),
      new THREE.Vector3(0.15, -0.24, -0.006),
      new THREE.Vector3(0.185, -0.34, -0.015),
    ]),
    10,
    0.013,
    0.004,
    7,
  );
  const clawTipGeo = new THREE.OctahedronGeometry(0.014, 0);
  geos.push(femurEchoGeo, tibiaEchoGeo, clawTipGeo);

  const legHips: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const zOff = 0.11 - i * 0.072;
    const sweep = 0.58 - i * 0.36;
    const lenScale = i === 0 || i === 3 ? 1.12 : 0.98;
    for (const s of [-1, 1] as const) {
      const hip = new THREE.Group();
      hip.position.set(s * 0.095, 0.23, zOff);
      hip.rotation.y = s < 0 ? Math.PI - sweep : sweep;

      const femur = new THREE.Mesh(femurEchoGeo, glowMat);
      femur.scale.setScalar(lenScale);
      hip.add(femur);

      const knee = new THREE.Group();
      knee.position.set(0.19 * lenScale, 0.155 * lenScale, 0);
      const tibia = new THREE.Mesh(tibiaEchoGeo, glowMat);
      tibia.scale.setScalar(lenScale);
      knee.add(tibia);

      const dewTip = new THREE.Mesh(clawTipGeo, crestMat);
      dewTip.position.set(0.185 * lenScale, -0.34 * lenScale, -0.015 * lenScale);
      knee.add(dewTip);

      hip.add(knee);
      body.add(hip);
      legHips.push(hip);
    }
  }

  // Micro-Detail InstancedMesh (1 draw-call): 112 Spectral Silk Setae / Astral Needles
  const setaNeedleGeo = new THREE.ConeGeometry(0.0045, 0.042, 4);
  setaNeedleGeo.translate(0, 0.021, 0);
  geos.push(setaNeedleGeo);
  const setaCount = 112;
  const echoSetaeInst = new THREE.InstancedMesh(setaNeedleGeo, crestMat, setaCount);
  const sDummy = new THREE.Object3D();
  for (let i = 0; i < setaCount; i++) {
    const onAbd = i < 72;
    const t = onAbd ? i / 72 : (i - 72) / 40;
    const phi = t * Math.PI * 13.7;
    const elev = 0.25 + ((i * 37) % 100) / 145;
    if (onAbd) {
      const rX = Math.cos(elev) * Math.cos(phi) * 0.205;
      const rY = Math.sin(elev) * 0.195;
      const rZ = Math.cos(elev) * Math.sin(phi) * 0.235;
      sDummy.position.set(rX, 0.29 + rY, -0.19 + rZ);
      sDummy.rotation.set(rZ * 2.1, phi, -rX * 2.4);
    } else {
      const rX = Math.cos(elev) * Math.cos(phi) * 0.145;
      const rY = Math.sin(elev) * 0.135;
      const rZ = Math.cos(elev) * Math.sin(phi) * 0.16;
      sDummy.position.set(rX, 0.25 + rY, 0.08 + rZ);
      sDummy.rotation.set(rZ * 2.4, phi, -rX * 2.6);
    }
    const sc = 0.75 + (i % 4) * 0.22;
    sDummy.scale.set(sc, sc, sc);
    sDummy.updateMatrix();
    echoSetaeInst.setMatrixAt(i, sDummy.matrix);
  }
  echoSetaeInst.computeBoundingSphere();
  body.add(echoSetaeInst);
  instancedMeshes.push(echoSetaeInst);

  // Orbiting Helical Astral Silk Filaments
  const orbitalFilaments = new THREE.Group();
  orbitalFilaments.position.set(0, 0.3, -0.05);
  for (let f = 0; f < 2; f++) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const r = 0.36 + Math.sin(a * 3 + f) * 0.035;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a * 2 + f) * 0.09, Math.sin(a) * r));
    }
    const ribbonGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 28, 0.007, 5, true);
    geos.push(ribbonGeo);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, crestMat);
    ribbonMesh.rotation.x = f === 0 ? 0.26 : -0.22;
    ribbonMesh.rotation.z = f === 0 ? 0.18 : -0.24;
    orbitalFilaments.add(ribbonMesh);
  }
  body.add(orbitalFilaments);

  // 3D Sculpted Silk Mandala Pulse Sigil (replaces flat RingGeometry)
  const mandalaParts: THREE.BufferGeometry[] = [];
  const outerRing = new THREE.TorusGeometry(0.54, 0.018, 8, 36);
  outerRing.rotateX(Math.PI / 2);
  mandalaParts.push(outerRing);

  const innerRing = new THREE.TorusGeometry(0.38, 0.011, 6, 32);
  innerRing.rotateX(Math.PI / 2);
  mandalaParts.push(innerRing);

  const diamondShape = new THREE.Shape();
  diamondShape.moveTo(0, 0.065);
  diamondShape.lineTo(0.028, 0);
  diamondShape.lineTo(0, -0.065);
  diamondShape.lineTo(-0.028, 0);
  diamondShape.closePath();
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * Math.PI * 2;
    const rune = new THREE.ExtrudeGeometry(diamondShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 1,
    });
    rune.rotateX(-Math.PI / 2);
    rune.rotateY(ang);
    rune.translate(Math.sin(ang) * 0.46, 0, Math.cos(ang) * 0.46);
    mandalaParts.push(rune);

    const spoke = new THREE.CylinderGeometry(0.005, 0.005, 0.16, 5);
    spoke.rotateZ(Math.PI / 2);
    spoke.rotateY(ang);
    spoke.translate(Math.cos(ang) * 0.46, 0, Math.sin(ang) * 0.46);
    mandalaParts.push(spoke);
  }
  const mandalaGeo = mergeSimpleGeometries(mandalaParts);
  mandalaParts.forEach((p) => p.dispose());
  geos.push(mandalaGeo);

  const pulseRing = new THREE.Mesh(mandalaGeo, ringMat);
  pulseRing.position.y = 0.09;
  root.add(pulseRing);

  const echoLight = new THREE.PointLight(0x63ecff, 1.35, 3.8, 1.8);
  echoLight.position.set(0, 0.52, 0);
  root.add(echoLight);

  return {
    root,
    body,
    pulseRing,
    orbitalFilaments,
    crownSigil,
    legHips,
    echoTimeUniform,
    glowMat,
    auraMat,
    ringMat,
    echoLight,
    dispose: () => {
      instancedMeshes.forEach((im) => im.dispose());
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Rebuilt Sculpted Animated Fly Models for all 12 Species (pooled zero-alloc when pool provided)
 */
export function createFlyModel(
  species: FlySpecies,
  textures: ProceduralTextureSet,
  pool?: FlyResourcePool,
): FlyRig {
  const res = pool ?? createFlyResourcePool(textures);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const isStout = species === 'fatbelly' || species === 'wax_borer' || species === 'storm_beetle';
  const isSlender = species === 'nimble' || species === 'mist_gnat' || species === 'moon_midge';
  const scaleMod =
    species === 'fatbelly'
      ? 1.32
      : species === 'storm_beetle'
        ? 1.24
        : species === 'amber_drone'
          ? 1.18
          : species === 'nimble' || species === 'mist_gnat'
            ? 0.86
            : 1.05;
  const wingSpanScale =
    species === 'dew_moth' || species === 'moon_midge'
      ? 1.24
      : species === 'wind_skipper'
        ? 1.16
        : 1.0;

  const carapaceMat = res.carapaceBySpecies[species];
  const bandMat = res.bandBySpecies[species];
  const eyeMat = res.eyeMat;
  const wingMat = res.wingMat;
  const blurMat = res.blurBySpecies[species];

  // 1. Segmented Sculpted Lathe Abdomen (3 overlapping tergites + beveled intersegmental bands)
  const abdGroup = new THREE.Group();
  abdGroup.position.set(0, 0, -0.065 * scaleMod);
  body.add(abdGroup);

  const abdSegments = [
    {
      z: -0.02,
      r: 0.088,
      sx: isStout ? 1.24 : isSlender ? 0.82 : 0.94,
      sy: 0.88,
      sz: 0.82,
      dark: true,
    },
    {
      z: -0.078,
      r: 0.104,
      sx: isStout ? 1.32 : isSlender ? 0.84 : 0.96,
      sy: 0.92,
      sz: 0.86,
      dark: false,
    },
    {
      z: -0.142,
      r: 0.084,
      sx: isStout ? 1.18 : isSlender ? 0.74 : 0.84,
      sy: 0.82,
      sz: 0.88,
      dark: true,
    },
  ];
  abdSegments.forEach((seg, idx) => {
    const m = new THREE.Mesh(
      res.abdSegGeo,
      seg.dark ? bandMat : carapaceMat,
    );
    const rr = seg.r * scaleMod;
    m.scale.set(rr * seg.sx, rr * seg.sy, rr * seg.sz);
    m.position.set(0, -0.005 * scaleMod, seg.z * scaleMod);
    abdGroup.add(m);

    if (idx < 2) {
      const bandRing = new THREE.Mesh(res.abdBandGeo, res.darkLegMat);
      bandRing.scale.set(rr * seg.sx * 0.94, rr * seg.sy * 0.92, rr * 0.45);
      bandRing.position.set(0, -0.005 * scaleMod, (seg.z - 0.028) * scaleMod);
      abdGroup.add(bandRing);
    }
  });

  // Narrow Flared Petiole Waist
  const waist = new THREE.Mesh(res.waistPedicelGeo, bandMat);
  waist.scale.set(0.038 * scaleMod, 0.034 * scaleMod, 0.052 * scaleMod);
  waist.position.set(0, 0.006 * scaleMod, -0.02 * scaleMod);
  body.add(waist);

  // 2. Sculpted Dipteran Mesothorax + Cervical Pronotum Collar + Beveled Scutellum Shield
  const thorax = new THREE.Mesh(res.thoraxGeo, carapaceMat);
  thorax.scale.set(0.086 * scaleMod, 0.084 * scaleMod, 0.086 * scaleMod);
  thorax.position.set(0, 0.015, 0.055 * scaleMod);
  body.add(thorax);

  const pronotumCollar = new THREE.Mesh(res.pronotumCollarGeo, bandMat);
  pronotumCollar.position.set(0, 0.022 * scaleMod, 0.112 * scaleMod);
  pronotumCollar.scale.set(0.062 * scaleMod, 0.056 * scaleMod, 0.044 * scaleMod);
  body.add(pronotumCollar);

  const scutellum = new THREE.Mesh(
    res.scutellumGeo,
    species === 'storm_beetle' ? carapaceMat : bandMat,
  );
  const scutScale = species === 'storm_beetle' ? 0.072 * scaleMod : 0.052 * scaleMod;
  scutellum.scale.set(scutScale, scutScale * 0.72, scutScale * (species === 'storm_beetle' ? 1.45 : 1.05));
  scutellum.position.set(0, 0.062 * scaleMod, 0.012 * scaleMod);
  body.add(scutellum);

  // Instanced Thoracic Macrochaeta Bristles (20 bristles, 1 draw-call)
  const bristleCount = 20;
  const flyBristleInst = new THREE.InstancedMesh(res.bristleGeo, res.darkLegMat, bristleCount);
  const fbDummy = new THREE.Object3D();
  for (let bi = 0; bi < bristleCount; bi++) {
    const row = Math.floor(bi / 4);
    const col = (bi % 4) - 1.5;
    const bx = col * 0.024 * scaleMod;
    const bz = (0.1 - row * 0.026) * scaleMod;
    const by = (0.082 - Math.abs(col) * 0.012 - (row === 4 ? 0.014 : 0)) * scaleMod;
    fbDummy.position.set(bx, by, bz);
    fbDummy.rotation.set(-0.55 - row * 0.08, 0, -col * 0.22);
    const bSc = (row >= 3 ? 1.25 : 0.92) * scaleMod;
    fbDummy.scale.setScalar(bSc);
    fbDummy.updateMatrix();
    flyBristleInst.setMatrixAt(bi, fbDummy.matrix);
  }
  flyBristleInst.computeBoundingSphere();
  body.add(flyBristleInst);

  // 3. Sculpted Head Capsule, Faceted Compound Eyes, Aristate Antennae & Elbowed Proboscis + Labellum
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.015, 0.152 * scaleMod);
  body.add(headGroup);

  const headCenter = new THREE.Mesh(res.headGeo, carapaceMat);
  headCenter.scale.setScalar(0.05 * scaleMod);
  headGroup.add(headCenter);

  for (const s of [-1, 1] as const) {
    const ce = new THREE.Mesh(res.eyeGeo, eyeMat);
    ce.scale.set(0.044 * scaleMod, 0.048 * scaleMod, 0.046 * scaleMod);
    ce.position.set(s * 0.036 * scaleMod, 0.008, 0.004 * scaleMod);
    headGroup.add(ce);

    const ant = new THREE.Mesh(s < 0 ? res.antennaGeoL : res.antennaGeoR, carapaceMat);
    ant.scale.setScalar(scaleMod);
    ant.position.set(s * 0.01 * scaleMod, 0.012 * scaleMod, 0.034 * scaleMod);
    headGroup.add(ant);

    const arista = new THREE.Mesh(s < 0 ? res.aristaGeoL : res.aristaGeoR, bandMat);
    const arScale = scaleMod * (species === 'dew_moth' ? 1.45 : 1.0);
    arista.scale.set(arScale, arScale, scaleMod);
    arista.position.set(s * 0.01 * scaleMod, 0.012 * scaleMod, 0.034 * scaleMod);
    headGroup.add(arista);
  }

  const proboscis = new THREE.Mesh(res.proboscisGeo, carapaceMat);
  proboscis.scale.setScalar(scaleMod);
  proboscis.position.set(0, -0.022 * scaleMod, 0.018 * scaleMod);
  headGroup.add(proboscis);

  const labellum = new THREE.Mesh(res.labellumGeo, bandMat);
  labellum.position.set(0, -0.062, 0.034);
  proboscis.add(labellum);

  // 4. Stalked Club Halteres (authentic dipteran gyroscopic balancers)
  const halLeft = new THREE.Mesh(res.haltereGeo, res.haltereMat);
  halLeft.scale.setScalar(scaleMod);
  halLeft.position.set(-0.064 * scaleMod, 0.036 * scaleMod, -0.006 * scaleMod);
  halLeft.rotation.z = 0.85;
  halLeft.rotation.x = -0.35;
  body.add(halLeft);

  const halRight = new THREE.Mesh(res.haltereGeo, res.haltereMat);
  halRight.scale.setScalar(scaleMod);
  halRight.position.set(0.064 * scaleMod, 0.036 * scaleMod, -0.006 * scaleMod);
  halRight.rotation.z = -0.85;
  halRight.rotation.x = -0.35;
  body.add(halRight);

  // 5. Bent Multi-Segment Articulated Legs
  const legsGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const legStretch = i === 2 ? 1.18 : i === 0 && species === 'false_fly' ? 1.24 : 1.0;
    for (const s of [-1, 1] as const) {
      const fl = new THREE.Mesh(s < 0 ? res.legGeoL : res.legGeoR, res.darkLegMat);
      fl.scale.setScalar(scaleMod * legStretch);
      fl.position.set(s * 0.044 * scaleMod, -0.024 * scaleMod, (0.075 - i * 0.055) * scaleMod);
      fl.rotation.y = s * (0.42 - i * 0.45);
      legsGroup.add(fl);
    }
  }
  body.add(legsGroup);

  // 6. Cambered Hyaline Wings w/ Symmetric Leading Venation Frame & Flight Motion Blur Fans
  const leftWing = new THREE.Mesh(res.wingGeo, wingMat);
  leftWing.scale.set(scaleMod * wingSpanScale, scaleMod * wingSpanScale, scaleMod);
  leftWing.position.set(-0.05 * scaleMod, 0.078 * scaleMod, 0.045 * scaleMod);
  leftWing.rotation.x = -Math.PI / 2;
  leftWing.rotation.z = Math.PI - 0.34;
  leftWing.add(new THREE.Mesh(res.wingVeinGeoL, res.wingVeinMat));
  body.add(leftWing);

  const rightWing = new THREE.Mesh(res.wingGeoR, wingMat);
  rightWing.scale.set(scaleMod * wingSpanScale, scaleMod * wingSpanScale, scaleMod);
  rightWing.position.set(0.05 * scaleMod, 0.078 * scaleMod, 0.045 * scaleMod);
  rightWing.rotation.x = -Math.PI / 2;
  rightWing.rotation.z = 0.34;
  rightWing.add(new THREE.Mesh(res.wingVeinGeoR, res.wingVeinMat));
  body.add(rightWing);

  const blurLeft = new THREE.Mesh(res.blurGeo, blurMat);
  blurLeft.scale.setScalar(scaleMod * wingSpanScale);
  blurLeft.position.set(-0.04 * scaleMod, 0.084 * scaleMod, 0.04 * scaleMod);
  blurLeft.rotation.x = -Math.PI / 2;
  blurLeft.rotation.z = Math.PI - 0.38;
  body.add(blurLeft);

  const blurRight = new THREE.Mesh(res.blurGeo, blurMat);
  blurRight.scale.setScalar(scaleMod * wingSpanScale);
  blurRight.position.set(0.04 * scaleMod, 0.084 * scaleMod, 0.04 * scaleMod);
  blurRight.rotation.x = -Math.PI / 2;
  blurRight.rotation.z = 0.38;
  body.add(blurRight);

  let tearOrb: THREE.Mesh | undefined;
  if (species === 'tearbearer') {
    tearOrb = new THREE.Mesh(res.tearOrbGeo, res.tearOrbMat);
    tearOrb.position.set(0, 0.118, -0.058);
    body.add(tearOrb);
  }

  const silkWrapMesh = new THREE.Mesh(res.silkWrapGeo, res.silkWrapMat);
  silkWrapMesh.scale.setScalar(scaleMod);
  silkWrapMesh.position.set(0, 0.01, -0.04 * scaleMod);
  silkWrapMesh.visible = false;
  body.add(silkWrapMesh);

  const shadowDisc = new THREE.Mesh(res.shadowDiscGeo, res.shadowDiscMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  root.add(shadowDisc);

  return {
    root,
    body,
    headGroup,
    abdomen: abdGroup,
    proboscis,
    wings: [leftWing, rightWing],
    blurFans: [blurLeft, blurRight],
    halteres: [halLeft, halRight],
    legsGroup,
    silkWrapMesh,
    tearOrb,
    shadowDisc,
    dispose: () => {
      flyBristleInst.dispose();
    },
  };
}

export function createForestWorld(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): ForestWorldHandle {
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableInstancedMeshes: THREE.InstancedMesh[] = [];
  const colliders: ObstacleCollider[] = [];

  const windTimeUniform = { value: 0 };
  const windStrengthUniform = { value: 0.18 };
  const windEnabledUniform = { value: 1.0 };
  const spiderBrushUniform = { value: new THREE.Vector3(0, -100, 0) };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };
  const trackInst = <T extends THREE.InstancedMesh>(im: T): T => {
    disposableInstancedMeshes.push(im);
    return im;
  };

  // 1. Shared Terrain Material (consumed by ChunkTerrainManager pooled vertex-colored chunks)
  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: textures.forestFloorMap,
      normalMap: textures.forestFloorNormal,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: textures.forestFloorRoughness,
      aoMap: textures.forestFloorAo,
      aoMapIntensity: 0.85,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );

  // 1b. Left Woodland Hollow Pond — Live Planar Reflection + SSR Fallback Water Shader
  const pondFireflyPositions = [
    new THREE.Vector3(-9.6, POND_WATER_Y + 0.62, -1.8),
    new THREE.Vector3(-11.4, POND_WATER_Y + 0.84, 1.1),
    new THREE.Vector3(-8.7, POND_WATER_Y + 0.55, 2.6),
  ];
  const pondWaterUniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 0.18 },
    uRainIntensity: { value: 0.0 },
    uSpiderPos: { value: new THREE.Vector3(0, 0, 0) },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uFogColor: { value: new THREE.Color(0x070d18) },
    uFogDensity: { value: 0.022 },
    uFireflyPos: { value: pondFireflyPositions },
    uReflectMap: { value: null as THREE.Texture | null },
    uHasPlanarReflect: { value: 0.0 },
    uReflectMatrix: { value: new THREE.Matrix4() },
  };
  const pondWaterGeo = trackGeo(new THREE.CircleGeometry(6.8, 48));
  pondWaterGeo.rotateX(-Math.PI / 2);
  pondWaterGeo.scale(0.84, 1.0, 1.24);
  const pondWaterMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: pondWaterUniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uWindStrength;
        uniform mat4 uReflectMatrix;
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying vec4 vReflectProj;
        void main() {
          vec3 pos = position;
          float wave = sin(pos.x * 1.8 + uTime * 1.4) * cos(pos.z * 1.6 - uTime * 1.1) * (0.012 + uWindStrength * 0.015);
          pos.y += wave;
          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vWorldPos = worldPos.xyz;
          vReflectProj = uReflectMatrix * worldPos;
          vec4 mvPos = viewMatrix * worldPos;
          vViewDist = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uWindStrength;
        uniform float uRainIntensity;
        uniform vec3 uSpiderPos;
        uniform vec2 uResolution;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform vec3 uFireflyPos[3];
        uniform sampler2D uReflectMap;
        uniform float uHasPlanarReflect;
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying vec4 vReflectProj;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float waterNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          vec2 p = vWorldPos.xz;
          float t = uTime * (0.65 + uWindStrength * 0.75);
          float h0 = waterNoise(p * 2.1 + vec2(t * 0.55, -t * 0.42)) * 0.6
                   + waterNoise(p * 4.8 + vec2(-t * 0.75, t * 0.62)) * 0.4;
          float hx = waterNoise((p + vec2(0.08, 0.0)) * 2.1 + vec2(t * 0.55, -t * 0.42)) * 0.6
                   + waterNoise((p + vec2(0.08, 0.0)) * 4.8 + vec2(-t * 0.75, t * 0.62)) * 0.4;
          float hz = waterNoise((p + vec2(0.0, 0.08)) * 2.1 + vec2(t * 0.55, -t * 0.42)) * 0.6
                   + waterNoise((p + vec2(0.0, 0.08)) * 4.8 + vec2(-t * 0.75, t * 0.62)) * 0.4;

          vec2 wakeVec = p - uSpiderPos.xz;
          float wakeDist = length(wakeVec);
          float spiderNearWater = smoothstep(0.55, 0.05, abs(uSpiderPos.y - vWorldPos.y));
          float wakeAtten = exp(-wakeDist * 1.15) * spiderNearWater;
          float wakeSlope = sin(wakeDist * 14.0 - uTime * 7.5) * wakeAtten * 0.34;
          vec2 wakeDir = wakeVec / max(0.04, wakeDist);

          float rainRipple = 0.0;
          if (uRainIntensity > 0.04) {
            vec2 rCell = floor(p * 1.9);
            vec2 rLocal = fract(p * 1.9) - 0.5;
            float rSeed = hash21(rCell);
            float rPhase = fract(uTime * (0.9 + rSeed * 0.6) + rSeed * 6.28);
            float rDist = length(rLocal);
            float rRing = exp(-abs(rDist - rPhase * 0.46) * 26.0) * (1.0 - rPhase);
            rainRipple = rRing * uRainIntensity * 0.24;
          }

          vec3 N = normalize(vec3(
            (h0 - hx) * 1.9 + wakeDir.x * wakeSlope + rainRipple,
            1.0,
            (h0 - hz) * 1.9 + wakeDir.y * wakeSlope + rainRipple
          ));
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 R = reflect(-V, N);

          // Procedural SSR canopy silhouette fallback
          vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
          vec2 ssrUv = clamp(screenUv + vec2(N.x * 0.14, N.z * 0.18), 0.0, 1.0);
          float skyMask = smoothstep(0.18, 0.85, ssrUv.y + R.y * 0.35);

          vec3 moonDir = normalize(vec3(0.24, 0.78, -0.58));
          float moonSpec = pow(max(dot(R, moonDir), 0.0), 42.0);
          float moonStreak = pow(max(dot(R, normalize(vec3(0.18, 0.42, -0.88))), 0.0), 9.0);

          float canopySil = smoothstep(0.26, 0.62, waterNoise(vec2(ssrUv.x * 18.0 + R.x * 3.0, 1.7)) * 0.55 + skyMask * 0.65);
          vec3 ssrSkyCol = mix(vec3(0.025, 0.055, 0.085), vec3(0.11, 0.21, 0.36), skyMask);
          vec3 ssrCanopyCol = mix(vec3(0.015, 0.035, 0.03), ssrSkyCol, canopySil);
          vec3 reflectedCol = ssrCanopyCol;

          // Live planar lunar reflection pass (trees, moon, Pavutin & Wasp) when enabled
          if (uHasPlanarReflect > 0.5 && vReflectProj.w > 0.001) {
            vec2 rUv = (vReflectProj.xy / vReflectProj.w) + N.xz * 0.045;
            if (rUv.x > 0.002 && rUv.x < 0.998 && rUv.y > 0.002 && rUv.y < 0.998) {
              vec3 planarSample = texture2D(uReflectMap, clamp(rUv, 0.002, 0.998)).rgb;
              reflectedCol = mix(reflectedCol, planarSample * 1.18 + vec3(0.04, 0.09, 0.14), 0.82 * uHasPlanarReflect);
            }
          }

          reflectedCol += vec3(0.75, 0.88, 1.0) * (moonSpec * 2.2 + moonStreak * 0.38);

          for (int k = 0; k < 3; k++) {
            vec3 fp = uFireflyPos[k];
            vec2 fDelta = (fp.xz - vWorldPos.xz) + N.xz * 0.72;
            float fDist = length(fDelta);
            float fColReflect = exp(-fDist * 1.45) * (0.45 + 0.55 * max(0.0, 1.0 - abs(fDelta.x) * 1.6));
            reflectedCol += vec3(0.28, 1.0, 0.48) * fColReflect * 0.85;
          }

          float fresnel = 0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 3.6);
          vec3 deepWater = vec3(0.02, 0.065, 0.075);
          vec3 col = mix(deepWater, reflectedCol, clamp(fresnel * 1.15, 0.1, 0.94));

          float radial = length(vec2((vWorldPos.x + 10.2) / 5.4, (vWorldPos.z + 0.6) / 7.8));
          float shoreFade = 1.0 - smoothstep(0.72, 0.98, radial);
          col += vec3(0.14, 0.25, 0.32) * smoothstep(0.62, 0.88, radial) * shoreFade * 0.38;

          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vViewDist * vViewDist);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
          gl_FragColor = vec4(col, shoreFade * 0.92);
        }
      `,
    }),
  );
  const pondWaterMesh = new THREE.Mesh(pondWaterGeo, pondWaterMat);
  pondWaterMesh.position.set(-10.2, POND_WATER_Y, -0.6);
  scene.add(pondWaterMesh);

  // Dynamic pooled expanding water ripples when Pavutin hydroplanes across the pond
  const pondRippleGeo = trackGeo(new THREE.RingGeometry(0.14, 0.2, 24));
  pondRippleGeo.rotateX(-Math.PI / 2);
  const pondRippleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xaef6ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const pondRipplesInst = new THREE.InstancedMesh(pondRippleGeo, pondRippleMat, 16);
  pondRipplesInst.frustumCulled = false;
  const rippleDummy = new THREE.Object3D();
  for (let ri = 0; ri < 16; ri++) {
    rippleDummy.position.set(0, -100, 0);
    rippleDummy.rotation.set(0, 0, 0);
    rippleDummy.scale.setScalar(0.01);
    rippleDummy.updateMatrix();
    pondRipplesInst.setMatrixAt(ri, rippleDummy.matrix);
  }
  pondRipplesInst.instanceMatrix.needsUpdate = true;
  scene.add(pondRipplesInst);

  // Shared organic & mineral PBR materials with varied roughness & ambient occlusion
  const logMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: textures.rottingLogRoughness,
      aoMap: textures.rottingLogAo,
      aoMapIntensity: 0.82,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const mossPatchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.mossPatchMap,
      alphaMap: textures.mossPatchAlpha,
      normalMap: textures.mossPatchNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      alphaTest: 0.34,
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const rockMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rockMap,
      normalMap: textures.rockNormal,
      normalScale: new THREE.Vector2(1.6, 1.6),
      roughnessMap: textures.rockRoughness,
      aoMap: textures.rockAo,
      aoMapIntensity: 0.88,
      roughness: 0.86,
      metalness: 0.05,
    }),
  );
  const nearRockMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.mossyRockMap,
      normalMap: textures.mossyRockNormal,
      normalScale: new THREE.Vector2(1.75, 1.75),
      roughnessMap: textures.mossyRockRoughness,
      aoMap: textures.rockAo,
      aoMapIntensity: 0.9,
      roughness: 0.88,
      metalness: 0.03,
      sheen: 0.42,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0x4b7d45),
      clearcoat: 0.14,
      clearcoatRoughness: 0.52,
    }),
  );
  const lichenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.lichenMap,
      alphaMap: textures.lichenAlpha,
      normalMap: textures.lichenNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      alphaTest: 0.4,
      roughness: 0.84,
      metalness: 0.0,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const birchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.birchBarkMap,
      normalMap: textures.birchBarkNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: textures.birchBarkRoughness,
      aoMap: textures.birchBarkAo,
      aoMapIntensity: 0.72,
      roughness: 0.76,
      metalness: 0.03,
    }),
  );
  const pineBarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.pineBarkMap,
      normalMap: textures.pineBarkNormal,
      normalScale: new THREE.Vector2(1.45, 1.45),
      aoMap: textures.pineBarkAo,
      aoMapIntensity: 0.84,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c4736,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: textures.rottingLogRoughness,
      aoMap: textures.rottingLogAo,
      aoMapIntensity: 0.75,
      roughness: 0.87,
      metalness: 0.02,
    }),
  );
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.canopyLeafMap,
      alphaMap: textures.canopyLeafAlpha,
      alphaTest: 0.48,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  applyFoliageWindShader(canopyMat, windTimeUniform, windStrengthUniform, windEnabledUniform, 0.34, true);

  // Collect all flat alpha-mapped moss overlay planes for single-InstancedMesh rendering
  const mossOverlayPlacements: {
    x: number;
    y: number;
    z: number;
    rx: number;
    ry: number;
    rz: number;
    sx: number;
    sy: number;
    sz: number;
  }[] = [];

  // Shared sculpted kidney polypore bracket-fungus geometry & material (Central Log, Old Stump & Great Anchors)
  const capMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe8d9be,
      normalMap: textures.birchBarkNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: textures.birchBarkRoughness,
      emissive: 0x241a0d,
      emissiveIntensity: 0.16,
      roughness: 0.62,
      metalness: 0.02,
    }),
  );
  const polyporeShape = new THREE.Shape();
  polyporeShape.moveTo(-0.07, -0.04);
  polyporeShape.bezierCurveTo(-0.26, 0.03, -0.34, 0.22, -0.19, 0.34);
  polyporeShape.bezierCurveTo(-0.06, 0.41, 0.06, 0.41, 0.19, 0.34);
  polyporeShape.bezierCurveTo(0.34, 0.22, 0.26, 0.03, 0.07, -0.04);
  polyporeShape.closePath();
  const rawPolyporeFan = new THREE.ExtrudeGeometry(polyporeShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.016,
    bevelSegments: 2,
    curveSegments: 12,
  });
  rawPolyporeFan.rotateX(Math.PI / 2);
  const pFanPos = rawPolyporeFan.attributes.position;
  for (let i = 0; i < pFanPos.count; i++) {
    const px = pFanPos.getX(i);
    const py = pFanPos.getY(i);
    const pz = pFanPos.getZ(i);
    const rad = Math.hypot(px, Math.max(0, pz));
    const ruffAng = Math.atan2(px, Math.max(0.02, pz));
    const edgeWave = Math.sin(ruffAng * 5.0) * 0.014 * Math.min(1, rad / 0.28);
    const ringWave = Math.sin(rad * 22.0) * 0.008;
    const taper = Math.max(0.45, 1.0 - rad * 1.15);
    pFanPos.setY(i, py * taper + ringWave + edgeWave - rad * 0.09);
  }
  rawPolyporeFan.computeVertexNormals();
  const rawPolyporeKeel = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.008, -0.055),
      new THREE.Vector2(0.065, -0.04),
      new THREE.Vector2(0.11, -0.01),
      new THREE.Vector2(0.085, 0.01),
    ],
    10,
  );
  const polyporeShelfGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawPolyporeFan, pos: [0, 0.012, 0.02] },
      { geo: rawPolyporeKeel, pos: [0, 0, 0.05], scale: [1.05, 1, 0.78] },
    ]),
  );
  rawPolyporeFan.dispose();
  rawPolyporeKeel.dispose();

  // 2. Central Rotting Log ("Коряга") + Fractured Hollow Caps + Recessed Pantry + Elder Uspokh's Overhang Branch
  const logGroup = new THREE.Group();
  const logCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, groundHeightAt(-4.2, 1.0) + 0.52, 1.0),
    new THREE.Vector3(-1.2, groundHeightAt(-1.2, 0.3) + 0.78, 0.3),
    new THREE.Vector3(2.2, groundHeightAt(2.2, -0.2) + 0.72, -0.2),
    new THREE.Vector3(4.8, groundHeightAt(4.8, 0.4) + 0.42, 0.4),
  ]);
  const mainLogGeo = trackGeo(new THREE.TubeGeometry(logCurve, 40, 0.84, 20, false));
  const lPos = mainLogGeo.attributes.position;
  const _logCenterPt = new THREE.Vector3();
  const _logDir = new THREE.Vector3();
  for (let i = 0; i < lPos.count; i++) {
    const vx = lPos.getX(i);
    const vy = lPos.getY(i);
    const vz = lPos.getZ(i);
    const tApprox = THREE.MathUtils.clamp((vx + 4.2) / 9.0, 0, 1);
    logCurve.getPointAt(tApprox, _logCenterPt);
    _logDir.set(0, vy - _logCenterPt.y, vz - _logCenterPt.z);
    const ang = Math.atan2(_logDir.z, _logDir.y);
    const furrow = Math.sin(ang * 9 + vx * 1.45) * 0.028 + Math.cos(ang * 5 - vx * 2.1) * 0.016;
    const gnarl = Math.sin(vx * 3.1 + vz * 4.2) * 0.04;
    lPos.setXYZ(i, vx, vy + gnarl + Math.cos(ang) * furrow, vz + Math.sin(ang) * furrow);
  }
  mainLogGeo.computeVertexNormals();
  const mainLog = new THREE.Mesh(mainLogGeo, logMat);
  mainLog.castShadow = !isSoftwareGl;
  mainLog.receiveShadow = !isSoftwareGl;
  logGroup.add(mainLog);

  // Fractured hollow heartwood end-caps at both ends of mainLog so ends read as aged hollow timber
  const logCapGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, -0.34),
        new THREE.Vector2(0.32, -0.3),
        new THREE.Vector2(0.5, -0.14),
        new THREE.Vector2(0.56, 0.04),
        new THREE.Vector2(0.76, 0.07),
        new THREE.Vector2(0.84, 0.02),
        new THREE.Vector2(0.82, -0.08),
      ],
      20,
    ),
  );
  const logInnerCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x221710,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      roughness: 0.96,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );
  const _capUp = new THREE.Vector3(0, 1, 0);
  for (const [endT, dirSign] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const endPt = logCurve.getPointAt(endT);
    const endTan = logCurve.getTangentAt(endT).multiplyScalar(dirSign).normalize();
    const capMesh = new THREE.Mesh(logCapGeo, logInnerCoreMat);
    capMesh.position.copy(endPt);
    capMesh.quaternion.setFromUnitVectors(_capUp, endTan);
    logGroup.add(capMesh);
  }

  // Register overlapping cylindrical colliders along logCurve so spider cannot walk inside bark & can climb atop it
  for (let i = 0; i <= 12; i++) {
    const pt = logCurve.getPoint(i / 12);
    colliders.push({
      id: `log_seg_${i}`,
      kind: 'log',
      x: pt.x,
      z: pt.z,
      radius: 0.85,
      centerY: pt.y,
      topY: pt.y + 0.85,
      climbable: true,
    });
  }

  // Flat alpha-cutout moss overlay planes hugging the log ridge & flanks (aligned to curve normal & tangent!)
  for (let i = 0; i < 14; i++) {
    const t = 0.1 + (i / 13) * 0.8;
    const pt = logCurve.getPoint(t);
    const tangent = logCurve.getTangent(t).normalize();
    const sideAngle = i % 3 === 0 ? 0.38 : i % 3 === 1 ? -0.38 : 0.0;
    const radialNormal = new THREE.Vector3(
      -tangent.z * Math.sin(sideAngle),
      Math.cos(sideAngle),
      tangent.x * Math.sin(sideAngle),
    ).normalize();
    const surfPt = pt.clone().addScaledVector(radialNormal, 0.845);
    const rotMat = new THREE.Matrix4().makeBasis(
      tangent,
      radialNormal.clone().cross(tangent).normalize(),
      radialNormal,
    );
    const euler = new THREE.Euler().setFromRotationMatrix(rotMat);

    mossOverlayPlacements.push({
      x: surfPt.x,
      y: surfPt.y,
      z: surfPt.z,
      rx: euler.x,
      ry: euler.y,
      rz: euler.z,
      sx: 0.92 + (i % 3) * 0.16,
      sy: 0.78 + (i % 2) * 0.16,
      sz: 1,
    });
  }

  // Instanced bracket polypores embedded flush into the curved shaded flanks of the Central Log
  const logPolyporeSpots: [number, number, number, number][] = [
    [0.18, 1, 0.25, 0.72],
    [0.24, 1, -0.08, 0.56],
    [0.36, -1, 0.12, 0.68],
    [0.44, 1, 0.32, 0.58],
    [0.64, -1, 0.18, 0.66],
    [0.72, 1, 0.06, 0.74],
    [0.79, 1, 0.34, 0.54],
    [0.86, -1, 0.28, 0.58],
  ];
  const logPolyporeInst = trackInst(new THREE.InstancedMesh(polyporeShelfGeo, capMat, logPolyporeSpots.length));
  const logCapDummy = new THREE.Object3D();
  for (let i = 0; i < logPolyporeSpots.length; i++) {
    const [t, side, elevAng, s] = logPolyporeSpots[i];
    const pt = logCurve.getPointAt(t);
    const embedR = 0.72;
    const fy = Math.sin(elevAng) * embedR;
    const fz = Math.cos(elevAng) * embedR * side;
    logCapDummy.position.set(pt.x, pt.y + fy, pt.z + fz);
    logCapDummy.rotation.set(0.04 * side, side > 0 ? 0 : Math.PI, 0);
    logCapDummy.scale.set(s * 1.08, s * 0.92, s * 0.88);
    logCapDummy.updateMatrix();
    logPolyporeInst.setMatrixAt(i, logCapDummy.matrix);
  }
  logPolyporeInst.castShadow = !isSoftwareGl;
  logPolyporeInst.computeBoundingSphere();
  logGroup.add(logPolyporeInst);

  // Elder Uspokh's natural arched root spur rising out of the log and dipping back into the bark
  const uspokhPerchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.05, groundHeightAt(-3.05, 0.72) + 0.72, 0.72),
    new THREE.Vector3(-2.4, groundHeightAt(-2.4, 0.52) + 1.48, 0.52),
    new THREE.Vector3(-1.7, groundHeightAt(-1.7, 0.28) + 1.18, 0.28),
    new THREE.Vector3(-1.3, groundHeightAt(-1.3, 0.25) + 0.78, 0.25),
  ]);
  const uspokhBranch = new THREE.Mesh(
    trackGeo(createTaperedCurveTubeGeo(uspokhPerchCurve, 20, 0.175, 0.125, 10)),
    logMat,
  );
  uspokhBranch.castShadow = !isSoftwareGl;
  logGroup.add(uspokhBranch);

  // Elder Uspokh animated 3D spider model perched cleanly atop the arched root overlooking Pavutin
  const uspokh = createPavutinModel(textures, true);
  uspokh.root.position.set(-2.35, groundHeightAt(-2.35, 0.52) + 1.54, 0.52);
  uspokh.root.rotation.y = Math.PI * 0.18;
  uspokh.root.rotation.x = 0.14;
  uspokh.shadowDisc.visible = false;
  scene.add(uspokh.root);

  // Sculpted Recessed Pantry hollow alcove behind silk-bound cocoons + root-arch jambs + wooden threshold
  const rawPantryDome = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -0.22),
      new THREE.Vector2(0.28, -0.18),
      new THREE.Vector2(0.42, -0.02),
      new THREE.Vector2(0.46, 0.18),
      new THREE.Vector2(0.41, 0.34),
      new THREE.Vector2(0.01, 0.38),
    ],
    14,
  );
  rawPantryDome.rotateX(Math.PI / 2);
  const pantryVoid = new THREE.Mesh(
    trackGeo(rawPantryDome),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x070505,
        roughness: 0.98,
        metalness: 0.0,
        envMapIntensity: 0,
        side: THREE.DoubleSide,
      }),
    ),
  );
  pantryVoid.scale.set(1.18, 0.96, 0.85);
  pantryVoid.position.set(1.1, groundHeightAt(1.1, 0.62) + 0.18, 0.64);
  logGroup.add(pantryVoid);

  const pantrySillShape = new THREE.Shape();
  pantrySillShape.moveTo(-0.56, -0.12);
  pantrySillShape.quadraticCurveTo(0, -0.18, 0.56, -0.12);
  pantrySillShape.lineTo(0.48, 0.14);
  pantrySillShape.lineTo(-0.48, 0.14);
  pantrySillShape.closePath();
  const rawPantrySill = new THREE.ExtrudeGeometry(pantrySillShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  rawPantrySill.rotateX(Math.PI / 2);
  const pantrySill = new THREE.Mesh(trackGeo(rawPantrySill), darkWoodMat);
  pantrySill.position.set(1.1, groundHeightAt(1.1, 0.84) + 0.07, 0.84);
  pantrySill.receiveShadow = !isSoftwareGl;
  logGroup.add(pantrySill);

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.56, groundHeightAt(0.56, 0.84) - 0.04, 0.84),
    new THREE.Vector3(0.76, groundHeightAt(0.76, 0.88) + 0.44, 0.88),
    new THREE.Vector3(1.1, groundHeightAt(1.1, 0.9) + 0.58, 0.9),
    new THREE.Vector3(1.44, groundHeightAt(1.44, 0.88) + 0.42, 0.88),
    new THREE.Vector3(1.62, groundHeightAt(1.62, 0.84) - 0.04, 0.84),
  ]);
  const archLeftRib = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.64, groundHeightAt(0.64, 0.78) - 0.04, 0.78),
    new THREE.Vector3(0.82, groundHeightAt(0.82, 0.86) + 0.36, 0.86),
    new THREE.Vector3(1.18, groundHeightAt(1.18, 0.88) + 0.52, 0.88),
  ]);
  const rawArchMain = createTaperedCurveTubeGeo(archCurve, 18, 0.12, 0.11, 8);
  const rawArchSub = createTaperedCurveTubeGeo(archLeftRib, 12, 0.075, 0.045, 7);
  const archMesh = new THREE.Mesh(
    trackGeo(mergeSimpleGeometries([rawArchMain, rawArchSub])),
    logMat,
  );
  archMesh.castShadow = !isSoftwareGl;
  logGroup.add(archMesh);

  // Gnarled exposed surface roots spreading from the fallen log into mossy humus (merged single draw call)
  const logRoots: [number, number, number, number][] = [
    [-4.1, 1.05, -5.6, 2.25],
    [-3.6, 1.4, -4.4, 2.85],
    [4.4, 0.4, 5.9, 1.4],
    [4.6, 0.2, 6.2, -0.75],
  ];
  const mergedLogRootsGeo = trackGeo(
    mergeSimpleGeometries(
      logRoots.map(([rx1, rz1, rx2, rz2]) => {
        const mx = (rx1 + rx2) * 0.5 + 0.18;
        const mz = (rz1 + rz2) * 0.5 - 0.12;
        const rCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(rx1, groundHeightAt(rx1, rz1) + 0.34, rz1),
          new THREE.Vector3(mx, groundHeightAt(mx, mz) + 0.15, mz),
          new THREE.Vector3(rx2, groundHeightAt(rx2, rz2) - 0.08, rz2),
        ]);
        return createTaperedCurveTubeGeo(rCurve, 12, 0.135, 0.045, 8);
      }),
    ),
  );
  const mergedLogRootsMesh = new THREE.Mesh(mergedLogRootsGeo, logMat);
  mergedLogRootsMesh.castShadow = !isSoftwareGl;
  mergedLogRootsMesh.receiveShadow = !isSoftwareGl;
  logGroup.add(mergedLogRootsMesh);

  // Sculpted silk-bound pantry cocoons (ribbed Lathe spindle + spiraled binding cord + Fresnel glow)
  const pantryCocoonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0dfc2,
      normalMap: textures.spiderLegBandNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      emissive: 0x8c5918,
      emissiveIntensity: 0.78,
      roughness: 0.56,
    }),
  );
  applyNocturnalFresnelShader(pantryCocoonMat, 0xffd89e, 2.2, 0.35, 'pantry_cocoon_fresnel');
  const rawPantrySpindle = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.008, -0.15),
      new THREE.Vector2(0.055, -0.11),
      new THREE.Vector2(0.095, -0.05),
      new THREE.Vector2(0.088, 0.0),
      new THREE.Vector2(0.104, 0.05),
      new THREE.Vector2(0.072, 0.11),
      new THREE.Vector2(0.025, 0.15),
      new THREE.Vector2(0.005, 0.165),
    ],
    14,
  );
  const pantryBindPts: THREE.Vector3[] = [];
  for (let b = 0; b <= 16; b++) {
    const bt = b / 16;
    const bang = bt * Math.PI * 4.5;
    const brad = 0.092 * Math.sin(bt * Math.PI * 0.85 + 0.25);
    pantryBindPts.push(new THREE.Vector3(Math.cos(bang) * brad, -0.12 + bt * 0.24, Math.sin(bang) * brad));
  }
  const rawPantryBind = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pantryBindPts), 16, 0.012, 6, false);
  const pantryCocoonGeo = trackGeo(mergeSimpleGeometries([rawPantrySpindle, rawPantryBind]));
  for (const [ci, offsetX] of [-0.15, 0.13].entries()) {
    const cocoon = new THREE.Mesh(pantryCocoonGeo, pantryCocoonMat);
    cocoon.rotation.set(0.12, ci * 0.9, ci === 0 ? 0.18 : -0.16);
    cocoon.position.set(
      1.1 + offsetX,
      groundHeightAt(1.1 + offsetX, 0.86) + 0.2,
      0.86,
    );
    logGroup.add(cocoon);
  }

  const pantryLight = new THREE.PointLight(0xffb866, 2.3, 5.2, 2);
  pantryLight.position.set(1.1, groundHeightAt(1.1, 0.98) + 0.4, 0.98);
  scene.add(pantryLight);
  scene.add(logGroup);

  // 3. Bioluminescent Mushrooms (Cyan-Turquoise Moon-Caps + Rare Violet Arcane Fungi) & Glowing Mycelium
  const mushStemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2dac8,
      map: textures.birchBarkMap,
      normalMap: textures.birchBarkNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.82,
    }),
  );
  const cyanMushCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x99ebff,
      map: textures.rockMap,
      roughnessMap: textures.rockRoughness,
      emissive: 0x3bd8ff,
      emissiveIntensity: 1.55,
      roughness: 0.3,
    }),
  );
  const violetMushCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9b8ff,
      map: textures.rockMap,
      roughnessMap: textures.rockRoughness,
      emissive: 0x9a4dff,
      emissiveIntensity: 1.85,
      roughness: 0.26,
    }),
  );
  const cyanMushSpots: [number, number, number][] = [
    [-3.15, 1.32, 1.0],
    [-2.82, 1.52, 0.72],
    [-2.58, 1.44, 0.56],
    [3.82, 0.9, 0.95],
    [4.05, 1.05, 0.68],
    [-8.9, -11.4, 0.92],
    [-8.6, -11.7, 0.62],
    [10.8, -10.8, 0.88],
    [-5.2, 5.6, 0.85],
    [-5.0, 5.8, 0.55],
  ];
  const violetMushSpots: [number, number, number][] = [
    [-16.1, 2.55, 1.08],
    [-16.4, 2.88, 0.78],
    [-15.85, 2.96, 0.58],
    [-9.2, 2.1, 0.92],
    [-8.95, 2.35, 0.64],
    [-6.9, -4.1, 0.86],
  ];

  const mushStemGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.038, 0.24, 7));
  mushStemGeo.translate(0, 0.12, 0);
  const mushCapGeo = trackGeo(
    new THREE.SphereGeometry(0.118, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
  );

  const allMush = [
    ...cyanMushSpots.map((c) => ({ x: c[0], z: c[1], s: c[2], violet: false })),
    ...violetMushSpots.map((v) => ({ x: v[0], z: v[1], s: v[2], violet: true })),
  ];
  const mushStemInst = trackInst(new THREE.InstancedMesh(mushStemGeo, mushStemMat, allMush.length));
  const cyanCapInst = trackInst(new THREE.InstancedMesh(mushCapGeo, cyanMushCapMat, cyanMushSpots.length));
  const violetCapInst = trackInst(new THREE.InstancedMesh(mushCapGeo, violetMushCapMat, violetMushSpots.length));
  const mDummy = new THREE.Object3D();
  let cyanIdx = 0;
  let violetIdx = 0;
  allMush.forEach((m, idx) => {
    const my = groundHeightAt(m.x, m.z);
    mDummy.position.set(m.x, my - 0.01, m.z);
    mDummy.rotation.set(Math.sin(idx * 1.4) * 0.12, idx * 1.1, Math.cos(idx * 1.7) * 0.12);
    mDummy.scale.setScalar(m.s);
    mDummy.updateMatrix();
    mushStemInst.setMatrixAt(idx, mDummy.matrix);

    mDummy.position.set(m.x, my + 0.22 * m.s, m.z);
    mDummy.updateMatrix();
    if (m.violet) {
      violetCapInst.setMatrixAt(violetIdx++, mDummy.matrix);
    } else {
      cyanCapInst.setMatrixAt(cyanIdx++, mDummy.matrix);
    }
  });
  mushStemInst.computeBoundingSphere();
  cyanCapInst.computeBoundingSphere();
  violetCapInst.computeBoundingSphere();
  scene.add(mushStemInst, cyanCapInst, violetCapInst);

  // Subtle glowing violet mycelium root veins on humus strictly in Hollow & Stump arcane groves
  const myceliumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2d1252,
      emissive: 0x7d3ee6,
      emissiveIntensity: 0.72,
      roughness: 0.68,
      transparent: true,
      opacity: 0.66,
    }),
  );
  const myceliumOrigins: [number, number][] = [
    [-16.1, 2.7],
    [-9.1, 2.2],
    [-6.9, -4.1],
  ];
  const myceliumVeinGeos: THREE.BufferGeometry[] = [];
  myceliumOrigins.forEach(([ox, oz], oi) => {
    for (let strand = 0; strand < 3; strand++) {
      const ang = (strand / 3) * Math.PI * 2 + oi * 0.9;
      const p1 = new THREE.Vector3(ox, groundHeightAt(ox, oz) + 0.018, oz);
      const midX = ox + Math.cos(ang + 0.25) * 0.52;
      const midZ = oz + Math.sin(ang + 0.25) * 0.52;
      const endX = ox + Math.cos(ang) * 1.05;
      const endZ = oz + Math.sin(ang) * 1.05;
      const veinCurve = new THREE.CatmullRomCurve3([
        p1,
        new THREE.Vector3(midX, groundHeightAt(midX, midZ) + 0.015, midZ),
        new THREE.Vector3(endX, groundHeightAt(endX, endZ) - 0.02, endZ),
      ]);
      myceliumVeinGeos.push(new THREE.TubeGeometry(veinCurve, 8, 0.009, 5, false));
    }
  });
  scene.add(new THREE.Mesh(trackGeo(mergeSimpleGeometries(myceliumVeinGeos)), myceliumMat));

  // Soft Violet Arcane Hollow Light + Soft Cyan Log Fungi Light (distinct mystical color separation)
  const hollowArcaneLight = new THREE.PointLight(0xa36aff, 1.65, 6.2, 2);
  hollowArcaneLight.position.set(-15.9, groundHeightAt(-15.9, 2.7) + 0.75, 2.7);
  scene.add(hollowArcaneLight);

  const cyanFungiLight = new THREE.PointLight(0x45d8ff, 1.25, 4.8, 2);
  cyanFungiLight.position.set(-2.95, groundHeightAt(-2.95, 1.4) + 0.55, 1.4);
  scene.add(cyanFungiLight);

  // 4. Sculpted Photorealistic Hero Birches with Peeling Bark, Mossy Roots, Foliage & Solid Colliders
  const birchPeelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f0e6,
      emissive: 0x26282e,
      emissiveIntensity: 0.2,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const birchStripGeo = new THREE.PlaneGeometry(0.48, 0.16, 6, 2);
  {
    const bpPos = birchStripGeo.attributes.position;
    for (let i = 0; i < bpPos.count; i++) {
      const bx = bpPos.getX(i);
      const by = bpPos.getY(i);
      const t = (bx + 0.24) / 0.48;
      const curl = Math.pow(t, 1.75) * 0.12;
      const wave = Math.sin(by * 22.0 + t * 5.0) * 0.015 * t;
      const ragged = 1 - Math.abs(Math.sin(t * 7.2)) * 0.24;
      bpPos.setXYZ(i, bx - curl * 0.35, by * ragged, curl + wave);
    }
    birchStripGeo.computeVertexNormals();
    trackGeo(birchStripGeo);
  }
  const birchPeelInst = trackInst(new THREE.InstancedMesh(birchStripGeo, birchPeelMat, 28));
  const birchLeafClusterGeo = trackGeo(createCurvedFoliageClusterGeo(2.55));
  const birchLeafInst = trackInst(new THREE.InstancedMesh(birchLeafClusterGeo, canopyMat, 48));
  const birchDummy = new THREE.Object3D();
  const lodRocks: THREE.LOD[] = [];
  let peelIdx = 0;
  let birchLeafIdx = 0;

  function buildHeroBirch(id: string, bx: number, bz: number, tiltX: number, tiltZ: number) {
    const hiGroup = new THREE.Group();
    const gy = groundHeightAt(bx, bz);

    const radialSegs = 24;
    const heightSegs = 16;
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(1.06, 1.66, 22, radialSegs, heightSegs));
    const tPos = trunkGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vy = tPos.getY(i);
      const vz = tPos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const rootFlute = vy < -6.8 ? Math.max(0, -6.8 - vy) * (0.095 + Math.cos(ang * 5) * 0.045) : 0;
      const flare = 1 + rootFlute;
      const barkWave = Math.sin(vy * 0.95 + ang * 3) * 0.045 + Math.cos(vy * 2.1 - ang * 2) * 0.02;
      const gentleBendX = Math.sin(((vy + 11) / 22) * Math.PI) * 0.22 * (tiltZ >= 0 ? 1 : -1);
      tPos.setXYZ(i, vx * flare + Math.cos(ang) * barkWave + gentleBendX, vy, vz * flare + Math.sin(ang) * barkWave);
    }
    trunkGeo.computeVertexNormals();
    // Stitch normals along the cylinder UV seam so lighting wraps cleanly without a vertical crease
    const tNorm = trunkGeo.attributes.normal;
    const stride = radialSegs + 1;
    for (let row = 0; row <= heightSegs; row++) {
      const i0 = row * stride;
      const i1 = i0 + radialSegs;
      const nx = (tNorm.getX(i0) + tNorm.getX(i1)) * 0.5;
      const ny = (tNorm.getY(i0) + tNorm.getY(i1)) * 0.5;
      const nz = (tNorm.getZ(i0) + tNorm.getZ(i1)) * 0.5;
      const len = Math.hypot(nx, ny, nz) || 1;
      tNorm.setXYZ(i0, nx / len, ny / len, nz / len);
      tNorm.setXYZ(i1, nx / len, ny / len, nz / len);
    }
    tNorm.needsUpdate = true;

    const trunk = new THREE.Mesh(trunkGeo, birchMat);
    trunk.position.y = 10.5;
    trunk.rotation.set(tiltX, Math.PI, tiltZ);
    trunk.castShadow = !isSoftwareGl;
    trunk.receiveShadow = !isSoftwareGl;
    hiGroup.add(trunk);

    // Register solid trunk collider
    colliders.push({
      id,
      kind: 'tree',
      x: bx,
      z: bz,
      radius: 1.55,
      topY: gy + 22,
      climbable: false,
    });

    // Batch curled papery birch bark peels across both hero birches into 1 InstancedMesh
    for (let s = 0; s < 14; s++) {
      const ang = (s / 14) * Math.PI * 2 + 0.3 + Math.sin(s * 2.7) * 0.22;
      const sy = 1.15 + s * 0.68;
      const rAtH = 1.56 - sy * 0.028;
      birchDummy.position.set(bx + Math.cos(ang) * rAtH, gy + sy, bz + Math.sin(ang) * rAtH);
      birchDummy.rotation.set(0.12 + Math.sin(s * 1.9) * 0.16, -ang + Math.PI / 2 + 0.3, Math.cos(s * 1.3) * 0.12);
      birchDummy.scale.setScalar(0.85 + (s % 3) * 0.18);
      birchDummy.updateMatrix();
      birchPeelInst.setMatrixAt(peelIdx++, birchDummy.matrix);
    }

    // Merge tapered flared buttress roots + arched primary boughs + weeping side forks into 1 draw call
    const limbGeos: THREE.BufferGeometry[] = [];
    for (let r = 0; r < 5; r++) {
      const ang = (r / 5) * Math.PI * 2 + 0.4;
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ang) * 0.92, 1.55, Math.sin(ang) * 0.92),
        new THREE.Vector3(Math.cos(ang) * 2.05, 0.56, Math.sin(ang) * 2.05),
        new THREE.Vector3(Math.cos(ang + 0.12) * 3.05, 0.1, Math.sin(ang + 0.12) * 3.05),
        new THREE.Vector3(Math.cos(ang + 0.18) * 3.65, -0.26, Math.sin(ang + 0.18) * 3.65),
      ]);
      limbGeos.push(createTaperedCurveTubeGeo(rootCurve, 12, 0.42, 0.1, 8));

      // Flat alpha-mapped moss plane clinging along buttress root & trunk base
      mossOverlayPlacements.push({
        x: bx + Math.cos(ang) * 1.65,
        y: gy + 0.72,
        z: bz + Math.sin(ang) * 1.65,
        rx: -Math.PI / 2 + 0.45,
        ry: -ang + Math.PI / 2,
        rz: 0,
        sx: 1.05,
        sy: 0.88,
        sz: 1,
      });
      mossOverlayPlacements.push({
        x: bx + Math.cos(ang + 0.25) * 1.56,
        y: gy + 1.85 + r * 0.42,
        z: bz + Math.sin(ang + 0.25) * 1.56,
        rx: 0.06,
        ry: -ang - 0.25 + Math.PI / 2,
        rz: 0.12 * r,
        sx: 0.92,
        sy: 1.15,
        sz: 1,
      });
    }

    const baseShiftX = tiltZ * -10;
    const baseShiftZ = tiltX * 10;
    for (let b = 0; b < 5; b++) {
      const bAng = (b / 5) * Math.PI * 2 + 0.35;
      const startY = 9.4 + b * 1.15;
      const cosB = Math.cos(bAng);
      const sinB = Math.sin(bAng);
      const reach = 5.4 + (b % 2) * 1.1;
      const p0 = new THREE.Vector3(baseShiftX + cosB * 0.85, startY, baseShiftZ + sinB * 0.85);
      const p1 = new THREE.Vector3(baseShiftX + cosB * (reach * 0.44), startY + 2.05, baseShiftZ + sinB * (reach * 0.44));
      const p2 = new THREE.Vector3(baseShiftX + cosB * (reach * 0.82), startY + 3.05, baseShiftZ + sinB * (reach * 0.82));
      const p3 = new THREE.Vector3(baseShiftX + cosB * reach, startY + 2.15, baseShiftZ + sinB * reach);
      const boughCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      limbGeos.push(createTaperedCurveTubeGeo(boughCurve, 12, 0.3, 0.075, 7));

      // Secondary weeping fork anchored cleanly onto boughCurve at t=0.58
      const fOrigin = boughCurve.getPointAt(0.58);
      const fSideAng = bAng + (b % 2 === 0 ? 0.58 : -0.58);
      const fEnd = new THREE.Vector3(
        fOrigin.x + Math.cos(fSideAng) * 2.4,
        fOrigin.y - 0.65,
        fOrigin.z + Math.sin(fSideAng) * 2.4,
      );
      const fMid = fOrigin.clone().lerp(fEnd, 0.5);
      fMid.y += 0.65;
      limbGeos.push(
        createTaperedCurveTubeGeo(new THREE.CatmullRomCurve3([fOrigin, fMid, fEnd]), 8, 0.13, 0.04, 6),
      );

      // Primary & weeping foliage sprays along each bough (3 per bough = 15)
      const ptMid = boughCurve.getPointAt(0.62);
      const sprays = [ptMid, p3, fEnd];
      for (let lf = 0; lf < sprays.length; lf++) {
        birchDummy.position.set(bx + sprays[lf].x, gy + sprays[lf].y + (lf === 0 ? 0.5 : -0.1), bz + sprays[lf].z);
        birchDummy.rotation.set(-0.22 + lf * 0.24, bAng + lf * 1.15, 0.14);
        birchDummy.scale.setScalar(lf === 0 ? 1.16 : lf === 1 ? 1.02 : 0.88);
        birchDummy.updateMatrix();
        birchLeafInst.setMatrixAt(birchLeafIdx++, birchDummy.matrix);
      }
    }

    // 9 upper crown clusters per hero birch (24 total per tree, 48 across both)
    for (let c = 0; c < 9; c++) {
      const cAng = (c / 9) * Math.PI * 2 + 0.2;
      const cRad = c < 3 ? 0.75 + c * 0.35 : 2.1 + (c % 3) * 0.75;
      const cY = c < 3 ? 17.6 + c * 0.7 : 15.2 + (c % 3) * 0.9;
      birchDummy.position.set(bx + baseShiftX + Math.cos(cAng) * cRad, gy + cY, bz + baseShiftZ + Math.sin(cAng) * cRad);
      birchDummy.rotation.set(-0.18 + (c % 3) * 0.16, cAng, 0.12 - (c % 2) * 0.22);
      birchDummy.scale.setScalar(c < 3 ? 1.28 : 1.08);
      birchDummy.updateMatrix();
      birchLeafInst.setMatrixAt(birchLeafIdx++, birchDummy.matrix);
    }

    const limbsMesh = new THREE.Mesh(trackGeo(mergeSimpleGeometries(limbGeos)), birchMat);
    limbsMesh.castShadow = !isSoftwareGl;
    limbsMesh.receiveShadow = !isSoftwareGl;
    hiGroup.add(limbsMesh);

    const loTrunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.12, 1.62, 22, 8, 1)),
      birchMat,
    );
    loTrunk.position.y = 10.5;
    loTrunk.rotation.set(tiltX, 0, tiltZ);

    const birchLod = new THREE.LOD();
    birchLod.position.set(bx, gy, bz);
    birchLod.addLevel(hiGroup, 0);
    birchLod.addLevel(loTrunk, 24);
    scene.add(birchLod);
    lodRocks.push(birchLod);
  }

  buildHeroBirch('tree_left_birch', -10.8, -14.2, 0.03, -0.04);
  buildHeroBirch('tree_right_birch', 12.4, -13.2, -0.02, 0.05);
  birchPeelInst.computeBoundingSphere();
  birchLeafInst.computeBoundingSphere();
  scene.add(birchPeelInst, birchLeafInst);

  // 5. Old Stump ("Старый Пень") with Sculpted Hollow Heartwood Basin, Gnarled Root Buttresses & Kidney Polypore Fungi
  const stumpGroup = new THREE.Group();
  const sy = groundHeightAt(-17.5, 2.0);
  stumpGroup.position.set(-17.5, sy, 2.0);
  const stumpGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(2.14, -0.22),
        new THREE.Vector2(2.04, 0.08),
        new THREE.Vector2(1.74, 0.56),
        new THREE.Vector2(1.48, 1.15),
        new THREE.Vector2(1.36, 1.68),
        new THREE.Vector2(1.43, 2.18),
        new THREE.Vector2(1.26, 2.22),
        new THREE.Vector2(0.95, 2.02),
        new THREE.Vector2(0.42, 1.9),
        new THREE.Vector2(0.01, 1.88),
      ],
      28,
    ),
  );
  const sPos = stumpGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const vx = sPos.getX(i);
    const vy = sPos.getY(i);
    const vz = sPos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const rad = Math.hypot(vx, vz);
    const rootMask = vy < 1.1 ? 1.0 - vy / 1.1 : 0.28;
    const flute =
      (Math.sin(ang * 6 + vy * 0.45) * 0.19 + Math.cos(ang * 3 - 0.6) * 0.09) *
      (0.35 + rootMask * 1.15);
    const rimChip = vy > 2.05 && rad > 1.0 ? Math.sin(ang * 7 + 0.4) * 0.075 : 0;
    const dirLen = rad > 0.001 ? 1 / rad : 0;
    sPos.setXYZ(i, vx + vx * dirLen * flute, vy + rimChip, vz + vz * dirLen * flute);
  }
  stumpGeo.computeVertexNormals();
  const stumpBody = new THREE.Mesh(stumpGeo, logMat);
  stumpBody.castShadow = !isSoftwareGl;
  stumpBody.receiveShadow = !isSoftwareGl;
  stumpGroup.add(stumpBody);

  // 6 radiating gnarled anchor roots clutching the forest floor around Old Stump
  const stumpRootGeos: THREE.BufferGeometry[] = [];
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.24;
    const wx2 = -17.5 + Math.cos(ang) * 3.35;
    const wz2 = 2.0 + Math.sin(ang) * 3.35;
    const dyEnd = groundHeightAt(wx2, wz2) - sy;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 1.38, 0.86 + (r % 2) * 0.12, Math.sin(ang) * 1.38),
      new THREE.Vector3(Math.cos(ang + 0.12) * 2.25, 0.34, Math.sin(ang + 0.12) * 2.25),
      new THREE.Vector3(Math.cos(ang) * 3.35, dyEnd - 0.14, Math.sin(ang) * 3.35),
    ]);
    stumpRootGeos.push(createTaperedCurveTubeGeo(rootCurve, 14, 0.24, 0.065, 8));
  }
  const stumpRootsMesh = new THREE.Mesh(trackGeo(mergeSimpleGeometries(stumpRootGeos)), logMat);
  stumpRootsMesh.castShadow = !isSoftwareGl;
  stumpRootsMesh.receiveShadow = !isSoftwareGl;
  stumpGroup.add(stumpRootsMesh);

  // Flat alpha-cutout moss overlays hugging Old Stump rim & bark flanks
  mossOverlayPlacements.push({
    x: -17.55,
    y: sy + 2.21,
    z: 2.02,
    rx: -Math.PI / 2,
    ry: 0.6,
    rz: 0,
    sx: 2.05,
    sy: 1.95,
    sz: 1,
  });
  for (let sm = 0; sm < 5; sm++) {
    const sAng = (sm / 5) * Math.PI * 2 + 0.3;
    mossOverlayPlacements.push({
      x: -17.5 + Math.cos(sAng) * 1.58,
      y: sy + 0.85 + (sm % 2) * 0.45,
      z: 2.0 + Math.sin(sAng) * 1.58,
      rx: 0.08,
      ry: -sAng + Math.PI / 2,
      rz: 0.15,
      sx: 1.12,
      sy: 0.98,
      sz: 1,
    });
  }

  // Layered sculpted Polypore shelf fungi tiers embedded tightly into Old Stump bark
  const stumpCapInst = trackInst(new THREE.InstancedMesh(polyporeShelfGeo, capMat, 7));
  const capDummy = new THREE.Object3D();
  for (let m = 0; m < 7; m++) {
    const mAng = -0.52 + m * 0.34;
    const h = 0.52 + m * 0.22;
    const barkR = THREE.MathUtils.lerp(1.54, 1.24, Math.min(1, h / 1.8));
    capDummy.position.set(Math.cos(mAng) * barkR, h, Math.sin(mAng) * barkR);
    capDummy.rotation.set(0.03, -mAng + Math.PI * 0.5, 0);
    const sc = 0.88 - (m % 3) * 0.14;
    capDummy.scale.set(sc * 1.05, sc * 0.88, sc * 0.86);
    capDummy.updateMatrix();
    stumpCapInst.setMatrixAt(m, capDummy.matrix);
  }
  stumpCapInst.castShadow = !isSoftwareGl;
  stumpCapInst.computeBoundingSphere();
  stumpGroup.add(stumpCapInst);
  scene.add(stumpGroup);

  colliders.push({
    id: 'stump_old',
    kind: 'stump',
    x: -17.5,
    z: 2.0,
    radius: 1.65,
    topY: sy + 2.22,
    climbable: true,
  });

  // 6. Ancient Fractured Boulders + Volumetric Multi-Hue Moss Cushions + Foliose Lichens
  const rockGeoA = trackGeo(createDisplacedRockGeometry(1.7, 2));
  const rockGeoB = trackGeo(createDisplacedRockGeometry(5.3, 2));
  const rockGeoC = trackGeo(createDisplacedRockGeometry(8.9, 2));
  const dummy = new THREE.Object3D();
  const colorTint = new THREE.Color();

  const clearingBoulders: {
    id: string;
    x: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    rotY: number;
    climbable: boolean;
    variant: 'A' | 'B' | 'C';
  }[] = [
    { id: 'rock_fg_left', x: -3.8, z: 4.6, sx: 1.15, sy: 0.82, sz: 1.0, rotY: 0.4, climbable: true, variant: 'A' },
    { id: 'rock_fg_right', x: 4.4, z: 4.2, sx: 1.05, sy: 0.72, sz: 0.92, rotY: 1.8, climbable: true, variant: 'B' },
    { id: 'rock_hollow_rim', x: -6.8, z: -4.5, sx: 1.25, sy: 0.95, sz: 1.1, rotY: 2.3, climbable: true, variant: 'C' },
    { id: 'rock_nettle_flank', x: 7.6, z: 3.6, sx: 1.05, sy: 0.78, sz: 0.96, rotY: 0.9, climbable: true, variant: 'B' },
    { id: 'rock_sw_slate', x: -5.6, z: 6.2, sx: 1.3, sy: 0.9, sz: 1.15, rotY: 3.1, climbable: true, variant: 'A' },
    { id: 'rock_rb_trail', x: 7.8, z: -9.2, sx: 1.35, sy: 0.95, sz: 1.2, rotY: 1.2, climbable: true, variant: 'C' },
    { id: 'rock_stump_tall', x: -14.2, z: -6.4, sx: 1.45, sy: 1.55, sz: 1.3, rotY: 0.6, climbable: false, variant: 'A' },
    { id: 'rock_north_w', x: -4.8, z: -16.8, sx: 1.32, sy: 0.88, sz: 1.18, rotY: 2.6, climbable: true, variant: 'B' },
    { id: 'rock_north_e', x: 5.2, z: -16.5, sx: 1.32, sy: 0.88, sz: 1.15, rotY: 4.1, climbable: true, variant: 'C' },
    { id: 'rock_east_tall', x: 13.8, z: 3.2, sx: 1.5, sy: 1.48, sz: 1.32, rotY: 1.4, climbable: false, variant: 'B' },
  ];

  const rockListA: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rotY: number }[] = [];
  const rockListB: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rotY: number }[] = [];
  const rockListC: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rotY: number }[] = [];
  const lichenSpots: { x: number; y: number; z: number; s: number; rx: number; ry: number }[] = [];

  clearingBoulders.forEach((b, idx) => {
    const gy = groundHeightAt(b.x, b.z);
    const yPos = gy + b.sy * 0.42;
    const item = { x: b.x, y: yPos, z: b.z, sx: b.sx, sy: b.sy, sz: b.sz, rotY: b.rotY };
    if (b.variant === 'A') rockListA.push(item);
    else if (b.variant === 'B') rockListB.push(item);
    else rockListC.push(item);

    const colliderR = Math.max(b.sx, b.sz) * 0.86;
    const topY = yPos + b.sy * 0.72;
    colliders.push({
      id: b.id,
      kind: 'rock',
      x: b.x,
      z: b.z,
      radius: colliderR,
      topY,
      climbable: b.climbable,
    });

    mossOverlayPlacements.push({
      x: b.x + (idx % 2 === 0 ? 0.06 : -0.06),
      y: topY + 0.015,
      z: b.z + 0.04,
      rx: -Math.PI / 2 + 0.14 * Math.sin(idx),
      ry: b.rotY + 0.5,
      rz: 0.12 * Math.cos(idx),
      sx: b.sx * 0.84,
      sy: b.sz * 0.82,
      sz: 1,
    });

    lichenSpots.push({
      x: b.x + Math.cos(b.rotY) * (colliderR * 0.84),
      y: gy + b.sy * 0.55,
      z: b.z + Math.sin(b.rotY) * (colliderR * 0.84),
      s: 0.68 + (idx % 3) * 0.16,
      rx: 0.22,
      ry: -b.rotY + Math.PI / 2,
    });
  });

  // Procedural outer perimeter boulders are streamed per-chunk by ChunkTerrainManager.

  const populateRocks = (
    geo: THREE.BufferGeometry,
    list: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rotY: number }[],
    seed: number,
  ) => {
    const inst = trackInst(new THREE.InstancedMesh(geo, nearRockMat, list.length));
    inst.castShadow = !isSoftwareGl;
    inst.receiveShadow = !isSoftwareGl;
    list.forEach((r, i) => {
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(0.06 * ((i + seed) % 3), r.rotY, -0.04 * (i % 2));
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      // Varied weathered mineral + mossy emerald-slate hues for nearby boulders
      colorTint.setHSL(0.46 - (i % 3) * 0.06, 0.14 + (i % 2) * 0.06, 0.74 + ((i + seed) % 4) * 0.07);
      inst.setColorAt(i, colorTint);
    });
    inst.computeBoundingSphere();
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.matrixAutoUpdate = false;
    scene.add(inst);
  };
  populateRocks(rockGeoA, rockListA, 1);
  populateRocks(rockGeoB, rockListB, 2);
  populateRocks(rockGeoC, rockListC, 3);

  // Curved alpha-cutout moss patches + 3D volumetric moss micro-tuft cushions (no flat green paint)
  const mossOverlayGeo = trackGeo(new THREE.PlaneGeometry(1.12, 0.96, 3, 2));
  const mPos = mossOverlayGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    const mx = mPos.getX(i);
    const my = mPos.getY(i);
    mPos.setZ(i, -(mx * mx * 0.18 + my * my * 0.14));
  }
  mossOverlayGeo.computeVertexNormals();

  const mossInst = trackInst(new THREE.InstancedMesh(
    mossOverlayGeo,
    mossPatchMat,
    mossOverlayPlacements.length,
  ));
  mossInst.receiveShadow = !isSoftwareGl;
  mossOverlayPlacements.forEach((m, i) => {
    dummy.position.set(m.x, m.y, m.z);
    dummy.rotation.set(m.rx, m.ry, m.rz);
    dummy.scale.set(m.sx, m.sy, m.sz);
    dummy.updateMatrix();
    mossInst.setMatrixAt(i, dummy.matrix);
    // Multi-hue nocturnal greens + subtle teal tinting
    colorTint.setHSL(0.3 + (i % 5) * 0.028, 0.44, 0.58 + (i % 4) * 0.1);
    mossInst.setColorAt(i, colorTint);
  });
  mossInst.computeBoundingSphere();
  if (mossInst.instanceColor) mossInst.instanceColor.needsUpdate = true;
  scene.add(mossInst);

  // 3D Crossed Volumetric Moss Tufts on log ridge, stump rim, and boulder tops
  const mossTuftGeo = trackGeo(
    (() => {
      const pA = new THREE.PlaneGeometry(0.42, 0.24, 2, 1);
      pA.translate(0, 0.1, 0);
      const pB = pA.clone();
      pB.rotateY(Math.PI * 0.5);
      return mergeSimpleGeometries([pA, pB]);
    })(),
  );
  const mossTuftInst = trackInst(new THREE.InstancedMesh(
    mossTuftGeo,
    mossPatchMat,
    mossOverlayPlacements.length * 2,
  ));
  let mtIdx = 0;
  mossOverlayPlacements.forEach((m, i) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(
        m.x + (k === 0 ? 0.14 : -0.14),
        m.y + 0.02,
        m.z + (k === 0 ? -0.12 : 0.12),
      );
      dummy.rotation.set(0.08 * (k === 0 ? 1 : -1), m.ry + k * 0.9, 0);
      const ts = 0.85 + ((i + k) % 4) * 0.16;
      dummy.scale.set(ts, ts, ts);
      dummy.updateMatrix();
      mossTuftInst.setMatrixAt(mtIdx, dummy.matrix);
      colorTint.setHSL(0.29 + ((i + k) % 4) * 0.036, 0.48, 0.62 + ((i + k) % 3) * 0.1);
      mossTuftInst.setColorAt(mtIdx, colorTint);
      mtIdx++;
    }
  });
  mossTuftInst.computeBoundingSphere();
  if (mossTuftInst.instanceColor) mossTuftInst.instanceColor.needsUpdate = true;
  scene.add(mossTuftInst);

  // Add bark & log lichens alongside boulder lichens
  const extraLichens = [
    { x: -9.35, y: groundHeightAt(-10.8, -14.2) + 1.6, z: -13.6, s: 0.78, rx: 0, ry: 0.5 },
    { x: 11.0, y: groundHeightAt(12.4, -13.2) + 1.8, z: -12.6, s: 0.78, rx: 0, ry: -0.6 },
    { x: -16.0, y: groundHeightAt(-17.5, 2.0) + 1.1, z: 2.5, s: 0.72, rx: 0.1, ry: 1.2 },
    { x: 2.2, y: groundHeightAt(2.2, 0.62) + 0.78, z: 0.62, s: 0.58, rx: 0.25, ry: 0.1 },
    { x: -1.8, y: groundHeightAt(-1.8, 0.45) + 1.48, z: 0.45, s: 0.56, rx: -Math.PI / 2 + 0.2, ry: 0.8 },
  ];
  const allLichens = [...lichenSpots, ...extraLichens];
  const lichenGeo = trackGeo(new THREE.PlaneGeometry(0.74, 0.74, 2, 2));
  const licPos = lichenGeo.attributes.position;
  for (let i = 0; i < licPos.count; i++) {
    const lx = licPos.getX(i);
    const ly = licPos.getY(i);
    licPos.setZ(i, -(lx * lx + ly * ly) * 0.12);
  }
  lichenGeo.computeVertexNormals();
  const lichenInst = trackInst(new THREE.InstancedMesh(lichenGeo, lichenMat, allLichens.length));
  allLichens.forEach((l, i) => {
    dummy.position.set(l.x, l.y, l.z);
    dummy.rotation.set(l.rx, l.ry, i * 0.4);
    dummy.scale.setScalar(l.s);
    dummy.updateMatrix();
    lichenInst.setMatrixAt(i, dummy.matrix);
  });
  lichenInst.computeBoundingSphere();
  scene.add(lichenInst);

  // 7. Nettle Cover Groves ("Заросли Крапивы") — Cutout Serrated Leaves + Fluted Stems + Wind Sway
  const nettleZones = [
    { x: 8.6, z: 2.2, radius: 3.3 },
    { x: 9.8, z: -5.8, radius: 3.1 },
    { x: 2.6, z: -7.5, radius: 2.4 },
    { x: -6.2, z: -7.2, radius: 2.5 },
  ];

  const nettleLeafGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.80, 4, 4));
  nettleLeafGeo.translate(0, 0.40, 0);
  const nPos = nettleLeafGeo.attributes.position;
  for (let i = 0; i < nPos.count; i++) {
    const ny = nPos.getY(i);
    const nx = nPos.getX(i);
    const t = Math.max(0, ny / 0.80);
    // Crisp 3D V-trough midrib fold + natural downward tip droop so leaves never read as flat cards
    nPos.setZ(i, -Math.pow(t, 1.85) * 0.2 + Math.abs(nx) * 0.26 * (1 - t * 0.35));
  }
  nettleLeafGeo.computeVertexNormals();

  const nettleLeafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nettleLeafMap,
      normalMap: textures.nettleLeafNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      alphaMap: textures.nettleLeafAlpha,
      alphaTest: 0.5,
      roughness: 0.56,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );
  applyFoliageWindShader(
    nettleLeafMat,
    windTimeUniform,
    windStrengthUniform,
    windEnabledUniform,
    0.52,
    false,
    true,
    spiderBrushUniform,
  );

  const stemsPerZone = 16;
  const leavesPerStem = 5;
  const totalStems = nettleZones.length * stemsPerZone;
  const totalLeaves = totalStems * leavesPerStem;

  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.06, 2.55, 4)); // square nettle stem!
  stemGeo.translate(0, 1.27, 0);
  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4c7d52,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.84,
    }),
  );
  applyFoliageWindShader(
    stemMat,
    windTimeUniform,
    windStrengthUniform,
    windEnabledUniform,
    0.28,
    false,
    false,
    spiderBrushUniform,
  );

  const stemInstances = trackInst(new THREE.InstancedMesh(stemGeo, stemMat, totalStems));
  const nettleLeafInstances = new THREE.InstancedMesh(nettleLeafGeo, nettleLeafMat, totalLeaves);
  stemInstances.castShadow = !isSoftwareGl;
  nettleLeafInstances.receiveShadow = !isSoftwareGl;

  let stemIdx = 0;
  let leafIdx = 0;

  nettleZones.forEach((zone, zIdx) => {
    for (let s = 0; s < stemsPerZone; s++) {
      const ang = (s / stemsPerZone) * Math.PI * 2 + zIdx * 0.7;
      const dist = (0.24 + ((s * 37) % 100) / 130) * zone.radius;
      const sx = zone.x + Math.cos(ang) * dist;
      const sz = zone.z + Math.sin(ang) * dist;
      const syBase = groundHeightAt(sx, sz);
      const scaleY = 0.82 + ((s * 19) % 10) * 0.04;

      dummy.position.set(sx, syBase - 0.05, sz);
      dummy.rotation.set(Math.sin(s * 1.7) * 0.09, ang, Math.cos(s * 2.3) * 0.09);
      dummy.scale.set(1, scaleY, 1);
      dummy.updateMatrix();
      stemInstances.setMatrixAt(stemIdx++, dummy.matrix);

      for (let l = 0; l < leavesPerStem; l++) {
        const ly = syBase + 0.68 + l * 0.36 * scaleY;
        const lAng = ang + l * 1.57;
        dummy.position.set(sx, ly, sz);
        dummy.rotation.set(1.06 + (l % 2) * 0.16, lAng, 0);
        const lScale = 0.86 - l * 0.08;
        dummy.scale.set(lScale, lScale, lScale);
        dummy.updateMatrix();
        nettleLeafInstances.setMatrixAt(leafIdx, dummy.matrix);
        colorTint.setHSL(0.36 + (l % 3) * 0.015, 0.34, 0.72 + (s % 4) * 0.06);
        nettleLeafInstances.setColorAt(leafIdx, colorTint);
        leafIdx++;
      }
    }
  });
  stemInstances.computeBoundingSphere();
  nettleLeafInstances.computeBoundingSphere();
  if (nettleLeafInstances.instanceColor) nettleLeafInstances.instanceColor.needsUpdate = true;
  scene.add(stemInstances);
  scene.add(nettleLeafInstances);

  // 8. Doubly-Pinnate Woodland Ferns (3D Curved Fronds + NormalMap + Wind Sway)
  const fernGeo = trackGeo(new THREE.PlaneGeometry(0.62, 1.12, 4, 7));
  fernGeo.translate(0, 0.56, 0);
  const fPos = fernGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fx = fPos.getX(i);
    const fy = fPos.getY(i);
    const t = Math.max(0, fy / 1.12);
    // Arched rachis + subtle V-trough fold along pinnae
    fPos.setZ(i, Math.pow(t, 1.9) * 0.44 - Math.abs(fx) * 0.18);
  }
  fernGeo.computeVertexNormals();

  const fernMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.fernLeafMap,
      normalMap: textures.fernLeafNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      alphaMap: textures.fernLeafAlpha,
      alphaTest: 0.5,
      roughness: 0.64,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  applyFoliageWindShader(
    fernMat,
    windTimeUniform,
    windStrengthUniform,
    windEnabledUniform,
    0.58,
    false,
    true,
    spiderBrushUniform,
  );

  const fernClusterCount = 30;
  const frondsPerCluster = 6;
  const fernInstances = new THREE.InstancedMesh(fernGeo, fernMat, fernClusterCount * frondsPerCluster);
  let fIdx = 0;
  for (let c = 0; c < fernClusterCount; c++) {
    const ang = (c / fernClusterCount) * Math.PI * 2 + 0.35;
    const rad = 11.2 + (c % 6) * 3.8;
    const cx = Math.cos(ang) * rad;
    const cz = Math.sin(ang) * rad - 4.0;
    const cy = groundHeightAt(cx, cz);
    for (let fr = 0; fr < frondsPerCluster; fr++) {
      const fAng = (fr / frondsPerCluster) * Math.PI * 2 + c;
      dummy.position.set(cx, cy - 0.04, cz);
      dummy.rotation.set(0.42 + (fr % 2) * 0.15, fAng, 0);
      const fs = 0.66 + ((c + fr) % 4) * 0.095;
      dummy.scale.set(fs, fs, fs);
      dummy.updateMatrix();
      fernInstances.setMatrixAt(fIdx, dummy.matrix);
      colorTint.setHSL(0.34, 0.36, 0.68 + (fr % 3) * 0.08);
      fernInstances.setColorAt(fIdx, colorTint);
      fIdx++;
    }
  }
  fernInstances.computeBoundingSphere();
  if (fernInstances.instanceColor) fernInstances.instanceColor.needsUpdate = true;
  scene.add(fernInstances);

  // 9. Dense Wind-Swaying Woodland Grass Tufts (Crossed 3-Plane Botanical Tuft Geometry)
  const makeGrassTuftGeometry = (): THREE.BufferGeometry => {
    const p1 = new THREE.PlaneGeometry(0.58, 0.80, 1, 3);
    p1.translate(0, 0.40, 0);
    const pos = p1.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      pos.setZ(i, Math.pow(py / 0.80, 2) * 0.16);
    }
    p1.computeVertexNormals();

    const p2 = p1.clone();
    p2.rotateY(Math.PI / 3);
    const p3 = p1.clone();
    p3.rotateY(-Math.PI / 3);
    return mergeSimpleGeometries([p1, p2, p3]);
  };

  const grassGeo = trackGeo(makeGrassTuftGeometry());
  const grassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.grassBladeMap,
      alphaMap: textures.grassBladeAlpha,
      emissive: 0x142818,
      emissiveIntensity: 0.22,
      alphaTest: 0.5,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  applyFoliageWindShader(
    grassMat,
    windTimeUniform,
    windStrengthUniform,
    windEnabledUniform,
    0.64,
    false,
    false,
    spiderBrushUniform,
  );
  // Biome grass (strictly <= 30m) is instanced per active realm & streamed by ChunkTerrainManager.

  // 10. Woodland Clover & Wood-Sorrel Patches
  const cloverGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.56, 2, 2));
  const clPos = cloverGeo.attributes.position;
  for (let i = 0; i < clPos.count; i++) {
    const cx = clPos.getX(i);
    const cy = clPos.getY(i);
    clPos.setZ(i, -(cx * cx + cy * cy) * 0.18);
  }
  cloverGeo.computeVertexNormals();
  cloverGeo.rotateX(-Math.PI / 2 + 0.18);
  const cloverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.cloverMap,
      alphaMap: textures.cloverAlpha,
      alphaTest: 0.5,
      roughness: 0.64,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  applyFoliageWindShader(cloverMat, windTimeUniform, windStrengthUniform, windEnabledUniform, 0.24, true);
  const cloverCount = 170;
  const cloverInstances = new THREE.InstancedMesh(cloverGeo, cloverMat, cloverCount);
  for (let i = 0; i < cloverCount; i++) {
    const ang = i * 2.39996 + 0.8;
    const rad = 2.0 + Math.sqrt((i + 0.5) / cloverCount) * 31.0;
    const cx = Math.cos(ang) * rad;
    const cz = Math.sin(ang) * rad - 4.8;
    const cy = groundHeightAt(cx, cz);
    dummy.position.set(cx, cy + 0.06, cz);
    dummy.rotation.set(0.12 * Math.sin(i), i * 1.1, 0.12 * Math.cos(i));
    const cs = 0.68 + (i % 4) * 0.15;
    dummy.scale.set(cs, cs, cs);
    dummy.updateMatrix();
    cloverInstances.setMatrixAt(i, dummy.matrix);
    colorTint.setHSL(0.35, 0.38, 0.7 + (i % 4) * 0.07);
    cloverInstances.setColorAt(i, colorTint);
  }
  cloverInstances.computeBoundingSphere();
  if (cloverInstances.instanceColor) cloverInstances.instanceColor.needsUpdate = true;
  scene.add(cloverInstances);

  // 11. Anchor Twigs (Gnarled Bark + Side Shoots + Leaf Buds + Dewdrops) & Great Pattern Frame
  const anchors: AnchorNode[] = [
    {
      id: 'log_a',
      label: 'Сучок у кладовой',
      position: { x: 1.6, y: groundHeightAt(1.6, 2.5) + 0.95, z: 2.5 },
      zone: 'log',
    },
    {
      id: 'log_b',
      label: 'Сухой сучок коряги',
      position: { x: -1.6, y: groundHeightAt(-1.6, 2.2) + 1.05, z: 2.2 },
      zone: 'log',
    },
    {
      id: 'log_c',
      label: 'Мшистая ветка',
      position: { x: 0.1, y: groundHeightAt(0.1, -0.4) + 1.38, z: -0.4 },
      zone: 'log',
    },
    {
      id: 'log_d',
      label: 'Дальний сук коряги',
      position: { x: 4.1, y: groundHeightAt(4.1, 1.5) + 0.95, z: 1.5 },
      zone: 'log',
    },
    {
      id: 'nettle_a',
      label: 'Стебель у крапивы',
      position: { x: 6.2, y: groundHeightAt(6.2, -1.8) + 1.1, z: -1.8 },
      zone: 'nettle',
    },
    {
      id: 'nettle_b',
      label: 'Кромка крапивы',
      position: { x: 9.2, y: groundHeightAt(9.2, -1.6) + 1.1, z: -1.6 },
      zone: 'nettle',
    },
    {
      id: 'nettle_c',
      label: 'Ветвь за крапивой',
      position: { x: 7.5, y: groundHeightAt(7.5, -4.4) + 1.15, z: -4.4 },
      zone: 'nettle',
    },
    {
      id: 'frame_west',
      label: 'Западный узел остова',
      position: { x: -2.6, y: groundHeightAt(-2.6, -12.6) + 1.45, z: -12.6 },
      zone: 'field',
      isFrameNode: true,
    },
    {
      id: 'frame_east',
      label: 'Восточный узел остова',
      position: { x: 2.6, y: groundHeightAt(2.6, -12.6) + 1.45, z: -12.6 },
      zone: 'field',
      isFrameNode: true,
    },
    {
      id: 'frame_north',
      label: 'Лунная вершина остова',
      position: { x: 0, y: groundHeightAt(0, -15.6) + 2.35, z: -15.6 },
      zone: 'field',
      isFrameNode: true,
    },
    {
      id: 'frame_core',
      label: 'Сердцевина остова',
      position: { x: 0, y: groundHeightAt(0, -13.5) + 1.55, z: -13.5 },
      zone: 'field',
      isFrameNode: true,
    },
    {
      id: 'grapple_bank',
      label: 'Свисающий сучок над ложиной',
      position: { x: -7.5, y: groundHeightAt(-7.5, 1.5) + 1.9, z: 1.5 },
      zone: 'stump',
      isGrapplePoint: true,
    },
    {
      id: 'anchor_stump',
      label: 'Якорь №1: Старый Пень',
      position: { x: -15.6, y: groundHeightAt(-15.6, 1.5) + 1.65, z: 1.5 },
      zone: 'stump',
      isGreatAnchor: true,
      isGrapplePoint: true,
    },
    {
      id: 'anchor_left_birch',
      label: 'Якорь №2: Корни Левой Берёзы',
      position: { x: -8.6, y: groundHeightAt(-8.6, -12.5) + 1.55, z: -12.5 },
      zone: 'left_birch',
      isGreatAnchor: true,
    },
    {
      id: 'left_birch_brace_b',
      label: 'Распорка бересты',
      position: { x: -9.8, y: groundHeightAt(-9.8, -10.0) + 1.1, z: -10.0 },
      zone: 'left_birch',
    },
    {
      id: 'left_birch_brace_c',
      label: 'Корень у бересты',
      position: { x: -6.8, y: groundHeightAt(-6.8, -10.6) + 1.0, z: -10.6 },
      zone: 'left_birch',
    },
    {
      id: 'anchor_right_birch',
      label: 'Якорь №3: Правая Берёза',
      position: { x: 10.2, y: groundHeightAt(10.2, -11.5) + 1.55, z: -11.5 },
      zone: 'right_birch',
      isGreatAnchor: true,
    },
    // Act II: Moon Fields anchors
    {
      id: 'field_mill_north',
      label: 'Mill Blade North',
      position: { x: 1.2, y: groundHeightAt(1.2, -16.8, 'fields') + 1.05, z: -16.8 },
      zone: 'windmill',
      realm: 'fields',
    },
    {
      id: 'field_mill_wheel',
      label: 'Mill Wheel Heart',
      position: { x: 3.4, y: groundHeightAt(3.4, -15.2, 'fields') + 1.15, z: -15.2 },
      zone: 'windmill',
      realm: 'fields',
      isGreatAnchor: true,
    },
    {
      id: 'field_ditch_west',
      label: 'Ditch Lure Rim',
      position: { x: -10.8, y: groundHeightAt(-10.8, 5.2, 'fields') + 0.85, z: 5.2 },
      zone: 'ditch',
      realm: 'fields',
    },
    {
      id: 'field_ditch_south',
      label: 'Ditch Mud Shelf',
      position: { x: -12.8, y: groundHeightAt(-12.8, 7.2, 'fields') + 0.78, z: 7.2 },
      zone: 'ditch',
      realm: 'fields',
    },
    // Act III: Dark Thicket & Wasp Fortress anchors
    {
      id: 'thicket_string_a',
      label: 'Violin Strand West',
      position: { x: -5.8, y: groundHeightAt(-5.8, -5.5, 'thicket') + 1.1, z: -5.5 },
      zone: 'thicket',
      realm: 'thicket',
    },
    {
      id: 'thicket_string_b',
      label: 'Violin Strand Center',
      position: { x: 0.4, y: groundHeightAt(0.4, -6.5, 'thicket') + 1.2, z: -6.5 },
      zone: 'thicket',
      realm: 'thicket',
    },
    {
      id: 'thicket_string_c',
      label: 'Uspokh Wax Pillar',
      position: { x: 5.6, y: groundHeightAt(5.6, -5.2, 'thicket') + 1.15, z: -5.2 },
      zone: 'thicket',
      realm: 'thicket',
      isGreatAnchor: true,
    },
    {
      id: 'nest_sentry_gate',
      label: 'Sentry Muffler Gate',
      position: { x: -3.2, y: groundHeightAt(-3.2, 4.2, 'fortress') + 1.0, z: 4.2 },
      zone: 'nest_sentry',
      realm: 'fortress',
    },
    {
      id: 'nest_wax_cocoon',
      label: 'Aranea Wax Cocoon',
      position: { x: 5.2, y: groundHeightAt(5.2, 2.4, 'fortress') + 1.05, z: 2.4 },
      zone: 'nest_wax',
      realm: 'fortress',
    },
    {
      id: 'nest_queen_altar',
      label: 'Queen Slumber Loom',
      position: { x: 0.2, y: groundHeightAt(0.2, -13.2, 'fortress') + 1.1, z: -13.2 },
      zone: 'nest_queen',
      realm: 'fortress',
      isGreatAnchor: true,
    },
    // Act IV: Sky Canopy & Lunar Tear anchors
    {
      id: 'sky_leaf_west',
      label: 'Cloud Shelter Leaf W',
      position: { x: -6.5, y: groundHeightAt(-6.5, -2.8, 'sky') + 1.15, z: -2.8 },
      zone: 'sky_canopy',
      realm: 'sky',
    },
    {
      id: 'sky_leaf_east',
      label: 'Cloud Shelter Leaf E',
      position: { x: 6.4, y: groundHeightAt(6.4, -2.5, 'sky') + 1.15, z: -2.5 },
      zone: 'sky_canopy',
      realm: 'sky',
    },
    {
      id: 'lunar_seam_center',
      label: 'Lunar Tear Seam',
      position: { x: 0.0, y: groundHeightAt(0.0, -11.5, 'sky') + 1.3, z: -11.5 },
      zone: 'lunar_tear',
      realm: 'sky',
      isGreatAnchor: true,
    },
    // Expansion 1: Old Yard & Glass Greenhouse
    {
      id: 'gh_yard_gate',
      label: 'Greenhouse Brass Gate',
      position: { x: 0.0, y: groundHeightAt(0.0, 2.5, 'greenhouse') + 0.9, z: 2.5 },
      zone: 'greenhouse_yard',
      realm: 'greenhouse',
    },
    {
      id: 'gh_prism_west',
      label: 'Dew Prism West',
      position: { x: -4.8, y: groundHeightAt(-4.8, -4.5, 'greenhouse') + 0.95, z: -4.5 },
      zone: 'greenhouse_glass',
      realm: 'greenhouse',
    },
    {
      id: 'gh_prism_east',
      label: 'Dew Prism East',
      position: { x: 4.8, y: groundHeightAt(4.8, -4.5, 'greenhouse') + 0.95, z: -4.5 },
      zone: 'greenhouse_glass',
      realm: 'greenhouse',
    },
    {
      id: 'gh_arch_center',
      label: 'Glasshouse Brass Arch',
      position: { x: 0.0, y: groundHeightAt(0.0, -7.8, 'greenhouse') + 1.05, z: -7.8 },
      zone: 'greenhouse_glass',
      realm: 'greenhouse',
      isGrapplePoint: true,
    },
    {
      id: 'gh_prism_apex',
      label: 'Dew Prism Apex',
      position: { x: 0.0, y: groundHeightAt(0.0, -12.4, 'greenhouse') + 1.2, z: -12.4 },
      zone: 'greenhouse_glass',
      realm: 'greenhouse',
      isGreatAnchor: true,
    },
    // Expansion 2: Underhive Rebellion
    {
      id: 'uh_root_gate',
      label: 'Mycelial Gate',
      position: { x: 0.0, y: groundHeightAt(0.0, 3.2, 'underhive') + 0.9, z: 3.2 },
      zone: 'underhive_roots',
      realm: 'underhive',
    },
    {
      id: 'uh_vent_a',
      label: 'Hive Vent West',
      position: { x: -6.2, y: groundHeightAt(-6.2, -1.8, 'underhive') + 0.95, z: -1.8 },
      zone: 'underhive_roots',
      realm: 'underhive',
    },
    {
      id: 'uh_vent_b',
      label: 'Hive Vent East',
      position: { x: 6.2, y: groundHeightAt(6.2, -2.2, 'underhive') + 0.95, z: -2.2 },
      zone: 'underhive_roots',
      realm: 'underhive',
    },
    {
      id: 'uh_vent_c',
      label: 'Hive Vent Crown',
      position: { x: 0.0, y: groundHeightAt(0.0, -6.8, 'underhive') + 1.25, z: -6.8 },
      zone: 'underhive_roots',
      realm: 'underhive',
      isGrapplePoint: true,
    },
    {
      id: 'uh_shrine',
      label: 'Silken Pact Shrine',
      position: { x: -4.4, y: groundHeightAt(-4.4, -10.4, 'underhive') + 0.95, z: -10.4 },
      zone: 'underhive_throne',
      realm: 'underhive',
    },
    {
      id: 'uh_queen_altar',
      label: 'Rebellion Throne Loom',
      position: { x: 0.2, y: groundHeightAt(0.2, -13.6, 'underhive') + 1.05, z: -13.6 },
      zone: 'underhive_throne',
      realm: 'underhive',
      isGreatAnchor: true,
    },
    // Expansion 3: Uspokh's Dreaming Hollow
    {
      id: 'mem_gate',
      label: 'Dreaming Root Gate',
      position: { x: 0.0, y: groundHeightAt(0.0, 3.0, 'memory') + 0.9, z: 3.0 },
      zone: 'memory_sanctum',
      realm: 'memory',
    },
    {
      id: 'mem_wind',
      label: 'Vortex Wind Pillar',
      position: { x: -7.2, y: groundHeightAt(-7.2, -2.5, 'memory') + 0.95, z: -2.5 },
      zone: 'memory_sanctum',
      realm: 'memory',
    },
    {
      id: 'mem_mirror',
      label: 'Mirror-Water Pillar',
      position: { x: 7.2, y: groundHeightAt(7.2, -2.5, 'memory') + 0.95, z: -2.5 },
      zone: 'memory_sanctum',
      realm: 'memory',
    },
    {
      id: 'mem_violin',
      label: 'Singing Violin Pillar',
      position: { x: -5.4, y: groundHeightAt(-5.4, -10.8, 'memory') + 1.0, z: -10.8 },
      zone: 'memory_sanctum',
      realm: 'memory',
    },
    {
      id: 'mem_air',
      label: 'Airborne Decoy Pillar',
      position: { x: 5.4, y: groundHeightAt(5.4, -10.8, 'memory') + 1.0, z: -10.8 },
      zone: 'memory_sanctum',
      realm: 'memory',
    },
    {
      id: 'mem_core',
      label: 'Mandala Heart',
      position: { x: 0.0, y: groundHeightAt(0.0, -6.5, 'memory') + 1.15, z: -6.5 },
      zone: 'memory_sanctum',
      realm: 'memory',
      isGreatAnchor: true,
      isGrapplePoint: true,
    },
    // Expansion 4: White Comet & Winter Canopy
    {
      id: 'win_gate',
      label: 'Frosted Birch Threshold',
      position: { x: 0.0, y: groundHeightAt(0.0, 2.8, 'winter') + 0.9, z: 2.8 },
      zone: 'winter_ridge',
      realm: 'winter',
    },
    {
      id: 'win_brazier_a',
      label: 'West Amber Brazier',
      position: { x: -6.8, y: groundHeightAt(-6.8, -1.8, 'winter') + 0.9, z: -1.8 },
      zone: 'winter_ridge',
      realm: 'winter',
    },
    {
      id: 'win_brazier_b',
      label: 'East Amber Brazier',
      position: { x: 6.8, y: groundHeightAt(6.8, -2.4, 'winter') + 0.9, z: -2.4 },
      zone: 'winter_ridge',
      realm: 'winter',
    },
    {
      id: 'win_brazier_c',
      label: 'Hearth Amber Brazier',
      position: { x: 0.0, y: groundHeightAt(0.0, -8.8, 'winter') + 0.95, z: -8.8 },
      zone: 'winter_ridge',
      realm: 'winter',
      isGrapplePoint: true,
    },
    {
      id: 'win_crown_n',
      label: 'Crown Star · Sky',
      position: { x: 0.0, y: groundHeightAt(0.0, -15.6, 'winter') + 1.05, z: -15.6 },
      zone: 'winter_crown',
      realm: 'winter',
    },
    {
      id: 'win_crown_e',
      label: 'Crown Star · Thicket',
      position: { x: 4.8, y: groundHeightAt(4.8, -12.4, 'winter') + 1.05, z: -12.4 },
      zone: 'winter_crown',
      realm: 'winter',
    },
    {
      id: 'win_crown_s',
      label: 'Crown Star · Hollow',
      position: { x: 0.0, y: groundHeightAt(0.0, -9.6, 'winter') + 1.05, z: -9.6 },
      zone: 'winter_crown',
      realm: 'winter',
      isGreatAnchor: true,
    },
    {
      id: 'win_crown_w',
      label: 'Crown Star · Fields',
      position: { x: -4.8, y: groundHeightAt(-4.8, -12.4, 'winter') + 1.05, z: -12.4 },
      zone: 'winter_crown',
      realm: 'winter',
    },
  ];

  const anchorIndexById = new Map<string, number>();
  const dewDropGeo = trackGeo(new THREE.SphereGeometry(0.036, 10, 8));
  const anchorDewMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0x4f93d9,
      emissiveIntensity: 0.34,
      transparent: true,
      opacity: 0.88,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
    }),
  );
  const anchorDewInst = new THREE.InstancedMesh(dewDropGeo, anchorDewMat, anchors.length);
  anchorDewInst.frustumCulled = false;

  const budGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.008, -0.025),
        new THREE.Vector2(0.024, -0.005),
        new THREE.Vector2(0.032, 0.018),
        new THREE.Vector2(0.024, 0.038),
        new THREE.Vector2(0.028, 0.044),
        new THREE.Vector2(0.014, 0.068),
        new THREE.Vector2(0.002, 0.088),
      ],
      8,
    ),
  );
  const anchorShelfGeo = polyporeShelfGeo;
  const rawMossCushion = new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const mcPos = rawMossCushion.attributes.position;
  for (let i = 0; i < mcPos.count; i++) {
    const mx = mcPos.getX(i);
    const my = mcPos.getY(i);
    const mz = mcPos.getZ(i);
    const lobe = 1 + Math.sin(mx * 9.0 + mz * 7.5) * 0.14 + Math.cos(mz * 11.0) * 0.08;
    mcPos.setXYZ(i, mx * lobe, my * (0.72 + lobe * 0.25), mz * lobe);
  }
  rawMossCushion.computeVertexNormals();
  const anchorMossCushionGeo = trackGeo(rawMossCushion);
  const twigBaseCollarTemplate = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.115, -0.05),
      new THREE.Vector2(0.092, 0.015),
      new THREE.Vector2(0.062, 0.08),
      new THREE.Vector2(0.048, 0.15),
    ],
    8,
  );

  const anchorBudPlacements: { x: number; y: number; z: number; rx: number; ry: number; rz: number }[] = [];
  const shelfFungiPlacements: { x: number; y: number; z: number; ry: number; sx: number; sy: number; sz: number }[] = [];
  const mossCushionPlacements: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
  const mergedTwigGeos: THREE.BufferGeometry[] = [];

  anchors.forEach((anchor, idx) => {
    const gy = groundHeightAt(anchor.position.x, anchor.position.z, anchor.realm ?? 'hollow');
    const topPos = new THREE.Vector3(anchor.position.x, anchor.position.y, anchor.position.z);
    const isHollowAnchor = !anchor.realm || anchor.realm === 'hollow';
    const leanX = Math.sin(idx * 2.1) * 0.24;
    const leanZ = Math.cos(idx * 1.7) * 0.24;
    if (isHollowAnchor) {
      const basePos = new THREE.Vector3(anchor.position.x + leanX * 0.8, gy - 0.08, anchor.position.z + leanZ * 0.8);
      const twigCurve = new THREE.CatmullRomCurve3([
        basePos,
        new THREE.Vector3(
          anchor.position.x - leanX * 0.45,
          gy + (anchor.position.y - gy) * 0.55,
          anchor.position.z - leanZ * 0.45,
        ),
        topPos,
      ]);
      const rStart = anchor.isGreatAnchor ? 0.105 : 0.066;
      const rEnd = anchor.isGreatAnchor ? 0.068 : 0.042;
      mergedTwigGeos.push(createTaperedCurveTubeGeo(twigCurve, 10, rStart, rEnd, 7));

      const collarClone = twigBaseCollarTemplate.clone();
      const cs = anchor.isGreatAnchor ? 1.38 : 0.92;
      collarClone.scale(cs, cs, cs);
      collarClone.rotateY(idx * 0.9);
      collarClone.translate(basePos.x, gy - 0.02, basePos.z);
      mergedTwigGeos.push(collarClone);

      const forkEnd = new THREE.Vector3(
        anchor.position.x + Math.cos(idx * 1.9) * 0.28,
        anchor.position.y - 0.14,
        anchor.position.z + Math.sin(idx * 1.9) * 0.28,
      );
      const forkMid = twigCurve.getPointAt(0.66);
      const forkArch = forkMid.clone().lerp(forkEnd, 0.5);
      forkArch.y += 0.055;
      mergedTwigGeos.push(
        createTaperedCurveTubeGeo(
          new THREE.CatmullRomCurve3([forkMid, forkArch, forkEnd]),
          6,
          0.036,
          0.017,
          6,
        ),
      );

      anchorBudPlacements.push(
        { x: forkEnd.x, y: forkEnd.y, z: forkEnd.z, rx: 0.4, ry: idx, rz: 0.4 },
        {
          x: topPos.x - Math.cos(idx * 1.9) * 0.06,
          y: topPos.y + 0.035,
          z: topPos.z - Math.sin(idx * 1.9) * 0.06,
          rx: -0.28,
          ry: idx + 1.4,
          rz: -0.32,
        },
      );
    }

    // Pooled nocturnal dewdrop nested inside twig tip (hidden when inactive realm)
    dummy.position.set(topPos.x, topPos.y - 0.015, topPos.z);
    dummy.rotation.set(0, 0, 0);
    if (isHollowAnchor) {
      dummy.scale.set(0.88, 1.32, 0.88);
    } else {
      dummy.scale.set(0, 0, 0);
    }
    dummy.updateMatrix();
    anchorDewInst.setMatrixAt(idx, dummy.matrix);
    colorTint.setHex(anchor.isGreatAnchor ? 0xdff4ff : anchor.isFrameNode ? 0xb4dcff : 0x89bce6);
    anchorDewInst.setColorAt(idx, colorTint);
    anchorIndexById.set(anchor.id, idx);

    if (isHollowAnchor && anchor.isGreatAnchor) {
      mossCushionPlacements.push({
        x: anchor.position.x + leanX * 0.45,
        y: gy + 0.03,
        z: anchor.position.z + leanZ * 0.45,
        sx: 1.25,
        sy: 0.28,
        sz: 1.15,
      });

      for (let f = 0; f < 3; f++) {
        const ang = idx * 1.3 + f * 1.8;
        shelfFungiPlacements.push({
          x: anchor.position.x + Math.cos(ang) * 0.04,
          y: gy + 0.22 + f * 0.14,
          z: anchor.position.z + Math.sin(ang) * 0.04,
          ry: -ang + Math.PI * 0.5,
          sx: 0.44 - f * 0.06,
          sy: 0.48,
          sz: 0.42,
        });
      }
    }
  });
  anchorDewInst.instanceMatrix.needsUpdate = true;
  if (anchorDewInst.instanceColor) anchorDewInst.instanceColor.needsUpdate = true;
  scene.add(anchorDewInst);

  // Merge all static anchor twigs, root collars & curved fork shoots into a single batched mesh
  twigBaseCollarTemplate.dispose();
  const batchedTwigsMesh = new THREE.Mesh(
    trackGeo(mergeSimpleGeometries(mergedTwigGeos)),
    darkWoodMat,
  );
  batchedTwigsMesh.castShadow = !isSoftwareGl;
  batchedTwigsMesh.receiveShadow = !isSoftwareGl;
  batchedTwigsMesh.matrixAutoUpdate = false;
  scene.add(batchedTwigsMesh);

  const anchorBudInst = trackInst(new THREE.InstancedMesh(budGeo, stemMat, anchorBudPlacements.length));
  anchorBudPlacements.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(b.rx, b.ry, b.rz);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    anchorBudInst.setMatrixAt(i, dummy.matrix);
  });
  anchorBudInst.computeBoundingSphere();
  scene.add(anchorBudInst);

  // Moonlight-glistening cylindrical spiderwebs at game start (First Field Great Frame + Elder Uspokh's orb cobweb)
  const starterSilkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xebf5ff,
      emissive: 0x72b6ff,
      emissiveIntensity: 1.05,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );
  const starterDewMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0x99ccff,
      emissiveIntensity: 1.25,
      transparent: true,
      opacity: 0.9,
      roughness: 0.04,
      clearcoat: 1.0,
    }),
  );
  const starterStrandGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 1, 6));
  const starterDewGeo = trackGeo(new THREE.SphereGeometry(0.022, 6, 6));
  const upAxis = new THREE.Vector3(0, 1, 0);

  const buildOrbWebGeometry = (
    cornerPts: THREE.Vector3[],
    ringRatios: number[],
    radius: number,
  ) => {
    const center = new THREE.Vector3();
    cornerPts.forEach((p) => center.add(p));
    center.divideScalar(cornerPts.length);

    const segs: [THREE.Vector3, THREE.Vector3][] = [];
    const dews: THREE.Vector3[] = [];
    for (let i = 0; i < cornerPts.length; i++) {
      const p1 = cornerPts[i];
      const p2 = cornerPts[(i + 1) % cornerPts.length];
      segs.push([p1, p2]); // outer frame
      segs.push([center, p1]); // radial spoke
    }
    ringRatios.forEach((r) => {
      for (let i = 0; i < cornerPts.length; i++) {
        const a = center.clone().lerp(cornerPts[i], r);
        const b = center.clone().lerp(cornerPts[(i + 1) % cornerPts.length], r);
        segs.push([a, b]);
        dews.push(a);
      }
    });

    const strandInst = trackInst(new THREE.InstancedMesh(starterStrandGeo, starterSilkMat, segs.length));
    const dir = new THREE.Vector3();
    const mid = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    segs.forEach(([a, b], i) => {
      dir.subVectors(b, a);
      const len = Math.max(0.001, dir.length());
      mid.addVectors(a, b).multiplyScalar(0.5);
      quat.setFromUnitVectors(upAxis, dir.normalize());
      dummy.position.copy(mid);
      dummy.quaternion.copy(quat);
      dummy.scale.set(radius / 0.011, len, radius / 0.011);
      dummy.updateMatrix();
      strandInst.setMatrixAt(i, dummy.matrix);
    });
    strandInst.computeBoundingSphere();
    scene.add(strandInst);

    const dewInst = trackInst(new THREE.InstancedMesh(starterDewGeo, starterDewMat, dews.length));
    dummy.quaternion.identity();
    dummy.scale.setScalar(radius / 0.014);
    dews.forEach((d, i) => {
      dummy.position.copy(d);
      dummy.updateMatrix();
      dewInst.setMatrixAt(i, dummy.matrix);
    });
    dewInst.computeBoundingSphere();
    scene.add(dewInst);
  };

  // First Field cylindrical shimmering starter Great Frame
  const framePts = ['frame_west', 'frame_north', 'frame_east'].map((id) => {
    const n = anchors.find((a) => a.id === id)!;
    return new THREE.Vector3(n.position.x, n.position.y, n.position.z);
  });
  buildOrbWebGeometry(framePts, [0.28, 0.56, 0.82], 0.019);

  // Delicate glistening starter cobweb spun under Elder Uspokh's arched root (visible right from the start!)
  buildOrbWebGeometry(
    [
      new THREE.Vector3(-3.0, groundHeightAt(-3.0, 0.72) + 0.78, 0.72),
      new THREE.Vector3(-2.35, groundHeightAt(-2.35, 0.52) + 1.48, 0.52),
      new THREE.Vector3(-1.45, groundHeightAt(-1.45, 0.3) + 0.92, 0.3),
      new THREE.Vector3(-2.15, groundHeightAt(-2.15, 0.48) + 0.42, 0.48),
    ],
    [0.32, 0.64, 0.88],
    0.009,
  );
  dummy.quaternion.identity();

  // Natural mossy monolith stones & pale bracket fungi framing the Great Frame clearing
  const runeStoneGeo = trackGeo(createDisplacedRockGeometry(11.4, 2));
  for (const sx of [-3.6, 3.6]) {
    const sz = -13.5;
    const gy = groundHeightAt(sx, sz);
    const monolith = new THREE.Mesh(runeStoneGeo, nearRockMat);
    monolith.position.set(sx, gy + 0.95, sz);
    monolith.scale.set(0.62, 1.38, 0.56);
    monolith.rotation.y = sx < 0 ? 0.55 : -0.55;
    monolith.castShadow = !isSoftwareGl;
    monolith.receiveShadow = !isSoftwareGl;
    monolith.matrixAutoUpdate = false;
    monolith.updateMatrix();
    scene.add(monolith);

    mossCushionPlacements.push({
      x: sx,
      y: gy + 1.48,
      z: sz,
      sx: 1.42,
      sy: 0.44,
      sz: 1.24,
    });

    for (let f = 0; f < 2; f++) {
      shelfFungiPlacements.push({
        x: sx + (sx < 0 ? 0.32 : -0.32),
        y: gy + 0.72 + f * 0.28,
        z: sz + 0.24,
        ry: sx < 0 ? 0.6 : -0.6,
        sx: 1.2 - f * 0.2,
        sy: 1,
        sz: 0.85,
      });
    }
  }

  const anchorMossInst = trackInst(new THREE.InstancedMesh(anchorMossCushionGeo, mossPatchMat, mossCushionPlacements.length));
  mossCushionPlacements.forEach((m, i) => {
    dummy.position.set(m.x, m.y, m.z);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.set(m.sx, m.sy, m.sz);
    dummy.updateMatrix();
    anchorMossInst.setMatrixAt(i, dummy.matrix);
  });
  anchorMossInst.receiveShadow = !isSoftwareGl;
  anchorMossInst.computeBoundingSphere();
  scene.add(anchorMossInst);

  const anchorShelfInst = trackInst(new THREE.InstancedMesh(anchorShelfGeo, capMat, shelfFungiPlacements.length));
  shelfFungiPlacements.forEach((s, i) => {
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, s.ry, 0);
    dummy.scale.set(s.sx, s.sy, s.sz);
    dummy.updateMatrix();
    anchorShelfInst.setMatrixAt(i, dummy.matrix);
  });
  anchorShelfInst.castShadow = !isSoftwareGl;
  anchorShelfInst.computeBoundingSphere();
  scene.add(anchorShelfInst);

  const sacredFrameLight = new THREE.PointLight(0xd4e8ff, 0.85, 10.5, 2);
  sacredFrameLight.position.set(0, groundHeightAt(0, -13.5) + 2.2, -13.5);
  scene.add(sacredFrameLight);

  const greatFrameGladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa4cbb2,
      map: textures.mossPatchMap,
      alphaMap: textures.mossPatchAlpha,
      normalMap: textures.mossPatchNormal,
      emissive: 0x5aa392,
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: 0.88,
      roughness: 0.92,
      metalness: 0.0,
      depthWrite: false,
    }),
  );
  const greatFrameGlade = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.35, 24)),
    greatFrameGladeMat,
  );
  greatFrameGlade.rotation.x = -Math.PI / 2;
  greatFrameGlade.position.set(0, groundHeightAt(0, -13.5) + 0.03, -13.5);
  scene.add(greatFrameGlade);

  // Volumetric Moonlight Shafts
  const moonBeamsGroup = new THREE.Group();
  const beamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0xa6ccff,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.045,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const beamCoords = [
    [0, -13.5, 4.2],
    [-8.5, -12.0, 3.4],
    [10.2, -11.5, 3.4],
    [-4.8, -5.2, 2.8],
  ];
  const outerShaftGeos: THREE.BufferGeometry[] = [];
  const innerShaftGeos: THREE.BufferGeometry[] = [];
  beamCoords.forEach(([bx, bz, rad]) => {
    const outer = new THREE.CylinderGeometry(rad * 0.45, rad, 26, 16, 1, true);
    outer.rotateZ(0.14);
    outer.rotateX(-0.18);
    outer.translate(bx, 12.5, bz);
    outerShaftGeos.push(outer);

    const inner = new THREE.CylinderGeometry(rad * 0.18, rad * 0.42, 26, 12, 1, true);
    inner.rotateZ(0.14);
    inner.rotateX(-0.18);
    inner.translate(bx, 12.5, bz);
    innerShaftGeos.push(inner);
  });
  moonBeamsGroup.add(
    new THREE.Mesh(trackGeo(mergeSimpleGeometries(outerShaftGeos)), beamMat),
    new THREE.Mesh(trackGeo(mergeSimpleGeometries(innerShaftGeos)), beamMat),
  );
  scene.add(moonBeamsGroup);

  const uspokhLeafShadow = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.45, 20)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.contactShadowMap,
        transparent: true,
        opacity: 0,
        roughness: 1.0,
        metalness: 0.0,
        envMapIntensity: 0,
        depthWrite: false,
      }),
    ),
  );
  uspokhLeafShadow.rotation.x = -Math.PI / 2;
  uspokhLeafShadow.position.set(-2.35, groundHeightAt(-2.35, 0.52) + 0.04, 0.52);
  scene.add(uspokhLeafShadow);

  // Fallen Autumnal / Nocturnal Leaves & Broken Woodland Twigs on Forest Humus (InstancedMesh)
  const fallenLeafGeo = trackGeo(new THREE.PlaneGeometry(0.28, 0.28, 2, 2));
  const flPos = fallenLeafGeo.attributes.position;
  for (let i = 0; i < flPos.count; i++) {
    const lx = flPos.getX(i);
    const ly = flPos.getY(i);
    flPos.setZ(i, (lx * lx + ly * ly) * 0.55);
  }
  fallenLeafGeo.computeVertexNormals();
  fallenLeafGeo.rotateX(-Math.PI / 2);

  const fallenLeafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.fallenLeafMap,
      alphaMap: textures.fallenLeafAlpha,
      normalMap: textures.fallenLeafNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      alphaTest: 0.45,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const isClearOfProps = (x: number, z: number): boolean => {
    if (groundHeightAt(x, z) < POND_WATER_Y + 0.05) return false;
    if (x > -5.3 && x < 5.7 && z > -1.2 && z < 2.2) return false;
    for (let c = 0; c < colliders.length; c++) {
      const col = colliders[c];
      if (Math.hypot(x - col.x, z - col.z) < col.radius + 0.25) return false;
    }
    return true;
  };

  const fallenLeafCoords: { x: number; z: number; i: number }[] = [];
  for (let i = 0; i < 520; i++) {
    const ang = i * 2.39996 + 1.1;
    const rad = 1.2 + Math.sqrt((i + 0.5) / 520) * 34.0;
    const lx = Math.cos(ang) * rad;
    const lz = Math.sin(ang) * rad - 5.0;
    if (isClearOfProps(lx, lz)) {
      fallenLeafCoords.push({ x: lx, z: lz, i });
    }
  }
  const fallenLeafInstances = new THREE.InstancedMesh(
    fallenLeafGeo,
    fallenLeafMat,
    fallenLeafCoords.length,
  );
  fallenLeafCoords.forEach((leaf, idx) => {
    const ly = groundHeightAt(leaf.x, leaf.z);
    const ls = 0.72 + (leaf.i % 5) * 0.16;
    dummy.position.set(leaf.x, ly + 0.025, leaf.z);
    dummy.rotation.set(((leaf.i % 3) - 1) * 0.12, leaf.i * 1.43, ((leaf.i % 4) - 1.5) * 0.1);
    dummy.scale.set(ls, ls, ls);
    dummy.updateMatrix();
    fallenLeafInstances.setMatrixAt(idx, dummy.matrix);
    colorTint.setHSL(0.08 + (leaf.i % 6) * 0.045, 0.34, 0.55 + (leaf.i % 4) * 0.09);
    fallenLeafInstances.setColorAt(idx, colorTint);
  });
  fallenLeafInstances.computeBoundingSphere();
  if (fallenLeafInstances.instanceColor) fallenLeafInstances.instanceColor.needsUpdate = true;
  scene.add(fallenLeafInstances);

  const floorTwigGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.028, 0.95, 6));
  floorTwigGeo.rotateZ(Math.PI / 2);
  const floorTwigCoords: { x: number; z: number; i: number }[] = [];
  for (let i = 0; i < 150; i++) {
    const ang = i * 2.39996 + 0.3;
    const rad = 1.6 + Math.sqrt((i + 0.5) / 150) * 32.5;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad - 4.8;
    if (isClearOfProps(tx, tz)) {
      floorTwigCoords.push({ x: tx, z: tz, i });
    }
  }
  const floorTwigInst = trackInst(new THREE.InstancedMesh(floorTwigGeo, darkWoodMat, floorTwigCoords.length));
  floorTwigCoords.forEach((tw, idx) => {
    const ty = groundHeightAt(tw.x, tw.z);
    const ts = 0.65 + (tw.i % 5) * 0.2;
    dummy.position.set(tw.x, ty + 0.02, tw.z);
    dummy.rotation.set(0.06 * Math.sin(tw.i), tw.i * 0.92, 0.08 * Math.cos(tw.i));
    dummy.scale.set(ts, ts * 0.9, ts * 0.9);
    dummy.updateMatrix();
    floorTwigInst.setMatrixAt(idx, dummy.matrix);
  });
  floorTwigInst.computeBoundingSphere();
  scene.add(floorTwigInst);

  // Small mineral pebbles scattered around clearing, boulders, and log base (InstancedMesh)
  const pebbleGeo = trackGeo(createDisplacedRockGeometry(9.2, 1));
  const pebbleCount = 190;
  const pebbleInst = trackInst(new THREE.InstancedMesh(pebbleGeo, rockMat, pebbleCount));
  for (let i = 0; i < pebbleCount; i++) {
    const ang = i * 2.39996 + 0.4;
    const rad = 1.25 + Math.sqrt((i + 0.5) / pebbleCount) * 28.0;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad - 4.2;
    const py = groundHeightAt(px, pz);
    const ps = 0.065 + (i % 5) * 0.025;
    dummy.position.set(px, py + ps * 0.35, pz);
    dummy.rotation.set(i * 0.5, i * 1.1, 0);
    dummy.scale.set(ps * 1.35, ps * 0.65, ps);
    dummy.updateMatrix();
    pebbleInst.setMatrixAt(i, dummy.matrix);
    colorTint.setHSL(0.6, 0.06, 0.72 + (i % 4) * 0.09);
    pebbleInst.setColorAt(i, colorTint);
  }
  pebbleInst.computeBoundingSphere();
  if (pebbleInst.instanceColor) pebbleInst.instanceColor.needsUpdate = true;
  scene.add(pebbleInst);

  // Outer perimeter lunar waystone cairns: stacked mossy monolith markers at r=23..33 for navigation & environmental storytelling
  const waystonePoints: { x: number; z: number; yaw: number; scale: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + 0.14;
    const rad = 23.5 + ((i * 5) % 9);
    const wx = Math.cos(ang) * rad;
    const wz = Math.sin(ang) * rad - 4.0;
    if (isClearOfProps(wx, wz)) {
      waystonePoints.push({
        x: wx,
        z: wz,
        yaw: ang + Math.PI * 0.5,
        scale: 0.72 + (i % 3) * 0.16,
      });
    }
  }
  if (waystonePoints.length > 0) {
    // Sculpted Rune-Carved Menhir Stele with stepped plinth, rune recess belt & horned capstone
    const waystoneBaseGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, -0.06),
        new THREE.Vector2(0.42, -0.06),
        new THREE.Vector2(0.44, 0.08),
        new THREE.Vector2(0.35, 0.16),
        new THREE.Vector2(0.32, 0.62),
        new THREE.Vector2(0.25, 0.72),
        new THREE.Vector2(0.3, 0.82),
        new THREE.Vector2(0.24, 1.06),
        new THREE.Vector2(0.14, 1.24),
        new THREE.Vector2(0.01, 1.32),
      ],
      8,
    );
    const wsPos = waystoneBaseGeo.attributes.position;
    for (let i = 0; i < wsPos.count; i++) {
      const wx = wsPos.getX(i);
      const wy = wsPos.getY(i);
      const wz = wsPos.getZ(i);
      const ang = Math.atan2(wz, wx);
      const chisel = 1 + Math.sin(ang * 3 + wy * 1.6) * 0.11 + Math.cos(ang * 5) * 0.06;
      const crownTilt = wy > 1.0 ? wx * 0.28 : 0;
      wsPos.setXYZ(i, wx * chisel * 1.08, wy + crownTilt, wz * chisel * 0.82);
    }
    waystoneBaseGeo.computeVertexNormals();
    trackGeo(waystoneBaseGeo);

    const capShape = new THREE.Shape();
    capShape.moveTo(-0.26, -0.04);
    capShape.quadraticCurveTo(-0.28, 0.22, -0.14, 0.34);
    capShape.quadraticCurveTo(0, 0.14, 0.14, 0.34);
    capShape.quadraticCurveTo(0.28, 0.22, 0.26, -0.04);
    capShape.closePath();
    const rawCapExt = new THREE.ExtrudeGeometry(capShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    rawCapExt.translate(0, 0, -0.09);
    const waystoneCapGeo = trackGeo(bakeAndMergeParts([{ geo: rawCapExt }]));
    rawCapExt.dispose();

    const rawRuneRing = new THREE.TorusGeometry(0.285, 0.022, 8, 20, Math.PI * 1.62);
    rawRuneRing.rotateX(Math.PI / 2);
    const rawSigilStud = new THREE.OctahedronGeometry(0.048, 0);
    const waystoneRuneGeo = trackGeo(
      bakeAndMergeParts([
        { geo: rawRuneRing, rot: [0, 0.4, 0] },
        { geo: rawSigilStud, pos: [0.3, 0, 0], scale: [0.85, 1.5, 0.85] },
        { geo: rawSigilStud, pos: [-0.3, 0, 0], scale: [0.85, 1.5, 0.85] },
        { geo: rawSigilStud, pos: [0, 0, 0.3], scale: [0.85, 1.5, 0.85] },
        { geo: rawSigilStud, pos: [0, 0, -0.3], scale: [0.85, 1.5, 0.85] },
      ]),
    );
    rawRuneRing.dispose();
    rawSigilStud.dispose();

    const waystoneRuneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xccf8ff,
        emissive: 0x70e8ff,
        emissiveIntensity: 1.2,
        roughness: 0.18,
        metalness: 0.12,
        transparent: true,
        opacity: 0.9,
      }),
    );
    applyNocturnalFresnelShader(waystoneRuneMat, 0xb8f6ff, 2.2, 0.52, 'waystone_rune_fresnel');
    const waystoneBaseInst = trackInst(new THREE.InstancedMesh(waystoneBaseGeo, nearRockMat, waystonePoints.length));
    const waystoneCapInst = trackInst(new THREE.InstancedMesh(waystoneCapGeo, rockMat, waystonePoints.length));
    const waystoneRuneInst = trackInst(new THREE.InstancedMesh(waystoneRuneGeo, waystoneRuneMat, waystonePoints.length));
    for (let i = 0; i < waystonePoints.length; i++) {
      const wp = waystonePoints[i];
      const wy = groundHeightAt(wp.x, wp.z);
      dummy.position.set(wp.x, wy - 0.02, wp.z);
      dummy.rotation.set(0.04, wp.yaw, -0.03);
      dummy.scale.setScalar(wp.scale);
      dummy.updateMatrix();
      waystoneBaseInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wp.x, wy + 1.18 * wp.scale, wp.z);
      dummy.rotation.set(-0.04, wp.yaw, 0.04);
      dummy.scale.setScalar(wp.scale);
      dummy.updateMatrix();
      waystoneCapInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wp.x, wy + 0.72 * wp.scale, wp.z);
      dummy.rotation.set(0.04, wp.yaw, -0.03);
      dummy.scale.setScalar(wp.scale);
      dummy.updateMatrix();
      waystoneRuneInst.setMatrixAt(i, dummy.matrix);
    }
    waystoneBaseInst.castShadow = !isSoftwareGl;
    waystoneBaseInst.receiveShadow = !isSoftwareGl;
    waystoneCapInst.castShadow = !isSoftwareGl;
    waystoneBaseInst.computeBoundingSphere();
    waystoneCapInst.computeBoundingSphere();
    waystoneRuneInst.computeBoundingSphere();
    scene.add(waystoneBaseInst, waystoneCapInst, waystoneRuneInst);
  }

  // 12. Streamed Procedural Chunks & Biome Props (Trees, Rocks, Stumps, <=30m Grass)
  const makeOrganicTrunkGeo = (seed: number, bend: number): THREE.BufferGeometry => {
    const g = new THREE.CylinderGeometry(0.3, 0.9, 22, 10, 8);
    g.translate(0, 11, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const h = vy / 22;
      const ang = Math.atan2(vz, vx);
      const baseFlare = h < 0.14 ? 1 + (0.14 - h) * (1.85 + Math.cos(ang * 4) * 0.55) : 1;
      const swayX = Math.sin(h * Math.PI * 1.4 + seed) * bend;
      const swayZ = Math.cos(h * Math.PI * 1.1 + seed) * bend * 0.7;
      p.setXYZ(i, vx * baseFlare + swayX, vy, vz * baseFlare + swayZ);
    }
    g.computeVertexNormals();
    return g;
  };
  const procTrunkGeo = trackGeo(makeOrganicTrunkGeo(0.8, 0.65));
  const canopyCrownGeo = trackGeo(createCurvedFoliageClusterGeo(4.4));
  const procStumpGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -0.04),
      new THREE.Vector2(0.82, -0.04),
      new THREE.Vector2(0.72, 0.16),
      new THREE.Vector2(0.54, 0.42),
      new THREE.Vector2(0.46, 0.88),
      new THREE.Vector2(0.5, 0.94),
      new THREE.Vector2(0.34, 0.9),
      new THREE.Vector2(0.24, 0.68),
      new THREE.Vector2(0.01, 0.64),
    ],
    10,
  );
  {
    const psPos = procStumpGeo.attributes.position;
    for (let i = 0; i < psPos.count; i++) {
      const px = psPos.getX(i);
      const py = psPos.getY(i);
      const pz = psPos.getZ(i);
      const ang = Math.atan2(pz, px);
      const lobe = py < 0.5 ? 1 + Math.cos(ang * 4) * 0.14 * (1 - py * 1.6) : 1 + Math.sin(ang * 5) * 0.05;
      psPos.setXYZ(i, px * lobe, py, pz * lobe);
    }
    procStumpGeo.computeVertexNormals();
    trackGeo(procStumpGeo);
  }

  const terrainManager = new ChunkTerrainManager(
    scene,
    {
      terrainMat,
      pineBarkMat,
      birchBarkMat: birchMat,
      canopyMat,
      rockMat,
      stumpMat: logMat,
      grassMat,
      trunkGeo: procTrunkGeo,
      crownGeo: canopyCrownGeo,
      rockGeo: rockGeoA,
      stumpGeo: procStumpGeo,
      grassGeo,
    },
    colliders,
    isSoftwareGl,
  );
  terrainManager.update(0.4, 3.2, 'hollow', 9);

  // Drifting Low-Lying Nocturnal Ground Mist Wisps + Green-Firefly-Illuminated Volumetric Pond Mist
  const mistGeo = trackGeo(new THREE.PlaneGeometry(6.8, 2.2));
  const mistMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      map: textures.mistWispMap,
      emissive: 0x7cb0eb,
      emissiveMap: textures.mistWispMap,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.22,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const mistCount = 22;
  const mistInstances = new THREE.InstancedMesh(mistGeo, mistMat, mistCount);
  for (let i = 0; i < mistCount; i++) {
    const ang = (i / mistCount) * Math.PI * 2 + 0.3;
    const rad = 18.0 + (i % 6) * 3.4;
    const mx = Math.cos(ang) * rad;
    const mz = Math.sin(ang) * rad - 4.0;
    const my = groundHeightAt(mx, mz) + 0.72 + (i % 3) * 0.25;
    dummy.position.set(mx, my, mz);
    dummy.rotation.set(0, ang + Math.PI * 0.5, 0);
    const ms = 0.85 + (i % 4) * 0.28;
    dummy.scale.set(ms, ms * 0.8, 1);
    dummy.updateMatrix();
    mistInstances.setMatrixAt(i, dummy.matrix);
  }
  mistInstances.computeBoundingSphere();
  scene.add(mistInstances);

  // Volumetric nocturnal mist hovering over the left pond, gently illuminated by green fireflies
  const pondMistUniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 0.18 },
    uFogColor: { value: new THREE.Color(0x070d18) },
    uFogDensity: { value: 0.022 },
    uFireflyPos: { value: pondFireflyPositions },
  };
  const pondMistMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: pondMistUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vViewDist;
        void main() {
          vUv = uv;
          #ifdef USE_INSTANCING
            vec4 localPos = instanceMatrix * vec4(position, 1.0);
            vec3 localNormal = normalize(mat3(instanceMatrix) * normal);
          #else
            vec4 localPos = vec4(position, 1.0);
            vec3 localNormal = normal;
          #endif
          vec4 worldPos = modelMatrix * localPos;
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * localNormal);
          vec4 mvPos = viewMatrix * worldPos;
          vViewDist = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uWindStrength;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform vec3 uFireflyPos[3];
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vViewDist;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          vec2 uv = vUv;
          float radial = length((uv - 0.5) * vec2(2.0, 2.0));
          float edgeMask = smoothstep(1.0, 0.16, radial);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float angleFade = pow(abs(dot(normalize(vWorldNormal), V)), 1.2);
          float mistDrift = 1.0 + uWindStrength * 2.15;
          float driftA = vnoise(vWorldPos.xz * 0.42 + vec2(uTime * 0.11 * mistDrift, uTime * 0.07));
          float driftB = vnoise(vWorldPos.xz * 0.92 - vec2(uTime * 0.16 * mistDrift, -uTime * 0.09));
          float density = edgeMask * angleFade * (0.42 + driftA * 0.38 + driftB * 0.2);

          vec3 baseMist = vec3(0.19, 0.34, 0.55);
          vec3 greenGlow = vec3(0.0);
          for (int k = 0; k < 3; k++) {
            float d = length(vWorldPos - uFireflyPos[k]);
            float scatter = exp(-d * 0.54) * (0.68 + driftB * 0.48);
            greenGlow += vec3(0.28, 1.0, 0.46) * scatter;
          }
          vec3 col = baseMist + greenGlow * 0.92;
          float alpha = clamp(density * (0.28 + length(greenGlow) * 0.17), 0.0, 0.58);

          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vViewDist * vViewDist);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    }),
  );
  const pondMistLayers: { x: number; y: number; z: number; sx: number; sz: number; rx: number; ry: number }[] = [
    { x: -10.2, y: POND_WATER_Y + 0.14, z: -0.6, sx: 8.8, sz: 11.6, rx: -Math.PI / 2, ry: 0.1 },
    { x: -10.4, y: POND_WATER_Y + 0.4, z: -0.8, sx: 7.8, sz: 10.2, rx: -Math.PI / 2 + 0.12, ry: 0.48 },
    { x: -9.9, y: POND_WATER_Y + 0.68, z: -1.1, sx: 6.8, sz: 8.8, rx: -Math.PI / 2 - 0.14, ry: -0.35 },
    { x: -10.6, y: POND_WATER_Y + 0.94, z: 0.2, sx: 6.2, sz: 7.8, rx: -Math.PI / 2 + 0.18, ry: 0.85 },
    { x: -9.7, y: POND_WATER_Y + 1.18, z: -1.6, sx: 5.4, sz: 6.8, rx: -Math.PI / 2 - 0.12, ry: -0.7 },
  ];
  const pondMistUnitGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const pondMistInst = new THREE.InstancedMesh(pondMistUnitGeo, pondMistMat, pondMistLayers.length);
  pondMistLayers.forEach((layer, idx) => {
    dummy.position.set(layer.x, layer.y, layer.z);
    dummy.rotation.set(layer.rx, layer.ry, 0);
    dummy.scale.set(layer.sx, layer.sz, 1);
    dummy.updateMatrix();
    pondMistInst.setMatrixAt(idx, dummy.matrix);
  });
  pondMistInst.computeBoundingSphere();
  scene.add(pondMistInst);

  const pondFireflyLight = new THREE.PointLight(0x56ff7c, 2.4, 9.5, 2);
  pondFireflyLight.position.set(-9.8, POND_WATER_Y + 1.05, -1.2);
  scene.add(pondFireflyLight);

  // 13. The Moon & Twinkling Starfield (GPU uniform twinkle)
  const moonMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(5.6, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x000000,
        map: textures.moonTexture,
        emissive: 0xffffff,
        emissiveMap: textures.moonTexture,
        emissiveIntensity: 1.15,
        transparent: true,
        roughness: 0.9,
        metalness: 0.0,
        envMapIntensity: 0,
        fog: false,
      }),
    ),
  );
  moonMesh.position.set(0, 18.2, -58);
  scene.add(moonMesh);

  const moonHalo = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(24, 24)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x000000,
        map: textures.softGlowMap,
        emissive: 0x9ec5ff,
        emissiveMap: textures.softGlowMap,
        emissiveIntensity: 1.05,
        transparent: true,
        opacity: 0.52,
        roughness: 1.0,
        metalness: 0.0,
        envMapIntensity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    ),
  );
  moonHalo.position.set(0, 18.2, -58.5);
  scene.add(moonHalo);

  const starCount = 280;
  const starPos = new Float32Array(starCount * 3);
  const starPhase = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 73) % 360) * (Math.PI / 180);
    const phi = 0.15 + (((i * 41) % 100) / 100) * 1.1;
    const r = 78;
    starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    starPos[i * 3 + 1] = Math.sin(phi) * r + 10;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    starPhase[i] = (i * 0.37) % 6.283;
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aStarPhase', new THREE.BufferAttribute(starPhase, 1));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xddeaff,
      size: 0.36,
      transparent: true,
      opacity: 0.78,
      fog: false,
    }),
  );
  starMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader =
      `attribute float aStarPhase;\nuniform float uWindTime;\nvarying float vStarTwinkle;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvStarTwinkle = 0.56 + 0.44 * sin(uWindTime * (1.2 + fract(aStarPhase) * 1.6) + aStarPhase * 6.283);`,
      );
    shader.fragmentShader =
      `varying float vStarTwinkle;\n` +
      shader.fragmentShader.replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        'vec4 diffuseColor = vec4( diffuse, opacity * vStarTwinkle );',
      );
  };
  starMat.customProgramCacheKey = () => 'night_sky_stars_v1';
  const starFieldPoints = new THREE.Points(starGeo, starMat);
  scene.add(starFieldPoints);

  // Moon-Willow Overlook Silhouettes & Wind-Swaying Hanging Fronds
  const willowTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.78, 17, 9));
  const willowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbac7d6,
      map: textures.birchBarkMap,
      normalMap: textures.birchBarkNormal,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const willowConfigs = [
    { x: -21.5, z: -6.8, ry: 0.35, tiltZ: -0.14, scale: 1.08 },
    { x: -19.2, z: -14.2, ry: -0.6, tiltZ: -0.08, scale: 0.94 },
    { x: 16.4, z: -15.8, ry: 0.85, tiltZ: 0.12, scale: 1.02 },
  ];
  const willowInst = trackInst(new THREE.InstancedMesh(willowTrunkGeo, willowMat, willowConfigs.length));
  const willowFrondCountPerTree = 6;
  const willowFrondInst = trackInst(new THREE.InstancedMesh(
    birchLeafClusterGeo,
    canopyMat,
    willowConfigs.length * willowFrondCountPerTree,
  ));
  let frondIdx = 0;
  willowConfigs.forEach((w, idx) => {
    const wy = groundHeightAt(w.x, w.z);
    dummy.position.set(w.x, wy + 7.6 * w.scale, w.z);
    dummy.rotation.set(0.06, w.ry, w.tiltZ);
    dummy.scale.setScalar(w.scale);
    dummy.updateMatrix();
    willowInst.setMatrixAt(idx, dummy.matrix);

    for (let f = 0; f < willowFrondCountPerTree; f++) {
      const ang = w.ry + (f / willowFrondCountPerTree) * Math.PI * 2;
      const rad = (1.5 + (f % 2) * 0.65) * w.scale;
      dummy.position.set(
        w.x + Math.cos(ang) * rad,
        wy + (13.4 - (f % 3) * 0.9) * w.scale,
        w.z + Math.sin(ang) * rad,
      );
      dummy.rotation.set(0.18, ang, (f % 2 === 0 ? 1 : -1) * 0.15);
      dummy.scale.set(0.85 * w.scale, 1.55 * w.scale, 0.85 * w.scale);
      dummy.updateMatrix();
      willowFrondInst.setMatrixAt(frondIdx++, dummy.matrix);
    }
  });
  willowInst.computeBoundingSphere();
  willowFrondInst.computeBoundingSphere();
  scene.add(willowInst, willowFrondInst);

  // Pooled Volumetric Wind Streaks (28 instanced silk-silver wisps driven by live windStrength)
  const windStreakGeo = trackGeo(new THREE.PlaneGeometry(1.4, 0.032));
  const windStreakMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8ecff,
      emissive: 0x7cbfff,
      emissiveIntensity: 0.78,
      transparent: true,
      opacity: 0.28,
      roughness: 0.4,
      metalness: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const windStreaksInst = new THREE.InstancedMesh(windStreakGeo, windStreakMat, 28);
  windStreaksInst.frustumCulled = false;
  scene.add(windStreaksInst);

  // 14. Interactive Bioluminescent Moon-Buds (6 sculpted 6-petal lunar lotus calyces & stamen nectar lanterns)
  const rawBudCup = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -0.08),
      new THREE.Vector2(0.11, -0.06),
      new THREE.Vector2(0.14, 0.01),
      new THREE.Vector2(0.09, 0.08),
      new THREE.Vector2(0.02, 0.05),
    ],
    12,
  );
  const sepalShape = new THREE.Shape();
  sepalShape.moveTo(0, 0);
  sepalShape.bezierCurveTo(-0.095, 0.07, -0.115, 0.22, -0.05, 0.33);
  sepalShape.quadraticCurveTo(0, 0.39, 0, 0.42);
  sepalShape.quadraticCurveTo(0, 0.39, 0.05, 0.33);
  sepalShape.bezierCurveTo(0.115, 0.22, 0.095, 0.07, 0, 0);
  const rawSepal = new THREE.ExtrudeGeometry(sepalShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 8,
  });
  rawSepal.translate(0, 0, -0.009);
  const spPos = rawSepal.attributes.position;
  for (let i = 0; i < spPos.count; i++) {
    const sy = spPos.getY(i);
    const sx = spPos.getX(i);
    const sz = spPos.getZ(i);
    const t = THREE.MathUtils.clamp(sy / 0.42, 0, 1);
    const cupCurl = Math.sin(t * Math.PI * 0.92) * 0.095 - (1 - t) * 0.02;
    const tipFlare = t > 0.72 ? -(t - 0.72) * 0.28 : 0;
    const ribCup = sx * sx * 3.8;
    spPos.setXYZ(i, sx, sy, sz + cupCurl + tipFlare + ribCup);
  }
  rawSepal.computeVertexNormals();
  const budParts: BakePart[] = [{ geo: rawBudCup, pos: [0, 0.01, 0] }];
  for (let p = 0; p < 6; p++) {
    const pAng = (p / 6) * Math.PI * 2;
    const isOuter = p % 2 === 0;
    const rOff = isOuter ? 0.088 : 0.068;
    const tilt = isOuter ? 0.46 : 0.26;
    budParts.push({
      geo: rawSepal,
      pos: [Math.sin(pAng) * rOff, 0.02, Math.cos(pAng) * rOff],
      rot: [tilt, pAng, 0],
      scale: isOuter ? [1.05, 1.0, 1.0] : [0.88, 0.92, 0.9],
    });
  }
  const budPetalGeo = trackGeo(bakeAndMergeParts(budParts));
  rawBudCup.dispose();
  rawSepal.dispose();

  const budCalyxMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x264459,
      roughness: 0.4,
      metalness: 0.08,
      emissive: 0x0b2a36,
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide,
    }),
  );
  applyNocturnalFresnelShader(budCalyxMat, 0x7ceeff, 2.3, 0.44, 'moon-bud-calyx-fresnel');
  const moonBudCalyxInst = new THREE.InstancedMesh(budPetalGeo, budCalyxMat, MOON_BUD_SPOTS.length);
  moonBudCalyxInst.castShadow = !isSoftwareGl;

  const rawNectarDrop = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.004, -0.14),
      new THREE.Vector2(0.075, -0.07),
      new THREE.Vector2(0.12, 0.0),
      new THREE.Vector2(0.082, 0.08),
      new THREE.Vector2(0.025, 0.14),
      new THREE.Vector2(0.003, 0.175),
    ],
    12,
  );
  const rawNectarRing = new THREE.TorusGeometry(0.135, 0.014, 6, 18);
  rawNectarRing.rotateX(Math.PI / 2);
  const stamenCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, -0.06, 0),
    new THREE.Vector3(0.11, 0.04, 0),
    new THREE.Vector3(0.05, 0.15, 0),
  ]);
  const rawStamen = createTaperedCurveTubeGeo(stamenCurve, 8, 0.013, 0.006, 5);
  const budCoreGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawNectarDrop },
      { geo: rawNectarRing, rot: [0.22, 0, 0.15] },
      { geo: rawStamen, rot: [0, 0, 0] },
      { geo: rawStamen, rot: [0, (Math.PI * 2) / 3, 0] },
      { geo: rawStamen, rot: [0, (Math.PI * 4) / 3, 0] },
    ]),
  );
  rawNectarDrop.dispose();
  rawNectarRing.dispose();
  rawStamen.dispose();

  const budGlowMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      emissive: 0x4effda,
      emissiveIntensity: 0.72,
    }),
  );
  applyNocturnalFresnelShader(budGlowMat, 0xb6fff0, 2.0, 0.55, 'moon-bud-core-fresnel');
  const moonBudGlowInst = new THREE.InstancedMesh(budCoreGeo, budGlowMat, MOON_BUD_SPOTS.length);

  MOON_BUD_SPOTS.forEach((spot, idx) => {
    const by = groundHeightAt(spot.x, spot.z);
    dummy.position.set(spot.x, by + 0.04, spot.z);
    dummy.rotation.set(0, idx * 1.12, 0);
    dummy.scale.set(0.58, 0.62, 0.58);
    dummy.updateMatrix();
    moonBudCalyxInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(spot.x, by + 0.2, spot.z);
    dummy.rotation.set(0, idx * 0.85, 0);
    dummy.scale.setScalar(0.5);
    dummy.updateMatrix();
    moonBudGlowInst.setMatrixAt(idx, dummy.matrix);
    moonBudGlowInst.setColorAt(idx, new THREE.Color(0x285c68));
  });
  moonBudCalyxInst.computeBoundingSphere();
  moonBudGlowInst.computeBoundingSphere();
  if (moonBudGlowInst.instanceColor) moonBudGlowInst.instanceColor.needsUpdate = true;
  scene.add(moonBudCalyxInst, moonBudGlowInst);

  // 15. Elder Uspokh's Root Caches (3 sculpted gnarled root-arch alcoves + faceted amber tear gems)
  const rawCacheBowl = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -0.09),
      new THREE.Vector2(0.45, -0.09),
      new THREE.Vector2(0.48, -0.04),
      new THREE.Vector2(0.41, 0.025),
      new THREE.Vector2(0.34, 0.055),
      new THREE.Vector2(0.24, 0.018),
      new THREE.Vector2(0.01, 0.01),
    ],
    14,
  );
  // Normalize flat bowl UVs planarly so bark grain flows linearly rather than pinching radially
  const bowlUv = rawCacheBowl.attributes.uv;
  const bowlPos = rawCacheBowl.attributes.position;
  for (let i = 0; i < bowlPos.count; i++) {
    bowlUv.setXY(i, bowlPos.getX(i) * 1.4 + 0.5, bowlPos.getZ(i) * 1.4 + 0.5);
  }
  const rawArchL = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, -0.08, 0.06),
      new THREE.Vector3(-0.38, 0.22, -0.03),
      new THREE.Vector3(-0.22, 0.48, -0.05),
      new THREE.Vector3(0.0, 0.54, 0.0),
      new THREE.Vector3(0.18, 0.49, 0.05),
    ]),
    14,
    0.095,
    0.042,
    8,
  );
  const rawArchR = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, -0.08, -0.06),
      new THREE.Vector3(0.37, 0.2, 0.04),
      new THREE.Vector3(0.2, 0.46, 0.06),
      new THREE.Vector3(0.0, 0.54, 0.0),
      new THREE.Vector3(-0.16, 0.47, -0.04),
    ]),
    14,
    0.092,
    0.04,
    8,
  );
  const rawButtressA = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, -0.04, -0.4),
      new THREE.Vector3(-0.08, 0.22, -0.26),
      new THREE.Vector3(0.0, 0.48, -0.06),
    ]),
    10,
    0.082,
    0.038,
    7,
  );
  const rawButtressB = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.28, -0.06, 0.34),
      new THREE.Vector3(0.36, 0.01, 0.16),
      new THREE.Vector3(0.38, 0.14, 0.04),
    ]),
    8,
    0.066,
    0.035,
    6,
  );
  const cacheShelfShape = new THREE.Shape();
  cacheShelfShape.moveTo(0, -0.08);
  cacheShelfShape.quadraticCurveTo(0.14, -0.07, 0.15, 0.0);
  cacheShelfShape.quadraticCurveTo(0.14, 0.07, 0, 0.08);
  cacheShelfShape.closePath();
  const rawCacheShelf = new THREE.ExtrudeGeometry(cacheShelfShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  rawCacheShelf.rotateX(Math.PI / 2);

  const cacheBarkGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawCacheBowl },
      { geo: rawArchL },
      { geo: rawArchR },
      { geo: rawButtressA },
      { geo: rawButtressB },
      { geo: rawCacheShelf, pos: [-0.36, 0.19, 0.02], rot: [0.1, 0.25, -0.12] },
      { geo: rawCacheShelf, pos: [0.34, 0.14, -0.04], rot: [-0.08, 2.9, 0.1], scale: [0.8, 0.8, 0.8] },
    ]),
  );
  rawCacheBowl.dispose();
  rawArchL.dispose();
  rawArchR.dispose();
  rawButtressA.dispose();
  rawButtressB.dispose();
  rawCacheShelf.dispose();

  const cacheBarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c4632,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: textures.chitinMicroScratchMap,
      roughness: 0.86,
      metalness: 0.04,
      emissive: 0x241608,
      emissiveIntensity: 0.2,
    }),
  );
  applyNocturnalFresnelShader(cacheBarkMat, 0x9bd1ac, 2.5, 0.28, 'root_cache_bark_fresnel');
  const rootCacheBarkInst = new THREE.InstancedMesh(cacheBarkGeo, cacheBarkMat, ROOT_CACHE_SPOTS.length);
  rootCacheBarkInst.castShadow = !isSoftwareGl;
  rootCacheBarkInst.receiveShadow = true;

  const rawAmberBody = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, -0.17),
      new THREE.Vector2(0.072, -0.09),
      new THREE.Vector2(0.118, -0.01),
      new THREE.Vector2(0.11, 0.065),
      new THREE.Vector2(0.058, 0.14),
      new THREE.Vector2(0.0, 0.18),
    ],
    6,
  );
  const rawAmberCrown = new THREE.TorusGeometry(0.116, 0.018, 5, 6);
  const cacheAmberGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawAmberBody },
      { geo: rawAmberCrown, pos: [0, 0.015, 0], rot: [Math.PI / 2, 0, 0] },
    ]),
  );
  rawAmberBody.dispose();
  rawAmberCrown.dispose();

  const cacheAmberMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 0.96,
      clearcoatRoughness: 0.08,
      emissive: 0xffac42,
      emissiveIntensity: 1.05,
    }),
  );
  applyNocturnalFresnelShader(cacheAmberMat, 0xffe296, 2.2, 0.48, 'root-cache-amber-fresnel');
  const rootCacheAmberInst = new THREE.InstancedMesh(cacheAmberGeo, cacheAmberMat, ROOT_CACHE_SPOTS.length);

  ROOT_CACHE_SPOTS.forEach((spot, idx) => {
    const cy = groundHeightAt(spot.x, spot.z);
    dummy.position.set(spot.x, cy + 0.09, spot.z);
    dummy.rotation.set(0.05, idx * 1.4, -0.04);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    rootCacheBarkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(spot.x, cy + 0.29, spot.z);
    dummy.rotation.set(0.28, idx * 0.9, 0.2);
    dummy.scale.set(1.0, 1.0, 1.0);
    dummy.updateMatrix();
    rootCacheAmberInst.setMatrixAt(idx, dummy.matrix);
    rootCacheAmberInst.setColorAt(idx, new THREE.Color(0xffc966));
  });
  rootCacheBarkInst.computeBoundingSphere();
  rootCacheAmberInst.computeBoundingSphere();
  if (rootCacheAmberInst.instanceColor) rootCacheAmberInst.instanceColor.needsUpdate = true;
  scene.add(rootCacheBarkInst, rootCacheAmberInst);

  // 15b. Outer-Glade Forgotten Moth Silk Cocoons ("Голоса забытых мотыльков")
  const rawCocoonBody = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.008, -0.36),
      new THREE.Vector2(0.085, -0.29),
      new THREE.Vector2(0.195, -0.17),
      new THREE.Vector2(0.245, -0.02),
      new THREE.Vector2(0.232, 0.14),
      new THREE.Vector2(0.155, 0.27),
      new THREE.Vector2(0.068, 0.35),
      new THREE.Vector2(0.014, 0.39),
    ],
    18,
  );
  const cBodyPos = rawCocoonBody.attributes.position;
  for (let i = 0; i < cBodyPos.count; i++) {
    const vx = cBodyPos.getX(i);
    const vy = cBodyPos.getY(i);
    const vz = cBodyPos.getZ(i);
    const rad = Math.hypot(vx, vz);
    if (rad > 0.015) {
      const ang = Math.atan2(vz, vx);
      const wrapRib = 1.0 + Math.sin(vy * 32.0 + ang * 2.0) * 0.045 + Math.cos(ang * 5.0) * 0.02;
      cBodyPos.setXYZ(i, vx * wrapRib, vy, vz * wrapRib);
    }
  }
  rawCocoonBody.computeVertexNormals();

  const rawCocoonCap = new THREE.TorusGeometry(0.064, 0.02, 7, 14);
  const cocoonShellParts: {
    geo: THREE.BufferGeometry;
    pos?: [number, number, number];
    rot?: [number, number, number];
  }[] = [
    { geo: rawCocoonBody },
    { geo: rawCocoonCap, pos: [0, 0.355, 0], rot: [Math.PI / 2, 0, 0] },
  ];
  const cocoonTempGeos: THREE.BufferGeometry[] = [rawCocoonBody, rawCocoonCap];
  const cocoonRadAtY = (y: number): number => {
    const t = THREE.MathUtils.clamp((y + 0.36) / 0.75, 0, 1);
    return Math.sin(t * Math.PI) * 0.242 + 0.022;
  };
  for (let bIdx = 0; bIdx < 3; bIdx++) {
    const dir = bIdx === 1 ? -1 : 1;
    const baseTheta = (bIdx * Math.PI * 2) / 3;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 16; s++) {
      const f = s / 16;
      const py = THREE.MathUtils.lerp(-0.33, 0.34, f);
      const ang = baseTheta + dir * f * Math.PI * 2.35;
      const rr = cocoonRadAtY(py) + 0.011;
      pts.push(new THREE.Vector3(Math.cos(ang) * rr, py, Math.sin(ang) * rr));
    }
    const bandGeo = createTaperedCurveTubeGeo(new THREE.CatmullRomCurve3(pts), 22, 0.018, 0.014, 6);
    cocoonTempGeos.push(bandGeo);
    cocoonShellParts.push({ geo: bandGeo });
  }
  const cocoonShellGeo = trackGeo(bakeAndMergeParts(cocoonShellParts));
  for (let gi = 0; gi < cocoonTempGeos.length; gi++) cocoonTempGeos[gi].dispose();

  const cocoonShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9e8ff,
      emissive: 0x3b659e,
      emissiveIntensity: 0.48,
      normalMap: textures.spiderLegBandNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: textures.spiderChitinRoughness,
      roughness: 0.32,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xdaf6ff),
      iridescence: 0.46,
      iridescenceIOR: 1.33,
      transparent: true,
      opacity: 0.84,
    }),
  );
  applyNocturnalFresnelShader(cocoonShellMat, 0x8ae8ff, 2.15, 0.56, 'moth_cocoon_shell');
  const mothCocoonShellInst = new THREE.InstancedMesh(
    cocoonShellGeo,
    cocoonShellMat,
    MOTH_COCOON_SPOTS.length,
  );
  mothCocoonShellInst.castShadow = !isSoftwareGl;

  // Inner luminous moth chrysalis with folded crescent wings, antennae & astral halo
  const rawChrysalisBody = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, -0.17),
      new THREE.Vector2(0.048, -0.09),
      new THREE.Vector2(0.072, 0.0),
      new THREE.Vector2(0.056, 0.095),
      new THREE.Vector2(0.028, 0.145),
      new THREE.Vector2(0.0, 0.165),
    ],
    8,
  );
  const mothWingShape = new THREE.Shape();
  mothWingShape.moveTo(0, 0.09);
  mothWingShape.quadraticCurveTo(0.11, 0.12, 0.125, 0.01);
  mothWingShape.quadraticCurveTo(0.105, -0.11, 0.025, -0.145);
  mothWingShape.quadraticCurveTo(0.045, -0.03, 0, 0.09);
  const rawChrysalisWing = new THREE.ExtrudeGeometry(mothWingShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  rawChrysalisWing.center();
  const rawChrysalisHalo = new THREE.TorusGeometry(0.135, 0.01, 6, 18);
  const rawAntL = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.016, 0.13, 0.02),
      new THREE.Vector3(-0.055, 0.19, 0.045),
      new THREE.Vector3(-0.085, 0.225, 0.02),
    ]),
    8,
    0.01,
    0.004,
    5,
  );
  const rawAntR = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.016, 0.13, 0.02),
      new THREE.Vector3(0.055, 0.19, 0.045),
      new THREE.Vector3(0.085, 0.225, 0.02),
    ]),
    8,
    0.01,
    0.004,
    5,
  );
  const cocoonCoreGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawChrysalisBody },
      { geo: rawChrysalisWing, pos: [-0.078, -0.01, -0.012], rot: [0.12, 0.42, 0.12] },
      { geo: rawChrysalisWing, pos: [0.078, -0.01, -0.012], rot: [0.12, Math.PI - 0.42, 0.12] },
      { geo: rawChrysalisHalo, rot: [Math.PI / 2 - 0.28, 0.22, 0] },
      { geo: rawAntL },
      { geo: rawAntR },
    ]),
  );
  rawChrysalisBody.dispose();
  rawChrysalisWing.dispose();
  rawChrysalisHalo.dispose();
  rawAntL.dispose();
  rawAntR.dispose();

  const cocoonCoreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0x9cefff,
      emissiveIntensity: 1.5,
      roughness: 0.16,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
  );
  applyNocturnalFresnelShader(cocoonCoreMat, 0xd8fbff, 1.9, 0.62, 'moth_cocoon_core');
  const mothCocoonCoreInst = new THREE.InstancedMesh(
    cocoonCoreGeo,
    cocoonCoreMat,
    MOTH_COCOON_SPOTS.length,
  );

  // Grounded arched birch-twig cradles holding a silk suspension filament above each cocoon
  const rawCradleStem = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, -0.08, 0.04),
      new THREE.Vector3(0.42, 0.36, -0.02),
      new THREE.Vector3(0.3, 0.78, -0.03),
      new THREE.Vector3(0.06, 0.96, 0.0),
      new THREE.Vector3(-0.08, 0.95, 0.02),
    ]),
    16,
    0.056,
    0.018,
    7,
  );
  const rawCradleFork = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.28, 0.74, -0.02),
      new THREE.Vector3(0.36, 0.92, -0.14),
      new THREE.Vector3(0.41, 1.06, -0.2),
    ]),
    8,
    0.028,
    0.008,
    5,
  );
  const rawCradleRoot = createTaperedCurveTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, -0.02, 0.04),
      new THREE.Vector3(0.52, -0.06, 0.18),
      new THREE.Vector3(0.64, -0.1, 0.24),
    ]),
    6,
    0.042,
    0.016,
    5,
  );
  const rawCradleSilk = new THREE.CylinderGeometry(0.011, 0.011, 0.25, 5);
  const cradleGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawCradleStem },
      { geo: rawCradleFork },
      { geo: rawCradleRoot },
      { geo: rawCradleSilk, pos: [0, 0.82, 0] },
    ]),
  );
  rawCradleStem.dispose();
  rawCradleFork.dispose();
  rawCradleRoot.dispose();
  rawCradleSilk.dispose();

  const cradleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x84725d,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: textures.rottingLogRoughness,
      roughness: 0.82,
      metalness: 0.04,
      emissive: 0x16242a,
      emissiveIntensity: 0.22,
    }),
  );
  applyNocturnalFresnelShader(cradleMat, 0x89c4d8, 2.6, 0.28, 'moth_cocoon_cradle');
  const mothCocoonCradleInst = trackInst(
    new THREE.InstancedMesh(cradleGeo, cradleMat, MOTH_COCOON_SPOTS.length),
  );
  mothCocoonCradleInst.castShadow = !isSoftwareGl;
  mothCocoonCradleInst.receiveShadow = true;

  MOTH_COCOON_SPOTS.forEach((spot, idx) => {
    const my = groundHeightAt(spot.x, spot.z);
    dummy.position.set(spot.x, my, spot.z);
    dummy.rotation.set(0, idx * 1.55 + 0.4, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    mothCocoonCradleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(spot.x, my + 0.38, spot.z);
    dummy.rotation.set(0.18, idx * 1.1, 0.08);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    mothCocoonShellInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(spot.x, my + 0.38, spot.z);
    dummy.rotation.set(0, idx * 0.8, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    mothCocoonCoreInst.setMatrixAt(idx, dummy.matrix);
    mothCocoonCoreInst.setColorAt(idx, new THREE.Color(0x9eefff));
  });
  mothCocoonCradleInst.computeBoundingSphere();
  mothCocoonShellInst.computeBoundingSphere();
  mothCocoonCoreInst.computeBoundingSphere();
  if (mothCocoonCoreInst.instanceColor) mothCocoonCoreInst.instanceColor.needsUpdate = true;
  scene.add(mothCocoonCradleInst, mothCocoonShellInst, mothCocoonCoreInst);

  const sharedPersistentObjects = new Set<THREE.Object3D>([
    terrainManager.group,
    anchorDewInst,
    windStreaksInst,
    moonMesh,
    moonHalo,
    moonBeamsGroup,
    starFieldPoints,
    pondWaterMesh,
    pondMistInst,
    pondRipplesInst,
    pondFireflyLight,
  ]);
  const hollowOnlyVisuals = scene.children.filter((obj) => !sharedPersistentObjects.has(obj));

  // 16. Acts II-IV & Sky Realm Vistas (Fields Mill + Kosoy-Otrok, Dark Thicket + Uspokh, Wasp Fortress + Aranea + Khryap-Khryapovna, Sky Storm + Lunar Tear + 5 Zereshek)
  const fieldsGroup = new THREE.Group();
  fieldsGroup.visible = false;
  const thicketGroup = new THREE.Group();
  thicketGroup.visible = false;
  const fortressGroup = new THREE.Group();
  fortressGroup.visible = false;
  const skyGroup = new THREE.Group();
  skyGroup.visible = false;
  const greenhouseGroup = new THREE.Group();
  greenhouseGroup.visible = false;
  const underhiveGroup = new THREE.Group();
  underhiveGroup.visible = false;
  const memoryGroup = new THREE.Group();
  memoryGroup.visible = false;
  const winterGroup = new THREE.Group();
  winterGroup.visible = false;
  scene.add(
    fieldsGroup,
    thicketGroup,
    fortressGroup,
    skyGroup,
    greenhouseGroup,
    underhiveGroup,
    memoryGroup,
    winterGroup,
  );

  // Fields Vista: Old Timber Windmill, Lattice Canvas Sails, Terrain-Hugging Staked Ditch Rim
  const millBaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x73604b,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.rottingLogRoughness,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );
  applyNocturnalFresnelShader(millBaseMat, 0x8bb6db, 2.8, 0.24, 'fields_mill_timber');

  const millStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x484f59,
      map: textures.rockMap,
      normalMap: textures.rockNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: textures.rockRoughness,
      roughness: 0.9,
      metalness: 0.06,
    }),
  );
  const millRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b3532,
      map: textures.pineBarkMap,
      normalMap: textures.pineBarkNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.86,
      metalness: 0.05,
    }),
  );
  const millWindowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe4ad,
      emissive: 0xffb347,
      emissiveIntensity: 1.35,
      roughness: 0.24,
    }),
  );

  // Tapered timber smock-mill body with horizontal girth beams (parented at ground millY)
  const millBodyGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(1.56, 0.65),
        new THREE.Vector2(1.48, 1.55),
        new THREE.Vector2(1.36, 2.55),
        new THREE.Vector2(1.24, 3.35),
        new THREE.Vector2(1.16, 3.68),
        new THREE.Vector2(1.28, 3.78),
        new THREE.Vector2(1.24, 3.92),
      ],
      10,
    ),
  );
  const mbUv = millBodyGeo.attributes.uv;
  for (let i = 0; i < mbUv.count; i++) {
    mbUv.setXY(i, mbUv.getX(i) * 3.0, mbUv.getY(i) * 2.5);
  }
  const millTower = new THREE.Mesh(millBodyGeo, millBaseMat);
  const millY = groundHeightAt(3.4, -17.5, 'fields');
  millTower.position.set(3.4, millY, -17.5);
  millTower.castShadow = !isSoftwareGl;
  millTower.receiveShadow = true;

  // Stepped fieldstone masonry plinth rooted into earth
  const millPlinthGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(1.94, -0.35),
        new THREE.Vector2(1.88, 0.08),
        new THREE.Vector2(1.74, 0.36),
        new THREE.Vector2(1.64, 0.64),
        new THREE.Vector2(1.58, 0.74),
        new THREE.Vector2(1.3, 0.74),
      ],
      10,
    ),
  );
  const mpUv = millPlinthGeo.attributes.uv;
  for (let i = 0; i < mpUv.count; i++) {
    mpUv.setXY(i, mpUv.getX(i) * 3.0, mpUv.getY(i) * 1.6);
  }
  const millPlinth = new THREE.Mesh(millPlinthGeo, millStoneMat);
  millPlinth.receiveShadow = true;
  millTower.add(millPlinth);

  // Conical witch-hat shingled cap + eaves gallery + dormer windshaft housing + tail pole
  const millCapGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(1.44, 3.9),
        new THREE.Vector2(1.48, 4.02),
        new THREE.Vector2(1.22, 4.34),
        new THREE.Vector2(0.84, 4.78),
        new THREE.Vector2(0.42, 5.26),
        new THREE.Vector2(0.11, 5.66),
        new THREE.Vector2(0.0, 5.88),
      ],
      10,
    ),
  );
  const millCapMesh = new THREE.Mesh(millCapGeo, millRoofMat);
  millCapMesh.castShadow = !isSoftwareGl;
  millTower.add(millCapMesh);

  // 8 vertical timber corner ribs + 24 overlapping eaves shingles (2 InstancedMesh)
  const rawStrut = new THREE.BoxGeometry(0.12, 3.15, 0.14);
  const rawBrace = new THREE.BoxGeometry(0.1, 0.75, 0.1);
  const millStrutGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawStrut },
      { geo: rawBrace, pos: [0, 1.38, 0.16], rot: [-0.62, 0, 0] },
    ]),
  );
  rawStrut.dispose();
  rawBrace.dispose();
  const millStrutsInst = trackInst(new THREE.InstancedMesh(millStrutGeo, millRoofMat, 10));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
    const rMid = 1.38;
    dummy.position.set(Math.sin(a) * rMid, 2.25, Math.cos(a) * rMid);
    dummy.rotation.set(0.12, a, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    millStrutsInst.setMatrixAt(i, dummy.matrix);
  }
  millStrutsInst.instanceMatrix.needsUpdate = true;
  millTower.add(millStrutsInst);

  const shingleShape = new THREE.Shape();
  shingleShape.moveTo(-0.22, -0.02);
  shingleShape.lineTo(0.22, -0.02);
  shingleShape.lineTo(0.18, 0.44);
  shingleShape.lineTo(-0.18, 0.44);
  shingleShape.closePath();
  const millShingleGeo = trackGeo(
    new THREE.ExtrudeGeometry(shingleShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 1,
    }),
  );
  const millShinglesInst = trackInst(new THREE.InstancedMesh(millShingleGeo, millRoofMat, 24));
  for (let s = 0; s < 24; s++) {
    const tier = s < 14 ? 0 : 1;
    const count = tier === 0 ? 14 : 10;
    const idxInTier = tier === 0 ? s : s - 14;
    const a = (idxInTier / count) * Math.PI * 2 + tier * 0.25;
    const r = tier === 0 ? 1.4 : 1.04;
    const yy = tier === 0 ? 3.96 : 4.46;
    dummy.position.set(Math.sin(a) * r, yy, Math.cos(a) * r);
    dummy.rotation.set(-0.62, a, 0);
    dummy.scale.setScalar(tier === 0 ? 1.0 : 0.86);
    dummy.updateMatrix();
    millShinglesInst.setMatrixAt(s, dummy.matrix);
  }
  millShinglesInst.instanceMatrix.needsUpdate = true;
  millTower.add(millShinglesInst);

  // Recessed timber doorway + step slab + diagonal brace facing +Z, plus dormer windshaft cradle
  const millDetailsGeo = trackGeo(
    bakeAndMergeParts([
      { geo: new THREE.BoxGeometry(0.98, 1.42, 0.24), pos: [0, 1.25, 1.44] }, // door lintel/jambs
      { geo: new THREE.BoxGeometry(0.74, 1.24, 0.08), pos: [0, 1.22, 1.56] }, // inner plank panel
      { geo: new THREE.BoxGeometry(0.09, 1.24, 0.1), pos: [0, 1.22, 1.59], rot: [0, 0, 0.56] }, // cross brace A
      { geo: new THREE.BoxGeometry(0.09, 1.24, 0.1), pos: [0, 1.22, 1.59], rot: [0, 0, -0.56] }, // cross brace B
      { geo: new THREE.BoxGeometry(1.24, 0.22, 0.6), pos: [0, 0.58, 1.66] }, // stone/timber threshold step
      { geo: new THREE.BoxGeometry(0.76, 0.62, 1.15), pos: [0, 3.9, 1.02] }, // windshaft dormer housing
      { geo: new THREE.BoxGeometry(0.92, 0.16, 1.32), pos: [0, 4.24, 1.02], rot: [0.16, 0, 0] }, // dormer gable roof
      { geo: new THREE.BoxGeometry(0.58, 0.68, 0.18), pos: [-1.18, 2.55, 0.68], rot: [0, -1.04, 0] }, // side window frame
      { geo: new THREE.BoxGeometry(0.58, 0.68, 0.18), pos: [1.18, 2.55, 0.68], rot: [0, 1.04, 0] },
    ]),
  );
  const millDetailsMesh = new THREE.Mesh(millDetailsGeo, millRoofMat);
  millTower.add(millDetailsMesh);

  // Warm lantern window panes & doorway porch lantern + rear wooden tail-pole brace
  const millWindowsGeo = trackGeo(
    bakeAndMergeParts([
      { geo: new THREE.PlaneGeometry(0.38, 0.48), pos: [-1.25, 2.55, 0.72], rot: [0, -1.04, 0] },
      { geo: new THREE.PlaneGeometry(0.38, 0.48), pos: [1.25, 2.55, 0.72], rot: [0, 1.04, 0] },
      { geo: new THREE.OctahedronGeometry(0.12, 0), pos: [0, 2.02, 1.68] },
    ]),
  );
  millTower.add(new THREE.Mesh(millWindowsGeo, millWindowGlowMat));

  const tailPoleGeo = trackGeo(
    createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 4.08, -1.08),
        new THREE.Vector3(0, 2.35, -2.15),
        new THREE.Vector3(0, 0.08, -2.85),
      ]),
      10,
      0.085,
      0.055,
      6,
    ),
  );
  millTower.add(new THREE.Mesh(tailPoleGeo, millBaseMat));
  fieldsGroup.add(millTower);

  // Articulated Dutch Windmill Rotor: central iron-brass windshaft cone + 4 lattice whips & curved canvas sails
  const windmillBlades = new THREE.Group();
  windmillBlades.position.set(3.4, millY + 3.9, -15.95);
  const sailHubMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f353d,
      roughnessMap: textures.mowerMetalRoughness,
      roughness: 0.48,
      metalness: 0.64,
    }),
  );
  const sailWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c4430,
      map: textures.rottingLogMap,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );
  const sailMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdfebf7,
      emissive: 0x3b638f,
      emissiveIntensity: 0.24,
      normalMap: textures.spiderLegBandNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.68,
      sheen: 0.6,
      sheenColor: new THREE.Color(0xd5ebff),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    }),
  );
  const hubGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.24, -0.22),
        new THREE.Vector2(0.28, -0.02),
        new THREE.Vector2(0.22, 0.14),
        new THREE.Vector2(0.11, 0.28),
        new THREE.Vector2(0.0, 0.34),
      ],
      12,
    ),
  );
  hubGeo.rotateX(Math.PI / 2);
  windmillBlades.add(new THREE.Mesh(hubGeo, sailHubMat));

  // Single wooden lattice whip frame (radial spar + 7 asymmetric cross battens) baked cleanly
  const whipParts: {
    geo: THREE.BufferGeometry;
    pos?: [number, number, number];
    rot?: [number, number, number];
  }[] = [{ geo: new THREE.BoxGeometry(0.1, 2.9, 0.09), pos: [0, 1.45, 0] }];
  const whipTemp: THREE.BufferGeometry[] = [whipParts[0].geo];
  for (let r = 0; r < 7; r++) {
    const ry = 0.72 + r * 0.34;
    const rungGeo = new THREE.BoxGeometry(0.68, 0.045, 0.04);
    whipTemp.push(rungGeo);
    whipParts.push({ geo: rungGeo, pos: [0.24, ry, -0.015], rot: [0.18, 0, 0] });
  }
  const outerRimBar = new THREE.BoxGeometry(0.042, 2.08, 0.04);
  whipTemp.push(outerRimBar);
  whipParts.push({ geo: outerRimBar, pos: [0.56, 1.74, -0.04] });
  const whipGeo = trackGeo(bakeAndMergeParts(whipParts));
  for (let wi = 0; wi < whipTemp.length; wi++) whipTemp[wi].dispose();

  // Slightly concave billowed canvas sail membrane pitched to catch night wind
  const sailCanvasGeo = trackGeo(new THREE.PlaneGeometry(0.54, 2.04, 4, 8));
  const scPos = sailCanvasGeo.attributes.position;
  for (let i = 0; i < scPos.count; i++) {
    const sx = scPos.getX(i);
    const sy = scPos.getY(i);
    const u = (sx + 0.27) / 0.54;
    const belly = Math.sin(u * Math.PI) * 0.085;
    const twistZ = -u * 0.12 - (sy + 1.02) * 0.025;
    scPos.setXYZ(i, sx + 0.29, sy + 1.74, twistZ - belly);
  }
  sailCanvasGeo.computeVertexNormals();

  for (let b = 0; b < 4; b++) {
    const armGroup = new THREE.Group();
    armGroup.rotation.z = (b * Math.PI) / 2;
    const whipMesh = new THREE.Mesh(whipGeo, sailWoodMat);
    whipMesh.castShadow = !isSoftwareGl;
    const sailMesh = new THREE.Mesh(sailCanvasGeo, sailMat);
    armGroup.add(whipMesh, sailMesh);
    windmillBlades.add(armGroup);
  }
  fieldsGroup.add(windmillBlades);

  // Ditch Rim + Terrain-Hugging Muddy Bank + Standing Water Puddle + 18 Shoring Stakes
  const ditchCenterY = groundHeightAt(FIELD_DITCH_POS.x, FIELD_DITCH_POS.z, 'fields');
  const ditchRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x353c3f,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.rottingLogRoughness,
      roughness: 0.9,
      emissive: 0x162430,
      emissiveIntensity: 0.24,
    }),
  );
  const ditchBankGeo = trackGeo(new THREE.TorusGeometry(2.62, 0.34, 10, 36));
  ditchBankGeo.rotateX(Math.PI / 2);
  const dbPos = ditchBankGeo.attributes.position;
  for (let i = 0; i < dbPos.count; i++) {
    const vx = dbPos.getX(i);
    const vy = dbPos.getY(i);
    const vz = dbPos.getZ(i);
    const a = Math.atan2(vz, vx);
    const localGroundDelta =
      groundHeightAt(FIELD_DITCH_POS.x + vx, FIELD_DITCH_POS.z + vz, 'fields') - ditchCenterY;
    const clod = Math.sin(a * 9.0) * 0.08 + Math.cos(a * 17.0) * 0.04;
    dbPos.setXYZ(i, vx * (1 + clod * 0.22), vy * 0.65 + localGroundDelta + clod * 0.25, vz * (1 + clod * 0.22));
  }
  ditchBankGeo.computeVertexNormals();
  const ditchRim = new THREE.Mesh(ditchBankGeo, ditchRimMat);
  ditchRim.position.set(FIELD_DITCH_POS.x, ditchCenterY + 0.06, FIELD_DITCH_POS.z);
  ditchRim.receiveShadow = true;

  // Terrain-conforming glossy rainwater puddle coating the ditch basin floor without clipping
  const ditchPuddleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1d28,
      emissive: 0x103247,
      emissiveIntensity: 0.44,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.08,
      metalness: 0.16,
      clearcoat: 0.96,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const ditchPuddleGeo = trackGeo(new THREE.RingGeometry(0.01, 2.46, 32, 6));
  ditchPuddleGeo.rotateX(-Math.PI / 2);
  const dpPos = ditchPuddleGeo.attributes.position;
  for (let i = 0; i < dpPos.count; i++) {
    const vx = dpPos.getX(i);
    const vz = dpPos.getZ(i);
    const r = Math.hypot(vx, vz);
    const localGround =
      groundHeightAt(FIELD_DITCH_POS.x + vx, FIELD_DITCH_POS.z + vz, 'fields') - ditchCenterY - 0.06;
    const edgeTuck = r > 2.12 ? (r - 2.12) * -0.42 : 0;
    dpPos.setY(i, localGround + 0.095 + edgeTuck);
  }
  ditchPuddleGeo.computeVertexNormals();
  const ditchPuddle = new THREE.Mesh(ditchPuddleGeo, ditchPuddleMat);
  ditchRim.add(ditchPuddle);

  // 18 slanted timber shoring stakes lining the embankment
  const stakeGeo = trackGeo(
    createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.35, 0),
        new THREE.Vector3(0.02, 0.12, 0.01),
        new THREE.Vector3(-0.01, 0.48, 0.02),
      ]),
      6,
      0.068,
      0.036,
      6,
    ),
  );
  const ditchStakesInst = trackInst(new THREE.InstancedMesh(stakeGeo, millRoofMat, 18));
  for (let si = 0; si < 18; si++) {
    const a = (si / 18) * Math.PI * 2;
    const rad = 2.48 + (si % 3 - 1) * 0.12;
    const sx = Math.cos(a) * rad;
    const sz = Math.sin(a) * rad;
    const sy =
      groundHeightAt(FIELD_DITCH_POS.x + sx, FIELD_DITCH_POS.z + sz, 'fields') - ditchCenterY;
    dummy.position.set(sx, sy + 0.02, sz);
    dummy.rotation.set(Math.sin(a) * 0.24, -a, -Math.cos(a) * 0.24);
    const sc = 0.82 + (si % 4) * 0.14;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    ditchStakesInst.setMatrixAt(si, dummy.matrix);
  }
  ditchStakesInst.instanceMatrix.needsUpdate = true;
  ditchRim.add(ditchStakesInst);
  fieldsGroup.add(ditchRim);

  // Verzil Giant Boot Shadow markers (2 looming dark ovals)
  const bootShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x050912,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  const bootShadowDiscs: THREE.Mesh[] = [
    new THREE.Mesh(trackGeo(new THREE.CircleGeometry(2.1, 20)), bootShadowMat),
    new THREE.Mesh(trackGeo(new THREE.CircleGeometry(2.1, 20)), bootShadowMat),
  ];
  bootShadowDiscs.forEach((disc, bi) => {
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(-4 + bi * 8, 0.18, -5.5);
    fieldsGroup.add(disc);
  });

  // 2 Towering Bipedal Verzil Giants (Двуногие верзилы — скульптурные подкованные сапоги, складчатый плащ, кованый фонарь-клетка)
  const verzilBootMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x261c17,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.mowerMetalRoughness,
      roughness: 0.72,
      metalness: 0.1,
    }),
  );
  applyNocturnalFresnelShader(verzilBootMat, 0x6286b0, 2.7, 0.34, 'verzil_boot');

  const verzilBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc89a4a,
      normalMap: textures.mowerMetalNormal,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughness: 0.34,
      metalness: 0.76,
    }),
  );

  const verzilCoatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x162436,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.84,
      metalness: 0.05,
      emissive: 0x0b1628,
      emissiveIntensity: 0.32,
      side: THREE.DoubleSide,
    }),
  );
  applyNocturnalFresnelShader(verzilCoatMat, 0x6ea8dc, 2.4, 0.42, 'verzil_coat');

  const verzilIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c333d,
      map: textures.mowerMetalMap,
      normalMap: textures.mowerMetalNormal,
      roughnessMap: textures.mowerMetalRoughness,
      roughness: 0.46,
      metalness: 0.78,
    }),
  );
  applyNocturnalFresnelShader(verzilIronMat, 0x82a8cf, 2.5, 0.34, 'verzil_iron');

  const verzilGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffd894,
      emissive: 0xd97c1e,
      emissiveIntensity: 0.46,
      transparent: true,
      opacity: 0.5,
      roughness: 0.16,
      clearcoat: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  // Sculpted lugged boot sole (ExtrudeGeometry contoured footprint + sole tread cleats)
  const bootSoleShape = new THREE.Shape();
  bootSoleShape.moveTo(-0.46, -0.78);
  bootSoleShape.quadraticCurveTo(-0.52, -0.22, -0.44, 0.14);
  bootSoleShape.quadraticCurveTo(-0.62, 0.58, -0.5, 0.96);
  bootSoleShape.quadraticCurveTo(0, 1.24, 0.5, 0.96);
  bootSoleShape.quadraticCurveTo(0.62, 0.58, 0.44, 0.14);
  bootSoleShape.quadraticCurveTo(0.52, -0.22, 0.46, -0.78);
  bootSoleShape.quadraticCurveTo(0, -0.92, -0.46, -0.78);
  const rawSoleExtrude = new THREE.ExtrudeGeometry(bootSoleShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.055,
    bevelSegments: 2,
    curveSegments: 10,
  });
  rawSoleExtrude.rotateX(Math.PI / 2);
  const rawHeelBlock = new THREE.BoxGeometry(0.92, 0.24, 0.62);
  const rawTreadCleat = new THREE.BoxGeometry(0.98, 0.1, 0.14);
  const verzilSoleGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawSoleExtrude, pos: [0, 0.32, 0.18] },
      { geo: rawHeelBlock, pos: [0, 0.14, -0.34] },
      { geo: rawTreadCleat, pos: [0, 0.08, 0.35] },
      { geo: rawTreadCleat, pos: [0, 0.08, 0.68] },
      { geo: rawTreadCleat, pos: [0, 0.08, 0.98] },
    ]),
  );
  rawSoleExtrude.dispose();
  rawHeelBlock.dispose();
  rawTreadCleat.dispose();

  // Sculpted creased leather boot shaft + rounded toe-cap + ankle straps
  const bootLathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.57, 0.35),
    new THREE.Vector2(0.47, 0.85),
    new THREE.Vector2(0.44, 1.25),
    new THREE.Vector2(0.49, 1.52),
    new THREE.Vector2(0.44, 1.82),
    new THREE.Vector2(0.5, 2.25),
    new THREE.Vector2(0.54, 3.2),
    new THREE.Vector2(0.56, 4.35),
    new THREE.Vector2(0.62, 4.78),
    new THREE.Vector2(0.64, 5.1),
    new THREE.Vector2(0.5, 5.14),
  ];
  const rawBootShaft = new THREE.LatheGeometry(bootLathePts, 16);
  const shaftPos = rawBootShaft.attributes.position;
  for (let i = 0; i < shaftPos.count; i++) {
    const sy = shaftPos.getY(i);
    const sx = shaftPos.getX(i);
    const sz = shaftPos.getZ(i);
    const ang = Math.atan2(sz, sx);
    const crease = sy > 0.7 && sy < 2.2 ? Math.sin(sy * 11.5 + Math.cos(ang * 2) * 0.8) * 0.028 : 0;
    const scaleR = 1 + crease;
    shaftPos.setXYZ(i, sx * scaleR, sy, sz * scaleR);
  }
  rawBootShaft.computeVertexNormals();
  const rawToeDome = new THREE.SphereGeometry(0.54, 14, 10);
  const rawStrapRing = new THREE.TorusGeometry(0.53, 0.055, 6, 16);
  const verzilLegGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawBootShaft, pos: [0, 0.24, 0] },
      { geo: rawToeDome, pos: [0, 0.44, 0.62], scale: [0.96, 0.68, 1.18] },
      { geo: rawStrapRing, pos: [0, 1.38, 0.02], rot: [Math.PI / 2, 0, 0] },
      { geo: rawStrapRing, pos: [0, 4.48, 0], rot: [Math.PI / 2, 0, 0], scale: [1.08, 1.08, 1.08] },
    ]),
  );
  rawBootShaft.dispose();
  rawToeDome.dispose();
  rawStrapRing.dispose();

  // Instanced brass hobnails & lace-studs per boot
  const verzilStudGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.075, 0.075, 6));
  const bootStudLocalTransforms: { pos: [number, number, number]; rot: [number, number, number] }[] = [];
  for (let s = 0; s < 10; s++) {
    const ang = (s / 10) * Math.PI * 2;
    bootStudLocalTransforms.push({
      pos: [Math.cos(ang) * 0.52, 0.22, 0.24 + Math.sin(ang) * 0.88],
      rot: [Math.sin(ang) * 1.1, 0, -Math.cos(ang) * 1.1],
    });
  }
  for (let e = 0; e < 8; e++) {
    const side = e % 2 === 0 ? -1 : 1;
    const row = Math.floor(e / 2);
    bootStudLocalTransforms.push({
      pos: [side * 0.16, 1.1 + row * 0.78, 0.48],
      rot: [Math.PI * 0.46, 0, -side * 0.24],
    });
  }

  // Sculpted fluted greatcoat + rain capelet + upturned collar + watchman brimmed hat
  const coatLathePts: THREE.Vector2[] = [
    new THREE.Vector2(2.12, -2.35),
    new THREE.Vector2(1.94, -1.35),
    new THREE.Vector2(1.68, -0.25),
    new THREE.Vector2(1.46, 0.85),
    new THREE.Vector2(1.38, 1.65),
    new THREE.Vector2(1.52, 2.2),
    new THREE.Vector2(1.06, 2.48),
  ];
  const rawGreatcoat = new THREE.LatheGeometry(coatLathePts, 24);
  const cPos = rawGreatcoat.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const cx = cPos.getX(i);
    const cy = cPos.getY(i);
    const cz = cPos.getZ(i);
    const ang = Math.atan2(cz, cx);
    const hemT = THREE.MathUtils.clamp((-cy + 2.4) / 4.8, 0, 1);
    const pleat = Math.sin(ang * 9 + cy * 0.65) * 0.14 * hemT + Math.cos(ang * 5) * 0.08 * hemT;
    const tatterY = cy < -1.95 ? Math.sin(ang * 7 + 0.5) * 0.22 : 0;
    const radScale = 1 + pleat * 0.28;
    cPos.setXYZ(i, cx * radScale, cy + tatterY, cz * radScale);
  }
  rawGreatcoat.computeVertexNormals();

  const capeLathePts: THREE.Vector2[] = [
    new THREE.Vector2(1.88, 1.25),
    new THREE.Vector2(1.74, 1.75),
    new THREE.Vector2(1.42, 2.25),
    new THREE.Vector2(0.88, 2.46),
  ];
  const rawCapelet = new THREE.LatheGeometry(capeLathePts, 20);
  const capePos = rawCapelet.attributes.position;
  for (let i = 0; i < capePos.count; i++) {
    const cx = capePos.getX(i);
    const cy = capePos.getY(i);
    const cz = capePos.getZ(i);
    const ang = Math.atan2(cz, cx);
    const wave = Math.sin(ang * 8) * 0.065 * THREE.MathUtils.clamp((2.46 - cy) / 1.2, 0, 1);
    capePos.setXYZ(i, cx * (1 + wave), cy - Math.abs(Math.sin(ang * 4)) * 0.12, cz * (1 + wave));
  }
  rawCapelet.computeVertexNormals();

  const rawCollar = new THREE.CylinderGeometry(0.82, 0.72, 0.76, 16, 1, true);
  const rawHatCrown = new THREE.CylinderGeometry(0.46, 0.58, 0.75, 14);
  const rawHatBrim = new THREE.CylinderGeometry(1.18, 1.24, 0.09, 18);
  const verzilCoatGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawGreatcoat, pos: [0, 0, 0] },
      { geo: rawCapelet, pos: [0, 0.08, 0] },
      { geo: rawCollar, pos: [0, 2.68, -0.04], rot: [0.14, 0, 0] },
      { geo: rawHatCrown, pos: [0, 3.22, 0.05], rot: [0.16, 0, 0] },
      { geo: rawHatBrim, pos: [0, 2.94, 0.08], rot: [0.18, 0, 0] },
    ]),
  );
  rawGreatcoat.dispose();
  rawCapelet.dispose();
  rawCollar.dispose();
  rawHatCrown.dispose();
  rawHatBrim.dispose();

  const rawBaldric = new THREE.TorusGeometry(1.48, 0.12, 8, 22);
  const verzilBaldricGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawBaldric, pos: [0, 1.25, 0], rot: [Math.PI * 0.44, 0.35, 0], scale: [1.0, 1.0, 0.85] },
      { geo: rawBaldric, pos: [0, 0.25, 0], rot: [Math.PI / 2, 0, 0], scale: [1.05, 1.05, 1.0] },
    ]),
  );
  rawBaldric.dispose();

  // Instanced brass buttons & capelet rivets on torso
  const coatRivetTransforms: [number, number, number][] = [];
  for (let b = 0; b < 6; b++) {
    coatRivetTransforms.push([-0.14, 1.95 - b * 0.56, 1.38 + b * 0.06]);
    coatRivetTransforms.push([0.14, 1.95 - b * 0.56, 1.38 + b * 0.06]);
  }
  for (let s = 0; s < 4; s++) {
    const side = s < 2 ? -1 : 1;
    coatRivetTransforms.push([side * (1.28 + (s % 2) * 0.28), 2.18 - (s % 2) * 0.34, 0.55]);
  }

  // Sculpted cuffed coat sleeve + gloved watchman hand
  const armPts: THREE.Vector2[] = [
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.3, -1.6),
    new THREE.Vector2(0.26, -3.2),
    new THREE.Vector2(0.34, -4.15),
    new THREE.Vector2(0.36, -4.45),
    new THREE.Vector2(0.24, -4.5),
  ];
  const rawArmSleeve = new THREE.LatheGeometry(armPts, 12);
  const verzilArmGeo = trackGeo(rawArmSleeve);

  const rawPalm = new THREE.BoxGeometry(0.34, 0.36, 0.44);
  const rawThumb = new THREE.CapsuleGeometry(0.08, 0.22, 4, 6);
  const rawFinger = new THREE.CapsuleGeometry(0.075, 0.26, 4, 6);
  const verzilHandGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawPalm, pos: [0, -4.68, 0.06] },
      { geo: rawThumb, pos: [-0.18, -4.72, 0.22], rot: [0.8, 0, -0.45] },
      { geo: rawFinger, pos: [0.06, -4.86, 0.14], rot: [1.15, 0, 0] },
      { geo: rawFinger, pos: [-0.06, -4.86, 0.14], rot: [1.15, 0, 0] },
    ]),
  );
  rawPalm.dispose();
  rawThumb.dispose();
  rawFinger.dispose();

  // Forged Octagonal Cage-Lantern (CatmullRomCurve3 bail + iron cage + glowing flame core)
  const bailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, -0.42, 0),
    new THREE.Vector3(-0.34, -0.05, 0),
    new THREE.Vector3(0, 0.12, 0),
    new THREE.Vector3(0.34, -0.05, 0),
    new THREE.Vector3(0.42, -0.42, 0),
  ]);
  const rawLanternBail = new THREE.TubeGeometry(bailCurve, 14, 0.042, 7, false);
  const capLathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.56, -0.46),
    new THREE.Vector2(0.48, -0.34),
    new THREE.Vector2(0.28, -0.18),
    new THREE.Vector2(0.18, -0.06),
    new THREE.Vector2(0.22, 0.02),
    new THREE.Vector2(0.02, 0.08),
  ];
  const rawLanternCap = new THREE.LatheGeometry(capLathePts, 8);
  const baseLathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.02, -1.56),
    new THREE.Vector2(0.36, -1.52),
    new THREE.Vector2(0.46, -1.42),
    new THREE.Vector2(0.4, -1.32),
  ];
  const rawLanternBase = new THREE.LatheGeometry(baseLathePts, 8);
  const rawCageBar = new THREE.CylinderGeometry(0.032, 0.032, 0.94, 6);
  const rawCageBand = new THREE.TorusGeometry(0.45, 0.028, 6, 8);
  const lanternParts: BakePart[] = [
    { geo: rawLanternBail, pos: [0, 0, 0] },
    { geo: rawLanternCap, pos: [0, 0, 0] },
    { geo: rawLanternBase, pos: [0, 0, 0] },
    { geo: rawCageBand, pos: [0, -0.9, 0], rot: [Math.PI / 2, 0, 0] },
  ];
  for (let cb = 0; cb < 4; cb++) {
    const ang = (cb / 4) * Math.PI * 2 + Math.PI / 4;
    lanternParts.push({
      geo: rawCageBar,
      pos: [Math.cos(ang) * 0.44, -0.9, Math.sin(ang) * 0.44],
    });
  }
  const verzilLanternCageGeo = trackGeo(bakeAndMergeParts(lanternParts));
  rawLanternBail.dispose();
  rawLanternCap.dispose();
  rawLanternBase.dispose();
  rawCageBar.dispose();
  rawCageBand.dispose();

  const verzilLanternGlassGeo = trackGeo(new THREE.CylinderGeometry(0.41, 0.34, 0.86, 8));
  const flamePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.26),
    new THREE.Vector2(0.18, -0.14),
    new THREE.Vector2(0.22, 0.02),
    new THREE.Vector2(0.12, 0.22),
    new THREE.Vector2(0.0, 0.36),
  ];
  const verzilFlameGeo = trackGeo(new THREE.LatheGeometry(flamePts, 10));

  const verzilGiants: VerzilGiantRig[] = [-4, 4].map((vx, gi) => {
    const gRoot = new THREE.Group();
    gRoot.position.set(vx, groundHeightAt(vx, -5.5, 'fields'), -5.5);

    const buildGiantBoot = (xOffset: number): THREE.Group => {
      const boot = new THREE.Group();
      boot.position.set(xOffset, 0.2, 0);
      const sole = new THREE.Mesh(verzilSoleGeo, verzilBootMat);
      const shin = new THREE.Mesh(verzilLegGeo, verzilBootMat);
      const studs = trackInst(
        new THREE.InstancedMesh(verzilStudGeo, verzilBrassMat, bootStudLocalTransforms.length),
      );
      bootStudLocalTransforms.forEach((st, idx) => {
        dummy.position.set(st.pos[0], st.pos[1], st.pos[2]);
        dummy.rotation.set(st.rot[0], st.rot[1], st.rot[2]);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        studs.setMatrixAt(idx, dummy.matrix);
      });
      studs.computeBoundingSphere();
      boot.add(sole, shin, studs);
      return boot;
    };

    const bootL = buildGiantBoot(-0.85);
    const bootR = buildGiantBoot(0.85);
    gRoot.add(bootL, bootR);

    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 6.9, 0);
    const coat = new THREE.Mesh(verzilCoatGeo, verzilCoatMat);
    const baldric = new THREE.Mesh(verzilBaldricGeo, verzilBootMat);
    const coatRivets = trackInst(
      new THREE.InstancedMesh(verzilStudGeo, verzilBrassMat, coatRivetTransforms.length),
    );
    coatRivetTransforms.forEach((rp, idx) => {
      dummy.position.set(rp[0], rp[1], rp[2]);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.setScalar(1.35);
      dummy.updateMatrix();
      coatRivets.setMatrixAt(idx, dummy.matrix);
    });
    coatRivets.computeBoundingSphere();
    torsoGroup.add(coat, baldric, coatRivets);
    gRoot.add(torsoGroup);

    const armL = new THREE.Group();
    armL.position.set(-1.55, 8.6, 0);
    armL.add(new THREE.Mesh(verzilArmGeo, verzilCoatMat), new THREE.Mesh(verzilHandGeo, verzilBootMat));
    gRoot.add(armL);

    const armR = new THREE.Group();
    armR.position.set(1.55, 8.6, 0);
    armR.add(new THREE.Mesh(verzilArmGeo, verzilCoatMat), new THREE.Mesh(verzilHandGeo, verzilBootMat));

    const lanternMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d1,
        emissive: 0xffa834,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
    );
    applyNocturnalFresnelShader(lanternMat, 0xffe49c, 1.8, 0.62, `verzil_flame_${gi}`);

    const lanternPivot = new THREE.Group();
    lanternPivot.position.set(0, -4.82, 0.24);
    const lanternCage = new THREE.Mesh(verzilLanternCageGeo, verzilIronMat);
    const lanternGlass = new THREE.Mesh(verzilLanternGlassGeo, verzilGlassMat);
    lanternGlass.position.set(0, -0.9, 0);
    const lanternFlame = new THREE.Mesh(verzilFlameGeo, lanternMat);
    lanternFlame.position.set(0, -0.92, 0);
    lanternPivot.add(lanternCage, lanternGlass, lanternFlame);
    armR.add(lanternPivot);
    gRoot.add(armR);

    fieldsGroup.add(gRoot);
    return {
      root: gRoot,
      torsoGroup,
      bootL,
      bootR,
      armL,
      armR,
      lanternPivot,
      lanternMat,
    };
  });

  // 4 Field Shards
  const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.28, 0));
  const shardMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2f0ff,
      emissive: 0x5cc4ff,
      emissiveIntensity: 1.25,
      roughness: 0.14,
      clearcoat: 1.0,
    }),
  );
  const fieldShardSpots = [
    { x: -6.5, z: -9.5 },
    { x: 3.4, z: -15.2 },
    { x: 11.2, z: -2.0 },
    { x: -9.5, z: 3.8 },
  ];
  const fieldShardMeshes: THREE.Mesh[] = fieldShardSpots.map((sp) => {
    const m = new THREE.Mesh(shardGeo, shardMat);
    m.position.set(sp.x, groundHeightAt(sp.x, sp.z, 'fields') + 0.68, sp.z);
    fieldsGroup.add(m);
    return m;
  });

  // Non-Lethal Mower Boss: AAA Clockwork-Folklore Reaper "Kosoy-Otrok"
  const mowerRoot = new THREE.Group();
  const chassisTilt = new THREE.Group();
  mowerRoot.add(chassisTilt);

  const mowerBodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x6f2d22,
      map: textures.mowerMetalMap,
      normalMap: textures.mowerMetalNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: textures.mowerMetalRoughness,
      roughness: 0.46,
      metalness: 0.62,
      clearcoat: 0.55,
      clearcoatRoughness: 0.28,
    }),
  );
  applyNocturnalFresnelShader(mowerBodyMat, 0x8bb6ff, 2.8, 0.34, 'mower_body_fresnel');

  const mowerIronMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x262b33,
      map: textures.mowerMetalMap,
      normalMap: textures.mowerMetalNormal,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: textures.mowerMetalRoughness,
      roughness: 0.52,
      metalness: 0.78,
      clearcoat: 0.32,
    }),
  );
  applyNocturnalFresnelShader(mowerIronMat, 0x99c6ff, 2.6, 0.38, 'mower_iron_fresnel');

  const mowerBrassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc99642,
      normalMap: textures.mowerMetalNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: textures.mowerMetalRoughness,
      roughness: 0.28,
      metalness: 0.86,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    }),
  );
  applyNocturnalFresnelShader(mowerBrassMat, 0xffdf99, 2.5, 0.32, 'mower_brass_fresnel');

  const mowerSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9e6f4,
      emissive: 0x2b4d78,
      emissiveIntensity: 0.32,
      roughness: 0.16,
      metalness: 0.9,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
  );
  applyNocturnalFresnelShader(mowerSteelMat, 0xc7e7ff, 2.2, 0.45, 'mower_steel_fresnel');

  // Sculpted beveled armored deck hull (ExtrudeGeometry)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.74, -0.88);
  hullShape.lineTo(0.74, -0.88);
  hullShape.quadraticCurveTo(0.84, -0.22, 0.72, 0.45);
  hullShape.quadraticCurveTo(0.58, 0.88, 0.28, 0.98);
  hullShape.lineTo(-0.28, 0.98);
  hullShape.quadraticCurveTo(-0.58, 0.88, -0.72, 0.45);
  hullShape.quadraticCurveTo(-0.84, -0.22, -0.74, -0.88);
  hullShape.closePath();
  const hullGeo = trackGeo(
    new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.065,
      bevelSegments: 3,
      curveSegments: 16,
    }),
  );
  hullGeo.rotateX(-Math.PI / 2);
  hullGeo.translate(0, 0.25, 0);
  const mowerDeck = new THREE.Mesh(hullGeo, mowerBodyMat);
  mowerDeck.castShadow = !isSoftwareGl;
  mowerDeck.receiveShadow = !isSoftwareGl;
  chassisTilt.add(mowerDeck);

  // Dorsal spine armor ridge + twin swept side wheel fenders
  const spineShape = new THREE.Shape();
  spineShape.moveTo(-0.22, -0.78);
  spineShape.lineTo(0.22, -0.78);
  spineShape.quadraticCurveTo(0.28, 0.15, 0.14, 0.86);
  spineShape.lineTo(-0.14, 0.86);
  spineShape.quadraticCurveTo(-0.28, 0.15, -0.22, -0.78);
  spineShape.closePath();
  const spineGeo = trackGeo(
    new THREE.ExtrudeGeometry(spineShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2,
    }),
  );
  spineGeo.rotateX(-Math.PI / 2);
  spineGeo.translate(0, 0.54, 0);
  chassisTilt.add(new THREE.Mesh(spineGeo, mowerIronMat));

  const fenderCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.26, -0.86),
    new THREE.Vector3(-0.88, 0.48, -0.35),
    new THREE.Vector3(-0.88, 0.48, 0.35),
    new THREE.Vector3(-0.74, 0.24, 0.88),
  ]);
  const fenderCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.78, 0.26, -0.86),
    new THREE.Vector3(0.88, 0.48, -0.35),
    new THREE.Vector3(0.88, 0.48, 0.35),
    new THREE.Vector3(0.74, 0.24, 0.88),
  ]);
  const fenderGeoL = trackGeo(createTaperedCurveTubeGeo(fenderCurveL, 14, 0.055, 0.04, 8));
  const fenderGeoR = trackGeo(createTaperedCurveTubeGeo(fenderCurveR, 14, 0.055, 0.04, 8));
  chassisTilt.add(new THREE.Mesh(fenderGeoL, mowerBrassMat), new THREE.Mesh(fenderGeoR, mowerBrassMat));

  // Turned LatheGeometry Ribbed Brass Clockwork Boiler + Twin Swept Exhaust Pipes
  const boilerProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.56, 0),
    new THREE.Vector2(0.58, 0.07),
    new THREE.Vector2(0.48, 0.13),
    new THREE.Vector2(0.54, 0.18),
    new THREE.Vector2(0.44, 0.24),
    new THREE.Vector2(0.49, 0.29),
    new THREE.Vector2(0.38, 0.38),
    new THREE.Vector2(0.22, 0.46),
    new THREE.Vector2(0.06, 0.51),
    new THREE.Vector2(0.0, 0.52),
  ];
  const boilerGeo = trackGeo(new THREE.LatheGeometry(boilerProfile, 22));
  const mowerCowl = new THREE.Mesh(boilerGeo, mowerBrassMat);
  mowerCowl.position.set(0, 0.62, 0.04);
  chassisTilt.add(mowerCowl);

  for (const s of [-1, 1] as const) {
    const exhaustCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.32, 0.78, -0.05),
      new THREE.Vector3(s * 0.52, 0.88, -0.45),
      new THREE.Vector3(s * 0.54, 0.96, -0.78),
      new THREE.Vector3(s * 0.58, 1.08, -0.96),
    ]);
    const exhaustGeo = trackGeo(createTaperedCurveTubeGeo(exhaustCurve, 12, 0.062, 0.042, 8));
    chassisTilt.add(new THREE.Mesh(exhaustGeo, mowerIronMat));
    const tipRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.046, 0.012, 6, 14)), mowerBrassMat);
    tipRing.position.set(s * 0.58, 1.08, -0.96);
    tipRing.rotation.x = 0.55;
    chassisTilt.add(tipRing);
  }

  // Twin Swept Curved Iron Handlebars + Turned Lathe Wooden/Brass Crossbar Grip
  for (const s of [-1, 1] as const) {
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.42, 0.44, -0.82),
      new THREE.Vector3(s * 0.48, 0.96, -1.16),
      new THREE.Vector3(s * 0.52, 1.54, -1.36),
      new THREE.Vector3(s * 0.48, 1.88, -1.48),
    ]);
    const handleRailGeo = trackGeo(createTaperedCurveTubeGeo(handleCurve, 14, 0.042, 0.032, 8));
    chassisTilt.add(new THREE.Mesh(handleRailGeo, mowerIronMat));
  }
  const gripProfile = [
    new THREE.Vector2(0.001, -0.58),
    new THREE.Vector2(0.055, -0.54),
    new THREE.Vector2(0.042, -0.46),
    new THREE.Vector2(0.048, -0.18),
    new THREE.Vector2(0.056, 0),
    new THREE.Vector2(0.048, 0.18),
    new THREE.Vector2(0.042, 0.46),
    new THREE.Vector2(0.055, 0.54),
    new THREE.Vector2(0.001, 0.58),
  ];
  const crossbarGeo = trackGeo(new THREE.LatheGeometry(gripProfile, 14));
  crossbarGeo.rotateZ(Math.PI / 2);
  const handleCrossbar = new THREE.Mesh(crossbarGeo, mowerBrassMat);
  handleCrossbar.position.set(0, 1.88, -1.48);
  chassisTilt.add(handleCrossbar);

  // Micro-Detail InstancedMesh (1 draw-call): 52 Dome-Head Brass Rivets along Armor Seams & Boiler
  const rivetGeo = trackGeo(new THREE.SphereGeometry(0.026, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55));
  const rivetSpots: [number, number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const t = -0.78 + (i / 9) * 1.58;
    const w = 0.66 - Math.max(0, t - 0.25) * 0.45;
    rivetSpots.push([-w, 0.54, t], [w, 0.54, t]);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rivetSpots.push([Math.cos(a) * 0.52, 0.72, 0.04 + Math.sin(a) * 0.52]);
  }
  for (let i = 0; i < 10; i++) {
    const t = -0.68 + (i / 9) * 1.38;
    rivetSpots.push([-0.16, 0.68, t], [0.16, 0.68, t]);
  }
  const mowerRivetsInst = new THREE.InstancedMesh(rivetGeo, mowerBrassMat, rivetSpots.length);
  rivetSpots.forEach(([rx, ry, rz], idx) => {
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mowerRivetsInst.setMatrixAt(idx, dummy.matrix);
  });
  mowerRivetsInst.computeBoundingSphere();
  chassisTilt.add(mowerRivetsInst);
  disposableInstancedMeshes.push(mowerRivetsInst);

  // 4 Sculpted Cast-Iron Lugged Wheels (Lathe Rim + Hubcap + 6 Brass Spokes + Traction Lugs)
  const rimParts: THREE.BufferGeometry[] = [];
  const wheelProfile = [
    new THREE.Vector2(0.18, -0.075),
    new THREE.Vector2(0.285, -0.075),
    new THREE.Vector2(0.295, -0.045),
    new THREE.Vector2(0.295, 0.045),
    new THREE.Vector2(0.285, 0.075),
    new THREE.Vector2(0.18, 0.075),
    new THREE.Vector2(0.18, -0.075),
  ];
  const tireLathe = new THREE.LatheGeometry(wheelProfile, 18);
  tireLathe.rotateZ(Math.PI / 2);
  rimParts.push(tireLathe);
  for (let lug = 0; lug < 10; lug++) {
    const la = (lug / 10) * Math.PI * 2;
    const lugBox = new THREE.BoxGeometry(0.165, 0.036, 0.042);
    lugBox.rotateX(la);
    lugBox.translate(0, Math.sin(la) * 0.295, Math.cos(la) * 0.295);
    rimParts.push(lugBox);
  }
  const wheelTireGeo = trackGeo(mergeSimpleGeometries(rimParts));
  rimParts.forEach((p) => p.dispose());

  const spokeParts: THREE.BufferGeometry[] = [];
  for (let sp = 0; sp < 6; sp++) {
    const sa = (sp / 6) * Math.PI;
    const spoke = new THREE.CylinderGeometry(0.018, 0.026, 0.42, 6);
    spoke.rotateX(sa);
    spokeParts.push(spoke);
  }
  const hubCap = new THREE.SphereGeometry(0.095, 10, 8);
  hubCap.scale(0.6, 1, 1);
  spokeParts.push(hubCap);
  const wheelHubSpokeGeo = trackGeo(mergeSimpleGeometries(spokeParts));
  spokeParts.forEach((p) => p.dispose());

  const wheels: THREE.Mesh[] = [];
  const wheelCoords: [number, number][] = [
    [-0.84, 0.66],
    [0.84, 0.66],
    [-0.86, -0.66],
    [0.86, -0.66],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const wMesh = new THREE.Mesh(wheelTireGeo, mowerIronMat);
    wMesh.position.set(wx, 0.29, wz);
    const hub = new THREE.Mesh(wheelHubSpokeGeo, mowerBrassMat);
    wMesh.add(hub);
    mowerRoot.add(wMesh);
    wheels.push(wMesh);
  });

  // Sculpted Reciprocating Scythe Cutter-Bar + 16 Serrated Sickle Teeth (InstancedMesh)
  const barShape = new THREE.Shape();
  barShape.moveTo(-0.88, -0.08);
  barShape.lineTo(0.88, -0.08);
  barShape.lineTo(0.82, 0.1);
  barShape.lineTo(-0.82, 0.1);
  barShape.closePath();
  const cutterBarGeo = trackGeo(
    new THREE.ExtrudeGeometry(barShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.014,
      bevelSegments: 2,
    }),
  );
  cutterBarGeo.rotateX(Math.PI / 2);
  const cutterBar = new THREE.Mesh(cutterBarGeo, mowerBrassMat);
  cutterBar.position.set(0, 0.16, 1.06);
  mowerRoot.add(cutterBar);

  const toothShape = new THREE.Shape();
  toothShape.moveTo(-0.045, 0);
  toothShape.lineTo(0.045, 0);
  toothShape.lineTo(0.008, 0.18);
  toothShape.lineTo(-0.008, 0.18);
  toothShape.closePath();
  const sickleToothGeo = trackGeo(
    new THREE.ExtrudeGeometry(toothShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 1,
    }),
  );
  sickleToothGeo.rotateX(Math.PI / 2);
  const teethCount = 15;
  const cutterTeethInst = new THREE.InstancedMesh(sickleToothGeo, mowerSteelMat, teethCount);
  for (let t = 0; t < teethCount; t++) {
    const tx = -0.77 + (t / (teethCount - 1)) * 1.54;
    dummy.position.set(tx, 0.01, 0.06);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    cutterTeethInst.setMatrixAt(t, dummy.matrix);
  }
  cutterTeethInst.computeBoundingSphere();
  cutterBar.add(cutterTeethInst);
  disposableInstancedMeshes.push(cutterTeethInst);

  // Woven Wicker Hopper Grass-Catcher Basket (LatheGeometry + InstancedMesh Woven Ribs)
  const basketProfile = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.32, -0.34),
    new THREE.Vector2(0.39, -0.14),
    new THREE.Vector2(0.46, 0.14),
    new THREE.Vector2(0.51, 0.36),
    new THREE.Vector2(0.46, 0.38),
    new THREE.Vector2(0.38, 0.14),
    new THREE.Vector2(0.28, -0.26),
    new THREE.Vector2(0.01, -0.28),
  ];
  const basketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b482c,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      roughness: 0.88,
      metalness: 0.06,
    }),
  );
  const basket = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(basketProfile, 16)), basketMat);
  basket.rotation.x = 0.28;
  basket.position.set(0, 0.78, -1.06);
  const basketRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.49, 0.028, 7, 20)), mowerIronMat);
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.36;
  basket.add(basketRim);

  const slatGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.012, 0.7, 5));
  const basketSlatsInst = new THREE.InstancedMesh(slatGeo, mowerBrassMat, 14);
  for (let s = 0; s < 14; s++) {
    const a = (s / 14) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.43, 0.02, Math.sin(a) * 0.43);
    dummy.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    basketSlatsInst.setMatrixAt(s, dummy.matrix);
  }
  basketSlatsInst.computeBoundingSphere();
  basket.add(basketSlatsInst);
  disposableInstancedMeshes.push(basketSlatsInst);
  chassisTilt.add(basket);

  // Sculpted Curved Crescent Scythe Rotor Blades (ExtrudeGeometry)
  const bladesRotor = new THREE.Group();
  bladesRotor.position.set(0, 0.14, 0.08);
  const scytheShape = new THREE.Shape();
  scytheShape.moveTo(0, -0.05);
  scytheShape.quadraticCurveTo(0.42, -0.02, 0.76, 0.24);
  scytheShape.quadraticCurveTo(0.46, 0.13, 0.02, 0.06);
  scytheShape.closePath();
  const scytheBladeGeo = trackGeo(
    new THREE.ExtrudeGeometry(scytheShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
    }),
  );
  scytheBladeGeo.rotateX(Math.PI / 2);
  for (let bi = 0; bi < 4; bi++) {
    const bm = new THREE.Mesh(scytheBladeGeo, mowerSteelMat);
    bm.rotation.y = (bi * Math.PI) / 2;
    bladesRotor.add(bm);
  }
  const rotorHub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 12)), mowerBrassMat);
  bladesRotor.add(rotorHub);
  mowerRoot.add(bladesRotor);

  // Caged Brass Cyclops Eye-Lantern (Lathe Reflector Bezel + Protective Cage + Amber Lens)
  const bezelProfile = [
    new THREE.Vector2(0.01, -0.08),
    new THREE.Vector2(0.13, -0.06),
    new THREE.Vector2(0.21, 0.05),
    new THREE.Vector2(0.23, 0.11),
    new THREE.Vector2(0.17, 0.11),
    new THREE.Vector2(0.12, 0.03),
  ];
  const bezelGeo = trackGeo(new THREE.LatheGeometry(bezelProfile, 16));
  bezelGeo.rotateX(Math.PI / 2);
  const lanternBezel = new THREE.Mesh(bezelGeo, mowerBrassMat);
  lanternBezel.position.set(0, 0.62, 0.92);
  chassisTilt.add(lanternBezel);

  const eyeLampMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffd27a,
      emissive: 0xffa63b,
      emissiveIntensity: 1.55,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
  );
  const eyeLamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 16, 12)), eyeLampMat);
  eyeLamp.scale.set(1, 0.92, 0.72);
  eyeLamp.position.set(0, 0.62, 0.96);
  chassisTilt.add(eyeLamp);

  const cageRingGeo = trackGeo(new THREE.TorusGeometry(0.185, 0.016, 6, 18));
  const cageV = new THREE.Mesh(cageRingGeo, mowerIronMat);
  cageV.rotation.y = Math.PI / 2;
  cageV.position.set(0, 0.62, 0.95);
  const cageH = new THREE.Mesh(cageRingGeo, mowerIronMat);
  cageH.rotation.x = Math.PI / 2;
  cageH.position.set(0, 0.62, 0.95);
  chassisTilt.add(cageV, cageH);

  mowerRoot.position.set(9.5, 0.4, -4.5);
  fieldsGroup.add(mowerRoot);
  const mowerRig: MowerBossRig = {
    root: mowerRoot,
    chassisTilt,
    bladesRotor,
    cutterBar,
    basket,
    wheels,
    eyeLampMat,
  };

  // Thicket Vista: Gnarled Dark Oak Root Arches, Curved Thorns, Sculpted Resonance Strings, Living Elder Uspokh
  const thicketWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4a4562,
      map: textures.rottingLogMap,
      normalMap: textures.rottingLogNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: textures.birchBarkRoughness,
      roughness: 0.88,
      metalness: 0.03,
    }),
  );
  const thicketThornPts: { pos: THREE.Vector3; rotY: number; rotZ: number; s: number }[] = [];
  for (let a = 0; a < 4; a++) {
    const span = 6.4 + a * 1.45;
    const archX = (a - 1.5) * 4.5;
    const archZ = -4.0 - a * 1.6;
    const mainPts: THREE.Vector3[] = [];
    const tendrilPts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const st = s / 12;
      const ang = st * Math.PI;
      const x = archX + Math.cos(ang) * span;
      const y = -0.35 + Math.sin(ang) * (span * 0.96 + 0.45) + Math.sin(st * 9 + a) * 0.22;
      const z = archZ + Math.sin(st * Math.PI * 2 + a) * 0.45;
      mainPts.push(new THREE.Vector3(x, y, z));

      const spiralAng = st * Math.PI * 5.0 + a;
      tendrilPts.push(
        new THREE.Vector3(
          x + Math.cos(spiralAng) * 0.42,
          y + Math.sin(spiralAng) * 0.24,
          z + Math.sin(spiralAng) * 0.42,
        ),
      );
      if (s > 1 && s < 11 && s % 2 === 0) {
        thicketThornPts.push({
          pos: new THREE.Vector3(x, y + 0.26, z),
          rotY: a * 1.2 + s * 0.7,
          rotZ: (st - 0.5) * 1.8,
          s: 0.85 + (s % 3) * 0.22,
        });
      }
    }
    const archGeo = trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mainPts), 32, 0.44, 10, false));
    const tendrilGeo = trackGeo(createTaperedCurveTubeGeo(new THREE.CatmullRomCurve3(tendrilPts), 28, 0.16, 0.08, 7));
    const archMeshMain = new THREE.Mesh(archGeo, thicketWoodMat);
    const archTendrilMesh = new THREE.Mesh(tendrilGeo, thicketWoodMat);
    thicketGroup.add(archMeshMain, archTendrilMesh);
  }
  const thornCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.1, 0),
    new THREE.Vector3(0.08, 0.25, 0.03),
    new THREE.Vector3(0.28, 0.56, 0.02),
  ]);
  const thicketThornGeo = trackGeo(createTaperedCurveTubeGeo(thornCurve, 8, 0.12, 0.015, 6));
  const thicketThornInst = trackInst(
    new THREE.InstancedMesh(thicketThornGeo, thicketWoodMat, thicketThornPts.length),
  );
  thicketThornPts.forEach((tp, ti) => {
    dummy.position.copy(tp.pos);
    dummy.rotation.set(0.15, tp.rotY, tp.rotZ);
    dummy.scale.setScalar(tp.s);
    dummy.updateMatrix();
    thicketThornInst.setMatrixAt(ti, dummy.matrix);
  });
  thicketThornInst.computeBoundingSphere();
  thicketGroup.add(thicketThornInst);

  const rawViolinCord = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.068, -3.1),
      new THREE.Vector2(0.032, -2.92),
      new THREE.Vector2(0.024, -1.6),
      new THREE.Vector2(0.034, 0.0),
      new THREE.Vector2(0.024, 1.6),
      new THREE.Vector2(0.032, 2.92),
      new THREE.Vector2(0.068, 3.1),
    ],
    10,
  );
  const rawAnchorPeg = new THREE.OctahedronGeometry(0.11, 0);
  const violinStringGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawViolinCord },
      { geo: rawAnchorPeg, pos: [0, 3.12, 0], scale: [0.8, 1.5, 0.8] },
      { geo: rawAnchorPeg, pos: [0, -3.12, 0], scale: [0.8, 1.5, 0.8] },
    ]),
  );
  rawViolinCord.dispose();
  rawAnchorPeg.dispose();

  const violinStringMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x99f2ff,
      emissive: 0x3ec8ff,
      emissiveIntensity: 1.3,
      roughness: 0.16,
      metalness: 0.12,
      transparent: true,
      opacity: 0.88,
    }),
  );
  applyNocturnalFresnelShader(violinStringMat, 0xd8faff, 2.0, 0.45, 'thicket_string_fresnel');
  const thicketStringPositions = [
    { x: -5.8, z: -5.5 },
    { x: 0.4, z: -6.5 },
    { x: 5.6, z: -5.2 },
  ];
  const thicketStringMeshes: THREE.Mesh[] = thicketStringPositions.map((pos, si) => {
    const st = new THREE.Mesh(violinStringGeo, violinStringMat);
    st.position.set(pos.x, groundHeightAt(pos.x, pos.z, 'thicket') + 2.4, pos.z);
    st.rotation.z = (si - 1) * 0.24;
    thicketGroup.add(st);
    return st;
  });

  const livingUspokhRig = createPavutinModel(textures, true, 'uspokh');
  livingUspokhRig.root.position.set(5.4, groundHeightAt(5.4, -5.2, 'thicket') + 0.42, -5.2);
  livingUspokhRig.root.scale.setScalar(1.22);
  livingUspokhRig.root.rotation.y = Math.PI * 0.82;
  thicketGroup.add(livingUspokhRig.root);

  // Wasp Fortress Vista: Sentry Gate, Sculpted Honeycomb Wax Columns, Wax Cocoon Altar + Aranea, Royal Wax Throne + Sculpted Queen Khryap-Khryapovna
  const waxMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdfa74f,
      normalMap: textures.birchBarkNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughnessMap: textures.chitinMicroScratchMap,
      emissive: 0x5c360d,
      emissiveIntensity: 0.36,
      roughness: 0.34,
      clearcoat: 0.82,
      clearcoatRoughness: 0.15,
    }),
  );
  applyNocturnalFresnelShader(waxMat, 0xffdf96, 2.4, 0.34, 'hive_wax_fresnel');

  const rawColCore = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -2.02),
      new THREE.Vector2(1.08, -2.02),
      new THREE.Vector2(1.02, -1.78),
      new THREE.Vector2(0.84, -1.42),
      new THREE.Vector2(0.7, -0.7),
      new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.6, 0.85),
      new THREE.Vector2(0.68, 1.52),
      new THREE.Vector2(0.88, 1.98),
      new THREE.Vector2(0.96, 2.2),
      new THREE.Vector2(0.01, 2.24),
    ],
    12,
  );
  const colPlinthShape = new THREE.Shape();
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    if (s === 0) colPlinthShape.moveTo(Math.cos(a) * 1.14, Math.sin(a) * 1.14);
    else colPlinthShape.lineTo(Math.cos(a) * 1.14, Math.sin(a) * 1.14);
  }
  colPlinthShape.closePath();
  const rawColPlinth = new THREE.ExtrudeGeometry(colPlinthShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.07,
    bevelSegments: 2,
  });
  rawColPlinth.rotateX(-Math.PI / 2);

  const rawColCellShape = new THREE.Shape();
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    if (s === 0) rawColCellShape.moveTo(Math.cos(a) * 0.34, Math.sin(a) * 0.34);
    else rawColCellShape.lineTo(Math.cos(a) * 0.34, Math.sin(a) * 0.34);
  }
  rawColCellShape.closePath();
  const rawColCellHole = new THREE.Path();
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    if (s === 0) rawColCellHole.moveTo(Math.cos(a) * 0.2, Math.sin(a) * 0.2);
    else rawColCellHole.lineTo(Math.cos(a) * 0.2, Math.sin(a) * 0.2);
  }
  rawColCellHole.closePath();
  rawColCellShape.holes.push(rawColCellHole);
  const rawColHexCell = new THREE.ExtrudeGeometry(rawColCellShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 1,
  });

  const rawColCrown = new THREE.TorusGeometry(0.84, 0.11, 6, 6);
  const rawColDrip = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, -0.34),
      new THREE.Vector2(0.05, -0.18),
      new THREE.Vector2(0.085, 0.02),
      new THREE.Vector2(0.0, 0.12),
    ],
    7,
  );
  const fortressColParts: BakePart[] = [
    { geo: rawColCore },
    { geo: rawColPlinth, pos: [0, -2.04, 0] },
    { geo: rawColPlinth, pos: [0, 2.02, 0], scale: [0.88, 0.8, 0.88] },
    { geo: rawColCrown, pos: [0, 1.94, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: rawColCrown, pos: [0, -1.55, 0], rot: [Math.PI / 2, 0, Math.PI / 6], scale: [1.04, 1.04, 1.0] },
  ];
  const tempColRibGeos: THREE.BufferGeometry[] = [];
  for (let r = 0; r < 6; r++) {
    const a0 = (r / 6) * Math.PI * 2;
    const a1 = a0 + 0.24;
    const ribGeo = createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a0) * 0.88, -1.78, Math.sin(a0) * 0.88),
        new THREE.Vector3(Math.cos(a0 + 0.08) * 0.72, -0.5, Math.sin(a0 + 0.08) * 0.72),
        new THREE.Vector3(Math.cos(a0 + 0.16) * 0.68, 0.75, Math.sin(a0 + 0.16) * 0.68),
        new THREE.Vector3(Math.cos(a1) * 0.84, 1.95, Math.sin(a1) * 0.84),
      ]),
      10,
      0.11,
      0.085,
      6,
    );
    tempColRibGeos.push(ribGeo);
    fortressColParts.push({ geo: ribGeo });

    const cellAng = a0 + Math.PI / 6;
    fortressColParts.push({
      geo: rawColHexCell,
      pos: [Math.cos(cellAng) * 0.64, 1.18, Math.sin(cellAng) * 0.64],
      rot: [0, -cellAng + Math.PI / 2, 0],
    });
    fortressColParts.push({
      geo: rawColHexCell,
      pos: [Math.cos(cellAng + 0.12) * 0.59, 0.25, Math.sin(cellAng + 0.12) * 0.59],
      rot: [0, -(cellAng + 0.12) + Math.PI / 2, 0],
      scale: [0.85, 0.85, 0.9],
    });
    fortressColParts.push({
      geo: rawColDrip,
      pos: [Math.cos(cellAng) * 0.88, 1.76, Math.sin(cellAng) * 0.88],
      scale: [1, 0.9 + (r % 2) * 0.35, 1],
    });
  }
  const fortressColGeo = trackGeo(bakeAndMergeParts(fortressColParts));
  rawColCore.dispose();
  rawColPlinth.dispose();
  rawColHexCell.dispose();
  rawColCrown.dispose();
  rawColDrip.dispose();
  tempColRibGeos.forEach((g) => g.dispose());

  const fortressColInst = trackInst(new THREE.InstancedMesh(fortressColGeo, waxMat, 6));
  for (let w = 0; w < 6; w++) {
    const ang = (w / 6) * Math.PI * 2;
    const cx = Math.cos(ang) * 9.5;
    const cz = Math.sin(ang) * 9.5 - 3.0;
    dummy.position.set(cx, groundHeightAt(cx, cz, 'fortress') + 2.0, cz);
    dummy.rotation.set(0, ang, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    fortressColInst.setMatrixAt(w, dummy.matrix);
  }
  fortressColInst.computeBoundingSphere();
  fortressGroup.add(fortressColInst);

  const araneaRig = createPavutinModel(textures, false, 'aranea');
  araneaRig.root.position.set(5.2, groundHeightAt(5.2, 2.4, 'fortress') + 0.35, 2.4);
  fortressGroup.add(araneaRig.root);

  const cocoonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffd27a,
      emissive: 0x805114,
      emissiveIntensity: 0.52,
      transparent: true,
      opacity: 0.54,
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    }),
  );
  applyNocturnalFresnelShader(cocoonMat, 0xffe8a6, 2.1, 0.5, 'aranea_cocoon_fresnel');

  // Sculpted ribbed amber-wax captivity cocoon shell around Aranea
  const araneaCocoonShellGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.84, -0.78),
      new THREE.Vector2(0.96, -0.42),
      new THREE.Vector2(1.02, 0.05),
      new THREE.Vector2(0.92, 0.56),
      new THREE.Vector2(0.68, 0.98),
      new THREE.Vector2(0.32, 1.24),
      new THREE.Vector2(0.0, 1.32),
    ],
    18,
  );
  const acPos = araneaCocoonShellGeo.attributes.position;
  for (let i = 0; i < acPos.count; i++) {
    const vx = acPos.getX(i);
    const vy = acPos.getY(i);
    const vz = acPos.getZ(i);
    const a = Math.atan2(vz, vx);
    const rib = 1.0 + Math.cos(a * 6) * 0.045;
    acPos.setX(i, vx * rib);
    acPos.setZ(i, vz * rib);
    if (vy < -0.68) {
      acPos.setY(i, vy + Math.sin(a * 6) * 0.08);
    }
  }
  araneaCocoonShellGeo.computeVertexNormals();
  trackGeo(araneaCocoonShellGeo);

  const araneaCocoon = new THREE.Mesh(araneaCocoonShellGeo, cocoonMat);
  araneaCocoon.position.set(5.2, groundHeightAt(5.2, 2.4, 'fortress') + 0.82, 2.4);

  // Hexagonal wax cell plating instanced on the cocoon (18 sculpted cells)
  const cocoonHexShape = new THREE.Shape();
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    if (s === 0) cocoonHexShape.moveTo(Math.cos(a) * 0.25, Math.sin(a) * 0.25);
    else cocoonHexShape.lineTo(Math.cos(a) * 0.25, Math.sin(a) * 0.25);
  }
  cocoonHexShape.closePath();
  const cocoonHexHole = new THREE.Path();
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    if (s === 0) cocoonHexHole.moveTo(Math.cos(a) * 0.145, Math.sin(a) * 0.145);
    else cocoonHexHole.lineTo(Math.cos(a) * 0.145, Math.sin(a) * 0.145);
  }
  cocoonHexHole.closePath();
  cocoonHexShape.holes.push(cocoonHexHole);
  const cocoonHexGeo = trackGeo(
    new THREE.ExtrudeGeometry(cocoonHexShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.016,
      bevelSegments: 1,
    }),
  );
  const cocoonRadiusAtY = (y: number): number => {
    if (y <= -0.42) return THREE.MathUtils.lerp(0.84, 0.96, (y + 0.78) / 0.36);
    if (y <= 0.05) return THREE.MathUtils.lerp(0.96, 1.02, (y + 0.42) / 0.47);
    if (y <= 0.56) return THREE.MathUtils.lerp(1.02, 0.92, (y - 0.05) / 0.51);
    if (y <= 0.98) return THREE.MathUtils.lerp(0.92, 0.68, (y - 0.56) / 0.42);
    return THREE.MathUtils.lerp(0.68, 0.32, THREE.MathUtils.clamp((y - 0.98) / 0.26, 0, 1));
  };

  const cocoonHexInst = trackInst(new THREE.InstancedMesh(cocoonHexGeo, waxMat, 18));
  for (let hc = 0; hc < 18; hc++) {
    const row = Math.floor(hc / 6);
    const col = hc % 6;
    const ang = ((col + (row % 2) * 0.5) / 6) * Math.PI * 2;
    const yRow = -0.35 + row * 0.44;
    const rad = cocoonRadiusAtY(yRow) * 0.97;
    dummy.position.set(Math.cos(ang) * rad, yRow, Math.sin(ang) * rad);
    dummy.rotation.set(row === 2 ? -0.36 : 0.04, -ang + Math.PI / 2, 0);
    dummy.scale.setScalar(row === 2 ? 0.82 : 1.0);
    dummy.updateMatrix();
    cocoonHexInst.setMatrixAt(hc, dummy.matrix);
  }
  cocoonHexInst.computeBoundingSphere();
  araneaCocoon.add(cocoonHexInst);

  // Crisscrossed emerald-silver silk captivity cords + dripping wax stalactites
  const cocoonCordMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xaef5da,
      emissive: 0x35966d,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      clearcoat: 0.65,
    }),
  );
  const cocoonCordParts: BakePart[] = [];
  const tempCordGeos: THREE.BufferGeometry[] = [];
  for (let c = 0; c < 3; c++) {
    const baseA = (c / 3) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const a = baseA + t * Math.PI * 1.45;
      const y = -0.62 + t * 1.66;
      const r = cocoonRadiusAtY(y) + 0.025;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const cordGeo = createTaperedCurveTubeGeo(new THREE.CatmullRomCurve3(pts), 22, 0.028, 0.02, 6);
    tempCordGeos.push(cordGeo);
    cocoonCordParts.push({ geo: cordGeo });
  }
  const cocoonCordsMerged = trackGeo(bakeAndMergeParts(cocoonCordParts));
  tempCordGeos.forEach((g) => g.dispose());
  araneaCocoon.add(new THREE.Mesh(cocoonCordsMerged, cocoonCordMat));

  const cocoonDripGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -0.24),
        new THREE.Vector2(0.036, -0.11),
        new THREE.Vector2(0.062, 0.02),
        new THREE.Vector2(0.0, 0.1),
      ],
      7,
    ),
  );
  const cocoonDripInst = trackInst(new THREE.InstancedMesh(cocoonDripGeo, waxMat, 8));
  for (let d = 0; d < 8; d++) {
    const a = (d / 8) * Math.PI * 2;
    const yPos = d % 2 === 0 ? -0.78 : 0.72;
    const rad = cocoonRadiusAtY(yPos) * 0.98;
    dummy.position.set(Math.cos(a) * rad, yPos, Math.sin(a) * rad);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1.0, 0.85 + (d % 3) * 0.25, 1.0);
    dummy.updateMatrix();
    cocoonDripInst.setMatrixAt(d, dummy.matrix);
  }
  cocoonDripInst.computeBoundingSphere();
  araneaCocoon.add(cocoonDripInst);
  fortressGroup.add(araneaCocoon);

  // Queen Wasp Rig (Хряп-Хряповна) — Sculpted Monarch Wasp w/ Tergite Plates, Curled Antennae & Stinger, Velvet Thorax Fur & Imperial Crown
  const queenRoot = new THREE.Group();
  const queenBody = new THREE.Group();
  queenRoot.add(queenBody);

  const queenShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b2519,
      map: textures.waspScaleMap,
      normalMap: textures.waspScaleNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: textures.waspScaleRoughness,
      roughness: 0.25,
      metalness: 0.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      iridescence: 0.64,
      iridescenceIOR: 1.38,
    }),
  );
  applyNocturnalFresnelShader(queenShellMat, 0xffaa44, 2.5, 0.42, 'queen_chitin');

  const queenGoldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4b64c,
      map: textures.waspScaleMap,
      normalMap: textures.waspScaleNormal,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: textures.waspScaleRoughness,
      roughness: 0.26,
      metalness: 0.44,
      clearcoat: 0.94,
      clearcoatRoughness: 0.12,
      iridescence: 0.56,
    }),
  );
  applyNocturnalFresnelShader(queenGoldMat, 0xffe48e, 2.3, 0.45, 'queen_gold');

  const crownGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xff9424,
      emissiveIntensity: 0.88,
      roughness: 0.22,
      metalness: 0.36,
    }),
  );
  applyNocturnalFresnelShader(crownGlowMat, 0xfff2be, 2.0, 0.52, 'queen_crown');

  const queenEyeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x381208,
      normalMap: textures.compoundEyeNormal,
      normalScale: new THREE.Vector2(1.3, 1.3),
      emissive: 0x8c2808,
      emissiveIntensity: 0.36,
      roughness: 0.08,
      metalness: 0.28,
      clearcoat: 1.0,
      iridescence: 0.88,
    }),
  );

  const queenWingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.waspWingMap,
      alphaMap: textures.waspWingAlpha,
      emissive: 0x704214,
      emissiveIntensity: 0.38,
      transparent: true,
      opacity: 0.92,
      roughness: 0.09,
      metalness: 0.12,
      iridescence: 1.0,
      iridescenceIOR: 1.46,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const queenVelvetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffca66,
      emissive: 0x472808,
      emissiveIntensity: 0.26,
      roughness: 0.64,
      metalness: 0.06,
    }),
  );

  // 1. Sculpted Mesosoma Thorax + Scutellum Crest + Propodeum + Pronotum Collar + Velvet Fur InstancedMesh
  const queenThoraxGeo = createSculptedWaspThoraxGeo();
  queenThoraxGeo.scale(3.85, 3.65, 3.85);
  const queenThorax = new THREE.Mesh(trackGeo(queenThoraxGeo), queenShellMat);
  queenBody.add(queenThorax);

  const rawQScutellum = new THREE.SphereGeometry(0.48, 16, 12);
  const rawQPropodeum = new THREE.CylinderGeometry(0.52, 0.24, 0.82, 12);
  const rawQTegula = new THREE.SphereGeometry(0.21, 10, 8);
  const queenArmorAccentGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawQScutellum, pos: [0, 0.88, -0.42], scale: [1.02, 0.72, 1.24] },
      { geo: rawQPropodeum, pos: [0, 0.06, -1.24], rot: [Math.PI * 0.42, 0, 0] },
      { geo: rawQTegula, pos: [-0.56, 0.82, 0.52], scale: [0.76, 0.62, 1.38] },
      { geo: rawQTegula, pos: [0.56, 0.82, 0.52], scale: [0.76, 0.62, 1.38] },
    ]),
  );
  rawQScutellum.dispose();
  rawQPropodeum.dispose();
  rawQTegula.dispose();
  queenBody.add(new THREE.Mesh(queenArmorAccentGeo, queenGoldMat));

  const pronotumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.02, 0.82),
    new THREE.Vector3(-0.56, 0.52, 1.06),
    new THREE.Vector3(0, 0.68, 1.14),
    new THREE.Vector3(0.56, 0.52, 1.06),
    new THREE.Vector3(0.78, 0.02, 0.82),
  ]);
  const queenPronotum = new THREE.Mesh(
    trackGeo(createTaperedCurveTubeGeo(pronotumCurve, 18, 0.14, 0.14, 8)),
    crownGlowMat,
  );
  queenBody.add(queenPronotum);

  // Instanced velvet golden thorax fur (168 micro-bristles in 1 draw call)
  const queenFurHairGeo = trackGeo(new THREE.ConeGeometry(0.024, 0.18, 5));
  queenFurHairGeo.translate(0, 0.09, 0);
  const queenFurCount = 168;
  const queenThoraxFurInst = trackInst(
    new THREE.InstancedMesh(queenFurHairGeo, queenVelvetMat, queenFurCount),
  );
  const furUp = new THREE.Vector3(0, 1, 0);
  const furDir = new THREE.Vector3();
  const furQuat = new THREE.Quaternion();
  let furSeed = 3137;
  const furRnd = () => {
    furSeed = (furSeed * 16807) % 2147483647;
    return (furSeed - 1) / 2147483646;
  };
  let furWritten = 0;
  let furTries = 0;
  while (furWritten < queenFurCount && furTries < 900) {
    furTries++;
    const theta = furRnd() * Math.PI * 2;
    const phi = Math.acos(2 * furRnd() - 1);
    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);
    if (ny < -0.1) continue;
    const px = nx * 0.94;
    const py = ny * 0.88 + 0.06;
    const pz = nz * 1.24;
    furDir.set(nx * 0.72, ny * 0.8 + 0.24, nz * 0.6 - 0.38).normalize();
    furQuat.setFromUnitVectors(furUp, furDir);
    dummy.position.set(px, py, pz);
    dummy.quaternion.copy(furQuat);
    const sHair = 0.78 + furRnd() * 0.55;
    dummy.scale.set(sHair, sHair, sHair);
    dummy.updateMatrix();
    queenThoraxFurInst.setMatrixAt(furWritten, dummy.matrix);
    furWritten++;
  }
  queenThoraxFurInst.count = furWritten;
  queenThoraxFurInst.computeBoundingSphere();
  queenBody.add(queenThoraxFurInst);

  // 2. Sculpted Monarch Head + 5-Spire Imperial Crown + Kidney Compound Eyes + Elbowed Antennae + Scalloped Mandibles
  const queenHead = new THREE.Group();
  queenHead.position.set(0, 0.26, 1.54);
  queenBody.add(queenHead);

  const qHeadGeo = createSculptedWaspHeadGeo();
  qHeadGeo.scale(3.45, 3.45, 3.45);
  queenHead.add(new THREE.Mesh(trackGeo(qHeadGeo), queenShellMat));

  const clypeusMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), queenGoldMat);
  clypeusMesh.scale.set(1.08, 0.82, 0.68);
  clypeusMesh.position.set(0, -0.22, 0.44);
  queenHead.add(clypeusMesh);

  // 5-Spire Sculpted Royal Crown (arched circlet + curved spire prongs via CatmullRomCurve3)
  const crownParts: BakePart[] = [];
  const rawCrownCirclet = new THREE.TorusGeometry(0.56, 0.075, 8, 22, Math.PI * 1.38);
  crownParts.push({
    geo: rawCrownCirclet,
    pos: [0, 0.44, -0.02],
    rot: [Math.PI * 0.42, 0, -Math.PI * 0.19],
  });
  const spireConfigs = [
    { x: 0, z: 0.18, h: 0.76, flareX: 0, flareZ: 0.16, rBase: 0.105 },
    { x: -0.26, z: 0.12, h: 0.58, flareX: -0.2, flareZ: 0.1, rBase: 0.085 },
    { x: 0.26, z: 0.12, h: 0.58, flareX: 0.2, flareZ: 0.1, rBase: 0.085 },
    { x: -0.46, z: -0.02, h: 0.42, flareX: -0.34, flareZ: -0.04, rBase: 0.072 },
    { x: 0.46, z: -0.02, h: 0.42, flareX: 0.34, flareZ: -0.04, rBase: 0.072 },
  ];
  const spireTempGeos: THREE.BufferGeometry[] = [];
  for (const sc of spireConfigs) {
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sc.x, 0.42, sc.z),
      new THREE.Vector3(sc.x + sc.flareX * 0.42, 0.42 + sc.h * 0.52, sc.z + sc.flareZ * 0.5),
      new THREE.Vector3(sc.x + sc.flareX, 0.42 + sc.h, sc.z + sc.flareZ),
    ]);
    const spireGeo = createTaperedCurveTubeGeo(sCurve, 10, sc.rBase, 0.015, 7);
    spireTempGeos.push(spireGeo);
    crownParts.push({ geo: spireGeo });
  }
  const queenCrownGeo = trackGeo(bakeAndMergeParts(crownParts));
  rawCrownCirclet.dispose();
  spireTempGeos.forEach((g) => g.dispose());
  queenHead.add(new THREE.Mesh(queenCrownGeo, crownGlowMat));

  // Vertex Ocelli (3 royal forehead jewel eyes)
  const qOcellusGeo = trackGeo(new THREE.SphereGeometry(0.058, 8, 6));
  const ocelliPts: [number, number, number][] = [
    [0, 0.42, 0.36],
    [-0.13, 0.48, 0.28],
    [0.13, 0.48, 0.28],
  ];
  ocelliPts.forEach(([ox, oy, oz]) => {
    const oc = new THREE.Mesh(qOcellusGeo, crownGlowMat);
    oc.position.set(ox, oy, oz);
    queenHead.add(oc);
  });

  // Kidney Compound Eyes + Elbowed Curled Antennae + Serrated Scalloped Mandibles
  const qEyeGeo = trackGeo(new THREE.SphereGeometry(0.28, 16, 12));
  const queenMandibles: [THREE.Group, THREE.Group] = [new THREE.Group(), new THREE.Group()];
  const queenAntL = new THREE.Group();
  const queenAntR = new THREE.Group();
  const qAntSegRingGeo = new THREE.TorusGeometry(0.044, 0.014, 5, 10);

  ([-1, 1] as const).forEach((s, idx) => {
    const qEye = new THREE.Mesh(qEyeGeo, queenEyeMat);
    qEye.scale.set(0.64, 1.32, 0.92);
    qEye.position.set(s * 0.56, 0.06, 0.18);
    qEye.rotation.set(0.12, s * 0.3, -s * 0.16);
    queenHead.add(qEye);

    const antPivot = idx === 0 ? queenAntL : queenAntR;
    antPivot.position.set(s * 0.22, 0.24, 0.42);
    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.28, 0.38, 0.34),
      new THREE.Vector3(s * 0.52, 0.52, 0.22),
      new THREE.Vector3(s * 0.72, 0.26, 0.52),
      new THREE.Vector3(s * 0.84, -0.02, 0.82),
    ]);
    const antTube = createTaperedCurveTubeGeo(antCurve, 20, 0.052, 0.018, 7);
    const antParts: BakePart[] = [{ geo: antTube }];
    for (let r = 1; r <= 5; r++) {
      const t = r / 6;
      const pt = antCurve.getPointAt(t);
      antParts.push({
        geo: qAntSegRingGeo,
        pos: [pt.x, pt.y, pt.z],
        rot: [0.4, s * 0.5, 0],
        scale: [1 - t * 0.45, 1 - t * 0.45, 1 - t * 0.45],
      });
    }
    const queenAntGeo = trackGeo(bakeAndMergeParts(antParts));
    antTube.dispose();
    antPivot.add(new THREE.Mesh(queenAntGeo, crownGlowMat));
    queenHead.add(antPivot);

    const mPivot = queenMandibles[idx];
    mPivot.position.set(s * 0.26, -0.32, 0.38);
    const mandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.06, -0.22, 0.2),
      new THREE.Vector3(-s * 0.12, -0.44, 0.28),
      new THREE.Vector3(-s * 0.24, -0.48, 0.14),
    ]);
    const rawMandTube = createTaperedCurveTubeGeo(mandCurve, 12, 0.105, 0.024, 7);
    const rawMolarTooth = new THREE.ConeGeometry(0.045, 0.12, 5);
    const mandGeo = trackGeo(
      bakeAndMergeParts([
        { geo: rawMandTube },
        { geo: rawMolarTooth, pos: [-s * 0.06, -0.28, 0.24], rot: [0, 0, s * 1.3] },
        { geo: rawMolarTooth, pos: [-s * 0.14, -0.38, 0.22], rot: [0, 0, s * 1.35] },
      ]),
    );
    rawMandTube.dispose();
    rawMolarTooth.dispose();
    mPivot.add(new THREE.Mesh(mandGeo, queenGoldMat));
    queenHead.add(mPivot);
  });
  qAntSegRingGeo.dispose();

  // 3. 6-Tergite Overlapping Sculpted Banded Abdomen + Petiole + Curved Venom Stinger
  const queenAbdomen = new THREE.Group();
  queenAbdomen.position.set(0, 0.08, -1.32);
  queenBody.add(queenAbdomen);

  const petioleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0.18),
    new THREE.Vector3(0, -0.02, -0.08),
    new THREE.Vector3(0, -0.06, -0.32),
  ]);
  const petioleMesh = new THREE.Mesh(
    trackGeo(createTaperedCurveTubeGeo(petioleCurve, 8, 0.16, 0.28, 8)),
    queenShellMat,
  );
  queenAbdomen.add(petioleMesh);

  const createTergitePlateGeo = (rMax: number, halfLen: number, flareFront: number): THREE.BufferGeometry => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(rMax * flareFront * 0.72, -halfLen),
      new THREE.Vector2(rMax * 0.96, -halfLen * 0.55),
      new THREE.Vector2(rMax * 1.03, 0.0),
      new THREE.Vector2(rMax * 0.98, halfLen * 0.58),
      new THREE.Vector2(rMax * 0.84, halfLen * 0.95),
      new THREE.Vector2(rMax * 0.76, halfLen),
    ];
    const geo = new THREE.LatheGeometry(pts, 20);
    geo.rotateX(Math.PI / 2);
    geo.scale(1.04, 0.88, 1.0);
    geo.computeVertexNormals();
    return geo;
  };

  const qTergiteConfigs = [
    { z: -0.42, r: 0.78, len: 0.34, flare: 0.62, y: -0.04 },
    { z: -0.92, r: 1.24, len: 0.42, flare: 0.86, y: -0.06 },
    { z: -1.52, r: 1.44, len: 0.46, flare: 0.96, y: -0.1 },
    { z: -2.14, r: 1.3, len: 0.44, flare: 0.98, y: -0.15 },
    { z: -2.72, r: 0.98, len: 0.38, flare: 0.96, y: -0.2 },
    { z: -3.2, r: 0.6, len: 0.34, flare: 0.94, y: -0.25 },
  ];
  const spiracleGeo = trackGeo(new THREE.SphereGeometry(0.068, 8, 6));
  const spiracleInst = trackInst(
    new THREE.InstancedMesh(spiracleGeo, crownGlowMat, qTergiteConfigs.length * 2),
  );
  let spIdx = 0;
  qTergiteConfigs.forEach((tc, i) => {
    const tMesh = new THREE.Mesh(
      trackGeo(createTergitePlateGeo(tc.r, tc.len, tc.flare)),
      i % 2 === 0 ? queenShellMat : queenGoldMat,
    );
    tMesh.position.set(0, tc.y, tc.z);
    queenAbdomen.add(tMesh);

    for (const side of [-1, 1] as const) {
      dummy.position.set(side * tc.r * 0.98, tc.y - 0.12, tc.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.85, 0.85, 1.2);
      dummy.updateMatrix();
      spiracleInst.setMatrixAt(spIdx++, dummy.matrix);
    }
  });
  spiracleInst.computeBoundingSphere();
  queenAbdomen.add(spiracleInst);

  // Articulated Curved Venom Stinger (CatmullRomCurve3 + tapered sheath plates)
  const stingerPivot = new THREE.Group();
  stingerPivot.position.set(0, -0.27, -3.48);
  const stingerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.08, -0.34),
    new THREE.Vector3(0, -0.22, -0.72),
    new THREE.Vector3(0, -0.4, -1.04),
  ]);
  const stingerNeedle = new THREE.Mesh(
    trackGeo(createTaperedCurveTubeGeo(stingerCurve, 14, 0.12, 0.012, 8)),
    crownGlowMat,
  );
  const stingerSheathGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.42, 6));
  const sheathL = new THREE.Mesh(stingerSheathGeo, queenShellMat);
  sheathL.position.set(-0.1, 0.02, -0.18);
  sheathL.rotation.set(-Math.PI * 0.45, 0.18, 0);
  const sheathR = new THREE.Mesh(stingerSheathGeo, queenShellMat);
  sheathR.position.set(0.1, 0.02, -0.18);
  sheathR.rotation.set(-Math.PI * 0.45, -0.18, 0);
  stingerPivot.add(stingerNeedle, sheathL, sheathR);
  queenAbdomen.add(stingerPivot);

  // 4. Multi-Vein Cambered Royal Forewings + Hindwings
  const qWingGeo = trackGeo(createCamberedWingGeo(2.96, 1.32, 10, 5));
  const qHindWingGeo = trackGeo(createCamberedWingGeo(2.05, 0.9, 8, 4));
  const buildWingVeinGeo = (len: number, wid: number): THREE.BufferGeometry => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0.01),
      new THREE.Vector3(len * 0.35, wid * 0.24, 0.045),
      new THREE.Vector3(len * 0.76, wid * 0.28, 0.032),
      new THREE.Vector3(len * 0.96, wid * 0.14, 0.01),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(len * 0.12, 0, 0.01),
      new THREE.Vector3(len * 0.48, 0.02, 0.042),
      new THREE.Vector3(len * 0.85, -wid * 0.14, 0.018),
    ]);
    const t1 = createTaperedCurveTubeGeo(c1, 14, 0.036, 0.012, 6);
    const t2 = createTaperedCurveTubeGeo(c2, 12, 0.024, 0.008, 5);
    return mergeSimpleGeometries([t1, t2]);
  };
  const qForeVeinGeo = trackGeo(buildWingVeinGeo(2.96, 1.32));
  const qHindVeinGeo = trackGeo(buildWingVeinGeo(2.05, 0.9));

  const queenWings: [THREE.Mesh, THREE.Mesh] = [
    new THREE.Mesh(qWingGeo, queenWingMat),
    new THREE.Mesh(qWingGeo, queenWingMat),
  ];
  const queenHindwings: [THREE.Mesh, THREE.Mesh] = [
    new THREE.Mesh(qHindWingGeo, queenWingMat),
    new THREE.Mesh(qHindWingGeo, queenWingMat),
  ];
  queenWings.forEach((qw, wi) => {
    const s = wi === 0 ? -1 : 1;
    qw.position.set(s * 0.56, 0.76, 0.32);
    qw.rotation.x = -Math.PI / 2;
    qw.rotation.z = s < 0 ? Math.PI - 0.34 : 0.34;
    qw.add(new THREE.Mesh(qForeVeinGeo, queenShellMat));
    const hw = queenHindwings[wi];
    hw.position.set(-0.22, 0.34, -0.1);
    hw.add(new THREE.Mesh(qHindVeinGeo, queenShellMat));
    qw.add(hw);
    queenBody.add(qw);
  });

  // 5. 6 Three-Segment Articulated Monarch Legs w/ Tarsal Claws
  const queenLegs: THREE.Group[] = [];
  const qCoxaGeo = trackGeo(new THREE.SphereGeometry(0.14, 10, 8));
  const qFemurGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.072, 1.08, 8));
  const qTibiaGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.034, 1.24, 8));
  const qTarsusGeo = trackGeo(new THREE.ConeGeometry(0.03, 0.42, 6));
  for (let li = 0; li < 3; li++) {
    for (const s of [-1, 1] as const) {
      const qLeg = new THREE.Group();
      qLeg.position.set(s * 0.72, -0.5, 0.64 - li * 0.66);
      const coxa = new THREE.Mesh(qCoxaGeo, queenShellMat);
      const fem = new THREE.Mesh(qFemurGeo, queenShellMat);
      fem.rotation.set(-0.35 - li * 0.14, 0, s * 0.66);
      fem.position.set(s * 0.32, -0.28, -0.14);
      const tib = new THREE.Mesh(qTibiaGeo, queenGoldMat);
      tib.rotation.set(-0.55 - li * 0.18, 0, s * 0.24);
      tib.position.set(s * 0.54, -0.88, -0.56);
      const tarsus = new THREE.Mesh(qTarsusGeo, queenShellMat);
      tarsus.rotation.set(-Math.PI * 0.72 - li * 0.12, 0, s * 0.12);
      tarsus.position.set(s * 0.58, -1.48, -0.92);
      qLeg.add(coxa, fem, tib, tarsus);
      queenBody.add(qLeg);
      queenLegs.push(qLeg);
    }
  }

  // 6. Sculpted Hexagonal Honeycomb Sanctuary Cage (waxVeil + 18 Instanced Hex Cells)
  const rawVeilBody = new THREE.CylinderGeometry(2.65, 3.15, 2.9, 6, 4, true);
  const veilPos = rawVeilBody.attributes.position;
  for (let i = 0; i < veilPos.count; i++) {
    const vx = veilPos.getX(i);
    const vy = veilPos.getY(i);
    const vz = veilPos.getZ(i);
    const ang = Math.atan2(vz, vx);
    if (vy < -0.6) {
      veilPos.setY(i, vy + Math.sin(ang * 6) * 0.26);
    }
  }
  rawVeilBody.computeVertexNormals();
  const rawVeilCrownRing = new THREE.TorusGeometry(2.68, 0.14, 6, 6);
  const rawVeilRib = new THREE.CylinderGeometry(0.12, 0.18, 2.95, 6);
  const veilParts: BakePart[] = [
    { geo: rawVeilBody },
    { geo: rawVeilCrownRing, pos: [0, 1.44, 0], rot: [Math.PI / 2, 0, 0] },
  ];
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2;
    veilParts.push({
      geo: rawVeilRib,
      pos: [Math.cos(ang) * 2.86, 0, Math.sin(ang) * 2.86],
      rot: [-Math.sin(ang) * 0.14, ang, Math.cos(ang) * 0.14],
    });
  }
  const waxVeilGeo = trackGeo(bakeAndMergeParts(veilParts));
  rawVeilBody.dispose();
  rawVeilCrownRing.dispose();
  rawVeilRib.dispose();

  const waxVeil = new THREE.Mesh(waxVeilGeo, cocoonMat);
  waxVeil.position.y = 0.7;

  // 18 orbiting sculpted hexagonal wax cells attached to waxVeil
  const hexCellShape = new THREE.Shape();
  for (let hs = 0; hs < 6; hs++) {
    const ha = (hs / 6) * Math.PI * 2;
    if (hs === 0) hexCellShape.moveTo(Math.cos(ha) * 0.42, Math.sin(ha) * 0.42);
    else hexCellShape.lineTo(Math.cos(ha) * 0.42, Math.sin(ha) * 0.42);
  }
  hexCellShape.closePath();
  const hexHole = new THREE.Path();
  for (let hs = 0; hs < 6; hs++) {
    const ha = (hs / 6) * Math.PI * 2;
    if (hs === 0) hexHole.moveTo(Math.cos(ha) * 0.25, Math.sin(ha) * 0.25);
    else hexHole.lineTo(Math.cos(ha) * 0.25, Math.sin(ha) * 0.25);
  }
  hexHole.closePath();
  hexCellShape.holes.push(hexHole);
  const hexCellGeo = trackGeo(
    new THREE.ExtrudeGeometry(hexCellShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 1,
    }),
  );
  const waxCellInst = trackInst(new THREE.InstancedMesh(hexCellGeo, waxMat, 18));
  for (let hc = 0; hc < 18; hc++) {
    const row = Math.floor(hc / 6);
    const col = hc % 6;
    const ang = ((col + (row % 2) * 0.5) / 6) * Math.PI * 2;
    const rad = 2.66 + row * 0.14;
    dummy.position.set(Math.cos(ang) * rad, 0.75 - row * 0.68, Math.sin(ang) * rad);
    dummy.rotation.set(0, -ang + Math.PI / 2, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    waxCellInst.setMatrixAt(hc, dummy.matrix);
  }
  waxCellInst.computeBoundingSphere();
  waxVeil.add(waxCellInst);
  const veilDropGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -0.32),
        new THREE.Vector2(0.055, -0.14),
        new THREE.Vector2(0.088, 0.04),
        new THREE.Vector2(0.0, 0.14),
      ],
      7,
    ),
  );
  const veilDropInst = trackInst(new THREE.InstancedMesh(veilDropGeo, waxMat, 12));
  for (let vd = 0; vd < 12; vd++) {
    const a = (vd / 12) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 3.06, -1.44 + Math.sin(a * 6) * 0.24, Math.sin(a) * 3.06);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 0.85 + (vd % 2) * 0.35, 1);
    dummy.updateMatrix();
    veilDropInst.setMatrixAt(vd, dummy.matrix);
  }
  veilDropInst.computeBoundingSphere();
  waxVeil.add(veilDropInst);
  queenRoot.add(waxVeil);

  const queenY = groundHeightAt(0.2, -13.2, 'fortress');
  queenRoot.position.set(0.2, queenY + 1.3, -13.2);
  fortressGroup.add(queenRoot);
  const queenRig: QueenWaspRig = {
    root: queenRoot,
    body: queenBody,
    head: queenHead,
    mandibles: queenMandibles,
    abdomen: queenAbdomen,
    stingerPivot,
    wings: queenWings,
    hindwings: queenHindwings,
    legs: queenLegs,
    antennae: [queenAntL, queenAntR],
    waxVeil,
    crownGlowMat,
  };

  // Sky Canopy Vista: Giant Shelter Leaves, 3 Articulated Swifts, Colossal Lunar Tear, 5 Zereshek Spheres, Shadow Core, Starburst
  const shelterLeafPositions = [
    { x: -6.5, z: -2.8, radius: 2.35 },
    { x: 6.4, z: -2.5, radius: 2.35 },
    { x: -5.2, z: 4.5, radius: 2.2 },
    { x: 5.5, z: 4.2, radius: 2.2 },
  ];
  const shelterLeafMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x265e46,
      emissive: 0x0e2a20,
      emissiveIntensity: 0.42,
      normalMap: textures.fernLeafNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.4,
      metalness: 0.04,
      clearcoat: 0.46,
      clearcoatRoughness: 0.24,
      sheen: 0.65,
      sheenColor: new THREE.Color(0x6bd4a8),
      side: THREE.DoubleSide,
    }),
  );
  applyNocturnalFresnelShader(shelterLeafMat, 0x7fe8c0, 2.2, 0.42, 'sky_shelter_leaf');
  const shelterVeinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5d8d6c,
      emissive: 0x1e4032,
      emissiveIntensity: 0.35,
      roughness: 0.58,
      metalness: 0.02,
    }),
  );
  const shelterDewMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdff8ff,
      emissive: 0x70d8ff,
      emissiveIntensity: 1.0,
      roughness: 0.05,
      metalness: 0.08,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
  );
  applyNocturnalFresnelShader(shelterDewMat, 0xbcf6ff, 2.4, 0.58, 'sky_shelter_dew');

  // Smooth parametric heart-shaped botanical leaf blade (no flat triangulation caps from underneath!)
  const slHalfWidth = (v: number): number => {
    // v in [0, 1]: 0 = basal notch, 1 = pointed drip-tip
    if (v <= 0.01) return 0.14;
    if (v >= 0.99) return 0.0;
    const baseRound = Math.pow(Math.sin(Math.min(1, v / 0.34) * Math.PI * 0.5), 0.72);
    const tipTaper = v > 0.28 ? Math.pow(Math.max(0, 1 - (v - 0.28) / 0.72), 1.18) : 1.0;
    const dripPinch = v > 0.78 ? 1 - Math.pow((v - 0.78) / 0.22, 1.8) * 0.52 : 1.0;
    return 2.28 * baseRound * tipTaper * dripPinch;
  };
  const slSurfaceY = (lx: number, lz: number): number => {
    const normZ = lz / 2.65;
    const absX = Math.abs(lx);
    // Graceful dome camber, gentle raised lateral lobes, arched underside rib hollow, drooping drip-tip
    const camber = (1 - Math.min(1, (lx * lx) / 5.2)) * 0.34 - normZ * normZ * 0.24;
    const lobeLift = Math.sin(Math.min(1, absX / 1.9) * Math.PI) * 0.14;
    const ripple = Math.sin(lz * 2.5 + absX * 1.4) * 0.045 * Math.min(1, absX / 1.2);
    const dripCurl = normZ > 0.55 ? -Math.pow((normZ - 0.55) / 0.45, 2) * 0.42 : 0;
    return camber + lobeLift + ripple + dripCurl;
  };

  const slSegU = 18;
  const slSegV = 22;
  const slGrid = new THREE.PlaneGeometry(1, 1, slSegU, slSegV);
  const slPos = slGrid.attributes.position;
  for (let i = 0; i < slPos.count; i++) {
    const uNorm = slPos.getX(i) * 2; // [-1, 1]
    const vNorm = 0.5 - slPos.getY(i); // [0, 1] from base to drip-tip
    const hw = slHalfWidth(vNorm);
    const notchZ = vNorm < 0.18 ? -(1 - vNorm / 0.18) * Math.abs(uNorm) * 0.48 : 0;
    const lx = uNorm * hw;
    const lz = -1.78 + vNorm * 4.46 + notchZ;
    const ly = slSurfaceY(lx, lz);
    slPos.setXYZ(i, lx, ly, lz);
  }
  slGrid.computeVertexNormals();
  const shelterLeafGeo = trackGeo(slGrid);

  // Underside midrib + 8 proud curved lateral veins hugging exact slSurfaceY(x,z) + arched petiole stalk
  const slVeinParts: THREE.BufferGeometry[] = [];
  const midribPts: THREE.Vector3[] = [];
  for (let k = 0; k <= 8; k++) {
    const tz = -1.78 + (k / 8) * 4.32;
    midribPts.push(new THREE.Vector3(0, slSurfaceY(0, tz) - 0.042, tz));
  }
  slVeinParts.push(createTaperedCurveTubeGeo(new THREE.CatmullRomCurve3(midribPts), 14, 0.078, 0.014, 6));
  const slPetioleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, slSurfaceY(0, -1.78) - 0.02, -1.78),
    new THREE.Vector3(-0.18, slSurfaceY(0, -1.78) + 0.42, -2.52),
    new THREE.Vector3(0.08, slSurfaceY(0, -1.78) + 1.08, -3.15),
  ]);
  slVeinParts.push(createTaperedCurveTubeGeo(slPetioleCurve, 10, 0.088, 0.052, 6));
  for (let side = -1; side <= 1; side += 2) {
    for (let v = 0; v < 4; v++) {
      const z0 = -1.18 + v * 0.78;
      const vNormTip = Math.min(0.9, (z0 + 0.92 + 1.78) / 4.46);
      const reachX = side * slHalfWidth(vNormTip) * 0.88;
      const mx = reachX * 0.52;
      const mz = z0 + 0.42;
      const ez = z0 + 0.92;
      const vCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, slSurfaceY(0, z0) - 0.036, z0),
        new THREE.Vector3(mx, slSurfaceY(mx, mz) - 0.03, mz),
        new THREE.Vector3(reachX, slSurfaceY(reachX, ez) - 0.022, ez),
      ]);
      slVeinParts.push(createTaperedCurveTubeGeo(vCurve, 8, 0.036, 0.009, 5));
    }
  }
  const shelterVeinGeo = trackGeo(mergeSimpleGeometries(slVeinParts));
  const shelterDewInst = trackInst(new THREE.InstancedMesh(dewDropGeo, shelterDewMat, shelterLeafPositions.length * 4));
  const slDewLocal = [
    new THREE.Vector3(0, slSurfaceY(0, 2.55) - 0.14, 2.55),
    new THREE.Vector3(-1.72, slSurfaceY(-1.72, 0.45) - 0.12, 0.45),
    new THREE.Vector3(1.74, slSurfaceY(1.74, 0.35) - 0.12, 0.35),
    new THREE.Vector3(-1.18, slSurfaceY(-1.18, 1.38) - 0.12, 1.38),
  ];
  let slDewIdx = 0;
  const slDewDummy = new THREE.Object3D();
  shelterLeafPositions.forEach((leaf, li) => {
    const yaw = li * 1.45 + 0.35;
    const ly = groundHeightAt(leaf.x, leaf.z, 'sky') + 2.8;
    const lGroup = new THREE.Group();
    lGroup.position.set(leaf.x, ly, leaf.z);
    lGroup.rotation.set(-0.08 + (li % 2) * 0.08, yaw, (li % 2 === 0 ? -1 : 1) * 0.06);
    const sc = leaf.radius / 2.3;
    lGroup.scale.setScalar(sc);

    const lm = new THREE.Mesh(shelterLeafGeo, shelterLeafMat);
    lm.castShadow = !isSoftwareGl;
    lm.receiveShadow = !isSoftwareGl;
    lm.matrixAutoUpdate = false;
    lm.updateMatrix();
    const vm = new THREE.Mesh(shelterVeinGeo, shelterVeinMat);
    vm.matrixAutoUpdate = false;
    vm.updateMatrix();
    lGroup.add(lm, vm);
    lGroup.matrixAutoUpdate = false;
    lGroup.updateMatrix();
    skyGroup.add(lGroup);

    slDewLocal.forEach((pt, di) => {
      slDewDummy.position.copy(pt).applyEuler(lGroup.rotation).multiplyScalar(sc).add(lGroup.position);
      slDewDummy.rotation.set(0, 0, 0);
      slDewDummy.scale.set(1.25 + (di === 0 ? 0.55 : 0), 1.9 + (di === 0 ? 0.65 : 0), 1.25 + (di === 0 ? 0.55 : 0));
      slDewDummy.updateMatrix();
      shelterDewInst.setMatrixAt(slDewIdx++, slDewDummy.matrix);
    });
  });
  shelterDewInst.computeBoundingSphere();
  shelterDewInst.matrixAutoUpdate = false;
  shelterDewInst.updateMatrix();
  skyGroup.add(shelterDewInst);

  // 3 AAA Sculpted Articulated Swooping Night Swifts (стрижи Акта IV)
  const swiftMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x17253e,
      normalMap: textures.spiderChitinNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughness: 0.34,
      metalness: 0.16,
      clearcoat: 0.56,
      clearcoatRoughness: 0.22,
      sheen: 0.85,
      sheenRoughness: 0.28,
      sheenColor: new THREE.Color(0x88c8ff),
      iridescence: 0.42,
      iridescenceIOR: 1.38,
      emissive: 0x203b66,
      emissiveIntensity: 0.3,
    }),
  );
  applyNocturnalFresnelShader(swiftMat, 0x6abaff, 2.75, 0.46, 'night_swift_plumage');

  const swiftBellyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc8daf0,
      normalMap: textures.spiderChitinNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughness: 0.58,
      sheen: 0.72,
      sheenColor: new THREE.Color(0xf0f7ff),
      emissive: 0x223b59,
      emissiveIntensity: 0.28,
    }),
  );
  const swiftFeatherMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a2a47,
      roughness: 0.42,
      metalness: 0.14,
      sheen: 0.9,
      sheenColor: new THREE.Color(0x9ed0ff),
      iridescence: 0.34,
      emissive: 0x1c355c,
      emissiveIntensity: 0.32,
      side: THREE.DoubleSide,
    }),
  );
  const swiftBeakMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b0f17,
      roughness: 0.16,
      metalness: 0.38,
      clearcoat: 0.94,
    }),
  );
  const swiftEyeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x03060c,
      roughness: 0.04,
      metalness: 0.92,
      clearcoat: 1.0,
      envMapIntensity: 2.8,
    }),
  );
  const swiftEyeRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc2e4ff,
      emissive: 0x62b4ff,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    }),
  );

  // Streamlined LatheGeometry fuselage (keel chest -> slender caudal peduncle) oriented along +Z
  const swiftFuselageGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.001, -0.52),
        new THREE.Vector2(0.046, -0.4),
        new THREE.Vector2(0.094, -0.22),
        new THREE.Vector2(0.145, -0.02),
        new THREE.Vector2(0.168, 0.15),
        new THREE.Vector2(0.132, 0.29),
        new THREE.Vector2(0.088, 0.38),
        new THREE.Vector2(0.001, 0.42),
      ],
      16,
    ),
  );
  swiftFuselageGeo.rotateX(Math.PI / 2);
  // Sculpt pectoral keel depth & broad shoulder airfoil cross-section
  const sfPos = swiftFuselageGeo.attributes.position;
  for (let i = 0; i < sfPos.count; i++) {
    const x = sfPos.getX(i);
    let y = sfPos.getY(i);
    const z = sfPos.getZ(i);
    if (y < 0 && z > -0.15 && z < 0.3) {
      y *= 1.16; // keel chest
    }
    sfPos.setXYZ(i, x * 0.94, y * 0.78, z);
  }
  swiftFuselageGeo.computeVertexNormals();

  // Contoured pale silver breast cowl hugging ventral chest cleanly
  const swiftBellyCowlGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.001, -0.26),
        new THREE.Vector2(0.068, -0.14),
        new THREE.Vector2(0.122, 0.04),
        new THREE.Vector2(0.142, 0.18),
        new THREE.Vector2(0.095, 0.31),
        new THREE.Vector2(0.001, 0.36),
      ],
      14,
      -Math.PI * 0.48,
      Math.PI * 0.96,
    ),
  );
  swiftBellyCowlGeo.rotateX(Math.PI / 2);
  swiftBellyCowlGeo.rotateZ(Math.PI);
  swiftBellyCowlGeo.scale(0.92, 0.86, 1.0);
  swiftBellyCowlGeo.computeVertexNormals();

  // Sculpted streamlined swift cranium + brow crest + hooked curved mandibles
  const swiftHeadGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.001, -0.14),
        new THREE.Vector2(0.086, -0.07),
        new THREE.Vector2(0.104, 0.02),
        new THREE.Vector2(0.084, 0.09),
        new THREE.Vector2(0.048, 0.14),
        new THREE.Vector2(0.001, 0.16),
      ],
      14,
    ),
  );
  swiftHeadGeo.rotateX(Math.PI / 2);
  swiftHeadGeo.scale(0.96, 0.84, 1.08);
  swiftHeadGeo.computeVertexNormals();

  const swiftBeakUpperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.012, 0),
    new THREE.Vector3(0, 0.008, 0.068),
    new THREE.Vector3(0, -0.008, 0.128),
    new THREE.Vector3(0, -0.028, 0.16),
  ]);
  const swiftBeakUpperGeo = trackGeo(createTaperedCurveTubeGeo(swiftBeakUpperCurve, 10, 0.032, 0.0025, 7));
  swiftBeakUpperGeo.scale(1.22, 0.7, 1.0);
  swiftBeakUpperGeo.computeVertexNormals();

  const swiftBeakLowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.014, 0.004),
    new THREE.Vector3(0, -0.016, 0.068),
    new THREE.Vector3(0, -0.022, 0.132),
  ]);
  const swiftBeakLowerGeo = trackGeo(createTaperedCurveTubeGeo(swiftBeakLowerCurve, 8, 0.024, 0.002, 6));
  swiftBeakLowerGeo.scale(1.12, 0.58, 1.0);
  swiftBeakLowerGeo.computeVertexNormals();

  const swiftEyeRimMat2 = swiftEyeRimMat;
  swiftEyeRimMat2.emissiveIntensity = 0.38;
  const swiftEyeGeo = trackGeo(new THREE.SphereGeometry(0.028, 10, 8));
  const swiftEyeCrescentCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, -0.022),
    new THREE.Vector3(0.011, -0.025, 0),
    new THREE.Vector3(0, -0.018, 0.022),
  ]);
  const swiftEyeCrescentGeo = trackGeo(createTaperedCurveTubeGeo(swiftEyeCrescentCurve, 8, 0.0028, 0.0012, 5));

  const swiftWingBladeGeoL = trackGeo(createSwiftWingMembraneGeo(-1));
  const swiftWingBladeGeoR = trackGeo(createSwiftWingMembraneGeo(1));
  const buildWingSparPoints = (side: -1 | 1): THREE.Vector3[] =>
    [0, 0.22, 0.48, 0.75, 1.0].map(
      (u) => new THREE.Vector3(swiftWingSpanX(side, u), swiftWingDihedralY(u) + 0.004, swiftWingLeadZ(u) - 0.006),
    );
  const swiftWingSparCurveL = new THREE.CatmullRomCurve3(buildWingSparPoints(-1));
  const swiftWingSparGeoL = trackGeo(createTaperedCurveTubeGeo(swiftWingSparCurveL, 16, 0.022, 0.0045, 6));
  const swiftWingSparCurveR = new THREE.CatmullRomCurve3(buildWingSparPoints(1));
  const swiftWingSparGeoR = trackGeo(createTaperedCurveTubeGeo(swiftWingSparCurveR, 16, 0.022, 0.0045, 6));

  // Widened beveled primary/tail feather vane for cohesive overlapping wing & swallowtail fans
  const featherShape = new THREE.Shape();
  featherShape.moveTo(0, 0);
  featherShape.quadraticCurveTo(0.042, -0.08, 0.03, -0.26);
  featherShape.lineTo(0, -0.34);
  featherShape.lineTo(-0.03, -0.26);
  featherShape.quadraticCurveTo(-0.042, -0.08, 0, 0);
  const swiftFeatherVaneGeo = trackGeo(
    new THREE.ExtrudeGeometry(featherShape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1,
    }),
  );
  swiftFeatherVaneGeo.rotateX(Math.PI / 2);

  // Sculpted swallowtail base hood & curved outer streamer shafts
  const tailCovertShape = new THREE.Shape();
  tailCovertShape.moveTo(-0.06, 0);
  tailCovertShape.lineTo(0.06, 0);
  tailCovertShape.lineTo(0.09, -0.14);
  tailCovertShape.lineTo(0, -0.09);
  tailCovertShape.lineTo(-0.09, -0.14);
  tailCovertShape.closePath();
  const swiftTailHoodGeo = trackGeo(
    new THREE.ExtrudeGeometry(tailCovertShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    }),
  );
  swiftTailHoodGeo.rotateX(Math.PI / 2);

  const swiftStreamerCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.032, 0.006, 0),
    new THREE.Vector3(-0.085, 0.01, -0.22),
    new THREE.Vector3(-0.145, 0.018, -0.48),
  ]);
  const swiftStreamerGeoL = trackGeo(createTaperedCurveTubeGeo(swiftStreamerCurveL, 10, 0.014, 0.003, 5));
  const swiftStreamerCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.032, 0.006, 0),
    new THREE.Vector3(0.085, 0.01, -0.22),
    new THREE.Vector3(0.145, 0.018, -0.48),
  ]);
  const swiftStreamerGeoR = trackGeo(createTaperedCurveTubeGeo(swiftStreamerCurveR, 10, 0.014, 0.003, 5));

  const swifts: THREE.Group[] = [];
  for (let sw = 0; sw < 3; sw++) {
    const sg = new THREE.Group();
    const sTorso = new THREE.Mesh(swiftFuselageGeo, swiftMat);
    sg.add(sTorso);
    const sChest = new THREE.Mesh(swiftBellyCowlGeo, swiftBellyMat);
    sChest.position.set(0, -0.025, 0.02);
    sg.add(sChest);
    const sHead = new THREE.Mesh(swiftHeadGeo, swiftMat);
    sHead.position.set(0, 0.052, 0.37);
    sg.add(sHead);
    const sBeakUp = new THREE.Mesh(swiftBeakUpperGeo, swiftBeakMat);
    sBeakUp.position.set(0, 0.048, 0.49);
    const sBeakLow = new THREE.Mesh(swiftBeakLowerGeo, swiftBeakMat);
    sBeakLow.position.set(0, 0.048, 0.49);
    sg.add(sBeakUp, sBeakLow);

    for (const side of [-1, 1] as const) {
      const sEye = new THREE.Mesh(swiftEyeGeo, swiftEyeMat);
      sEye.position.set(side * 0.068, 0.068, 0.415);
      const sEyeRim = new THREE.Mesh(swiftEyeCrescentGeo, swiftEyeRimMat);
      sEyeRim.position.set(side * 0.072, 0.068, 0.415);
      sEyeRim.rotation.y = side === -1 ? Math.PI : 0;
      sg.add(sEye, sEyeRim);
    }

    // 16 instanced dorsal mantle/scapular contour feathers lying flush along back slope
    const dorsalPlumageInst = trackInst(new THREE.InstancedMesh(swiftFeatherVaneGeo, swiftFeatherMat, 16));
    for (let f = 0; f < 16; f++) {
      const row = Math.floor(f / 4);
      const col = (f % 4) - 1.5;
      dummy.position.set(col * 0.046, 0.098 - row * 0.015, 0.24 - row * 0.125);
      dummy.rotation.set(0.14, col * -0.12, 0);
      dummy.scale.set(1.38, 0.55, 0.52 + row * 0.08);
      dummy.updateMatrix();
      dorsalPlumageInst.setMatrixAt(f, dummy.matrix);
    }
    dorsalPlumageInst.computeBoundingSphere();
    sg.add(dorsalPlumageInst);

    const wingL = new THREE.Group();
    wingL.position.set(-0.072, 0.048, 0.14);
    wingL.add(new THREE.Mesh(swiftWingBladeGeoL, swiftMat));
    wingL.add(new THREE.Mesh(swiftWingSparGeoL, swiftFeatherMat));
    const wingFeathersL = trackInst(new THREE.InstancedMesh(swiftFeatherVaneGeo, swiftFeatherMat, 18));
    for (let f = 0; f < 18; f++) {
      const u = (f + 0.35) / 18;
      const sx = swiftWingSpanX(-1, u);
      const leadZ = swiftWingLeadZ(u);
      const chord = swiftWingChord(u);
      const y = swiftWingDihedralY(u);
      dummy.position.set(sx, y - 0.003, leadZ - chord * 0.32);
      dummy.rotation.set(0.04, -0.18 - u * 0.72, -0.04 - u * 0.1);
      dummy.scale.set(1.12 + (1 - u) * 0.36, 0.75, 0.62 + Math.sin(u * Math.PI) * 0.55);
      dummy.updateMatrix();
      wingFeathersL.setMatrixAt(f, dummy.matrix);
    }
    wingFeathersL.computeBoundingSphere();
    wingL.add(wingFeathersL);
    sg.add(wingL);

    const wingR = new THREE.Group();
    wingR.position.set(0.072, 0.048, 0.14);
    wingR.add(new THREE.Mesh(swiftWingBladeGeoR, swiftMat));
    wingR.add(new THREE.Mesh(swiftWingSparGeoR, swiftFeatherMat));
    const wingFeathersR = trackInst(new THREE.InstancedMesh(swiftFeatherVaneGeo, swiftFeatherMat, 18));
    for (let f = 0; f < 18; f++) {
      const u = (f + 0.35) / 18;
      const sx = swiftWingSpanX(1, u);
      const leadZ = swiftWingLeadZ(u);
      const chord = swiftWingChord(u);
      const y = swiftWingDihedralY(u);
      dummy.position.set(sx, y - 0.003, leadZ - chord * 0.32);
      dummy.rotation.set(0.04, 0.18 + u * 0.72, 0.04 + u * 0.1);
      dummy.scale.set(1.12 + (1 - u) * 0.36, 0.75, 0.62 + Math.sin(u * Math.PI) * 0.55);
      dummy.updateMatrix();
      wingFeathersR.setMatrixAt(f, dummy.matrix);
    }
    wingFeathersR.computeBoundingSphere();
    wingR.add(wingFeathersR);
    sg.add(wingR);

    const tail = new THREE.Group();
    tail.position.set(0, 0.018, -0.44);
    tail.add(new THREE.Mesh(swiftTailHoodGeo, swiftMat));
    tail.add(new THREE.Mesh(swiftStreamerGeoL, swiftMat));
    tail.add(new THREE.Mesh(swiftStreamerGeoR, swiftMat));
    const tailFeathersInst = trackInst(new THREE.InstancedMesh(swiftFeatherVaneGeo, swiftFeatherMat, 8));
    for (let t = 0; t < 8; t++) {
      const sideFrac = (t / 7) * 2 - 1; // -1..+1 forked fan
      dummy.position.set(sideFrac * 0.048, 0.004, -0.02);
      dummy.rotation.set(0.05, sideFrac * 0.34, 0);
      dummy.scale.set(0.95, 1.0, 0.72 + Math.abs(sideFrac) * 0.74);
      dummy.updateMatrix();
      tailFeathersInst.setMatrixAt(t, dummy.matrix);
    }
    tailFeathersInst.computeBoundingSphere();
    tail.add(tailFeathersInst);
    sg.add(tail);

    sg.userData.wingL = wingL;
    sg.userData.wingR = wingR;
    sg.userData.tail = tail;
    sg.position.set((sw - 1) * 7, 4.2 + sw * 0.7, -8 + sw * 3);
    skyGroup.add(sg);
    swifts.push(sg);
  }

  // Colossal Braided Lunar Tear Ring + Helical Strands + 18 Beveled Rune Shards + Shadow Eclipse Core
  const lunarTearMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x101630,
      emissive: 0x455ca6,
      emissiveIntensity: 0.54,
      normalMap: textures.rockNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.rockRoughness,
      roughness: 0.26,
      metalness: 0.34,
      clearcoat: 0.82,
      clearcoatRoughness: 0.14,
      iridescence: 0.86,
      iridescenceIOR: 1.4,
    }),
  );
  applyNocturnalFresnelShader(lunarTearMat, 0x9ec4ff, 2.05, 0.58, 'lunar_tear_ring');

  const tearBaseGeo = trackGeo(new THREE.TorusGeometry(5.6, 0.17, 14, 72));
  const tbPos = tearBaseGeo.attributes.position;
  for (let i = 0; i < tbPos.count; i++) {
    const vx = tbPos.getX(i);
    const vy = tbPos.getY(i);
    const vz = tbPos.getZ(i);
    const theta = Math.atan2(vy, vx);
    const rMain = Math.hypot(vx, vy);
    const flute = 1.0 + Math.cos(theta * 18) * 0.022;
    const ridge = Math.sin(theta * 36) * 0.04;
    tbPos.setXYZ(i, (vx / rMain) * rMain * flute, (vy / rMain) * rMain * flute, vz + ridge);
  }
  tearBaseGeo.computeVertexNormals();
  const lunarTearRing = new THREE.Mesh(tearBaseGeo, lunarTearMat);
  lunarTearRing.position.set(0, 9.0, -14.2);
  lunarTearRing.rotation.x = 0.48;

  const tearStrandMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbe2ff,
      emissive: 0x628ef0,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 0.9,
      iridescence: 0.9,
    }),
  );
  for (let strandIdx = 0; strandIdx < 2; strandIdx++) {
    const phaseSign = strandIdx === 0 ? 1 : -1;
    const braidPts: THREE.Vector3[] = [];
    const segs = 48;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const twist = a * 9 * phaseSign;
      const r = 5.6 + Math.cos(twist) * 0.24;
      const z = Math.sin(twist) * 0.24;
      braidPts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
    }
    const braidCurve = new THREE.CatmullRomCurve3(braidPts, true);
    const braidGeo = trackGeo(new THREE.TubeGeometry(braidCurve, 96, 0.055, 7, true));
    lunarTearRing.add(new THREE.Mesh(braidGeo, tearStrandMat));
  }

  // Inner counter-rotating beveled crescent lunar seal ring
  const innerSealProfile = [
    new THREE.Vector2(4.42, -0.07),
    new THREE.Vector2(4.58, -0.09),
    new THREE.Vector2(4.66, 0.0),
    new THREE.Vector2(4.58, 0.09),
    new THREE.Vector2(4.42, 0.07),
    new THREE.Vector2(4.38, 0.0),
    new THREE.Vector2(4.42, -0.07),
  ];
  const innerSealGeo = trackGeo(new THREE.LatheGeometry(innerSealProfile, 48));
  innerSealGeo.rotateX(Math.PI / 2);
  const innerSealRing = new THREE.Mesh(innerSealGeo, tearStrandMat);
  lunarTearRing.add(innerSealRing);
  lunarTearRing.userData.innerSealRing = innerSealRing;

  // 18 beveled crescent-diamond lunar sigil shards arrayed around the ring
  const sigilShape = new THREE.Shape();
  sigilShape.moveTo(0, 0.42);
  sigilShape.lineTo(0.18, 0.06);
  sigilShape.lineTo(0, -0.34);
  sigilShape.lineTo(-0.18, 0.06);
  sigilShape.closePath();
  const sigilGeo = trackGeo(
    new THREE.ExtrudeGeometry(sigilShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2,
    }),
  );
  sigilGeo.center();
  const lunarSigilInst = trackInst(new THREE.InstancedMesh(sigilGeo, tearStrandMat, 18));
  const sigilDummy = new THREE.Object3D();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rad = i % 2 === 0 ? 5.98 : 5.18;
    sigilDummy.position.set(Math.cos(a) * rad, Math.sin(a) * rad, (i % 2 === 0 ? 1 : -1) * 0.14);
    sigilDummy.rotation.set(0, 0, a - Math.PI / 2);
    const sc = i % 3 === 0 ? 1.18 : 0.82;
    sigilDummy.scale.set(sc, sc, sc);
    sigilDummy.updateMatrix();
    lunarSigilInst.setMatrixAt(i, sigilDummy.matrix);
  }
  lunarSigilInst.instanceMatrix.needsUpdate = true;
  lunarTearRing.add(lunarSigilInst);
  skyGroup.add(lunarTearRing);

  // Sculpted Sky Zereshek Shadow-Silk Knots (braided trefoil core + restraint hoops + 6 orbiting pinions + moonstone heart)
  const zereshCoreGeo = trackGeo(new THREE.TorusKnotGeometry(0.26, 0.072, 60, 10, 2, 3));
  const zcPos = zereshCoreGeo.attributes.position;
  for (let i = 0; i < zcPos.count; i++) {
    const vx = zcPos.getX(i);
    const vy = zcPos.getY(i);
    const vz = zcPos.getZ(i);
    const twist = 1.0 + Math.sin(Math.atan2(vz, vx) * 6.0 + vy * 8.0) * 0.06;
    zcPos.setXYZ(i, vx * twist, vy * 1.12, vz * twist);
  }
  zereshCoreGeo.computeVertexNormals();

  const zereshHoopGeo = trackGeo(new THREE.TorusGeometry(0.46, 0.022, 7, 28));
  const zereshTailGeo = trackGeo(
    createTaperedCurveTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.34, 0),
        new THREE.Vector3(0.06, -0.58, -0.04),
        new THREE.Vector3(-0.04, -0.82, 0.03),
      ]),
      10,
      0.042,
      0.008,
      6,
    ),
  );
  const zereshPinionShape = new THREE.Shape();
  zereshPinionShape.moveTo(0, 0.14);
  zereshPinionShape.lineTo(0.048, 0.01);
  zereshPinionShape.lineTo(0, -0.09);
  zereshPinionShape.lineTo(-0.048, 0.01);
  zereshPinionShape.closePath();
  const zereshPinionGeo = trackGeo(
    new THREE.ExtrudeGeometry(zereshPinionShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 1,
    }),
  );
  zereshPinionGeo.center();
  const zereshHeartGeo = trackGeo(new THREE.OctahedronGeometry(0.125, 1));
  const zereshHeartStdMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      emissive: 0x7398ff,
      emissiveIntensity: 1.45,
      roughness: 0.12,
      clearcoat: 0.95,
    }),
  );
  const zereshHeartCrownMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfff0d4,
      emissive: 0xffba66,
      emissiveIntensity: 1.75,
      roughness: 0.12,
      clearcoat: 0.98,
    }),
  );
  const zereshHoopMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x222c4a,
      emissive: 0x3b4d8a,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.56,
      clearcoat: 0.72,
    }),
  );

  const zereshkiMeshes: THREE.Mesh[] = ZERESHKI_ANCHORS.map((zp, zi) => {
    const isCentralHeart = zi === 4;
    const knotMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: isCentralHeart ? 0x11102a : 0x0d1024,
        emissive: isCentralHeart ? 0x4f6bc2 : 0x32296e,
        emissiveIntensity: isCentralHeart ? 0.56 : 0.42,
        normalMap: textures.spiderLegBandNormal,
        normalScale: new THREE.Vector2(1.25, 1.25),
        roughnessMap: textures.spiderChitinRoughness,
        roughness: 0.22,
        metalness: 0.38,
        clearcoat: 0.92,
        clearcoatRoughness: 0.12,
        iridescence: 0.7,
      }),
    );
    applyNocturnalFresnelShader(
      knotMat,
      isCentralHeart ? 0xaec8ff : 0x867eff,
      2.1,
      0.58,
      isCentralHeart ? 'zeresh_knot_heart' : 'zeresh_knot_outer',
    );
    const zm = new THREE.Mesh(zereshCoreGeo, knotMat);
    zm.position.set(zp.x, groundHeightAt(zp.x, zp.z, 'sky') + zp.y + 1.15, zp.z);

    const hoopA = new THREE.Mesh(zereshHoopGeo, zereshHoopMat);
    hoopA.rotation.set(0.62, zi * 0.5, 0.38);
    const hoopB = new THREE.Mesh(zereshHoopGeo, tearStrandMat);
    hoopB.scale.setScalar(0.86);
    hoopB.rotation.set(-0.54, zi * 0.7 + 0.8, -0.46);
    const tailMesh = new THREE.Mesh(zereshTailGeo, knotMat);
    const heartMesh = new THREE.Mesh(
      zereshHeartGeo,
      isCentralHeart ? zereshHeartCrownMat : zereshHeartStdMat,
    );

    const pinionsInst = trackInst(new THREE.InstancedMesh(zereshPinionGeo, tearStrandMat, 6));
    const pDummy = new THREE.Object3D();
    for (let pi = 0; pi < 6; pi++) {
      const a = (pi / 6) * Math.PI * 2;
      pDummy.position.set(Math.cos(a) * 0.54, Math.sin(a * 2) * 0.14, Math.sin(a) * 0.54);
      pDummy.rotation.set(0.25, -a + Math.PI / 2, (pi % 2 === 0 ? 1 : -1) * 0.32);
      pDummy.scale.setScalar(isCentralHeart ? 1.15 : 0.94);
      pDummy.updateMatrix();
      pinionsInst.setMatrixAt(pi, pDummy.matrix);
    }
    pinionsInst.instanceMatrix.needsUpdate = true;

    zm.add(hoopA, hoopB, tailMesh, heartMesh, pinionsInst);
    skyGroup.add(zm);
    return zm;
  });

  const shadowCoreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x090b18,
      emissive: 0x35488a,
      emissiveIntensity: 0.68,
      normalMap: textures.rockNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: textures.rockRoughness,
      roughness: 0.22,
      metalness: 0.36,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      iridescence: 0.72,
      iridescenceIOR: 1.44,
    }),
  );
  applyNocturnalFresnelShader(shadowCoreMat, 0x7ea8ff, 1.85, 0.82, 'shadow_core_eclipse');

  // Sculpted cleaved obsidian monolith nucleus + equatorial eclipse rifts
  const shadowNucleusGeo = trackGeo(new THREE.IcosahedronGeometry(0.95, 2));
  const snPos = shadowNucleusGeo.attributes.position;
  for (let i = 0; i < snPos.count; i++) {
    const vx = snPos.getX(i);
    const vy = snPos.getY(i);
    const vz = snPos.getZ(i);
    const len = Math.max(0.001, Math.hypot(vx, vy, vz));
    const nx = vx / len;
    const ny = vy / len;
    const nz = vz / len;
    const spire = 1.0 + Math.abs(ny) * 0.26;
    const cleat = Math.sin(Math.atan2(nz, nx) * 6.0) * 0.14 * (1.0 - Math.abs(ny) * 0.5);
    const rift = Math.exp(-ny * ny * 16.0) * 0.18;
    const r = (0.94 + cleat - rift) * spire;
    snPos.setXYZ(i, nx * r, ny * r * 1.15, nz * r);
  }
  shadowNucleusGeo.computeVertexNormals();
  const shadowCoreMesh = new THREE.Mesh(shadowNucleusGeo, shadowCoreMat);
  shadowCoreMesh.position.set(0, groundHeightAt(0, -11.5, 'sky') + 3.0, -11.5);

  const shadowTendrilMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d1024,
      emissive: 0x453588,
      emissiveIntensity: 0.58,
      normalMap: textures.spiderLegBandNormal,
      roughness: 0.3,
      metalness: 0.24,
      clearcoat: 0.72,
    }),
  );
  applyNocturnalFresnelShader(shadowTendrilMat, 0x9378ff, 2.1, 0.65, 'shadow_tendril');

  // Counter-tilted beveled obsidian containment gyro-rings
  const gyroProfile = [
    new THREE.Vector2(1.42, -0.05),
    new THREE.Vector2(1.56, -0.06),
    new THREE.Vector2(1.62, 0.0),
    new THREE.Vector2(1.56, 0.06),
    new THREE.Vector2(1.42, 0.05),
    new THREE.Vector2(1.38, 0.0),
    new THREE.Vector2(1.42, -0.05),
  ];
  const gyroRingGeoA = trackGeo(new THREE.LatheGeometry(gyroProfile, 28));
  const eclipseGyroA = new THREE.Mesh(gyroRingGeoA, shadowCoreMat);
  eclipseGyroA.rotation.set(0.55, 0.2, 0.42);
  shadowCoreMesh.add(eclipseGyroA);

  const eclipseGyroB = new THREE.Mesh(gyroRingGeoA, shadowTendrilMat);
  eclipseGyroB.scale.setScalar(1.22);
  eclipseGyroB.rotation.set(-0.62, 0.4, -0.48);
  shadowCoreMesh.add(eclipseGyroB);

  // 6 sinuous curving shadow-filament tendrils coiling outward
  const tendrilsGroup = new THREE.Group();
  for (let ti = 0; ti < 6; ti++) {
    const baseAng = (ti / 6) * Math.PI * 2;
    const tPts: THREE.Vector3[] = [];
    for (let step = 0; step < 5; step++) {
      const f = step / 4;
      const rad = 0.66 + f * 1.48;
      const swirl = baseAng + f * 1.15;
      const lift = (ti % 2 === 0 ? 1 : -1) * Math.sin(f * Math.PI * 0.85) * 0.82 + f * 0.35;
      tPts.push(new THREE.Vector3(Math.cos(swirl) * rad, lift, Math.sin(swirl) * rad));
    }
    const tCurve = new THREE.CatmullRomCurve3(tPts);
    const tendrilGeo = trackGeo(createTaperedCurveTubeGeo(tCurve, 18, 0.115, 0.015, 7));
    tendrilsGroup.add(new THREE.Mesh(tendrilGeo, shadowTendrilMat));
  }
  shadowCoreMesh.add(tendrilsGroup);

  // 32 orbiting beveled obsidian crystal shards in a tilted accretion crown
  const shardShape = new THREE.Shape();
  shardShape.moveTo(0, 0.28);
  shardShape.lineTo(0.095, 0.02);
  shardShape.lineTo(0, -0.18);
  shardShape.lineTo(-0.095, 0.02);
  shardShape.closePath();
  const obsidianShardGeo = trackGeo(
    new THREE.ExtrudeGeometry(shardShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 2,
    }),
  );
  obsidianShardGeo.center();
  const shadowShardInst = trackInst(
    new THREE.InstancedMesh(obsidianShardGeo, shadowTendrilMat, 32),
  );
  const shardDummy = new THREE.Object3D();
  for (let si = 0; si < 32; si++) {
    const ang = (si / 32) * Math.PI * 2;
    const orbitR = 1.42 + (si % 4) * 0.26;
    const elev = Math.sin(ang * 3 + si) * 0.62;
    shardDummy.position.set(Math.cos(ang) * orbitR, elev, Math.sin(ang) * orbitR);
    shardDummy.rotation.set(ang * 0.7, ang + 0.5, (si % 3 - 1) * 0.45);
    const sc = 0.65 + (si % 5) * 0.16;
    shardDummy.scale.set(sc, sc * 1.25, sc);
    shardDummy.updateMatrix();
    shadowShardInst.setMatrixAt(si, shardDummy.matrix);
  }
  shadowShardInst.instanceMatrix.needsUpdate = true;
  shadowCoreMesh.add(shadowShardInst);

  // Inner eclipse corona glow halo
  const coronaMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7aa4ff,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const coronaHalo = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.12, 1.48, 32)), coronaMat);
  coronaHalo.rotation.x = 0.25;
  shadowCoreMesh.add(coronaHalo);

  shadowCoreMesh.userData.eclipseGyroA = eclipseGyroA;
  shadowCoreMesh.userData.eclipseGyroB = eclipseGyroB;
  shadowCoreMesh.userData.tendrilsGroup = tendrilsGroup;
  shadowCoreMesh.userData.shardInst = shadowShardInst;
  shadowCoreMesh.userData.coronaMat = coronaMat;

  skyGroup.add(shadowCoreMesh);

  const burstCount = 120;
  const burstPos = new Float32Array(burstCount * 3);
  for (let b = 0; b < burstCount; b++) {
    const a = (b / burstCount) * Math.PI * 10;
    const rad = 0.6 + (b / burstCount) * 7.5;
    burstPos[b * 3] = Math.cos(a) * rad;
    burstPos[b * 3 + 1] = Math.sin(b * 0.7) * 2.2;
    burstPos[b * 3 + 2] = Math.sin(a) * rad;
  }
  const burstGeo = trackGeo(new THREE.BufferGeometry());
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xf4f9ff,
      size: 0.28,
      transparent: true,
      opacity: 0.95,
    }),
  );
  const moonStarsBurst = new THREE.Points(burstGeo, burstMat);
  moonStarsBurst.position.set(0, 2.2, -11.5);
  moonStarsBurst.visible = false;
  skyGroup.add(moonStarsBurst);

  // -------------------------------------------------------------------------
  // EXPANSION 1 VISTA: Old Yard & Moonlit Glass Greenhouse
  // -------------------------------------------------------------------------
  const ghBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8f7443,
      roughness: 0.42,
      metalness: 0.72,
    }),
  );
  const ghSlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2b3b42,
      roughness: 0.85,
      metalness: 0.08,
    }),
  );
  const ghGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xa6ede4,
      emissive: 0x21585c,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.22,
      roughness: 0.14,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const ghSlatePath = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(12.2, 0.12, 16.5)),
    ghSlateMat,
  );
  ghSlatePath.position.set(0, 0.02, -6.2);
  ghSlatePath.receiveShadow = !isSoftwareGl;
  greenhouseGroup.add(ghSlatePath);

  const ghArchGeo = trackGeo(new THREE.TorusGeometry(6.8, 0.14, 8, 28, Math.PI));
  for (const az of [-0.6, -4.6, -8.8, -13.2]) {
    const arch = new THREE.Mesh(ghArchGeo, ghBrassMat);
    arch.position.set(0, 0.06, az);
    greenhouseGroup.add(arch);
  }
  const ghRidge = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 13.8, 8)),
    ghBrassMat,
  );
  ghRidge.rotation.x = Math.PI / 2;
  ghRidge.position.set(0, 6.82, -6.9);
  greenhouseGroup.add(ghRidge);

  const ghGlassVault = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(6.72, 6.72, 13.2, 18, 1, true, 0, Math.PI)),
    ghGlassMat,
  );
  ghGlassVault.rotation.z = Math.PI / 2;
  ghGlassVault.rotation.y = Math.PI / 2;
  ghGlassVault.position.set(0, 0.08, -6.9);
  greenhouseGroup.add(ghGlassVault);

  const ghPrismSpots = [
    { x: -4.8, z: -4.5 },
    { x: 4.8, z: -4.5 },
    { x: 0.0, z: -12.4 },
  ];
  const ghPrismGeo = trackGeo(new THREE.OctahedronGeometry(0.42, 0));
  const ghPedGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.36, 0.78, 8));
  const ghPrismMeshes: THREE.Mesh[] = ghPrismSpots.map((sp) => {
    const gy = groundHeightAt(sp.x, sp.z, 'greenhouse');
    const ped = new THREE.Mesh(ghPedGeo, ghBrassMat);
    ped.position.set(sp.x, gy + 0.39, sp.z);
    greenhouseGroup.add(ped);
    const pMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9ef8ff,
        emissive: 0x35b8d4,
        emissiveIntensity: 0.85,
        roughness: 0.15,
        metalness: 0.25,
      }),
    );
    const prism = new THREE.Mesh(ghPrismGeo, pMat);
    prism.position.set(sp.x, gy + 1.12, sp.z);
    greenhouseGroup.add(prism);
    return prism;
  });

  // Verzil's abandoned lantern & giant muddy boot track vignette at (-3.2, 2.8)
  const ghLanternMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: 0xff8c24,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
  );
  const ghVerzilLantern = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.44, 8)),
    ghLanternMat,
  );
  ghVerzilLantern.position.set(-3.2, 0.24, 2.8);
  const ghBootPrint = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.58, 0.62, 0.06, 12)),
    ghSlateMat,
  );
  ghBootPrint.scale.set(0.68, 1, 1.45);
  ghBootPrint.position.set(-2.3, 0.08, 2.6);
  const ghLanternLight = new THREE.PointLight(0xff9f42, 1.8, 7.5, 2);
  ghLanternLight.position.set(-3.2, 0.72, 2.8);
  greenhouseGroup.add(ghVerzilLantern, ghBootPrint, ghLanternLight);

  // -------------------------------------------------------------------------
  // EXPANSION 2 VISTA: Underhive Rebellion (Mycelial Catacombs & Queen Throne)
  // -------------------------------------------------------------------------
  const uhPillarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x321c38,
      roughness: 0.88,
      metalness: 0.08,
    }),
  );
  const uhFungusCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x62d6c8,
      emissive: 0x267580,
      emissiveIntensity: 0.65,
      roughness: 0.42,
    }),
  );
  const uhColPositions = [
    [-9.5, -2.5],
    [9.5, -2.5],
    [-10.2, -9.5],
    [10.2, -9.5],
    [-6.8, -16.2],
    [6.8, -16.2],
  ];
  const uhPillarGeo = trackGeo(new THREE.CylinderGeometry(0.68, 1.05, 8.8, 8));
  const uhCapGeo = trackGeo(new THREE.ConeGeometry(0.95, 0.55, 10));
  for (const [cx, cz] of uhColPositions) {
    const pil = new THREE.Mesh(uhPillarGeo, uhPillarMat);
    pil.position.set(cx, 4.3, cz);
    underhiveGroup.add(pil);
    const cap = new THREE.Mesh(uhCapGeo, uhFungusCapMat);
    cap.position.set(cx * 0.86, 1.65, cz);
    underhiveGroup.add(cap);
  }
  const uhVentSpots = [
    { x: -6.2, z: -1.8 },
    { x: 6.2, z: -2.2 },
    { x: 0.0, z: -6.8 },
  ];
  const uhVentGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.68, 1.05, 10));
  const uhVentMeshes: THREE.Mesh[] = uhVentSpots.map((sp) => {
    const ventMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff9f59,
        emissive: 0xd94826,
        emissiveIntensity: 1.15,
        roughness: 0.4,
      }),
    );
    const vm = new THREE.Mesh(uhVentGeo, ventMat);
    vm.position.set(sp.x, 0.52, sp.z);
    underhiveGroup.add(vm);
    return vm;
  });

  const uhAraneaRig = createPavutinModel(textures, false, 'aranea');
  uhAraneaRig.root.position.set(-4.4, 0.02, -10.4);
  uhAraneaRig.root.rotation.y = Math.PI * 0.28;
  underhiveGroup.add(uhAraneaRig.root);

  const uhShrineRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.92, 0.065, 8, 24)),
    uhFungusCapMat,
  );
  uhShrineRing.rotation.x = Math.PI / 2;
  uhShrineRing.position.set(-4.4, 0.08, -10.4);
  underhiveGroup.add(uhShrineRing);

  const uhQueenRoot = new THREE.Group();
  const uhQueenBodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b2216,
      emissive: 0x5c220a,
      emissiveIntensity: 0.35,
      roughness: 0.26,
      metalness: 0.38,
      clearcoat: 0.9,
    }),
  );
  const uhQueenGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf6b94e,
      emissive: 0xb05a14,
      emissiveIntensity: 0.62,
      roughness: 0.25,
      metalness: 0.4,
    }),
  );
  const uhQThorax = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.66, 14, 10)), uhQueenBodyMat);
  uhQThorax.position.set(0, 1.35, 0);
  const uhQAbdomen = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.88, 14, 12)), uhQueenGoldMat);
  uhQAbdomen.scale.set(0.86, 0.86, 1.48);
  uhQAbdomen.position.set(0, 1.35, -1.25);
  const uhQHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.44, 12, 10)), uhQueenBodyMat);
  uhQHead.position.set(0, 1.48, 0.74);
  const uhQCrown = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.06, 6, 14)), uhQueenGoldMat);
  uhQCrown.rotation.x = Math.PI / 2;
  uhQCrown.position.set(0, 1.88, 0.72);
  const uhQWingL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 0.56)), ghGlassMat);
  uhQWingL.position.set(-0.98, 1.72, -0.25);
  uhQWingL.rotation.set(-0.4, -0.4, 0.15);
  const uhQWingR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 0.56)), ghGlassMat);
  uhQWingR.position.set(0.98, 1.72, -0.25);
  uhQWingR.rotation.set(-0.4, 0.4, -0.15);
  uhQueenRoot.add(uhQThorax, uhQAbdomen, uhQHead, uhQCrown, uhQWingL, uhQWingR);
  uhQueenRoot.position.set(0.2, 0.1, -13.6);
  underhiveGroup.add(uhQueenRoot);

  const uhAmbLight = new THREE.PointLight(0xff8e47, 1.9, 14, 1.8);
  uhAmbLight.position.set(0.2, 3.4, -10.5);
  underhiveGroup.add(uhAmbLight);

  // -------------------------------------------------------------------------
  // EXPANSION 3 VISTA: Elder Uspokh's Dreaming Hollow (Memory Sanctum)
  // -------------------------------------------------------------------------
  const memMandalaMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa6c8ff,
      emissive: 0x4b74e8,
      emissiveIntensity: 0.92,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85,
    }),
  );
  for (const rad of [2.4, 4.6, 7.2]) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(rad, 0.055, 8, 42)),
      memMandalaMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.08, -6.5);
    memoryGroup.add(ring);
  }
  const memMirrorDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.95, 28)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0c1a38,
        emissive: 0x1e4c9c,
        emissiveIntensity: 0.42,
        roughness: 0.04,
        metalness: 0.85,
        clearcoat: 1.0,
      }),
    ),
  );
  memMirrorDisc.rotation.x = -Math.PI / 2;
  memMirrorDisc.position.set(7.2, 0.05, -2.5);
  memoryGroup.add(memMirrorDisc);

  const memTrialSpots = [
    { x: -7.2, z: -2.5, color: 0x70f2d2 },
    { x: 7.2, z: -2.5, color: 0xb5d6ff },
    { x: -5.4, z: -10.8, color: 0xffd56b },
    { x: 5.4, z: -10.8, color: 0xd09cff },
  ];
  const memOrbGeo = trackGeo(new THREE.OctahedronGeometry(0.45, 1));
  const memTrialOrbs: THREE.Mesh[] = memTrialSpots.map((sp) => {
    const gy = groundHeightAt(sp.x, sp.z, 'memory');
    const orbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: sp.color,
        emissive: sp.color,
        emissiveIntensity: 0.95,
        roughness: 0.18,
      }),
    );
    const orb = new THREE.Mesh(memOrbGeo, orbMat);
    orb.position.set(sp.x, gy + 1.15, sp.z);
    memoryGroup.add(orb);
    return orb;
  });

  const memUspokhRig = createPavutinModel(textures, true, 'uspokh');
  memUspokhRig.root.position.set(0, groundHeightAt(0, -12.8, 'memory') + 0.02, -12.8);
  memUspokhRig.root.rotation.y = 0;
  memoryGroup.add(memUspokhRig.root);

  // -------------------------------------------------------------------------
  // EXPANSION 4 VISTA: White Comet & Winter Canopy
  // -------------------------------------------------------------------------
  const winIceMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9f2ff,
      emissive: 0x3b78a8,
      emissiveIntensity: 0.32,
      roughness: 0.12,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1.0,
    }),
  );
  const winCometGroup = new THREE.Group();
  const winCometCore = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(2.1, 18, 14)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xc2eeff,
        emissiveIntensity: 1.9,
        roughness: 0.1,
        fog: false,
      }),
    ),
  );
  const winCometTail = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(2.6, 15.0, 14, 1, true)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x9fdcff,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    ),
  );
  winCometTail.position.set(5.4, 3.6, -1.5);
  winCometTail.rotation.z = -1.05;
  winCometGroup.add(winCometCore, winCometTail);
  winCometGroup.position.set(-11.5, 18.0, -42.0);
  winterGroup.add(winCometGroup);

  const winSpireGeo = trackGeo(new THREE.ConeGeometry(0.42, 3.2, 6));
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const rx = Math.cos(a) * 14.2;
    const rz = -5.5 + Math.sin(a) * 12.6;
    if (rz > 1.5 && Math.abs(rx) < 5.5) continue;
    const sp = new THREE.Mesh(winSpireGeo, winIceMat);
    sp.position.set(rx, groundHeightAt(rx, rz, 'winter') + 1.5, rz);
    winterGroup.add(sp);
  }

  const winBrazierSpots = [
    { x: -6.8, z: -1.8 },
    { x: 6.8, z: -2.4 },
    { x: 0.0, z: -8.8 },
  ];
  const winBrazierGlowMats: THREE.MeshStandardMaterial[] = winBrazierSpots.map((sp) => {
    const gy = groundHeightAt(sp.x, sp.z, 'winter');
    const bowl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.34, 0.45, 8)),
      uhPillarMat,
    );
    bowl.position.set(sp.x, gy + 0.32, sp.z);
    winterGroup.add(bowl);

    const coalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd07a,
        emissive: 0xff7b1c,
        emissiveIntensity: 1.6,
        roughness: 0.2,
      }),
    );
    const coals = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 10, 8)), coalMat);
    coals.scale.set(1, 0.58, 1);
    coals.position.set(sp.x, gy + 0.56, sp.z);
    const bLight = new THREE.PointLight(0xff9c42, 2.1, 8.2, 2);
    bLight.position.set(sp.x, gy + 1.05, sp.z);
    winterGroup.add(coals, bLight);
    return coalMat;
  });

  const winCrownSpots = [
    { x: 0.0, z: -15.6 },
    { x: 4.8, z: -12.4 },
    { x: 0.0, z: -9.6 },
    { x: -4.8, z: -12.4 },
  ];
  const winCrownRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.8, 0.08, 8, 36)),
    winIceMat,
  );
  winCrownRing.rotation.x = Math.PI / 2;
  winCrownRing.position.set(0, groundHeightAt(0, -12.4, 'winter') + 0.14, -12.5);
  winterGroup.add(winCrownRing);

  const winCrownStarMeshes: THREE.Mesh[] = winCrownSpots.map((sp) => {
    const gy = groundHeightAt(sp.x, sp.z, 'winter');
    const sMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x99d9ff,
        emissive: 0x3b86ff,
        emissiveIntensity: 0.65,
        roughness: 0.16,
      }),
    );
    const star = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.42, 0)), sMat);
    star.position.set(sp.x, gy + 1.25, sp.z);
    winterGroup.add(star);
    return star;
  });

  const winUpdraftHelices: THREE.Mesh[] = [
    { x: -3.4, z: -5.4 },
    { x: 3.4, z: -5.4 },
  ].map((sp) => {
    const gy = groundHeightAt(sp.x, sp.z, 'winter');
    const hx = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.15, 0.045, 6, 22)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xb6ecff,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    hx.rotation.x = Math.PI / 2;
    hx.position.set(sp.x, gy + 1.4, sp.z);
    winterGroup.add(hx);
    return hx;
  });

  // Pooled Dynamic Rain Streaks (200 InstancedMesh streaks scaled by quality tier, visible in rainy/stormy weather)
  const rainDropGeo = trackGeo(new THREE.PlaneGeometry(0.024, 0.72));
  const rainDropMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xc2e2ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const rainInstances = new THREE.InstancedMesh(rainDropGeo, rainDropMat, 200);
  rainInstances.frustumCulled = false;
  rainInstances.visible = false;
  scene.add(rainInstances);

  const realmVistas: RealmVistasHandle = {
    fieldsGroup,
    thicketGroup,
    fortressGroup,
    skyGroup,
    greenhouseGroup,
    underhiveGroup,
    memoryGroup,
    winterGroup,
    windmillBlades,
    mowerRig,
    bootShadowDiscs,
    verzilGiants,
    fieldShardMeshes,
    thicketStringMeshes,
    livingUspokhRig,
    araneaRig,
    araneaCocoon,
    queenRig,
    swifts,
    shelterLeafPositions,
    lunarTearRing,
    zereshkiMeshes,
    shadowCoreMesh,
    moonStarsBurst,
    ghPrismMeshes,
    ghVerzilLantern,
    uhVentMeshes,
    uhAraneaRig,
    uhQueenRoot,
    memUspokhRig,
    memTrialOrbs,
    memMirrorDisc,
    winBrazierGlowMats,
    winCrownStarMeshes,
    winCometGroup,
    winUpdraftHelices,
  };

  let activeRealmState: ActRealm = 'hollow';
  const setActiveRealm = (realm: ActRealm): void => {
    activeRealmState = realm;
    fieldsGroup.visible = realm === 'fields';
    thicketGroup.visible = realm === 'thicket';
    fortressGroup.visible = realm === 'fortress';
    skyGroup.visible = realm === 'sky';
    greenhouseGroup.visible = realm === 'greenhouse';
    underhiveGroup.visible = realm === 'underhive';
    memoryGroup.visible = realm === 'memory';
    winterGroup.visible = realm === 'winter';

    const isExpansionRealm =
      realm === 'greenhouse' ||
      realm === 'underhive' ||
      realm === 'memory' ||
      realm === 'winter';
    const showHollowScenery = !isExpansionRealm;
    for (let hi = 0; hi < hollowOnlyVisuals.length; hi++) {
      hollowOnlyVisuals[hi].visible = showHollowScenery;
    }

    const showHollowPond = realm === 'hollow';
    pondWaterMesh.visible = showHollowPond;
    pondMistInst.visible = showHollowPond;
    pondRipplesInst.visible = showHollowPond;
    pondFireflyLight.visible = showHollowPond;

    const showCelestialMoon = realm !== 'underhive' && realm !== 'fortress';
    moonMesh.visible = showCelestialMoon;
    moonHalo.visible = showCelestialMoon;
    moonBeamsGroup.visible = showCelestialMoon;

    anchors.forEach((a, idx) => {
      const aRealm = a.realm ?? 'hollow';
      const show = isExpansionRealm ? aRealm === realm : aRealm === 'hollow' || aRealm === realm;
      dummy.position.set(a.position.x, a.position.y - 0.015, a.position.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(show ? 0.88 : 0, show ? 1.32 : 0, show ? 0.88 : 0);
      dummy.updateMatrix();
      anchorDewInst.setMatrixAt(idx, dummy.matrix);
    });
    anchorDewInst.instanceMatrix.needsUpdate = true;
    void activeRealmState;
  };

  // Quality-based instancing budget (cuts GPU draw pressure dramatically on lower presets)
  const maxFernCount = fernInstances.count;
  const maxCloverCount = cloverInstances.count;
  const maxLeafCount = fallenLeafInstances.count;
  const maxMistCount = mistInstances.count;
  const maxWindStreaksCount = windStreaksInst.count;
  const maxRainCount = rainInstances.count;

  const applyQualityBudget = (tier: GraphicsQuality, perfScale = 1.0): void => {
    const scale = Math.max(0.35, Math.min(1.0, perfScale));
    const decorRatio =
      (tier === 'lowest' || tier === 'low'
        ? 0.0
        : tier === 'medium'
          ? 0.45
          : tier === 'high'
            ? 0.7
            : 1.0) * scale;
    terrainManager.setQualityBudget(tier, perfScale);
    fernInstances.count = Math.floor(maxFernCount * decorRatio);
    cloverInstances.count = Math.floor(maxCloverCount * decorRatio);
    fallenLeafInstances.count = Math.floor(maxLeafCount * decorRatio);
    mistInstances.count = Math.floor(maxMistCount * decorRatio);
    windStreaksInst.count =
      tier === 'lowest'
        ? 0
        : tier === 'low'
          ? Math.floor(maxWindStreaksCount * 0.45 * scale)
          : tier === 'medium'
            ? Math.floor(maxWindStreaksCount * 0.72 * scale)
            : Math.floor(maxWindStreaksCount * scale);
    rainInstances.count =
      tier === 'lowest'
        ? 0
        : tier === 'low'
          ? Math.floor(maxRainCount * 0.35 * scale)
          : tier === 'medium'
            ? Math.floor(maxRainCount * 0.65 * scale)
            : Math.floor(maxRainCount * scale);
  };

  // Chapter 3 Great Anchor Sculpted Cradle Steles, Tapered Light-Beacons & Astrolabe Crowns
  const beaconBeamGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.58, -5.25),
        new THREE.Vector2(0.32, -2.6),
        new THREE.Vector2(0.18, 0.0),
        new THREE.Vector2(0.24, 2.8),
        new THREE.Vector2(0.12, 5.25),
      ],
      16,
    ),
  );
  const rawCrownSpire = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.005, -0.44),
      new THREE.Vector2(0.18, -0.14),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.17, 0.16),
      new THREE.Vector2(0.005, 0.48),
    ],
    8,
  );
  const rawCrownHalo = new THREE.TorusGeometry(0.34, 0.028, 8, 22);
  const rawCrownFinial = new THREE.OctahedronGeometry(0.068, 0);
  const beaconCrownGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawCrownSpire },
      { geo: rawCrownHalo, rot: [0.38, 0, 0.24] },
      { geo: rawCrownFinial, pos: [0.34, 0.04, 0], scale: [0.85, 1.4, 0.85] },
      { geo: rawCrownFinial, pos: [-0.34, -0.04, 0], scale: [0.85, 1.4, 0.85] },
      { geo: rawCrownFinial, pos: [0, 0.14, 0.31], scale: [0.85, 1.4, 0.85] },
      { geo: rawCrownFinial, pos: [0, -0.14, -0.31], scale: [0.85, 1.4, 0.85] },
    ]),
  );
  rawCrownSpire.dispose();
  rawCrownHalo.dispose();
  rawCrownFinial.dispose();

  const rawBeaconPlinth = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.68, -0.06),
      new THREE.Vector2(0.64, 0.05),
      new THREE.Vector2(0.46, 0.14),
      new THREE.Vector2(0.34, 0.22),
      new THREE.Vector2(0.24, 0.08),
    ],
    8,
  );
  const prongCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.46, 0.08, 0),
    new THREE.Vector3(0.56, 0.42, 0),
    new THREE.Vector3(0.36, 0.72, 0),
  ]);
  const rawBeaconProng = createTaperedCurveTubeGeo(prongCurve, 10, 0.075, 0.025, 6);
  const beaconBaseGeo = trackGeo(
    bakeAndMergeParts([
      { geo: rawBeaconPlinth },
      { geo: rawBeaconProng, rot: [0, 0, 0] },
      { geo: rawBeaconProng, rot: [0, (Math.PI * 2) / 3, 0] },
      { geo: rawBeaconProng, rot: [0, (Math.PI * 4) / 3, 0] },
    ]),
  );
  rawBeaconPlinth.dispose();
  rawBeaconProng.dispose();

  const greatAnchorBeacons = ['anchor_stump', 'anchor_left_birch', 'anchor_right_birch'].map(
    (anchorId) => {
      const anc = anchors.find((a) => a.id === anchorId)!;
      const g = new THREE.Group();
      const gy = groundHeightAt(anc.position.x, anc.position.z);
      g.position.set(anc.position.x, gy, anc.position.z);
      g.visible = false;

      const plinth = new THREE.Mesh(beaconBaseGeo, nearRockMat);
      g.add(plinth);

      const beamMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x70f2ff,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      beamMat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vBeamV;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBeamV = uv.y;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vBeamV;')
          .replace(
            '#include <dithering_fragment>',
            `
            float endFade = smoothstep(0.0, 0.14, vBeamV) * smoothstep(1.0, 0.38, vBeamV);
            gl_FragColor.a *= endFade;
            #include <dithering_fragment>
            `,
          );
      };
      beamMat.customProgramCacheKey = () => 'beacon_beam_fade_v1';

      const beam = new THREE.Mesh(beaconBeamGeo, beamMat);
      beam.position.set(0, 5.2, 0);
      g.add(beam);

      const haloMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe6fbff,
          emissive: 0x70f2ff,
          emissiveIntensity: 1.85,
          roughness: 0.14,
          metalness: 0.1,
          transparent: true,
          opacity: 0.92,
        }),
      );
      applyNocturnalFresnelShader(haloMat, 0xcffaff, 2.1, 0.5, 'beacon_crown_fresnel');
      const crown = new THREE.Mesh(beaconCrownGeo, haloMat);
      crown.position.set(0, Math.max(2.6, anc.position.y - gy + 1.45), 0);
      g.add(crown);

      scene.add(g);
      return { id: anchorId, group: g, beamMat, haloMat, crown };
    },
  );

  const dynamicRoots = new Set<THREE.Object3D>([
    uspokh.root,
    moonBeamsGroup,
    sacredFrameLight,
    greatFrameGlade,
    moonMesh,
    pantryLight,
    pondFireflyLight,
    pondRipplesInst,
    uspokhLeafShadow,
    windStreaksInst,
    rainInstances,
    anchorDewInst,
    pondWaterMesh,
    pondMistInst,
    moonBudCalyxInst,
    moonBudGlowInst,
    rootCacheBarkInst,
    rootCacheAmberInst,
    mothCocoonShellInst,
    mothCocoonCoreInst,
    ...greatAnchorBeacons.map((b) => b.group),
    fieldsGroup,
    thicketGroup,
    fortressGroup,
    skyGroup,
    greenhouseGroup,
    underhiveGroup,
    memoryGroup,
    winterGroup,
    terrainManager.group,
  ]);
  const isDynamicObject = (obj: THREE.Object3D): boolean => {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (dynamicRoots.has(cur)) return true;
      cur = cur.parent;
    }
    return false;
  };
  scene.traverse((obj) => {
    if (obj === scene || isDynamicObject(obj)) return;
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.InstancedMesh ||
      obj instanceof THREE.Points ||
      obj instanceof THREE.Group
    ) {
      obj.matrixAutoUpdate = false;
      obj.updateMatrix();
    }
  });

  return {
    anchors,
    anchorDewInst,
    anchorIndexById,
    colliders,
    nettleZones,
    nettleLeafInstances,
    fernInstances,
    terrainManager,
    windStreaksInst,
    rainInstances,
    lodRocks,
    cloverInstances,
    fallenLeafInstances,
    mistInstances,
    moonBudCalyxInst,
    moonBudGlowInst,
    rootCacheBarkInst,
    rootCacheAmberInst,
    mothCocoonShellInst,
    mothCocoonCoreInst,
    greatAnchorBeacons,
    realmVistas,
    setActiveRealm,
    applyQualityBudget,
    pondWaterMesh,
    pondMistInst,
    pondRipplesInst,
    pondWaterUniforms,
    pondMistUniforms,
    pondFireflyPositions,
    pondFireflyLight,
    uspokh,
    windTimeUniform,
    windStrengthUniform,
    windEnabledUniform,
    spiderBrushUniform,
    moonBeamsGroup,
    moonBeamMat: beamMat,
    anchorDewMat,
    sacredFrameLight,
    greatFrameGlade,
    moonMesh,
    pantryLight,
    uspokhLeafShadow,
    dispose: () => {
      terrainManager.dispose();
      uspokh.dispose?.();
      livingUspokhRig.dispose?.();
      araneaRig.dispose?.();
      uhAraneaRig.dispose?.();
      memUspokhRig.dispose?.();
      nettleLeafInstances.dispose();
      fernInstances.dispose();
      windStreaksInst.dispose();
      rainInstances.dispose();
      cloverInstances.dispose();
      fallenLeafInstances.dispose();
      mistInstances.dispose();
      anchorDewInst.dispose();
      pondMistInst.dispose();
      pondRipplesInst.dispose();
      moonBudCalyxInst.dispose();
      moonBudGlowInst.dispose();
      rootCacheBarkInst.dispose();
      rootCacheAmberInst.dispose();
      mothCocoonShellInst.dispose();
      mothCocoonCoreInst.dispose();
      disposableInstancedMeshes.forEach((im) => im.dispose());
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
    },
  };
}
