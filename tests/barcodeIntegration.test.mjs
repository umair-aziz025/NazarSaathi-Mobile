import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const base = new URL('../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', base)));
const app = JSON.parse(readFileSync(new URL('app.json', base)));
const src = readFileSync(new URL('app/(tabs)/checkpoints.tsx', base), 'utf8');

test('QR scanning uses Expo Camera, not the legacy scanner', () => {
  assert.ok(pkg.dependencies['expo-camera']);
  assert.equal(pkg.dependencies['expo-barcode-scanner'], undefined);
  assert.match(src, /onBarcodeScanned=\{handleBarcodeScanned\}/);
  assert.match(src, /barcodeScannerSettings=\{\{ barcodeTypes: \['qr', 'code128', 'ean13'\] \}\}/);
});
test('native barcode scanner remains enabled in Expo config', () => {
  const plugin = app.expo.plugins.find(p => Array.isArray(p) && p[0] === 'expo-camera');
  assert.equal(plugin[1].barcodeScannerEnabled, true);
});
test('scanned content is never auto-opened as a URL', () => {
  assert.match(src, /parseCheckpointScan\(event.data\)/);
  assert.doesNotMatch(src, /Linking\.openURL|WebBrowser\.openBrowserAsync/);
});
