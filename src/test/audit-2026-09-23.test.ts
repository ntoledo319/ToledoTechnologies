import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Regression guards for the defects fixed in the 2026-09-23 product audit
// (docs/PRODUCT-AUDIT-2026-09-23.md). Source-level, like truth-contract.test.ts.

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const sha256 = (path: string) =>
  createHash('sha256')
    .update(readFileSync(join(root, path)))
    .digest('hex');

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) walk(rel, out);
    else if (/\.(astro|css|ts)$/.test(name)) out.push(rel);
  }
  return out;
}

// /privacy/ is the policy for the hub, the subdomains that link to it (shop.,
// cra., web.), kits. (an old copy of cra. with no policy link) and the
// podfreeze site; it names exactly those (COVERED_SITES below). What those
// sites load and store was checked live on 10 Nov 2026, every sitemap page plus
// its first-party JS (hub v3 final/checks/2026-11-10-r6/live-survey.txt). Each
// entry is one <li> or <p> on the page, found by its marker, that must name
// every host and fact listed.
const SHOP = 'shop.toledotechnologies.com';
const CRA = 'cra.toledotechnologies.com';
const KITS = 'kits.toledotechnologies.com';
const WEB = 'web.toledotechnologies.com';
const SITELIFT = 'sitelift.toledotechnologies.com';
const APPS = 'apps.toledotechnologies.com';
const MOBILE = 'mobile.toledotechnologies.com';
const QI = 'qi.toledotechnologies.com';
const AI = 'ai.toledotechnologies.com';
const PRIVACY_DISCLOSURES: { marker: string; needs: string[] }[] = [
  {
    marker: 'The email sign-up on shop.toledotechnologies.com',
    needs: [
      'email address',
      'browser type',
      'unsubscribe',
      // Unsubscribe sets a flag; the row stays (toledo_shop_services.py).
      'marked as unsubscribed',
      // The service logs the address on subscribe and unsubscribe (journal),
      // and nightly-backup.sh copies the database (GRACE, read 10 Nov 2026).
      "Our server's logs record the address",
      'copied to a nightly backup',
      'after the address is deleted from the list'
    ]
  },
  {
    marker: 'Google Fonts.',
    needs: [
      SHOP,
      WEB,
      SITELIFT,
      APPS,
      MOBILE,
      'fonts.googleapis.com',
      'fonts.gstatic.com',
      'Google receives your IP address'
    ]
  },
  {
    marker: 'Cloudflare Web Analytics.',
    needs: [WEB, SITELIFT, APPS, MOBILE, 'as the page opens']
  },
  {
    marker: 'Our visit counter.',
    needs: [
      SHOP,
      CRA,
      KITS,
      'px.toledotechnologies.com',
      'counter we run on our own server',
      'page path',
      'the address of the page you came from',
      'changes every day',
      'it does not store your IP address',
      'It sets no cookie.',
      'There is no automatic deletion of these records yet.',
      // px.toledotechnologies.com/stats is public (px_server.py, Caddy px block).
      'can be read by anyone on a public statistics page',
      'the 15 most common addresses people came from',
      'shows no IP address and no visitor code'
    ]
  },
  {
    // The "We may share information" list must name the public /stats totals.
    marker: 'As the public visit totals',
    needs: ['Our visit counter', 'no IP address or visitor code']
  },
  {
    // cra./check/ and kits./check/ call api.osv.dev when a check runs: a
    // querybatch of {name, ecosystem, version}, then GET /v1/vulns/<id>.
    marker: 'OSV.dev.',
    needs: [
      `${CRA}/check/`,
      `${KITS}/check/`,
      'package names, ecosystems and versions',
      'details of any advisories it returns',
      'api.osv.dev',
      'IP address',
      'Nothing is sent until you run a check.'
    ]
  },
  {
    marker: 'PayPal.',
    needs: [
      CRA,
      KITS,
      'www.paypal.com',
      'as the page opens',
      'PayPal receives your IP address and device details',
      'may set its own cookies',
      'href="https://www.paypal.com/us/legalhub/paypal/privacy-full"'
    ]
  },
  {
    marker: 'Unsplash.',
    needs: [SITELIFT, 'images.unsplash.com', 'IP address']
  },
  {
    // Only the podfreeze site: other ntoledo319.github.io pages are not covered.
    marker: 'GitHub Pages.',
    needs: [
      'The podfreeze site at ntoledo319.github.io/podfreeze/',
      'IP address'
    ]
  },
  {
    // Sites operated by Toledo Technologies LLC with a policy of their own.
    marker: 'have their own privacy page, which applies to them',
    needs: [
      SITELIFT,
      APPS,
      MOBILE,
      QI,
      AI,
      'eolkits.com',
      'nonprofitradar.com',
      'saiditright.com'
    ]
  },
  {
    // web.'s live audit form still posts to the eolkits lead service.
    marker: 'the audit request form at',
    needs: [
      'As of November 10, 2026',
      `${WEB}/audit/`,
      'work email',
      'https://eolkits.com/api/v1/lead',
      'same 24-month rule'
    ]
  },
  {
    marker: 'Legacy inquiries submitted to the eolkits lead service',
    needs: [
      'The same rule covers inquiries from the web.toledotechnologies.com audit form.'
    ]
  },
  {
    marker: 'cra_order',
    needs: [
      CRA,
      KITS,
      'sp_order',
      'pld_order',
      'the /pld/ page',
      'local storage',
      'after you pay'
    ]
  },
  {
    marker: 'toledo-motion',
    needs: [WEB, SITELIFT, 'sitelift-motion', 'local storage']
  },
  {
    marker: 'toledo-first-heat',
    needs: [APPS, 'session storage']
  },
  {
    // Stored value is {rail, target}, plus allowed_domains on the PCI rail.
    marker: 'tessera:lastScan',
    needs: [
      QI,
      'session storage',
      'when you click one of the offers',
      'the allowed domains you entered'
    ]
  },
  {
    marker: 'tt:service-brief:',
    needs: ['session storage', 'retry ID', 'no form answers']
  },
  {
    // The hub's own Paper / Carbon switch (src/components/record/ThemeSwitch.astro).
    marker: 'toledo-theme',
    needs: ['Paper / Carbon', 'local storage', 'when you press it']
  },
  {
    marker: "PayPal's script on",
    needs: [CRA, KITS, "PayPal's own cookies"]
  }
];

