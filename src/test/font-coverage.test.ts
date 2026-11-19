import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Lora and Outfit ship as their latin subset only (src/styles/fonts-site.css,
// 10 Nov 2026). A character outside that range is drawn by the next font in
// the stack (Georgia, Arial, Noto), so a name like "Łódź" in a heading would
// come out in two typefaces. This test reads every built page and fails on any
// character the shipped faces do not cover, unless no Lora or Outfit file
// draws it at all.
//
// It reads all text a page can draw (body text, template and noscript
// content, alt, placeholder, button values, data-label used by CSS content,
// CSS content strings and the bundled scripts), not only the text that is set
// in Lora or Outfit. So it may also flag a character in monospace text. That is
// on purpose: JetBrains Mono ships as a latin file too.

const root = process.cwd();
const dist = join(root, 'dist');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

type Range = readonly [number, number];

/** 'U+0000-00FF, U+0131' -> [[0x0, 0xff], [0x131, 0x131]] */
const parseRange = (value: string): Range[] =>
  value.split(',').map((token) => {
    const [a, b] = token.trim().replace(/^U\+/i, '').split('-');
    return [parseInt(a, 16), parseInt(b ?? a, 16)] as const;
  });

/** unicode-range of every Lora and Outfit face in a stylesheet. */
const webfontRanges = (path: string) =>
  [...read(path).matchAll(/@font-face\s*\{([^}]*)\}/g)]
    .filter((m) => /font-family:\s*'(?:Lora|Outfit)'/.test(m[1]))
    .map((m) =>
      (/unicode-range:\s*([^;]+);/.exec(m[1])?.[1] ?? '')
        .replace(/\s+/g, ' ')
        .trim()
    );

/**
 * Symbols that no Lora or Outfit file draws, in any of Google's 16 subset
 * files (checked with fontTools, 10 Nov 2026). The browser has always drawn
 * them from a system font, before and after self-hosting, so they are fine.
 * ≤ and ≥ are the exception: Lora's "math" file (not shipped) has them,
 * Outfit has neither. Today they sit only in Outfit and monospace text (the
 * browser glyph check in hub-v3/final/checks confirms the family). Add a
 * character here only after checking it the same way.
 */
const NO_WEBFONT_GLYPH = new Set([...'→←↗▸●ℹ⚠✎✓✗⅓≤≥']);
// Emoji and the emoji variation selector: no webfont draws these.
const EMOJI = /^(?:\p{Extended_Pictographic}|\uFE0F)$/u;

/** Characters in `text` that the shipped faces miss and a webfont would draw. */
export function uncovered(text: string, shipped: Range[]): string[] {
  const out = new Set<string>();
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (shipped.some(([a, b]) => cp >= a && cp <= b)) continue;
    if (NO_WEBFONT_GLYPH.has(ch) || EMOJI.test(ch)) continue;
    out.add(ch);
  }
  return [...out];
}

/** Every string a built HTML page can draw. */
export function drawableText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const parts: string[] = [];
  const walk = (node: Node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE)
        parts.push(child.textContent ?? '');
      else if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as Element;
        if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
        for (const name of ['alt', 'placeholder', 'value', 'data-label']) {
          const v = el.getAttribute(name);
          if (v) parts.push(v);
        }
        if (el.tagName === 'TEMPLATE')
          walk((el as HTMLTemplateElement).content);
        walk(el);
      }
    }
  };
  if (doc.body) walk(doc.body);
  return parts.join(' ');
}

/** The strings in `content: "…"` declarations, CSS escapes decoded. */
export function cssContentText(css: string): string {
  return [...css.matchAll(/content:\s*(["'])((?:\\.|(?!\1).)*)\1/g)]
    .map((m) =>
      m[2].replace(/\\([0-9a-fA-F]{1,6}) ?/g, (_, hex) =>
        String.fromCodePoint(parseInt(hex, 16))
      )
    )
    .join(' ');
}

const shipped = parseRange(webfontRanges('src/styles/fonts-site.css')[0]);

describe('the shipped Lora and Outfit range', () => {
  it('is one latin range, the same on every face', () => {
    const all = [
      ...webfontRanges('src/styles/fonts-site.css'),
      ...webfontRanges('src/styles/fonts-record.css')
    ];
    expect(all).toHaveLength(6);
    expect(new Set(all).size).toBe(1);
    expect(all[0]).toMatch(/^U\+0000-00FF,/);
    // No latin-ext range (U+0100-02BA and friends) is shipped.
    expect(uncovered('ąłőşŁ', shipped)).toEqual([...'ąłőşŁ']);
  });

  it('catches letters a page would draw in a fallback font', () => {
    const page =
      '<!doctype html><html><head><title>Łódź</title></head><body>' +
      '<h1>Office in Łódź</h1><p>Plain text, “quotes” — and €5,000.</p>' +
      '<input placeholder="Müller or Dvořák"><img alt="Škoda">' +
      '<script>const x = "ignored ž";</script>' +
      '<p>Fine: → ← ≤ ✓ 🐛</p></body></html>';
    // ó and ü are latin; the <title> and the script are not drawn.
    expect(uncovered(drawableText(page), shipped)).toEqual([
      'Ł',
      'ź',
      'ř',
      'Š'
    ]);
    expect(
      uncovered(cssContentText('a::after{content:"\\0142 x"}'), shipped)
    ).toEqual(['ł']);
  });
});

describe.skipIf(!existsSync(join(dist, 'index.html')))(
  'built output (dist/) draws only covered characters',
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
    const report = (file: string, text: string) =>
      uncovered(text, shipped).map(
        (ch) =>
          `${rel(file)}: U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')} ${ch}`
      );

    it('every HTML page', () => {
      const pages = files.filter((f) => f.endsWith('.html'));
      expect(pages.length).toBeGreaterThan(60);
      const problems = pages.flatMap((f) =>
        report(f, drawableText(readFileSync(f, 'utf8')))
      );
      expect(problems).toEqual([]);
    });

    it('every stylesheet content string and bundled script', () => {
      const problems = [
        ...files
          .filter((f) => f.endsWith('.css'))
          .flatMap((f) => report(f, cssContentText(readFileSync(f, 'utf8')))),
        ...files
          .filter((f) => /\.m?js$/.test(f))
          .flatMap((f) => report(f, readFileSync(f, 'utf8')))
      ];
      expect(problems).toEqual([]);
    });
  }
);
