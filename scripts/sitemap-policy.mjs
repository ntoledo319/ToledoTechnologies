// @ts-check
/**
 * Sitemap policy for the hub (roadmap P1.62; out/1.3.3 microsite-map-v2.md,
 * "What happens to all 73 hub sitemap URLs").
 *
 * The sitemap lists indexable pages only. A URL is left out when either:
 *   1. the plan retires or hides it (RULES below), or
 *   2. its built HTML carries <meta name="robots" content="noindex">.
 *
 * Rule 2 means a page can never be advertised to crawlers while it tells them
 * not to index it. The noindex stubs rejoin the sitemap on their own once
 * their real pages ship without noindex; nothing here needs editing.
 *
 * Every retired URL in astro.config.mjs `redirects` is dropped as well (the
 * 15 week-2 301s), and after the build the written sitemap is re-read and the
 * build fails if any dropped URL slipped through.
 *
 * Not handled here: /sitemap.xml -> /sitemap-index.xml is a Caddy 301 that
 * rides reload 2 (see the gallery's reload-2-caddy-rules.txt).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Path rules from the plan. `match` is a pathname with a trailing slash;
 * `prefix: true` also drops everything below it.
 * @type {{ match: string, prefix?: boolean, why: string }[]}
 */
export const RULES = [
  // The 19 tag pages: noindex, off the sitemap.
  { match: '/blog/tag/', prefix: true, why: 'tag page' },
  { match: '/kit/delivered/', why: 'post-purchase page' },
  // /order/complete/, /order/cancelled/ (noindex) and /order/reconciliation/ (410).
  { match: '/order/', prefix: true, why: 'order page' },
  // Off the footer and the sitemap, noindex; a 410 only on Nick's yes.
  { match: '/nonprofit/', why: 'nonprofit page' },
  // Rehearses the retired workflow offers; stays reachable, noindex.
  { match: '/workflow-proof/', why: 'workflow rehearsal' },
  // The other two 410s in reload 2.
  { match: '/case-studies/legacy-system-rescue/', why: '410 in reload 2' },
  { match: '/case-studies/startup-mvp-launch/', why: '410 in reload 2' },
  // The retired audit offer's worked example: noindex until Nick retires it.
  { match: '/audit/toledo-technologies/', why: 'retired audit example' },
  // US$99 report in no plan file: noindex until it joins prices.ts or is retired.
  { match: '/buy/gtfs-feed-check/', why: 'unplanned price' }
];

const NOINDEX = [
  /<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*\bcontent\s*=\s*["'][^"']*\bnoindex\b/i,
  /<meta\b[^>]*\bcontent\s*=\s*["'][^"']*\bnoindex\b[^"']*["'][^>]*\bname\s*=\s*["']robots["']/i
];

/**
 * True when an HTML document asks robots not to index it.
 * @param {string} html
 */
export function isNoindex(html) {
  return NOINDEX.some((re) => re.test(html));
}

/**
 * "/a/b/" for any absolute or relative URL.
 * @param {string} url
 */
export function pathOf(url) {
  const p = new URL(url, 'https://toledotechnologies.com').pathname;
  return p.endsWith('/') || path.extname(p) ? p : `${p}/`;
}

/**
 * The plan rule that drops this pathname, if any.
 * @param {string} pathname
 * @param {string[]} [retired]
 */
export function ruleFor(pathname, retired = []) {
  const p = pathOf(pathname);
  for (const r of RULES) {
    if (r.prefix ? p.startsWith(r.match) : p === r.match) return r.why;
  }
  if (retired.some((from) => pathOf(from) === p)) return 'retired (301)';
  return null;
}

/**
 * The built file for a pathname: /x/ -> x/index.html, /x.html -> x.html.
 * @param {string} outDir
 * @param {string} pathname
 */
function builtFile(outDir, pathname) {
  const rel = decodeURIComponent(pathname).replace(/^\//, '');
  if (!rel) return path.join(outDir, 'index.html');
  if (rel.endsWith('/')) return path.join(outDir, rel, 'index.html');
  if (path.extname(rel)) return path.join(outDir, rel);
  return path.join(outDir, rel, 'index.html');
}

/**
 * One policy per build. Pass `filter` to @astrojs/sitemap and list
 * `integration` after sitemap() so its check runs on the written file.
 */
export function sitemapPolicy() {
  /** @type {string | null} */
  let outDir = null;
  /** @type {string[]} */
  let retired = [];
  /** @type {Map<string, string>} */
  const dropped = new Map();

  /** @param {string} url */
  const filter = (url) => {
    const p = pathOf(url);
    const why = ruleFor(p, retired);
    if (why) {
      dropped.set(p, why);
      return false;
    }
    if (outDir) {
      const file = builtFile(outDir, p);
      if (
        fs.existsSync(file) &&
        /\.html?$/i.test(file) &&
        isNoindex(fs.readFileSync(file, 'utf8'))
      ) {
        dropped.set(p, 'noindex page');
        return false;
      }
    }
    return true;
  };

  /** @type {import('astro').AstroIntegration} */
  const integration = {
    name: 'toledo:sitemap-policy',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = fileURLToPath(config.outDir);
        retired = Object.keys(config.redirects || {});
      },
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = fs.existsSync(root)
          ? fs.readdirSync(root).filter((f) => /^sitemap-\d+\.xml$/.test(f))
          : [];
        const listed = files.flatMap((f) =>
          [
            ...fs
              .readFileSync(path.join(root, f), 'utf8')
              .matchAll(/<loc>([^<]+)<\/loc>/g)
          ].map((m) => m[1])
        );
        const leaks = listed.filter((u) => {
          const p = pathOf(u);
          if (ruleFor(p, retired)) return true;
          const file = builtFile(root, p);
          return (
            fs.existsSync(file) &&
            /\.html?$/i.test(file) &&
            isNoindex(fs.readFileSync(file, 'utf8'))
          );
        });
        if (leaks.length) {
          throw new Error(
            `sitemap lists ${leaks.length} URL(s) it must not: ${leaks.join(', ')}`
          );
        }
        const byReason = new Map();
        for (const why of dropped.values())
          byReason.set(why, (byReason.get(why) || 0) + 1);
        const summary = [...byReason]
          .map(([why, n]) => `${why}: ${n}`)
          .join(', ');
        logger.info(
          `${listed.length} indexable URLs listed, ${dropped.size} left out: ${summary || 'none'}`
        );
        const noindex = [...dropped]
          .filter(([, why]) => why === 'noindex page')
          .map(([p]) => p);
        if (noindex.length)
          logger.info(`noindex, so not listed: ${noindex.join(' ')}`);
      }
    }
  };

  return { filter, integration };
}
