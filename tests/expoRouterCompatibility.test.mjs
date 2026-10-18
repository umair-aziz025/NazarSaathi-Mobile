import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

function scan(directory) {
  for (const name of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, name.name);
    if (name.isDirectory()) {
      scan(path);
    } else if (/\.[jt]sx?$/.test(name.name)) {
      const source = readFileSync(path, 'utf8');
      assert.doesNotMatch(
        source,
        /from\s*['"]@react-navigation\//,
        `Expo Router SDK 57 does not allow @react-navigation imports in ${path}`,
      );
    }
  }
}

test('All application screens use Expo Router navigation imports', () => {
  scan(join(process.cwd(), 'app'));
});
