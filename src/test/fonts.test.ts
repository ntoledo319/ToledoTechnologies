import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Self-hosted webfonts (10 Nov 2026). Lora and Outfit used to load from
// Google Fonts, which held every page's text back behind two extra servers
// (hub-v3/perf, mobile LCP about 2.75 s). The files below are Google Fonts' own
// variable woff2 files, byte for byte, under the SIL Open Font License.
// This test is the record of where each one came from. Only the latin subset
// ships; the latin-ext files were dropped on purpose (see fonts-site.css), and
// src/test/font-coverage.test.ts fails if a built page needs them.
const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const sha256 = (path: string) =>
  createHash('sha256')
    .update(readFileSync(join(root, path)))
    .digest('hex');

const GF = 'https://fonts.gstatic.com/s';
const FILES: Record<string, { source: string; sha256: string }> = {
  'lora-latin-v37.woff2': {
    source: `${GF}/lora/v37/0QIvMX1D_JOuMwr7Iw.woff2`,
    sha256: 'ddb8c66035104e233fc024669183aad3738b6daa16deee2ebb1241bd0f98ace1'
  },
  'lora-italic-latin-v37.woff2': {
    source: `${GF}/lora/v37/0QIhMX1D_JOuMw_LIftL.woff2`,
    sha256: 'd824d807d4d832d12c87932d0b8ec1314dcfd502157a56dee6bb04cf8a3768ae'
  },
  'outfit-latin-v15.woff2': {
    source: `${GF}/outfit/v15/QGYvz_MVcBeNP4NJtEtq.woff2`,
    sha256: '6c18d579fd87c3776be068b762cbc83fde3acb543d49eabd3ade842eb987e887'
  },
  // In the repo before this change (JetBrains Mono 2.211, OFL); source URL not recorded.
  'jetbrains-mono-latin.woff2': {
    source: 'unrecorded (JetBrains Mono 2.211)',
    sha256: '2c32b9b3ee358c119e210f6f5195f9bd34894d78a785ff2e95d60e718e400af4'
  }
};
// Licence texts: google/fonts ofl/lora and ofl/outfit, JetBrains/JetBrainsMono OFL.txt.
const LICENCES: Record<string, string> = {
  'OFL-Lora.txt': 'Copyright 2011 The Lora Project Authors',
  'OFL-Outfit.txt': 'Copyright 2021 The Outfit Project Authors',
  'OFL-JetBrainsMono.txt': 'Copyright 2020 The JetBrains Mono Project Authors'
};
const CSS = [
  'src/styles/fonts.css',
  'src/styles/fonts-site.css',
  'src/styles/fonts-record.css'
];

/** Every @font-face block in a stylesheet, as descriptor maps. */
const faces = (css: string) =>
  [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) =>
    Object.fromEntries(
      [...m[1].matchAll(/([a-z-]+)\s*:\s*([^;]+);/g)].map((d) => [
        d[1],
        d[2].trim()
      ])
    )
  );

