import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSculpture, taperedBranch, resolveQuality } from '../src/neural/art.mjs';

test('sculptures are distinct, deterministic, finite and fit the shared instancing budget', () => {
  const signatures = new Set();
  for (const family of ['learn', 'field', 'build', 'connect']) {
    const art = createSculpture(family), again = createSculpture(family);
    let vertices = 0;
    for (const [name, mesh] of Object.entries(art)) {
      assert.ok(mesh.isBufferGeometry);
      const p = mesh.attributes.position;
      assert.ok(p.count > 0);
      assert.ok(p.array.every(Number.isFinite));
      assert.deepEqual(p.array, again[name].attributes.position.array);
      mesh.computeBoundingSphere();
      assert.ok(mesh.boundingSphere.radius < 3.6, 'Each station has bounded visual reach');
      vertices += p.count;
    }
    assert.ok(vertices < 18000, 'Shared sculpture geometry remains bounded');
    signatures.add(art.body.attributes.position.array.join(','));
    Object.values(art).forEach(g=>g.dispose());Object.values(again).forEach(g=>g.dispose());
  }
  assert.equal(signatures.size, 4);
});

test('dendrites taper to a fine tip and retain finite normals along a curved axon', () => {
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(),new THREE.Vector3(1,1,0),new THREE.Vector3(2,.5,1)]);
  const g = taperedBranch(curve, 24, .12, 6), p = g.attributes.position;
  const distance = (i, center)=>new THREE.Vector3().fromBufferAttribute(p,i).distanceTo(center);
  assert.ok(distance(0, curve.getPointAt(0)) > .11);
  assert.ok(distance(p.count-1, curve.getPointAt(1)) < .01);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));g.dispose();
});

test('automatic quality protects software and slow renderers while explicit choices win', () => {
  assert.equal(resolveQuality('auto', false, false), 'cinematic');
  assert.equal(resolveQuality('auto', true, false), 'balanced');
  assert.equal(resolveQuality('auto', false, true), 'balanced');
  assert.equal(resolveQuality('cinematic', true, true), 'cinematic');
  assert.equal(resolveQuality('balanced', false, false), 'balanced');
  assert.equal(resolveQuality('invalid', true, false), 'balanced');
});