// Every browser-storage key the 10 Nov 2026 survey found on the hub and on the
// covered sites (r6 live-survey.txt). Each must be named in the "Cookies and
// Browser Storage" section. The run-5 page missed pld_order (cra./pld/, kits./pld/).
const STORAGE_KEYS = [
  'toledo-theme',
  'tt:service-brief:',
  'cra_order',
  'sp_order',
  'pld_order',
  'toledo-motion',
  'sitelift-motion',
  'toledo-first-heat',
  'tessera:lastScan'
];

// The Overview names exactly the sites this policy describes (10 Nov 2026):
// the hub, the subdomains whose footer links here, kits. and podfreeze. Other
// ntoledo319.github.io pages (agentlog keeps localStorage, splitpool loads a
// CDN script, hydra-worker calls workers.dev) are not described, so no
// open-ended clause may reach them. Sites with their own policy are excluded.
const COVERED_SITES = [
  'toledotechnologies.com',
  SHOP,
  CRA,
  WEB,
  KITS,
  'ntoledo319.github.io/podfreeze/'
];
const OPEN_ENDED_SCOPE = [
  'any subdomain',
  'any other site',
  'operated by Toledo Technologies LLC',
  'Our pages on ntoledo319.github.io',
  'all of our sites',
  'every site we run'
];

/** Scope problems: open-ended coverage, or an Overview site list that is not exact. */
function scopeProblems(source: string): string[] {
  const flat = (s: string) =>
    s
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const problems = OPEN_ENDED_SCOPE.filter((p) => flat(source).includes(p)).map(
    (p) => `open-ended scope: ${p}`
  );
  const start = source.indexOf('<h2>Overview</h2>');
  const end = source.indexOf('<h2>', start + 1);
  if (start < 0 || end < 0) return [...problems, 'no Overview section'];
  const overview = flat(source.slice(start, end));
  const named = new Set(
    overview.match(
      /\b(?:[a-z0-9-]+\.)*(?:toledotechnologies\.com|github\.io(?:\/[a-z0-9-]+\/)?)/g
    ) ?? []
  );
  for (const site of COVERED_SITES)
    if (!named.has(site)) problems.push(`Overview: missing ${site}`);
  for (const site of named)
    if (!COVERED_SITES.includes(site))
      problems.push(`Overview: not described here: ${site}`);
  if (!overview.includes('have their own privacy page follow that page'))
    problems.push('Overview: does not hand own-policy sites to their own page');
  return problems;
}

