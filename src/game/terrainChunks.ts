import * as THREE from 'three';
import {
  CHUNK_RADIUS,
  CHUNK_SEGMENTS,
  CHUNK_SIZE,
  chunkCoordKey,
  getActiveChunkCoordsSorted,
  GRASS_MAX_RADIUS,
  isPointInProtectedClearing,
  mulberry32,
  POND_WATER_SURFACE_Y,
  REALM_TERRAIN_CONFIGS,
  terrainChunkSurfaceHeightAt,
  terrainVertexColor,
  worldToChunkCoord,
  type ChunkCoordItem,
} from './terrain';
import type { ActRealm, GraphicsQuality, ObstacleCollider } from './types';

interface TreePropData {
  x: number;
  y: number;
  z: number;
  scale: number;
  sy: number;
  rotY: number;
  leanX: number;
  leanZ: number;
  isBirch: boolean;
  r: number;
  g: number;
  b: number;
  crownBaseHue: number;
}

interface RockPropData {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  rotY: number;
}

interface StumpPropData {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY: number;
}

interface GrassPropData {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  cosRotY: number;
  sinRotY: number;
  r: number;
  g: number;
  b: number;
}

interface CachedChunkData {
  key: string;
  realm: ActRealm;
  cx: number;
  cz: number;
  heights: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  trees: TreePropData[];
  rocks: RockPropData[];
  stumps: StumpPropData[];
  grass: GrassPropData[];
  colliders: ObstacleCollider[];
}

interface ActiveChunkSlot {
  key: string;
  cx: number;
  cz: number;
  mesh: THREE.Mesh;
  data: CachedChunkData;
}

export interface ChunkTerrainMaterialsAndGeos {
  terrainMat: THREE.Material;
  pineBarkMat: THREE.Material;
  birchBarkMat: THREE.Material;
  canopyMat: THREE.Material;
  rockMat: THREE.Material;
  stumpMat: THREE.Material;
  grassMat: THREE.Material;
  trunkGeo: THREE.BufferGeometry;
  crownGeo: THREE.BufferGeometry;
  rockGeo: THREE.BufferGeometry;
  stumpGeo: THREE.BufferGeometry;
  grassGeo: THREE.BufferGeometry;
}

const VERTS_PER_SIDE = CHUNK_SEGMENTS + 1;
const VERTEX_COUNT = VERTS_PER_SIDE * VERTS_PER_SIDE;
const MAX_ACTIVE_CHUNKS = (CHUNK_RADIUS * 2 + 1) * (CHUNK_RADIUS * 2 + 1); // 25
const MAX_CACHED_CHUNKS = 75;
const CROWNS_PER_TREE = 3;

const MAX_PINE_INSTANCES = 320;
const MAX_BIRCH_INSTANCES = 160;
const MAX_CROWN_INSTANCES = (MAX_PINE_INSTANCES + MAX_BIRCH_INSTANCES) * CROWNS_PER_TREE;
const MAX_ROCK_INSTANCES = 200;
const MAX_STUMP_INSTANCES = 140;
const MAX_GRASS_INSTANCES = 1200;

const _rgbTmp: [number, number, number] = [1, 1, 1];
const _dummy = new THREE.Object3D();
const _tint = new THREE.Color(1, 1, 1);
const CROWN_RGB_BY_REALM: Record<ActRealm, readonly [number, number, number][]> = (() => {
  const col = new THREE.Color();
  const buildSet = (hue: number, sat: number, lights: readonly [number, number, number]) =>
    lights.map((light, c) => {
      col.setHSL(hue + c * 0.025, sat, light);
      return [col.r, col.g, col.b] as [number, number, number];
    });
  return {
    hollow: buildSet(0.35, 0.36, [0.54, 0.62, 0.7]),
    fields: buildSet(0.35, 0.36, [0.54, 0.62, 0.7]),
    thicket: buildSet(0.42, 0.36, [0.34, 0.4, 0.46]),
    fortress: buildSet(0.35, 0.36, [0.54, 0.62, 0.7]),
    sky: buildSet(0.52, 0.26, [0.38, 0.38, 0.38]),
    greenhouse: buildSet(0.39, 0.4, [0.46, 0.56, 0.64]),
    underhive: buildSet(0.75, 0.34, [0.36, 0.44, 0.52]),
    memory: buildSet(0.58, 0.42, [0.42, 0.5, 0.6]),
    winter: buildSet(0.56, 0.18, [0.76, 0.84, 0.92]),
  };
})();

