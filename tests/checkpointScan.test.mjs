import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCheckpointScan } from '../lib/checkpointScan.ts';

test('NazarSaathi QR checkpoint payloads are parsed', () => {
  assert.deepEqual(parseCheckpointScan('nazarsaathi:checkpoint:library'), {
    code: 'library', preview: 'nazarsaathi:checkpoint:library',
  });
});
test('plain legacy checkpoint tags are supported', () => {
  assert.equal(parseCheckpointScan(' gate ').code, 'gate');
});
test('a URL cannot be mistaken for a checkpoint code', () => {
  const scanned = parseCheckpointScan('https://example.org/?checkpoint=gate');
  assert.equal(scanned.code, '');
  assert.match(scanned.preview, /https:/);
});
test('oversized barcode content is only shown as a short, non-executing preview', () => {
  const scanned = parseCheckpointScan('x'.repeat(1000));
  assert.equal(scanned.code, '');
  assert.equal(scanned.preview.length, 180);
});