/** Storage keys the "Cookies and Browser Storage" section does not name. */
function storageKeyProblems(source: string): string[] {
  const start = source.indexOf('<h2>Cookies and Browser Storage</h2>');
  const end = source.indexOf('<h2>', start + 1);
  if (start < 0 || end < 0) return ['no Cookies and Browser Storage section'];
  const text = source.slice(start, end).replace(/<[^>]+>/g, '');
  return STORAGE_KEYS.filter((key) => !text.includes(key));
}

/** Every missing or misplaced disclosure on the privacy page source. */
function privacyDisclosureProblems(source: string): string[] {
  const blocks = [...source.matchAll(/<(li|p)>([\s\S]*?)<\/\1>/g)].map((m) => {
    const raw = m[2].replace(/\s+/g, ' ');
    const text = m[2]
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return { raw, text };
  });
  const problems: string[] = [];
  for (const { marker, needs } of PRIVACY_DISCLOSURES) {
    const hits = blocks.filter((b) =>
      marker.endsWith('.') ? b.text.startsWith(marker) : b.text.includes(marker)
    );
    if (hits.length !== 1) {
      problems.push(`${marker}: found ${hits.length} blocks`);
      continue;
    }
    for (const need of needs) {
      if (!hits[0].text.includes(need) && !hits[0].raw.includes(need))
        problems.push(`${marker}: missing ${need}`);
    }
  }
  return problems;
}

