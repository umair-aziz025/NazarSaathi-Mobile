import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const lockfile = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url)));

test('SDK 57 does not include unsupported legacy barcode scanner', () => {
  assert.equal(packageJson.dependencies['expo-barcode-scanner'], undefined);
  assert.equal(lockfile.packages[''].dependencies['expo-barcode-scanner'], undefined);
  assert.equal(lockfile.packages['node_modules/expo-barcode-scanner'], undefined);
});

test('Expo Camera retains its barcode-detector dependency', () => {
  assert.ok(lockfile.packages['node_modules/expo-camera']?.dependencies?.['barcode-detector']);
  assert.ok(lockfile.packages['node_modules/barcode-detector']);
});

test('Direct dependency versions match the lockfile root manifest', () => {
  assert.deepEqual(lockfile.packages[''].dependencies, packageJson.dependencies);
  assert.deepEqual(lockfile.packages[''].devDependencies, packageJson.devDependencies);
});