function hashChunkSeed(realmSeed: number, cx: number, cz: number): number {
  let h =
    (Math.imul(realmSeed | 0, 1597334677) +
      Math.imul(cx | 0, 374761393) +
      Math.imul(cz | 0, 668265263)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function buildDeterministicChunkData(realm: ActRealm, cx: number, cz: number): CachedChunkData {
  const key = chunkCoordKey(realm, cx, cz);
  const cfg = REALM_TERRAIN_CONFIGS[realm];

  const heights = new Float32Array(VERTEX_COUNT);
  const normals = new Float32Array(VERTEX_COUNT * 3);
  const uvs = new Float32Array(VERTEX_COUNT * 2);
  const colors = new Float32Array(VERTEX_COUNT * 3);

  const originX = cx * CHUNK_SIZE;
  const originZ = cz * CHUNK_SIZE;
  const half = CHUNK_SIZE * 0.5;
  const step = CHUNK_SIZE / CHUNK_SEGMENTS;
  const eps = 0.6;

  let vi = 0;
  for (let row = 0; row < VERTS_PER_SIDE; row++) {
    const wz = originZ - half + row * step;
    for (let col = 0; col < VERTS_PER_SIDE; col++) {
      const wx = originX - half + col * step;
      const h = terrainChunkSurfaceHeightAt(wx, wz, realm);
      heights[vi] = h;

      // Cross-chunk seamless analytical/finite-difference normals
      const hL = terrainChunkSurfaceHeightAt(wx - eps, wz, realm);
      const hR = terrainChunkSurfaceHeightAt(wx + eps, wz, realm);
      const hD = terrainChunkSurfaceHeightAt(wx, wz - eps, realm);
      const hU = terrainChunkSurfaceHeightAt(wx, wz + eps, realm);
      const nx = hL - hR;
      const ny = 2 * eps;
      const nz = hD - hU;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const n3 = vi * 3;
      normals[n3] = nx * invLen;
      normals[n3 + 1] = ny * invLen;
      normals[n3 + 2] = nz * invLen;

      // World-locked UVs matching original 48 repeats / 240m texture scale
      const u2 = vi * 2;
      uvs[u2] = wx / 240;
      uvs[u2 + 1] = -wz / 240;

      const slope = 1 - normals[n3 + 1];
      terrainVertexColor(wx, wz, h, slope, realm, _rgbTmp);
      colors[n3] = _rgbTmp[0];
      colors[n3 + 1] = _rgbTmp[1];
      colors[n3 + 2] = _rgbTmp[2];

      vi++;
    }
  }

  const trees: TreePropData[] = [];
  const rocks: RockPropData[] = [];
  const stumps: StumpPropData[] = [];
  const grass: GrassPropData[] = [];
  const colliders: ObstacleCollider[] = [];

  if (realm !== 'fortress') {
    const rng = mulberry32(hashChunkSeed(cfg.seed, cx, cz));

    // Keep immediate hollow inner theater cleanly open for handcrafted props
    const minDistFromCenterHollow = realm === 'hollow' ? 24 : 0;

    // 1. Procedural Trees
    const treeAttempts = Math.round(cfg.treeDensity * 1.45);
    for (let i = 0; i < treeAttempts && trees.length < cfg.treeDensity; i++) {
      const lx = (rng() - 0.5) * (CHUNK_SIZE - 4);
      const lz = (rng() - 0.5) * (CHUNK_SIZE - 4);
      const wx = originX + lx;
      const wz = originZ + lz;
      if (minDistFromCenterHollow > 0 && wx * wx + wz * wz < minDistFromCenterHollow * minDistFromCenterHollow) {
        continue;
      }
      if (isPointInProtectedClearing(wx, wz, realm, 2.2)) continue;

      const gy = terrainChunkSurfaceHeightAt(wx, wz, realm);
      if (realm === 'hollow' && gy < POND_WATER_SURFACE_Y + 0.18) continue;

      let tooClose = false;
      for (let t = 0; t < trees.length; t++) {
        const dx = wx - trees[t].x;
        const dz = wz - trees[t].z;
        if (dx * dx + dz * dz < 36) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const scale = (realm === 'sky' ? 1.1 : 0.85) + rng() * 0.55;
      const sy = 0.88 + rng() * 0.48;
      const isBirch = rng() < cfg.birchRatio;
      const rotY = rng() * Math.PI * 2;
      const leanX = (rng() - 0.5) * 0.1;
      const leanZ = (rng() - 0.5) * 0.1;

      _tint.setHSL(
        isBirch ? 0.1 : 0.08 + rng() * 0.14,
        isBirch ? 0.06 : 0.14 + rng() * 0.08,
        isBirch ? 0.82 + rng() * 0.14 : 0.62 + rng() * 0.18,
      );
      trees.push({
        x: wx,
        y: gy - 0.3,
        z: wz,
        scale,
        sy,
        rotY,
        leanX,
        leanZ,
        isBirch,
        r: _tint.r,
        g: _tint.g,
        b: _tint.b,
        crownBaseHue: realm === 'thicket' ? 0.42 : realm === 'sky' ? 0.52 : 0.35,
      });

      if (realm !== 'sky') {
        colliders.push({
          id: `proc_tree_${cx}_${cz}_${trees.length}`,
          kind: 'tree',
          x: wx,
          z: wz,
          radius: 0.82 * scale,
          topY: gy + 20 * sy,
          climbable: false,
        });
      }
    }

    // 2. Procedural Boulders
    const rockAttempts = Math.round(cfg.rockDensity * 1.5);
    for (let i = 0; i < rockAttempts && rocks.length < cfg.rockDensity; i++) {
      const wx = originX + (rng() - 0.5) * (CHUNK_SIZE - 3);
      const wz = originZ + (rng() - 0.5) * (CHUNK_SIZE - 3);
      if (realm === 'hollow' && wx * wx + wz * wz < 21 * 21) continue;
      if (isPointInProtectedClearing(wx, wz, realm, 1.4)) continue;

      const gy = terrainChunkSurfaceHeightAt(wx, wz, realm);
      if (realm === 'hollow' && gy < POND_WATER_SURFACE_Y + 0.12) continue;

      const sx = 0.9 + rng() * 0.85;
      const sy = 0.68 + rng() * 0.58;
      const sz = 0.85 + rng() * 0.78;
      rocks.push({
        x: wx,
        y: gy + sy * 0.25,
        z: wz,
        sx,
        sy,
        sz,
        rotY: rng() * Math.PI * 2,
      });

      if (realm !== 'sky') {
        colliders.push({
          id: `proc_rock_${cx}_${cz}_${rocks.length}`,
          kind: 'rock',
          x: wx,
          z: wz,
          radius: Math.max(sx, sz) * 0.76,
          topY: gy + sy * 0.85,
          climbable: sy < 0.98,
        });
      }
    }

    // 3. Procedural Stumps
    if (cfg.stumpDensity > 0 && realm !== 'sky') {
      const stumpAttempts = cfg.stumpDensity * 2;
      for (let i = 0; i < stumpAttempts && stumps.length < cfg.stumpDensity; i++) {
        const wx = originX + (rng() - 0.5) * (CHUNK_SIZE - 4);
        const wz = originZ + (rng() - 0.5) * (CHUNK_SIZE - 4);
        if (realm === 'hollow' && wx * wx + wz * wz < 20 * 20) continue;
        if (isPointInProtectedClearing(wx, wz, realm, 1.2)) continue;
        const gy = terrainChunkSurfaceHeightAt(wx, wz, realm);
        if (realm === 'hollow' && gy < POND_WATER_SURFACE_Y + 0.14) continue;
        stumps.push({
          x: wx,
          y: gy - 0.06,
          z: wz,
          scale: 0.72 + rng() * 0.55,
          rotY: rng() * Math.PI * 2,
        });
      }
    }

    // 4. Procedural Grass Candidates (strictly rendered only <= 30m from player)
    if (cfg.grassDensity > 0) {
      const attempts = Math.round(cfg.grassDensity * 1.45);
      for (let i = 0; i < attempts && grass.length < cfg.grassDensity; i++) {
        const wx = originX + (rng() - 0.5) * CHUNK_SIZE;
        const wz = originZ + (rng() - 0.5) * CHUNK_SIZE;
        const gy = terrainChunkSurfaceHeightAt(wx, wz, realm);
        if (realm === 'hollow') {
          if (gy < POND_WATER_SURFACE_Y + 0.06) continue;
          const dxL = wx - 0.4;
          const dzL = wz - 3.2;
          if (dxL * dxL + dzL * dzL < 1.8225) continue;
          if (wx > -5.1 && wx < 5.6 && wz > -1.05 && wz < 2.15) continue;
        } else if (realm === 'fields') {
          const dxD = wx + 11.5;
          const dzD = wz - 6.2;
          if (dxD * dxD + dzD * dzD < 12.96) continue;
          const dxM = wx - 3.4;
          const dzM = wz + 17.5;
          if (dxM * dxM + dzM * dzM < 7.84) continue;
        }

        // Dense grass near birch clearings & hollow edges
        const isBirchBias =
          realm === 'hollow' &&
          ((wx + 10.8) * (wx + 10.8) + (wz + 14.2) * (wz + 14.2) < 196 ||
            (wx - 12.4) * (wx - 12.4) + (wz + 13.2) * (wz + 13.2) < 196);
        const s =
          (realm === 'fields' ? 0.78 : isBirchBias ? 0.68 : 0.58) + rng() * 0.44;
        const syScale = (realm === 'fields' ? 1.15 : 0.88) + rng() * 0.34;
        const rotY = rng() * Math.PI * 2;
        _tint.setHSL(
          realm === 'thicket' ? 0.36 + rng() * 0.05 : 0.3 + rng() * 0.05,
          realm === 'thicket' ? 0.28 : 0.36,
          realm === 'thicket' ? 0.44 + rng() * 0.2 : 0.58 + rng() * 0.26,
        );
        grass.push({
          x: wx,
          y: gy - 0.03,
          z: wz,
          sx: s,
          sy: s * syScale,
          cosRotY: Math.cos(rotY),
          sinRotY: Math.sin(rotY),
          r: _tint.r,
          g: _tint.g,
          b: _tint.b,
        });
      }
    }
  }

  return {
    key,
    realm,
    cx,
    cz,
    heights,
    normals,
    uvs,
    colors,
    trees,
    rocks,
    stumps,
    grass,
    colliders,
  };
}

export class ChunkTerrainManager {
  public readonly group = new THREE.Group();
  private readonly isSoftwareGl: boolean;
  private readonly activeRadius: number;
  private readonly poolCount: number;
  private readonly baseColliders: ObstacleCollider[];
  private readonly targetColliders: ObstacleCollider[];

  private readonly freeMeshPool: THREE.Mesh[] = [];
  private readonly activeChunks = new Map<string, ActiveChunkSlot>();
  private readonly chunkCache = new Map<string, CachedChunkData>();
  private readonly desiredCoordsScratch: ChunkCoordItem[] = [];
  private readonly desiredKeysScratch: string[] = [];
  private readonly desiredKeySet = new Set<string>();
  private readonly releaseKeysScratch: string[] = [];

  private readonly pineTrunksInst: THREE.InstancedMesh;
  private readonly birchTrunksInst: THREE.InstancedMesh;
  private readonly treeCrownsInst: THREE.InstancedMesh;
  private readonly rocksInst: THREE.InstancedMesh;
  private readonly stumpsInst: THREE.InstancedMesh;
  private readonly grassInst: THREE.InstancedMesh;

  private activeRealm: ActRealm | null = null;
  private lastCenterCx = Number.NaN;
  private lastCenterCz = Number.NaN;
  private lastGrassX = Number.NaN;
  private lastGrassZ = Number.NaN;
  private allDesiredMounted = false;
  private propsDirty = true;
  private grassDirty = true;

  private nearRatio = 1.0;
  private decorRatio = 1.0;
  private totalGrassCandidates = 0;
  private grassSettingVisible = true;

  private readonly terrainGeos: THREE.BufferGeometry[] = [];
  private readonly terrainMat: THREE.Material;

  constructor(
    scene: THREE.Scene,
    assets: ChunkTerrainMaterialsAndGeos,
    colliders: ObstacleCollider[],
    isSoftwareGl: boolean,
  ) {
    this.isSoftwareGl = isSoftwareGl;
    this.activeRadius = isSoftwareGl ? 1 : CHUNK_RADIUS;
    this.poolCount = (this.activeRadius * 2 + 1) * (this.activeRadius * 2 + 1);
    this.terrainMat = assets.terrainMat;
    this.targetColliders = colliders;
    this.baseColliders = colliders.slice();
    this.group.name = 'proceduralTerrainGroup';

    // Pre-allocate pooled chunk geometries & meshes (5x5 = 25 on GPU, 3x3 = 9 on software GL)
    const poolCount = this.poolCount;
    for (let i = 0; i < poolCount; i++) {
      const geo = new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE, CHUNK_SEGMENTS, CHUNK_SEGMENTS);
      geo.rotateX(-Math.PI / 2);
      const colAttr = new THREE.BufferAttribute(new Float32Array(VERTEX_COUNT * 3), 3);
      geo.setAttribute('color', colAttr);
      this.terrainGeos.push(geo);

      const mesh = new THREE.Mesh(geo, this.terrainMat);
      mesh.receiveShadow = !isSoftwareGl;
      mesh.castShadow = false;
      mesh.visible = false;
      mesh.matrixAutoUpdate = false;
      this.group.add(mesh);
      this.freeMeshPool.push(mesh);
    }

    const initInst = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      maxCount: number,
      castShadow: boolean,
      receiveShadow: boolean,
      withColor: boolean,
    ): THREE.InstancedMesh => {
      const inst = new THREE.InstancedMesh(geo, mat, maxCount);
      inst.castShadow = castShadow;
      inst.receiveShadow = receiveShadow;
      inst.frustumCulled = false;
      if (withColor) {
        inst.setColorAt(0, _tint.setRGB(1, 1, 1));
      }
      inst.count = 0;
      this.group.add(inst);
      return inst;
    };

    // Large props cast & receive shadows only when !isSoftwareGl; zero shadows on grass!
    this.pineTrunksInst = initInst(
      assets.trunkGeo,
      assets.pineBarkMat,
      MAX_PINE_INSTANCES,
      !isSoftwareGl,
      !isSoftwareGl,
      true,
    );
    this.birchTrunksInst = initInst(
      assets.trunkGeo,
      assets.birchBarkMat,
      MAX_BIRCH_INSTANCES,
      !isSoftwareGl,
      !isSoftwareGl,
      true,
    );
    this.treeCrownsInst = initInst(
      assets.crownGeo,
      assets.canopyMat,
      MAX_CROWN_INSTANCES,
      false,
      !isSoftwareGl,
      true,
    );
    this.rocksInst = initInst(
      assets.rockGeo,
      assets.rockMat,
      MAX_ROCK_INSTANCES,
      !isSoftwareGl,
      !isSoftwareGl,
      false,
    );
    this.stumpsInst = initInst(
      assets.stumpGeo,
      assets.stumpMat,
      MAX_STUMP_INSTANCES,
      false,
      !isSoftwareGl,
      false,
    );
    this.grassInst = initInst(
      assets.grassGeo,
      assets.grassMat,
      MAX_GRASS_INSTANCES,
      false,
      false,
      true,
    );

    scene.add(this.group);
  }

  public setGrassVisible(visible: boolean): void {
    this.grassSettingVisible = visible;
    this.grassInst.visible = visible && this.grassInst.count > 0;
  }

  public setQualityBudget(tier: GraphicsQuality, perfScale = 1.0): void {
    const scale = Math.max(0.35, Math.min(1.0, perfScale));
    this.nearRatio =
      (tier === 'lowest'
        ? 0.18
        : tier === 'low'
          ? 0.34
          : tier === 'medium'
            ? 0.54
            : tier === 'high'
              ? 0.74
              : 1.0) * scale;
    this.decorRatio =
      tier === 'lowest'
        ? 0.45
        : tier === 'low'
          ? 0.65
          : tier === 'medium'
            ? 0.85
            : 1.0;
    this.grassInst.count = Math.min(
      MAX_GRASS_INSTANCES,
      Math.floor(this.totalGrassCandidates * this.nearRatio),
    );
    this.grassInst.visible = this.grassSettingVisible && this.grassInst.count > 0;
    this.propsDirty = true;
  }

  private getOrBuildChunkData(realm: ActRealm, cx: number, cz: number): { data: CachedChunkData; wasGenerated: boolean } {
    const key = chunkCoordKey(realm, cx, cz);
    const cached = this.chunkCache.get(key);
    if (cached) {
      // Touch LRU order
      this.chunkCache.delete(key);
      this.chunkCache.set(key, cached);
      return { data: cached, wasGenerated: false };
    }
    const built = buildDeterministicChunkData(realm, cx, cz);
    this.chunkCache.set(key, built);
    if (this.chunkCache.size > MAX_CACHED_CHUNKS) {
      for (const oldKey of this.chunkCache.keys()) {
        if (!this.activeChunks.has(oldKey)) {
          this.chunkCache.delete(oldKey);
          break;
        }
      }
    }
    return { data: built, wasGenerated: true };
  }

  private mountChunkToPooledMesh(data: CachedChunkData): void {
    const mesh = this.freeMeshPool.pop();
    if (!mesh) return;
    const geo = mesh.geometry as THREE.PlaneGeometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const normAttr = geo.attributes.normal as THREE.BufferAttribute;
    const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
    const colAttr = geo.attributes.color as THREE.BufferAttribute;

    const posArr = posAttr.array as Float32Array;
    for (let i = 0; i < VERTEX_COUNT; i++) {
      posArr[i * 3 + 1] = data.heights[i];
    }
    (normAttr.array as Float32Array).set(data.normals);
    (uvAttr.array as Float32Array).set(data.uvs);
    (colAttr.array as Float32Array).set(data.colors);

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    geo.computeBoundingSphere();

    mesh.position.set(data.cx * CHUNK_SIZE, 0, data.cz * CHUNK_SIZE);
    mesh.updateMatrix();
    mesh.visible = true;
    this.activeChunks.set(data.key, {
      key: data.key,
      cx: data.cx,
      cz: data.cz,
      mesh,
      data,
    });
  }

  private releaseChunkSlot(key: string, slot: ActiveChunkSlot): void {
    slot.mesh.visible = false;
    this.freeMeshPool.push(slot.mesh);
    this.activeChunks.delete(key);
  }

  /**
   * Streams terrain chunks around (playerX, playerZ) for `realm`.
   * Caps newly built chunks to `maxBuildsPerFrame` (default 1 during runtime frames),
   * while synchronously priming the immediate 3x3 spawn area on realm transitions.
   */
  public update(
    playerX: number,
    playerZ: number,
    realm: ActRealm,
    maxBuildsPerFrame = 1,
  ): void {
    let budget = maxBuildsPerFrame;
    if (this.activeRealm !== realm) {
      this.activeRealm = realm;
      this.lastCenterCx = Number.NaN;
      this.lastCenterCz = Number.NaN;
      this.lastGrassX = Number.NaN;
      this.lastGrassZ = Number.NaN;
      this.allDesiredMounted = false;
      this.releaseKeysScratch.length = 0;
      for (const key of this.activeChunks.keys()) {
        this.releaseKeysScratch.push(key);
      }
      for (let i = 0; i < this.releaseKeysScratch.length; i++) {
        const key = this.releaseKeysScratch[i];
        const slot = this.activeChunks.get(key);
        if (slot) this.releaseChunkSlot(key, slot);
      }
      // On realm switch / initial load, prime immediate 3x3 neighborhood synchronously
      budget = Math.max(budget, 9);
      this.propsDirty = true;
      this.grassDirty = true;
    }

    const centerCx = worldToChunkCoord(playerX);
    const centerCz = worldToChunkCoord(playerZ);
    const chunkChanged = centerCx !== this.lastCenterCx || centerCz !== this.lastCenterCz;

    if (chunkChanged || !this.allDesiredMounted) {
      const coords = getActiveChunkCoordsSorted(
        playerX,
        playerZ,
        this.activeRadius,
        this.desiredCoordsScratch,
      );
      this.desiredKeysScratch.length = coords.length;
      for (let i = 0; i < coords.length; i++) {
        this.desiredKeysScratch[i] = chunkCoordKey(realm, coords[i].cx, coords[i].cz);
      }

      if (chunkChanged) {
        this.lastCenterCx = centerCx;
        this.lastCenterCz = centerCz;
        this.desiredKeySet.clear();
        for (let i = 0; i < coords.length; i++) {
          this.desiredKeySet.add(this.desiredKeysScratch[i]);
        }
        this.releaseKeysScratch.length = 0;
        for (const key of this.activeChunks.keys()) {
          if (!this.desiredKeySet.has(key)) {
            this.releaseKeysScratch.push(key);
          }
        }
        if (this.releaseKeysScratch.length > 0) {
          for (let i = 0; i < this.releaseKeysScratch.length; i++) {
            const key = this.releaseKeysScratch[i];
            const slot = this.activeChunks.get(key);
            if (slot) this.releaseChunkSlot(key, slot);
          }
          this.propsDirty = true;
          this.grassDirty = true;
        }
      }

      // Stream missing chunks in closest-first order, strictly bounded per frame
      let buildsUsed = 0;
      let mountedAny = false;
      for (let i = 0; i < coords.length; i++) {
        const c = coords[i];
        const key = this.desiredKeysScratch[i];
        if (this.activeChunks.has(key)) continue;
        if (buildsUsed >= budget) break;
        const { data, wasGenerated } = this.getOrBuildChunkData(realm, c.cx, c.cz);
        this.mountChunkToPooledMesh(data);
        mountedAny = true;
        if (wasGenerated || buildsUsed > 0 || budget <= 1) {
          buildsUsed++;
        }
      }

      this.allDesiredMounted = this.activeChunks.size >= this.poolCount;
      if (mountedAny) {
        this.propsDirty = true;
        this.grassDirty = true;
      }
    }

    if (this.propsDirty) {
      this.rebuildActivePropInstances(realm);
      this.propsDirty = false;
    }

    if (REALM_TERRAIN_CONFIGS[realm].grassDensity === 0) {
      if (this.totalGrassCandidates !== 0 || this.grassInst.visible) {
        this.totalGrassCandidates = 0;
        this.grassInst.count = 0;
        this.grassInst.visible = false;
      }
      this.grassDirty = false;
      return;
    }

    const movedGrassDistSq = Number.isNaN(this.lastGrassX)
      ? Infinity
      : (playerX - this.lastGrassX) * (playerX - this.lastGrassX) +
        (playerZ - this.lastGrassZ) * (playerZ - this.lastGrassZ);

    if (this.grassDirty || movedGrassDistSq >= 12.25) {
      this.lastGrassX = playerX;
      this.lastGrassZ = playerZ;
      this.rebuildGrassInstances(playerX, playerZ);
      this.grassDirty = false;
    }
  }

  private rebuildActivePropInstances(realm: ActRealm): void {
    let pineIdx = 0;
    let birchIdx = 0;
    let crownIdx = 0;
    let rockIdx = 0;
    let stumpIdx = 0;

    // Reset dynamic colliders tail while preserving handcrafted base colliders
    this.targetColliders.length = this.baseColliders.length;
    for (let i = 0; i < this.baseColliders.length; i++) {
      this.targetColliders[i] = this.baseColliders[i];
    }

    const skipTreesForPerf = this.isSoftwareGl || this.decorRatio < 0.5 ? 2 : 1;
    const crownsForPerf = this.isSoftwareGl ? 1 : this.decorRatio < 0.7 ? 2 : CROWNS_PER_TREE;

    for (const slot of this.activeChunks.values()) {
      const { data } = slot;

      for (let i = 0; i < data.colliders.length; i++) {
        this.targetColliders.push(data.colliders[i]);
      }

      // Trees + Crowns
      for (let i = 0; i < data.trees.length; i += skipTreesForPerf) {
        const t = data.trees[i];
        _dummy.position.set(t.x, t.y, t.z);
        _dummy.rotation.set(t.leanX, t.rotY, t.leanZ);
        _dummy.scale.set(t.scale, t.sy, t.scale);
        _dummy.updateMatrix();
        _tint.setRGB(t.r, t.g, t.b);

        if (t.isBirch) {
          if (birchIdx < MAX_BIRCH_INSTANCES) {
            this.birchTrunksInst.setMatrixAt(birchIdx, _dummy.matrix);
            this.birchTrunksInst.setColorAt(birchIdx, _tint);
            birchIdx++;
          }
        } else if (pineIdx < MAX_PINE_INSTANCES) {
          this.pineTrunksInst.setMatrixAt(pineIdx, _dummy.matrix);
          this.pineTrunksInst.setColorAt(pineIdx, _tint);
          pineIdx++;
        }

        const crownPalette = CROWN_RGB_BY_REALM[realm];
        for (let c = 0; c < crownsForPerf; c++) {
          if (crownIdx >= MAX_CROWN_INSTANCES) break;
          const ang = t.rotY + c * 1.57;
          const spread = (1.35 - c * 0.14) * t.scale;
          _dummy.position.set(
            t.x + Math.cos(ang) * spread,
            t.y + (5.2 + c * 2.8) * t.sy,
            t.z + Math.sin(ang) * spread,
          );
          _dummy.rotation.set(-0.2 + (c % 2) * 0.22, ang, 0.1);
          const cs = t.scale * (1.18 - c * 0.12);
          _dummy.scale.setScalar(cs);
          _dummy.updateMatrix();
          this.treeCrownsInst.setMatrixAt(crownIdx, _dummy.matrix);
          const rgb = crownPalette[c % 3];
          _tint.setRGB(rgb[0], rgb[1], rgb[2]);
          this.treeCrownsInst.setColorAt(crownIdx, _tint);
          crownIdx++;
        }
      }

      // Rocks
      for (let i = 0; i < data.rocks.length && rockIdx < MAX_ROCK_INSTANCES; i++) {
        const r = data.rocks[i];
        _dummy.position.set(r.x, r.y, r.z);
        _dummy.rotation.set(0.05 * (i % 3), r.rotY, -0.04 * (i % 2));
        _dummy.scale.set(r.sx, r.sy, r.sz);
        _dummy.updateMatrix();
        this.rocksInst.setMatrixAt(rockIdx++, _dummy.matrix);
      }

      // Stumps
      for (let i = 0; i < data.stumps.length && stumpIdx < MAX_STUMP_INSTANCES; i++) {
        const st = data.stumps[i];
        _dummy.position.set(st.x, st.y, st.z);
        _dummy.rotation.set(0.04, st.rotY, -0.03);
        _dummy.scale.setScalar(st.scale);
        _dummy.updateMatrix();
        this.stumpsInst.setMatrixAt(stumpIdx++, _dummy.matrix);
      }
    }

    this.pineTrunksInst.count = pineIdx;
    this.birchTrunksInst.count = birchIdx;
    this.treeCrownsInst.count = crownIdx;
    this.rocksInst.count = rockIdx;
    this.stumpsInst.count = stumpIdx;

    this.pineTrunksInst.visible = pineIdx > 0;
    this.birchTrunksInst.visible = birchIdx > 0;
    this.treeCrownsInst.visible = crownIdx > 0;
    this.rocksInst.visible = rockIdx > 0;
    this.stumpsInst.visible = stumpIdx > 0;

    if (pineIdx > 0) {
      this.pineTrunksInst.instanceMatrix.needsUpdate = true;
      if (this.pineTrunksInst.instanceColor) this.pineTrunksInst.instanceColor.needsUpdate = true;
    }
    if (birchIdx > 0) {
      this.birchTrunksInst.instanceMatrix.needsUpdate = true;
      if (this.birchTrunksInst.instanceColor) this.birchTrunksInst.instanceColor.needsUpdate = true;
    }
    if (crownIdx > 0) {
      this.treeCrownsInst.instanceMatrix.needsUpdate = true;
      if (this.treeCrownsInst.instanceColor) this.treeCrownsInst.instanceColor.needsUpdate = true;
    }
    if (rockIdx > 0) {
      this.rocksInst.instanceMatrix.needsUpdate = true;
    }
    if (stumpIdx > 0) {
      this.stumpsInst.instanceMatrix.needsUpdate = true;
    }
  }

  private rebuildGrassInstances(playerX: number, playerZ: number): void {
    const maxDistSq = GRASS_MAX_RADIUS * GRASS_MAX_RADIUS;
    const matArr = this.grassInst.instanceMatrix.array as Float32Array;
    const colArr = this.grassInst.instanceColor
      ? (this.grassInst.instanceColor.array as Float32Array)
      : null;
    let idx = 0;

    for (const slot of this.activeChunks.values()) {
      // Quick chunk-AABB reject before scanning grass items
      const cxWorld = slot.cx * CHUNK_SIZE;
      const czWorld = slot.cz * CHUNK_SIZE;
      const halfChunkAndRadius = CHUNK_SIZE * 0.5 + GRASS_MAX_RADIUS;
      if (
        Math.abs(cxWorld - playerX) > halfChunkAndRadius ||
        Math.abs(czWorld - playerZ) > halfChunkAndRadius
      ) {
        continue;
      }
      const list = slot.data.grass;
      for (let i = 0; i < list.length && idx < MAX_GRASS_INSTANCES; i++) {
        const g = list[i];
        const dx = g.x - playerX;
        const dz = g.z - playerZ;
        if (dx * dx + dz * dz > maxDistSq) continue;
        // Direct Y-axis rotation * anisotropic scale * translation write to typed array
        const c = g.cosRotY * g.sx;
        const s = g.sinRotY * g.sx;
        const o = idx * 16;
        matArr[o] = c;
        matArr[o + 1] = 0;
        matArr[o + 2] = -s;
        matArr[o + 3] = 0;
        matArr[o + 4] = 0;
        matArr[o + 5] = g.sy;
        matArr[o + 6] = 0;
        matArr[o + 7] = 0;
        matArr[o + 8] = s;
        matArr[o + 9] = 0;
        matArr[o + 10] = c;
        matArr[o + 11] = 0;
        matArr[o + 12] = g.x;
        matArr[o + 13] = g.y;
        matArr[o + 14] = g.z;
        matArr[o + 15] = 1;
        if (colArr) {
          const c3 = idx * 3;
          colArr[c3] = g.r;
          colArr[c3 + 1] = g.g;
          colArr[c3 + 2] = g.b;
        }
        idx++;
      }
    }

    this.totalGrassCandidates = idx;
    this.grassInst.count = Math.min(
      MAX_GRASS_INSTANCES,
      Math.floor(idx * this.nearRatio),
    );
    this.grassInst.visible = this.grassSettingVisible && this.grassInst.count > 0;
    if (this.grassInst.count > 0) {
      this.grassInst.instanceMatrix.needsUpdate = true;
      if (this.grassInst.instanceColor) this.grassInst.instanceColor.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.pineTrunksInst.dispose();
    this.birchTrunksInst.dispose();
    this.treeCrownsInst.dispose();
    this.rocksInst.dispose();
    this.stumpsInst.dispose();
    this.grassInst.dispose();
    for (const geo of this.terrainGeos) {
      geo.dispose();
    }
    this.terrainGeos.length = 0;
    this.activeChunks.clear();
    this.chunkCache.clear();
    this.freeMeshPool.length = 0;
  }
}
