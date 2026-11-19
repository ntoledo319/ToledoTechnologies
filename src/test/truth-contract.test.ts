import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');

// Week-2 hub (hub v3): retired legacy routes are deleted pages plus a
// redirect in astro.config.mjs (Caddy 301s them on reload 2).
const config = () => read('astro.config.mjs');
const redirectsTo = (from: string, to: string) =>
  expect(config()).toContain(`'${from}': '${to}'`);
function pages(dir = 'src/pages', out: string[] = []): string[] {
  for (const name of readdirSync(join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) pages(rel, out);
    else if (/\.(astro|ts|md)$/.test(name)) out.push(rel);
  }
  return out;
}
const RETIRED: [string, string, string][] = [
  ['src/pages/services.astro', '/services/', '/pricing/'],
  [
    'src/pages/services/performance-audit.astro',
    '/services/performance-audit/',
    '/pricing/'
  ],
  ['src/pages/engagements.astro', '/engagements/', '/pricing/'],
  ['src/pages/discovery.astro', '/discovery/', '/pricing/'],
  ['src/pages/partner.astro', '/partner/', '/pricing/'],
  ['src/pages/audit/index.astro', '/audit/', '/pricing/'],
  ['src/pages/buy/file-conversion.astro', '/buy/file-conversion/', '/pricing/'],
  ['src/pages/workflows/index.astro', '/workflows/', '/pricing/'],
  ['src/pages/care.astro', '/care/', '/how-i-work/'],
  [
    'src/pages/custom-tools.astro',
    '/custom-tools/',
    '/prototype-to-product/#other-builds'
  ],
  ['src/pages/file-reconciliation.astro', '/file-reconciliation/', '/kit/'],
  ['src/pages/contact.astro', '/contact/', '/brief/'],
  ['src/pages/case-studies/index.astro', '/case-studies/', '/work/']
];

