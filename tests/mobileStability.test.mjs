import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function read(path) {
  return readFileSync(new URL('../' + path, import.meta.url), 'utf8');
}
test('microphone recognition is single-shot and never restarts by itself', () => {
  const source = read('hooks/useSpeechRecognition.ts');
  assert.match(source, /resultId:\s*s\.resultId\s*\+\s*1/);
  assert.doesNotMatch(source, /setTimeout\(launch|restartTimer|continuous\s*=\s*true/);
  assert.match(source, /sessionActive\.current\s*=\s*false/);
});
test('voice commands have a result id dedupe guard', () => {
  const source = read('app/(tabs)/voice.tsx');
  assert.match(source, /processedResultId\.current/);
  assert.match(source, /recentCommand\.current/);
});
test('camera opens full screen, with optional automatic snapshots default off', () => {
  const vision = read('app/(tabs)/vision.tsx');
  const scan = read('hooks/useLiveVision.ts');
  const types = read('lib/types.ts');
  assert.match(vision, /<Modal visible=\{fullscreen && running\}/);
  assert.match(vision, /onMountError=/);
  assert.match(scan, /!autoScan/);
  assert.match(types, /autoScanEnabled:\s*false/);
});
test('QR scanning uses a separate full-screen camera', () => {
  const source = read('app/(tabs)/checkpoints.tsx');
  assert.match(source, /<Modal/);
  assert.match(source, /onBarcodeScanned=/);
  assert.match(source, /onRequestClose=/);
});
test('camera and mic requests are part of a first-run consent flow', () => {
  const onboarding = read('app/onboarding.tsx');
  const tabs = read('app/(tabs)/_layout.tsx');
  assert.match(onboarding, /requestCameraPermission\(\)/);
  assert.match(onboarding, /requestNativeMicrophone\(\)/);
  assert.match(tabs, /permissionsOnboarded/);
});
test('Expo EAS regenerates the brand before native prebuild', () => {
  const pkg = JSON.parse(read('package.json'));
  const app = JSON.parse(read('app.json'));
  assert.equal(pkg.scripts['eas-build-pre-install'], 'node scripts/generate-brand-assets.js');
  assert.match(read('scripts/generate-brand-assets.js'), /adaptive-icon\.png/);
  assert.equal(app.expo.android.adaptiveIcon.backgroundColor, '#053C39');
});
