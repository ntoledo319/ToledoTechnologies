import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// A price must carry its own visible label ("per licence", the kit name).
// Text a sighted visitor cannot see must never be what explains a price,
// for buyers and for the floor scan alike (10 Nov 2026).
const root = process.cwd();
function sources(dir = 'src', out: string[] = []): string[] {
  for (const name of readdirSync(join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) {
      if (name !== 'test') sources(rel, out);
    } else if (/\.astro$/.test(name)) out.push(rel);
  }
  return out;
}
const HIDDEN =
  /<([a-z][\w-]*)\b[^>]*\bclass="[^"]*\b(?:sr-only|rec-visually-hidden|visually-hidden)\b(?<!not-sr-only)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g;
const PRICE_WORDS =
  /licen[cs]e|\bprices?\b|US\$|\busd\(|\.price\b|\bper\s+(?:kit|pack|seat|month|year)\b/i;

describe('no hidden text explains a price', () => {
  it('has no visually hidden element that names a price or licence', () => {
    const hits: string[] = [];
    for (const file of sources()) {
      const text = readFileSync(join(root, file), 'utf8');
      for (const m of text.matchAll(HIDDEN)) {
        if (PRICE_WORDS.test(m[2])) hits.push(`${file}: ${m[0].slice(0, 120)}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('shows the licence label beside each kit price', () => {
    for (const file of [
      'src/pages/kit/index.astro',
      'src/pages/kit/sample.astro'
    ]) {
      const text = readFileSync(join(root, file), 'utf8');
      expect(text, file).toMatch(
        /<p class="kit-price">US\$\{offer\.price\} <span class="kit-price-unit">per licence (?:&middot;|·) one payment<\/span><\/p>/
      );
    }
  });
});