describe('self-hosted fonts', () => {
  it('ships each font file unchanged from its recorded source', () => {
    for (const [file, { sha256: expected }] of Object.entries(FILES)) {
      expect(sha256(`public/fonts/${file}`), file).toBe(expected);
    }
    const shipped = readdirSync(join(root, 'public/fonts')).filter((f) =>
      f.endsWith('.woff2')
    );
    expect(shipped.sort()).toEqual(Object.keys(FILES).sort());
  });

  it('keeps the SIL Open Font License beside the fonts', () => {
    for (const [file, copyright] of Object.entries(LICENCES)) {
      const text = read(`public/fonts/${file}`);
      expect(text, file).toContain(copyright);
      expect(text, file).toContain('SIL OPEN FONT LICENSE Version 1.1');
    }
  });

  it('points every @font-face at a shipped file and every file at a face', () => {
    const used = new Set<string>();
    for (const path of CSS) {
      for (const face of faces(read(path))) {
        if (!face.src.includes('url(')) continue;
        const url = /url\('\/fonts\/([^']+)'\)/.exec(face.src)?.[1];
        expect(url, `${path}: ${face.src}`).toBeDefined();
        expect(existsSync(join(root, 'public/fonts', url!)), url).toBe(true);
        expect(face['font-display'], url).toBe('swap');
        used.add(url!);
      }
    }
    expect([...used].sort()).toEqual(Object.keys(FILES).sort());
  });

  it('keeps the weight ranges each layout loaded from Google Fonts', () => {
    const ranges = (path: string) =>
      faces(read(path))
        .filter((f) => /^'(Lora|Outfit)'$/.test(f['font-family']))
        .map(
          (f) => `${f['font-family']} ${f['font-style']} ${f['font-weight']}`
        )
        .sort();
    // One latin face each. Site: Outfit 300-900, Lora 400-700, italic 400-600.
    expect(ranges('src/styles/fonts-site.css')).toEqual([
      "'Lora' italic 400 600",
      "'Lora' normal 400 700",
      "'Outfit' normal 300 900"
    ]);
    // Record: Lora 500 and 600, italic 500, Outfit 400-600.
    expect(ranges('src/styles/fonts-record.css')).toEqual([
      "'Lora' italic 500",
      "'Lora' normal 500 600",
      "'Outfit' normal 400 600"
    ]);
    for (const layout of [
      'BaseLayout',
      'CommercialLayout',
      'GatefoldLayout',
      'InsertLayout'
    ]) {
      const src = read(`src/layouts/${layout}.astro`);
      expect(src, layout).toContain("import '../styles/fonts-site.css';");
      expect(src, layout).not.toContain('fonts-record.css');
    }
    const record = read('src/layouts/RecordLayout.astro');
    expect(record).toContain("import '../styles/fonts-record.css';");
    expect(record).not.toContain('fonts-site.css');
  });

  it('gives each metric-matched fallback a local font only', () => {
    const fallbacks = faces(read('src/styles/fonts.css')).filter((f) =>
      /Fallback/.test(f['font-family'])
    );
    expect(fallbacks.length).toBeGreaterThan(0);
    // A fallback covers exactly the webfonts' latin range, so a character
    // neither webfont draws here (an arrow, an emoji) never lands in it.
    const tokens = (r: string) => r.split(',').map((x) => x.trim());
    const webfont = new Set(
      faces(read('src/styles/fonts-site.css'))
        .filter((f) => f['font-family'] === "'Outfit'")
        .flatMap((f) => tokens(f['unicode-range']))
    );
    expect(webfont.has('U+0000-00FF')).toBe(true);
    for (const f of fallbacks) {
      expect(new Set(tokens(f['unicode-range'])), f.src).toEqual(webfont);
      expect(f.src, f['font-family']).toMatch(/^local\(/);
      expect(f.src, f['font-family']).not.toContain('url(');
      expect(f['size-adjust'], f['font-family']).toMatch(/^\d+(\.\d+)?%$/);
    }
  });

  it('preloads only files that exist', () => {
    const head = read('src/components/SEOHead.astro');
    const preloads = [...head.matchAll(/'(\/fonts\/[^']+\.woff2)'/g)].map(
      (m) => m[1]
    );
    expect(preloads.length).toBeGreaterThanOrEqual(2);
    for (const p of preloads)
      expect(existsSync(join(root, 'public', p)), p).toBe(true);
  });

  it('loads no font or font stylesheet from Google anywhere in the source', () => {
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(join(root, dir))) {
        const rel = `${dir}/${name}`;
        if (statSync(join(root, rel)).isDirectory()) {
          if (rel !== 'src/test') walk(rel);
        } else if (/\.(astro|ts|mjs|css|md|mdx|html|txt|json)$/.test(name)) {
          // A URL, not the bare host name: /privacy/ names the hosts in its
          // Google Fonts disclosure for the other Toledo sites.
          if (/\/\/fonts\.(googleapis|gstatic)\.com/.test(read(rel)))
            hits.push(rel);
        }
      }
    };
    for (const dir of ['src', 'public', 'scripts']) walk(dir);
    expect(read('astro.config.mjs')).not.toMatch(
      /fonts\.(googleapis|gstatic)\.com/
    );
    expect(hits).toEqual([]);
  });
});
