import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const mobileRoot = join(fileURLToPath(new URL('../..', import.meta.url)), 'mobile');

function readText(path: string): string {
  return readFileSync(join(mobileRoot, path), 'utf8');
}

describe('mobile icon font configuration', () => {
  it('loads the bundled Material Symbols font at app startup', () => {
    const layout = readText('src/app/_layout.tsx');
    const appConfig = readText('app.json');

    expect(layout).toContain("'Material Symbols Outlined': require('@/assets/fonts/MaterialSymbolsOutlined.ttf')");
    expect(appConfig).toContain('"expo-font"');
    expect(appConfig).toContain('./assets/fonts/MaterialSymbolsOutlined.ttf');
  });

  it('maps every navbar and header icon name to a glyph in the bundled font', () => {
    const fontBytes = readFileSync(
      join(mobileRoot, 'assets/fonts/MaterialSymbolsOutlined.ttf'),
    );
    const cmapRanges: Array<readonly [number, number]> = [];

    const numTables = fontBytes.readUInt16BE(4);
    for (let i = 0; i < numTables; i += 1) {
      const recordOffset = 12 + i * 16;
      const tag = fontBytes.toString('ascii', recordOffset, recordOffset + 4);
      if (tag !== 'cmap') continue;
      const cmapOffset = fontBytes.readUInt32BE(recordOffset + 8);
      const subtableCount = fontBytes.readUInt16BE(cmapOffset + 2);

      for (let j = 0; j < subtableCount; j += 1) {
        const record = cmapOffset + 4 + j * 8;
        const platformId = fontBytes.readUInt16BE(record);
        const encodingId = fontBytes.readUInt16BE(record + 2);
        const offset = cmapOffset + fontBytes.readUInt32BE(record + 4);
        if (platformId !== 3 || (encodingId !== 1 && encodingId !== 10)) continue;
        if (fontBytes.readUInt16BE(offset) !== 4) continue;

        const numGroups = fontBytes.readUInt16BE(offset + 6);
        for (let g = 0; g < numGroups; g += 1) {
          const start = fontBytes.readUInt32BE(offset + 16 + g * 12);
          const end = fontBytes.readUInt32BE(offset + 20 + g * 12);
          cmapRanges.push([start, end]);
        }
      }
    }

    expect(cmapRanges.length).toBeGreaterThan(0);

    const navbar = readText('src/components/layout/mobile-navbar.tsx');
    const header = readText('src/components/layout/mobile-header.tsx');
    const sources = `${navbar}\n${header}`;
    const glyphs = [
      ...[...sources.matchAll(/glyph:\s*'(\\u[0-9a-fA-F]{4})'/g)].map((m) => m[1]),
      ...[...sources.matchAll(/\{'(\\u[0-9a-fA-F]{4})'\}/g)].map((m) => m[1]),
    ].map((escape) => Number.parseInt(escape.slice(2), 16));

    expect(glyphs.length).toBeGreaterThanOrEqual(6);
    for (const cp of glyphs) {
      expect(cmapRanges.some(([start, end]) => cp >= start && cp <= end)).toBe(true);
    }
  });
});