describe('public truth contracts', () => {
  it('keeps the unsupported client stories out of the content collection', () => {
    expect(existsSync('src/content/case-studies/legacy-system-rescue.md')).toBe(
      false
    );
    expect(existsSync('src/content/case-studies/startup-mvp-launch.md')).toBe(
      false
    );

    for (const slug of ['legacy-system-rescue', 'startup-mvp-launch']) {
      const notice = read(`src/pages/case-studies/${slug}.astro`);
      expect(notice).toContain('noindex={true}');
      expect(notice).toMatch(/not a case study|not a .*claim/i);
      expect(notice).toContain('/work/');
    }
  });

  it('requires provenance and limitations on every proof note', () => {
    const directory = join(root, 'src/content/case-studies');
    const notes = readdirSync(directory).filter((name) => name.endsWith('.md'));
    expect(notes.length).toBeGreaterThan(0);

    for (const note of notes) {
      const source = readFileSync(join(directory, note), 'utf8');
      expect(source, note).toMatch(/^evidenceType:/m);
      expect(source, note).toMatch(/^evidenceNote:/m);
      expect(source, note).toMatch(/^limitations:/m);
      expect(source, note).not.toMatch(/^client:/m);
      expect(source, note).not.toMatch(/^testimonial:/m);
    }
  });

  it('retires every legacy route to its replacement, with no page left behind', () => {
    for (const [file, from, to] of RETIRED) {
      expect(existsSync(join(root, file)), file).toBe(false);
      redirectsTo(from, to);
    }
  });

  it('lists Tessera at its own checkout without typing a price on the hub', () => {
    const pricing = read('src/pages/pricing/index.astro');
    const shelf = read('src/pages/kits-and-reports/_shelf.ts');
    expect(pricing).toContain(
      'https://qi.toledotechnologies.com/?from=pricing'
    );
    expect(pricing).toMatch(/Priced at its own checkout/);
    expect(shelf).toContain('https://qi.toledotechnologies.com/');
    const entry = pricing.slice(pricing.indexOf("name: 'Tessera packs'"));
    expect(entry.slice(0, entry.indexOf('}'))).not.toMatch(/prices:|\$\d/);
  });

  it('keeps the compliance article handoff bounded and non-certifying', () => {
    const source = read('src/content/blog/compliance-automation.md');

    expect(source).toContain(
      'https://qi.toledotechnologies.com/pci-4-compliance-scanner'
    );
    expect(source).toMatch(
      /Inventory the served scripts on a payment page — free, no account/
    );
    expect(source).toMatch(/page you own\s+or are\s+authorized to inspect/i);
    expect(source).toMatch(/does not execute JavaScript/i);
    expect(source).toMatch(/runtime-injected\s+scripts/i);
    expect(source).toMatch(/does not.*determine PCI DSS\s+compliance/is);
    expect(source).toMatch(/not continuous monitoring/i);
    expect(source).not.toContain('/tools/robots-audit');
  });

  it('routes every intake at the written brief instead of the lead bus', () => {
    redirectsTo('/contact/', '/brief/');
    for (const path of pages()) {
      expect(read(path), path).not.toMatch(
        /action="https:\/\/eolkits\.com\/api\/v1\/lead/
      );
    }
    expect(read('src/pages/brief/index.astro')).toContain('<BriefForm');
  });

  it('keeps the shared brief form on the same-origin intake service', () => {
    const form = read('src/components/services/BriefForm.astro');
    expect(form).toContain('action="/api/services/brief"');
    expect(form).not.toContain('eolkits.com');
    expect(form).toContain('name="submission_id"');
    expect(form).toContain('data-brief-status');
    expect(form).toContain('role="status"');
  });

  it('sends former partner inquiries to pricing and the durable services brief', () => {
    redirectsTo('/partner/', '/pricing/');
    const form = read('src/components/services/BriefForm.astro');
    expect(form).toContain('action="/api/services/brief"');
    expect(form).toContain('name="submission_id"');
    expect(form).toContain('data-brief-status');
    expect(form).toContain('role="status"');
  });

  it('names the Care Plan only as a follow-on and drops the retired care tiers', () => {
    redirectsTo('/care/', '/how-i-work/');
    const pricing = read('src/pages/pricing/index.astro');
    expect(pricing).toMatch(
      /Care Plan is offered only to a client whose project passed its acceptance checks/
    );
    for (const path of pages()) {
      expect(read(path), path).not.toMatch(
        /Basic Care|Standard Support|Product Support|Strategic Growth|Starter Bucket|Growth Bucket|Scale Bucket/
      );
    }
  });

  it('keeps retired performance packages off every page', () => {
    redirectsTo('/services/performance-audit/', '/pricing/');
    for (const path of pages()) {
      const source = read(path);
      expect(source, path).not.toMatch(/Rapid Pulse|Deep Dive|Continuous Edge/);
      expect(source, path).not.toMatch(/\$225\/hour/);
    }
  });

  it('publishes no hourly rate anywhere', () => {
    const hourly =
      /(?:US)?\$\s?\d[\d,]*(?:\s?[–-]\s?(?:US)?\$?\d[\d,]*)?\s?(?:\/\s?(?:hr|hour)\b|per\s+hour\b|an\s+hour\b)/i;
    for (const path of [
      ...pages(),
      'src/data/listing.ts',
      'src/data/prices.ts'
    ]) {
      expect(read(path), path).not.toMatch(hourly);
    }
    expect(read('src/pages/llms.txt.ts')).toMatch(/No hourly rate/);
  });

  it('states the discovery-credit limit where the policy still describes it', () => {
    redirectsTo('/discovery/', '/pricing/');
    expect(read('src/pages/policies.astro')).toMatch(
      /does\s+not\s+roll\s+forward/i
    );
  });

  it('keeps ownership copy scoped to paid deliverables and retained tools', () => {
    const source = [
      read('src/components/record/RecordFooter.astro'),
      read('src/pages/how-i-work/index.astro'),
      read('src/layouts/GatefoldLayout.astro')
    ].join('\n');
    expect(source).not.toMatch(
      /owned outright|keep, modify, and resell|No service mark/i
    );
    expect(source).toMatch(/deliverables are yours on final payment/);
    expect(source).toMatch(/I keep my general tools and methods/);
  });

  it('keeps site-wide structured data free of universal delivery promises', () => {
    const source = read('src/utils/jsonld.ts');
    expect(source).not.toMatch(/shipped in about a week/i);
    expect(source).not.toMatch(/E-commerce \/ Stripe Setup/i);
    expect(source).toMatch(
      /Scope, timing, and ownership terms are confirmed in writing/i
    );
  });

  it('makes one reply promise, in writing, in the plan-of-record wording', () => {
    // out/1.3.4 sanctions "a written reply within 1 business day" on /about/,
    // /brief/ and llms.txt. Nothing promises a call or a faster channel.
    expect(read('src/pages/about/index.astro')).toMatch(
      /written reply within 1 business day/
    );
    for (const path of pages()) {
      const source = read(path);
      expect(source, path).not.toMatch(/real reply within a business day/i);
      expect(source, path).not.toMatch(/(?:call|phone) (?:you )?back within/i);
    }
  });

  it('makes horizontally scrolling tool output keyboard discoverable', () => {
    for (const path of [
      'src/pages/tools/bootcamp-roi.astro',
      'src/pages/tools/speed-test.astro'
    ]) {
      const source = read(path);
      expect(source).toContain('role="region"');
      expect(source).toContain('tabindex="0"');
      expect(source).toContain('table-scroll-hint');
    }
  });

  it('keeps the shared mobile navigation keyboard dismissible and breadcrumb targets usable', () => {
    const header = read('src/components/record/RecordHeader.astro');
    const breadcrumbs = read('src/components/Breadcrumbs.astro');

    expect(header).toContain('<details class="rec-menu"');
    expect(header).toContain("e.key === 'Escape'");
    expect(header).toContain("d.querySelector('summary')?.focus()");
    expect(breadcrumbs).toContain('min-h-6');
  });

  it('does not render research notes as client results', () => {
    redirectsTo('/case-studies/', '/work/');
    const templates = `${read('src/pages/work/index.astro')}\n${read('src/pages/case-studies/[slug].astro')}`;
    expect(templates).not.toMatch(/client results?|customer results?/i);
    expect(templates).toMatch(/not client work/i);
  });
});