describe('2026-09-23 audit regressions', () => {
  it('defines every --gf-* custom property the site uses', () => {
    const files = walk('src');
    const defined = new Set<string>();
    const used = new Map<string, string>();
    for (const file of files) {
      const source = read(file);
      for (const [, name] of source.matchAll(/(--gf-[a-z0-9-]+)\s*:/g)) {
        defined.add(name);
      }
      for (const [, name] of source.matchAll(/var\((--gf-[a-z0-9-]+)/g)) {
        if (!used.has(name)) used.set(name, file);
      }
    }
    const missing = [...used].filter(([name]) => !defined.has(name));
    // An undefined token made the discovery form's submit label render
    // charcoal on charcoal (1.1:1).
    expect(missing).toEqual([]);
  });

  it('keeps the mobile menu working after ClientRouter navigation', () => {
    // Legacy layouts render the shared RecordHeader. Its menu is a native
    // <details>, and its listeners sit on document, so they survive the swap.
    expect(read('src/components/Header.astro')).toContain('RecordHeader');
    const header = read('src/components/record/RecordHeader.astro');
    expect(header).toMatch(/document\.addEventListener\('click'/);
    expect(header).toMatch(/document\.addEventListener\('keydown'/);
    expect(header).toContain('<details class="rec-menu"');
  });

  it('re-binds the free tools on astro:page-load', () => {
    for (const path of [
      'src/pages/tools/speed-test.astro',
      'src/pages/tools/bootcamp-roi.astro',
      'src/pages/tools/robots-audit.astro'
    ]) {
      expect(read(path), path).toContain("'astro:page-load'");
    }
  });

  it('escapes third-party robots.txt content before it reaches innerHTML', () => {
    const source = read('src/pages/tools/robots-audit.astro');
    expect(source).toContain('function esc(');
    for (const expr of [
      'esc(u)',
      'esc(s)',
      'esc(f.msg)',
      'esc(text)',
      'esc(robotsUrl)'
    ]) {
      expect(source, expr).toContain(expr);
    }
    expect(source).not.toMatch(/<code>\$\{u\}<\/code>/);
    expect(source).not.toMatch(/<code>\$\{s\}<\/code>/);
    // The note must name the third party the address is sent to.
    expect(source).toContain('r.jina.ai');
    expect(source).not.toMatch(/from your browser\. We don't log it/);
  });

  it('keeps buttons legible inside prose containers', () => {
    const css = read('src/styles/gatefold.css');
    expect(css).toMatch(/\.novel-container a\.btn-primary[\s\S]*?color: #fff/);
  });

  it('tells a buyer who lands on the withdrawn product return page not to send files', () => {
    const page = read('src/pages/order/reconciliation.astro');
    expect(page).toMatch(/withdrawn\s+on\s+14\s+September\s+2026/);
    expect(page).toMatch(/do\s+not send files/);
    expect(page).toContain('hello@toledotechnologies.com');
    // The product page itself is retired to the kit.
    expect(read('astro.config.mjs')).toContain(
      "'/file-reconciliation/': '/kit/'"
    );
  });

  it('shows currency, tax treatment and the terms at the buy button', () => {
    for (const path of ['src/pages/buy/gtfs-feed-check.astro']) {
      const source = read(path);
      expect(source, path).toContain('kit-buy-terms');
      expect(source, path).toMatch(/excluding\s+any\s+tax\s+applicable/);
      expect(source, path).toContain('href="/terms/"');
      expect(source, path).toContain('href="/policies/"');
    }
  });

  it('distinguishes legacy and workflow-brief retention on the hub privacy page', () => {
    // The legacy eolkits forms retain their approved 24-month automatic rule.
    // The new same-origin workflow brief has a separate, operator-run 90-day
    // minimization policy with explicit retained-record and backup boundaries.
    const page = read('src/pages/privacy.astro').replace(/\s+/g, ' ');
    // Re-dated 10 Nov 2026: the fonts paragraph changed (self-hosted fonts).
    expect(page).toContain("const lastUpdated = 'November 10, 2026';");
    // The policy covers every subdomain, and some still load Google Fonts
    // (web.toledotechnologies.com links its footer here). So a sentence that
    // denies a font request must be scoped to toledotechnologies.com, and the
    // Google Fonts disclosure for the other sites must stay.
    const fontClaimProblems = (text: string) => {
      const sentences = text
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+/);
      const denials = sentences.filter(
        (s) =>
          /Google Fonts|font service/i.test(s) &&
          /\b(?:no|not|never|none|without)\b/i.test(s)
      );
      return denials.filter((s) => !/^On toledotechnologies\.com,/.test(s));
    };
    expect(fontClaimProblems(page)).toEqual([]);
    // The unscoped wording of 10 Nov run 3, and a blanket claim, are caught.
    for (const bad of [
      'Loading a page sends no request to Google Fonts or any other font service.',
      'None of our sites load Google Fonts.'
    ]) {
      expect(fontClaimProblems(bad), bad).toEqual([bad]);
    }
    expect(page).toContain(
      'On toledotechnologies.com, the typefaces (Outfit, Lora and JetBrains Mono) are served from this site'
    );
    // The Google Fonts list for the other sites (with shop.) is checked, with
    // the rest of their disclosures, in the next test.
    expect(page).toContain(
      'As of November 10, 2026, some of the other sites this policy covers also do the following.'
    );
    for (const phrase of [
      'Legacy inquiries submitted to the eolkits lead service are deleted automatically 24 months after submission.',
      'Submissions flagged as spam are deleted on the same schedule.',
      'For the separate workflow brief service, an operator-run retention process minimizes the content of an unconverted inquiry and its queued notification recipient after 90 days.',
      'Briefs linked to active projects are protected while the engagement needs them.',
      'Stable receipt references, client reference hashes, audit metadata, and applicable accounting records may remain',
      "Backup copies expire under the deployment's documented backup policy rather than being removed immediately."
    ]) {
      expect(page, phrase).toContain(phrase);
    }
    expect(page).toContain(
      'The workflow brief uses browser session storage only to retain the random submission ID needed for a safe retry.'
    );
    expect(page).toContain(
      'It queues a confirmation to the email address on the brief and an alert to Toledo Technologies through our existing email provider.'
    );
    expect(page).toContain(
      'The saved reference remains valid if either email is delayed or a delivery attempt fails'
    );
    expect(page).toContain(
      'we do not promise that every message will arrive or arrive at a particular time.'
    );
  });

  it('discloses what the other sites it covers load and store (checked live 10 Nov 2026)', () => {
    const page = read('src/pages/privacy.astro');
    expect(privacyDisclosureProblems(page)).toEqual([]);
    // Self-test: dropping any one block, or any one host or fact from its
    // block, must fail.
    const blocks = [...page.matchAll(/<(li|p)>([\s\S]*?)<\/\1>/g)].map(
      (m) => m[0]
    );
    for (const { marker, needs } of PRIVACY_DISCLOSURES) {
      const flat = (s: string) => s.replace(/\s+/g, ' ');
      const block = blocks.find((b) => flat(b).includes(marker));
      expect(block, marker).toBeDefined();
      const dropped = page.replace(block as string, '');
      expect(privacyDisclosureProblems(dropped), marker).not.toEqual([]);
      for (const need of needs) {
        const flatBlock = flat(block as string);
        expect(flatBlock, `${marker} / ${need}`).toContain(need);
        const cut = page.replace(
          block as string,
          flatBlock.split(need).join('')
        );
        expect(
          privacyDisclosureProblems(cut),
          `${marker} / ${need}`
        ).not.toEqual([]);
      }
    }
  });

  it('covers exactly the sites it describes, with no open-ended scope', () => {
    const page = read('src/pages/privacy.astro');
    expect(scopeProblems(page)).toEqual([]);
    // Negative: the run-6 Overview and GitHub Pages wording reached every
    // subdomain, every Toledo site and every ntoledo319.github.io page.
    const run6Overview =
      '<h2>Overview</h2><p>Toledo Technologies LLC ("we," "us," or "our") respects your privacy. This policy explains how we collect, use, and protect information when you use toledotechnologies.com, any subdomain of toledotechnologies.com, and any other site or checkout operated by Toledo Technologies LLC.</p><h2>';
    const start = page.indexOf('<h2>Overview</h2>');
    const end = page.indexOf('<h2>', start + 1) + '<h2>'.length;
    const withRun6 = page.slice(0, start) + run6Overview + page.slice(end);
    const run6Problems = scopeProblems(withRun6);
    for (const expected of [
      'open-ended scope: any subdomain',
      'open-ended scope: any other site',
      `Overview: missing ${SHOP}`,
      'Overview: missing ntoledo319.github.io/podfreeze/',
      'Overview: does not hand own-policy sites to their own page'
    ]) {
      expect(run6Problems, expected).toContain(expected);
    }
    expect(
      scopeProblems(
        page.replace(
          'GitHub Pages.</strong> The podfreeze site',
          'GitHub Pages.</strong> Our pages on ntoledo319.github.io, such as the podfreeze site'
        )
      )
    ).toContain('open-ended scope: Our pages on ntoledo319.github.io');
    // Naming a page the policy does not describe, or dropping a covered site, fails.
    expect(
      scopeProblems(
        page.replace(
          'ntoledo319.github.io/podfreeze/.',
          'ntoledo319.github.io/podfreeze/ and ntoledo319.github.io/agentlog/.'
        )
      )
    ).toContain('Overview: not described here: ntoledo319.github.io/agentlog/');
    expect(
      scopeProblems(
        page.replace('kits.toledotechnologies.com, an older', 'an older')
      )
    ).toContain(`Overview: missing ${KITS}`);
  });

  it('names every browser-storage key, and fails when pld_order is dropped', () => {
    const page = read('src/pages/privacy.astro');
    expect(storageKeyProblems(page)).toEqual([]);
    // Negative: the run-5 wording named only cra_order and sp_order.
    const dropped = page.split('pld_order').join('');
    expect(storageKeyProblems(dropped)).toEqual(['pld_order']);
    expect(privacyDisclosureProblems(dropped)).toContain(
      'cra_order: missing pld_order'
    );
    // Each key, dropped on its own, is caught.
    for (const key of STORAGE_KEYS) {
      expect(storageKeyProblems(page.split(key).join('')), key).toContain(key);
    }
  });

  it('preserves the reviewed public kit comparison and sample from production', () => {
    const restoredPages = {
      // Re-pinned for the week-2 hub: compare.astro reads its meta prices from
      // prices.ts; sample.astro carries the Demo badge and a visible
      // "per licence · one payment" label beside each price (10 Nov 2026).
      'src/pages/kit/compare.astro':
        'bab59dba1ce048ec53aab9ee3fe1c1609d69a0d1336d408785ae98c5d65c2b55',
      'src/pages/kit/sample.astro':
        '044cde136a95a9b0a63f193c2a6151ece981a90884555cb0f62823ee5aad7e43',
      'public/kit/sample/output/report.html':
        '477e46422d9a715ae98dce675fdcc51759520dd10d9117514d7066c9c9abb00e',
      'public/kit/sample/evaluation-packet.zip':
        '5fb0b0597da9ea837bcdb61bdbac79d06dce3ad0a5abef6b65cfc8f4c4f7559c'
    };
    for (const [path, expected] of Object.entries(restoredPages)) {
      expect(sha256(path), path).toBe(expected);
    }

    const manifest = JSON.parse(
      read('public/kit/sample/manifest.json')
    ) as Record<string, { sha256: string; bytes: number }>;
    for (const [path, evidence] of Object.entries(manifest)) {
      const publicPath = `public/kit/sample/${path}`;
      expect(statSync(join(root, publicPath)).size, publicPath).toBe(
        evidence.bytes
      );
      expect(sha256(publicPath), publicPath).toBe(evidence.sha256);
    }
  });
});
