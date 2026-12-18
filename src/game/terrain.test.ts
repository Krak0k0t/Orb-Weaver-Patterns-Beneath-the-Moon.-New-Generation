import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHUNK_RADIUS,
  CHUNK_SIZE,
  fbm2D,
  getActiveChunkCoordsSorted,
  mulberry32,
  POND_WATER_SURFACE_Y,
  REALM_TERRAIN_CONFIGS,
  terrainChunkSurfaceHeightAt,
  terrainHeightAt,
  terrainVertexColor,
  valueNoise2D,
  type ChunkCoordItem,
} from './terrain';
import type { ActRealm } from './types';

test('mulberry32 produces identical deterministic sequence for identical seeds', () => {
  const rngA = mulberry32(104729);
  const rngB = mulberry32(104729);
  const rngC = mulberry32(224737);
  const seqA = Array.from({ length: 12 }, () => rngA());
  const seqB = Array.from({ length: 12 }, () => rngB());
  const seqC = Array.from({ length: 12 }, () => rngC());
  assert.deepEqual(seqA, seqB);
  assert.notDeepEqual(seqA, seqC);
  for (const v of seqA) {
    assert.ok(v >= 0 && v < 1);
  }
});

test('valueNoise2D and fbm2D remain bounded in [-1, 1] and smooth', () => {
  for (let i = -20; i <= 20; i++) {
    const x = i * 0.37;
    const z = -i * 0.29;
    const vn = valueNoise2D(x, z, 104729);
    const fn = fbm2D(x * 0.04, z * 0.04, 104729, 4);
    assert.ok(vn >= -1 && vn <= 1, `valueNoise2D out of range: ${vn}`);
    assert.ok(fn >= -1 && fn <= 1, `fbm2D out of range: ${fn}`);
  }
});

test('each realm has distinct fixed seed and deterministic heightAt output', () => {
  const realms: ActRealm[] = [
    'hollow',
    'fields',
    'thicket',
    'fortress',
    'sky',
    'greenhouse',
    'underhive',
    'memory',
    'winter',
  ];
  const seeds = new Set(realms.map((r) => REALM_TERRAIN_CONFIGS[r].seed));
  assert.equal(seeds.size, 9);

  for (const realm of realms) {
    const h1 = terrainHeightAt(27.5, -19.2, realm);
    const h2 = terrainHeightAt(27.5, -19.2, realm);
    assert.equal(h1, h2);
    assert.ok(Number.isFinite(h1));
  }

  // Distinct outer hills between hollow, fields, thicket, and expansion realms
  const hHollow = terrainHeightAt(48, 36, 'hollow');
  const hFields = terrainHeightAt(48, 36, 'fields');
  const hThicket = terrainHeightAt(48, 36, 'thicket');
  const hWinter = terrainHeightAt(48, 36, 'winter');
  assert.notEqual(hHollow, hFields);
  assert.notEqual(hFields, hThicket);
  assert.notEqual(hThicket, hWinter);
});

