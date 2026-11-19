/**
 * The machine copies of the hub: /llms.txt, /catalog.json and the sitemap
 * policy (roadmap P1.62). Answer engines read these files, so they carry the
 * same floor as the pages: hello@ only, the four active offers, no project
 * price under the floor, no Care Plan figure, no retired lines.
 */
import { describe, expect, it } from 'vitest';
import { GET as llms } from '../pages/llms.txt';
import { GET as catalog } from '../pages/catalog.json';
import { PROJECTS, KITS, PROJECT_FLOOR } from '../data/prices';
import {
  RULES,
  isNoindex,
  pathOf,
  ruleFor
} from '../../scripts/sitemap-policy.mjs';

const text = async (route: typeof llms) => (await route({} as never)).text();

const MAILBOX = /[\w.+-]+@([\w-]+\.)+[a-z]{2,}/gi;
const RETIRED = [
  /AI[- ]operated/i,
  /AI[- ]powered/i,
  /dev@/i,
  /Workflow (Repair|Setup|Care)/,
  /Integration Triage/,
  /Fit Check/,
  /SiteLift/,
  /testimonial/i,
  /reduced pricing/i,
  /\/hour|\/hr\b|per hour/i,
  /Care Plan/
];

describe('/llms.txt', () => {
  it('names hello@ and no other mailbox', async () => {
    const body = await text(llms);
    const boxes = new Set(body.match(MAILBOX)?.map((m) => m.toLowerCase()));
    expect([...boxes]).toEqual(['hello@toledotechnologies.com']);
  });

  it('carries none of the retired lines', async () => {
    const body = await text(llms);
    for (const re of RETIRED) expect(body, String(re)).not.toMatch(re);
  });

  it('lists the four active offers, each with its own page', async () => {
    const body = await text(llms);
    for (const p of PROJECTS) {
      expect(body).toContain(
        `[${p.name}](https://toledotechnologies.com${p.href})`
      );
    }
    expect(body).toContain(
      `[${KITS.name}](https://toledotechnologies.com${KITS.href})`
    );
  });

  it('prints figures under the floor only on the kits line', async () => {
    const body = await text(llms);
    for (const line of body.split('\n')) {
      for (const m of line.matchAll(/\$(\d{1,3}(?:,\d{3})*)/g)) {
        if (Number(m[1].replace(/,/g, '')) < PROJECT_FLOOR)
          expect(line).toContain(KITS.name);
      }
    }
  });

  it('keeps the supervision line out of the title and summary', async () => {
    const [h1, , summary] = (await text(llms)).split('\n');
    expect(h1).toBe('# Toledo Technologies');
    expect(`${h1}\n${summary}`).not.toMatch(/agent|\bAI\b/i);
    expect(await text(llms)).toContain('supervised agent fleet');
  });

  it('dates every claim that can go stale', async () => {
    const body = await text(llms);
    expect(body).toMatch(/prices as of \d{1,2} \w{3} \d{4}/);
    expect(body).toMatch(/## Deadline Board \(verified \d{1,2} \w{3} \d{4}\)/);
    expect(body).toMatch(
      /## Built and running \(checked \d{1,2} \w{3} \d{4}\)/
    );
  });

  it('is plain ASCII, so a server without a charset cannot garble it', async () => {
    const body = await text(llms);
    expect(body.match(/[^\t\n\r\x20-\x7e]/g) ?? []).toEqual([]);
  });

  it('uses absolute links only', async () => {
    const body = await text(llms);
    for (const m of body.matchAll(/\]\(([^)]+)\)/g))
      expect(m[1]).toMatch(/^https:\/\//);
  });
});

describe('/catalog.json', () => {
  it('is an OfferCatalog of the active offers from the price file', async () => {
    const body = JSON.parse(await text(catalog));
    expect(body['@type']).toBe('OfferCatalog');
    expect(body.provider.email).toBe('hello@toledotechnologies.com');
    const projects = body.itemListElement.filter(
      (x: { '@type': string }) => x['@type'] === 'Offer'
    );
    expect(projects.map((x: { name: string }) => x.name)).toEqual(
      PROJECTS.map((p) => p.name)
    );
    for (const o of projects)
      expect(o.priceSpecification.minPrice).toBeGreaterThanOrEqual(
        PROJECT_FLOOR
      );
    const shelf = body.itemListElement.find(
      (x: { name: string }) => x.name === KITS.name
    );
    expect(shelf['@type']).toBe('OfferCatalog');
    for (const o of shelf.itemListElement) {
      expect(o.priceSpecification.minPrice).toBeGreaterThanOrEqual(KITS.low);
      expect(o.priceSpecification.maxPrice).toBeLessThanOrEqual(KITS.high);
    }
  });

  it('carries no other mailbox and no retired lines', async () => {
    const raw = await text(catalog);
    expect(new Set(raw.match(MAILBOX))).toEqual(
      new Set(['hello@toledotechnologies.com'])
    );
    for (const re of RETIRED) expect(raw, String(re)).not.toMatch(re);
  });
});

describe('sitemap policy', () => {
  it('drops what the plan takes off the sitemap', () => {
    for (const p of [
      '/blog/tag/seo/',
      '/kit/delivered/',
      '/order/complete/',
      '/order/reconciliation/',
      '/nonprofit/',
      '/nonprofit',
      '/workflow-proof/',
      '/case-studies/legacy-system-rescue/',
      '/case-studies/startup-mvp-launch/'
    ]) {
      expect(ruleFor(p), p).toBeTruthy();
    }
    expect(
      ruleFor('https://toledotechnologies.com/services/', ['/services/'])
    ).toBe('retired (301)');
  });

  it('keeps the pages the plan keeps', () => {
    for (const p of [
      '/',
      '/kit/',
      '/kit/sample/',
      '/blog/',
      '/blog/buying-a-codebase/',
      '/case-studies/wp-plugin-sprawl-audit/',
      '/pricing/'
    ]) {
      expect(ruleFor(p, ['/services/']), p).toBeNull();
    }
    expect(RULES.length).toBeGreaterThan(0);
  });

  it('reads robots noindex in either attribute order', () => {
    expect(isNoindex('<meta name="robots" content="noindex, nofollow">')).toBe(
      true
    );
    expect(isNoindex("<meta content='noindex' name='robots'>")).toBe(true);
    expect(isNoindex('<meta name="robots" content="index, follow">')).toBe(
      false
    );
    expect(isNoindex('<meta name="description" content="noindex">')).toBe(
      false
    );
  });

  it('normalises paths to a trailing slash', () => {
    expect(pathOf('https://toledotechnologies.com/nonprofit')).toBe(
      '/nonprofit/'
    );
    expect(pathOf('/catalog.json')).toBe('/catalog.json');
  });
});
