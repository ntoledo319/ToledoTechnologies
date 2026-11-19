import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  CF_BEACON_DELAY_MS,
  CF_BEACON_SRC,
  CF_BEACON_TOKEN
} from '../config/analytics';

// The analytics beacon loads late (10 Nov 2026, a default the owner may
// change). As a static type="module" tag it pushed mobile LCP to 2.1 to 2.9 s
// in the lab; added 3 s after the load event it passed every run
// (hub-v3/perf, run 2). These tests keep it out of the HTML.

const root = process.cwd();
const dist = join(root, 'dist');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('analytics beacon source', () => {
  it('adds the beacon 3 s after the load event, from a bundled script', () => {
    expect(CF_BEACON_DELAY_MS).toBe(3000);
    expect(CF_BEACON_SRC).toBe(
      'https://static.cloudflareinsights.com/beacon.min.js'
    );
    expect(CF_BEACON_TOKEN).toMatch(/^[0-9a-f]{32}$/);
    const component = read('src/components/Analytics.astro');
    const loader = read('src/components/AnalyticsBeacon.astro');
    for (const src of [component, loader]) {
      expect(src).not.toMatch(/is:inline/);
      expect(src).not.toMatch(/src="https:\/\/static\.cloudflareinsights/);
    }
    expect(component).toContain("process.env.TOLEDO_PREVIEW === '1'");
    expect(component).toContain('{token && <AnalyticsBeacon />}');
    expect(loader).toContain("addEventListener('load', later, { once: true })");
    expect(loader).toContain(
      'window.setTimeout(addBeacon, CF_BEACON_DELAY_MS)'
    );
  });
});

describe.skipIf(!existsSync(join(dist, 'index.html')))(
  'built output (dist/)',
  () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else files.push(path);
      }
    };
    if (existsSync(dist)) walk(dist);
    const rel = (file: string) => relative(dist, file).split('\\').join('/');

    it('has no beacon tag in any page', () => {
      // The CSP still lists the beacon host (the added tag needs it); the
      // HTML itself must carry no <script> for it.
      const tagged = files
        .filter((f) => f.endsWith('.html'))
        .filter((f) =>
          /<script\b[^>]*cloudflareinsights/.test(readFileSync(f, 'utf8'))
        )
        .map(rel);
      expect(tagged).toEqual([]);
    });

    it('ships one same-origin script that adds the beacon, on every layout page', () => {
      const loaders = files
        .filter((f) => /\/_astro\/.*\.js$/.test(f))
        .filter((f) => readFileSync(f, 'utf8').includes(CF_BEACON_SRC));
      expect(loaders.map(rel)).toHaveLength(1);
      const js = readFileSync(loaders[0], 'utf8');
      expect(js).toContain('data-cf-beacon');
      expect(js).toContain(CF_BEACON_TOKEN);
      const src = '/' + rel(loaders[0]);
      const pages = files
        .filter((f) => f.endsWith('.html'))
        .filter((f) => !/<title>Redirecting to: /.test(readFileSync(f, 'utf8')))
        .filter((f) =>
          /<link rel="preload" href="\/fonts\//.test(readFileSync(f, 'utf8'))
        );
      expect(pages.length).toBeGreaterThan(60);
      const missing = pages
        .filter((f) => !readFileSync(f, 'utf8').includes(`src="${src}"`))
        .map(rel);
      expect(missing).toEqual([]);
    });
  }
);