test('hollow pond depression, quest pads, fortress/underhive flat halls, and expansion realm pads work as specified', () => {
  const spawnY = terrainHeightAt(0.4, 2.0, 'hollow');
  assert.ok(Math.abs(spawnY) < 0.05);

  const pondDepth = terrainHeightAt(-11.2, 1.5, 'hollow');
  assert.ok(pondDepth < POND_WATER_SURFACE_Y - 0.8);
  assert.ok(pondDepth < spawnY - 1.2);

  // Quest flatten pads stay close to canonical anchor heights
  assert.ok(Math.abs(terrainHeightAt(-17.0, 1.8, 'hollow') - 0.56) < 0.08);
  assert.ok(Math.abs(terrainHeightAt(-9.8, -13.2, 'hollow') - 0.48) < 0.08);
  assert.ok(Math.abs(terrainHeightAt(11.4, -12.2, 'hollow') - 0.48) < 0.08);
  assert.ok(Math.abs(terrainHeightAt(0.0, -13.5, 'hollow') - 0.08) < 0.08);

  // Fields windmill & ditch
  assert.ok(Math.abs(terrainHeightAt(3.4, -16.5, 'fields') - 0.14) < 0.08);
  assert.ok(terrainHeightAt(-11.5, 6.2, 'fields') < -0.5);

  // Thicket violin strings glade
  assert.ok(Math.abs(terrainHeightAt(0.4, -6.5, 'thicket') - 0.06) < 0.08);

  // Fortress & Underhive dungeon halls stay flat inside inner arena
  assert.equal(terrainHeightAt(0, 0, 'fortress'), 0);
  assert.equal(terrainHeightAt(8.5, -10.2, 'fortress'), 0);
  assert.equal(terrainHeightAt(0, -5.0, 'underhive'), 0);
  assert.equal(terrainHeightAt(5.0, -10.0, 'underhive'), 0);

  // Greenhouse and Memory Hollow central pads stay near 0
  assert.ok(Math.abs(terrainHeightAt(0, -5.5, 'greenhouse')) < 0.05);
  assert.ok(Math.abs(terrainHeightAt(0, -6.0, 'memory')) < 0.05);

  // Winter tiered brazier & crown pads match expected elevations
  assert.ok(Math.abs(terrainHeightAt(-6.8, -1.8, 'winter') - 0.14) < 0.08);
  assert.ok(Math.abs(terrainHeightAt(6.8, -2.4, 'winter') - 0.14) < 0.08);
  assert.ok(Math.abs(terrainHeightAt(0.0, -12.0, 'winter') - 0.28) < 0.08);

  // Sky inner arena stays grounded at y = 0 while outer hills roll smoothly
  assert.equal(terrainHeightAt(0, -7.2, 'sky'), 0);
  assert.equal(terrainChunkSurfaceHeightAt(0, -7.2, 'sky'), 0);
  assert.notEqual(terrainChunkSurfaceHeightAt(45, -45, 'sky'), 0);
});

test('procedural slopes remain gentle so Pavutin never gets blocked by steep terrain walls', () => {
  const realms: ActRealm[] = ['hollow', 'fields', 'thicket', 'greenhouse', 'memory', 'winter'];
  const eps = 0.5;
  for (const realm of realms) {
    let maxSlope = 0;
    for (let z = -34; z <= 22; z += 4) {
      for (let x = -34; x <= 34; x += 4) {
        // Exclude the deliberate pond basin inside hollow
        if (realm === 'hollow' && Math.hypot(x + 10.5, z + 0.2) < 6.5) continue;
        const h0 = terrainHeightAt(x, z, realm);
        const hx = terrainHeightAt(x + eps, z, realm);
        const hz = terrainHeightAt(x, z + eps, realm);
        const slope = Math.hypot((hx - h0) / eps, (hz - h0) / eps);
        if (slope > maxSlope) maxSlope = slope;
      }
    }
    assert.ok(maxSlope < 0.45, `Realm ${realm} max walkable slope too steep: ${maxSlope}`);
  }
});

test('terrainVertexColor returns valid normalized RGB channels and darkens wet pond shore', () => {
  const dry: [number, number, number] = [0, 0, 0];
  const wet: [number, number, number] = [0, 0, 0];
  terrainVertexColor(0, 0, 0, 0.02, 'hollow', dry);
  terrainVertexColor(-11.0, 1.2, -0.45, 0.05, 'hollow', wet);
  for (const c of [...dry, ...wet]) {
    assert.ok(c >= 0.18 && c <= 1.0);
  }
  assert.ok(wet[0] < dry[0]);
});

test('getActiveChunkCoordsSorted builds 5x5 radius-2 grid ordered closest-first', () => {
  const scratch: ChunkCoordItem[] = [];
  const res = getActiveChunkCoordsSorted(12, -8, CHUNK_RADIUS, scratch, CHUNK_SIZE);
  assert.equal(res.length, 25);
  assert.equal(res[0].cx, 0);
  assert.equal(res[0].cz, 0);
  for (let i = 1; i < res.length; i++) {
    assert.ok(res[i].distSq >= res[i - 1].distSq);
  }
});
