/**
 * /llms.txt — the plain-text record for language models and answer engines
 * (llmstxt.org layout: H1, summary quote, then link lists).
 *
 * Roadmap P1.62: the four active offers, a "when to hire / what to send"
 * block, the supervised-agent-fleet line in place of "Delivery is AI-operated",
 * and hello@ as the only address. Nothing here is typed twice: prices come from
 * prices.ts, offer scopes from listing.ts, clocks from deadlines.ts and the
 * live products from products.ts, so the file cannot drift from the pages.
 * Every claim that can go stale names the day it was last checked.
 *
 * The file is plain ASCII. Some servers and crawlers read .txt without a
 * charset and fall back to Windows-1252, which turns an en dash into
 * "â€“"; the preview server did exactly that. So ranges read "$7,500 to
 * $25,000" and the page punctuation is mapped to ASCII before it ships.
 *
 * Left out on purpose: the Care Plan (follow-on only, never on the front
 * door), other work (it lives on /prototype-to-product/#other-builds), any
 * figure for CocoaPods to SwiftPM, and any customer count.
 */
import type { APIRoute } from 'astro';
import { RECORD_CHECKED } from '../data/checked';
import {
  KITS,
  FLOOR_LABEL,
  PROJECT_FLOOR,
  PROJECTS,
  usd,
  type ProjectOffer
} from '../data/prices';
import {
  CLOCKS,
  BOARD_VERIFIED,
  LAMBDA_SCAN_FIXED,
  buildDay,
  type OfferKey
} from '../data/deadlines';
import { PRODUCTS } from '../data/products';
import { offers, deliveryModel } from '../data/listing';
import {
  ACCEPTANCE_SENTENCE,
  CONTACT_EMAIL,
  HERO_LINE,
  LEGAL_NAME,
  LOCATION,
  OWNER,
  briefHref
} from '../data/site';
import { formatDay } from '../utils/dates';
import { AI_TOOLS } from './how-i-work/_tools';

const SITE = 'https://toledotechnologies.com';
const abs = (href: string) =>
  href.startsWith('http') ? href : `${SITE}${href}`;
const link = (label: string, href: string) => `[${label}](${abs(href)})`;
/** "One AWS account…" → "one AWS account…" after a colon. */
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "$7,500 to $25,000": no en dash (see the ASCII note above). */
const span = (low: number, high: number) => `${usd(low)} to ${usd(high)}`;

/** "50% to start, 50% after written acceptance" or "30% to start, then 30%, 25% and 15% at accepted milestones". */
const payment = (p: ProjectOffer) => {
  const [first, ...rest] = p.split;
  if (rest.length === 1)
    return `${first}% to start, ${rest[0]}% after written acceptance`;
  return `${first}% to start, then ${rest.slice(0, -1).join('%, ')}% and ${rest[rest.length - 1]}% at accepted milestones`;
};

/** Page punctuation to plain ASCII, then strip any accent marks. */
const ASCII: [RegExp, string][] = [
  [/ · /g, '; '],
  [/·/g, '-'],
  [/[‘’]/g, "'"],
  [/[“”]/g, '"'],
  [/ ?[–—] ?/g, ' - '],
  [/→/g, 'to'],
  [/…/g, '...'],
  [/\u00a0/g, ' ']
];
const ascii = (s: string) =>
  ASCII.reduce((t, [re, to]) => t.replace(re, to), s)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');

/** Links in this file are canonical: drop the hub's own ?from= board tags. */
const clean = (href: string) => {
  const u = new URL(abs(href));
  u.searchParams.delete('from');
  return u.toString();
};

const byId = (id: string) => {
  const o = offers.find((x) => x.id === id);
  if (!o) throw new Error(`llms.txt: no offer ${id} in listing.ts`);
  return o;
};
const EOL = byId('end-of-life-migration-sprint');
const CRA = byId('cra-readiness-build');
const P2P = byId('prototype-to-product');

const kitLine = Object.values(KITS.skus)
  .map((s) => {
    const p = s.prices.map(usd);
    return `${s.name} ${p.slice(0, -1).join(', ')}${p.length > 1 ? ' or ' : ''}${p[p.length - 1]}`;
  })
  .join('; ');

const fixedBy = (key: OfferKey) =>
  key === 'eol'
    ? link(EOL.name, EOL.url)
    : key === 'cra'
      ? link(CRA.name, CRA.url)
      : `${link('a brief', briefHref('llms', { context: 'cocoapods' }))}, quoted in writing; no published price`;

export const GET: APIRoute = () => {
  const built = buildDay();
  const asOf = formatDay(RECORD_CHECKED);
  const verified = formatDay(BOARD_VERIFIED);
  const checked = formatDay(PRODUCTS[0].checked);

  const lines: string[] = [
    '# Toledo Technologies',
    '',
    `> ${HERO_LINE} Fixed scope, accepted in writing. ${FLOOR_LABEL}.`,
    '',
    `${LEGAL_NAME} is ${OWNER}'s one-person software studio in ${LOCATION}. It ships fixed-scope projects ` +
      'against dated platform and regulatory deadlines (AWS Lambda runtimes, Amazon Linux 2, the CocoaPods ' +
      'trunk freeze, the EU Cyber Resilience Act and the EU Product Liability Directive), and rebuilds ' +
      'prototypes that paying users have outgrown.',
    '',
    `- Contact: ${CONTACT_EMAIL}. It is the only address.`,
    `- Start: ${link('Describe the job', briefHref('llms'))}. A written fixed-scope quote follows within 1 business day, as a reply from ${CONTACT_EMAIL}.`,
    `- Dates in this file: prices as of ${asOf}; Deadline Board verified ${verified}; products checked ${checked}; generated ${formatDay(built)}.`,
    '',
    '## Projects',
    '',
    `Prices in US dollars, as of ${asOf}. Each quote is a gross figure, fixed in writing before any payment. ` +
      `No hourly rate; the smallest project is ${usd(PROJECT_FLOOR)}.`,
    ''
  ];

  for (const p of PROJECTS) {
    const o = byId(p.id);
    lines.push(
      `- ${link(p.name, p.href)}: ${span(p.low, p.high)} ${p.unit}. ${o.summary} ` +
        `Base scope: ${lc(o.bound)} Payment: ${payment(p)}.`
    );
  }
  lines.push(
    `- ${link(KITS.name, KITS.href)}: ${span(KITS.low, KITS.high)}, paid at each product's own checkout. ${kitLine}.`,
    '',
    '## How I work',
    '',
    '- Brief first, then a free written scope within 1 business day: the exact price, what is out of scope, and the checks that decide acceptance.',
    '- The first payment is due on receipt and buys Milestone 1, credited to the project.',
    `- ${ACCEPTANCE_SENTENCE}`,
    `- ${OWNER} runs a supervised agent fleet. Every change passes tests and the buyer's acceptance checks. ` +
      (AI_TOOLS.length
        ? `Each AI tool that sees client code, with its terms, is named on ${link('How I work', '/how-i-work/')}.`
        : `The written scope lists every tool that sees client code, and its terms, before anything is paid (${link('How I work', '/how-i-work/')}).`),
    '- Access: a cross-account role with an external ID and short sessions, read-only for the Milestone 1 inventory; no long-lived client keys; the role is deleted at handover.',
    `- Security answers: no SOC 2, no insurance held. Incident contact: ${CONTACT_EMAIL}.`,
    `- ${deliveryModel.channel}`,
    '',
    '## When to hire',
    '',
    `- A Lambda runtime deprecation, or Amazon Linux 2 hosts past end of support: ${link(EOL.name, EOL.url)}.`,
    `- Software or connected devices sold in the EU that must meet the CRA reporting clocks and the PLD: ${link(CRA.name, CRA.url)}.`,
    `- A prototype built with an AI app builder or a no-code tool that paying users have outgrown: ${link(P2P.name, P2P.url)}.`,
    `- An iOS or macOS app still depends on CocoaPods trunk: describe it in ${link('a brief', briefHref('llms', { context: 'cocoapods' }))}; quoted in writing, no published price.`,
    `- Rather do it yourself first: ${link(KITS.name, KITS.href)}.`,
    '',
    '## What to send',
    '',
    '- The system, the date you are working against, and the environments involved.',
    `- ${EOL.name}: the AWS account, its environments, and the runtimes or AL2 host groups in question.`,
    `- ${CRA.name}: the product line, its repos and the CI system. The free CRA lockfile check comes first.`,
    `- ${P2P.name}: what the prototype does today, its core workflow, its user roles and how it takes payment.`,
    '- Never send passwords, keys or customer data.',
    '',
    `## Deadline Board (verified ${verified})`,
    '',
    `Public dates set by AWS, CocoaPods and the European Union. Status is as of ${verified}; every date links its source.`,
    ''
  );

  for (const c of CLOCKS.slice().sort((a, b) => a.date.localeCompare(b.date))) {
    const status = c.date < BOARD_VERIFIED ? 'passed' : 'upcoming';
    const check =
      clean(c.check.href) === clean(c.source.href)
        ? 'look the runtime up in the source table'
        : `[${c.check.label.replace(' → ', ' to ')}](${clean(c.check.href)})`;
    lines.push(
      `- ${c.date}, ${c.title} (${c.setter}; ${status}). ${c.detail}${c.next ? ` Next: ${lc(c.next)}.` : ''} ` +
        `Source: [${c.source.label.replace(' · ', ': ')}](${c.source.href}). Am I hit: ${check}. Fixed by: ${fixedBy(c.offer)}.`
    );
  }
  if (!LAMBDA_SCAN_FIXED) {
    lines.push(
      '',
      "Lambda dates: see AWS's runtimes table. The EOLkits scanner's runtime dates are being re-checked against it, so the Lambda rows link AWS directly."
    );
  }

  lines.push(
    '',
    `## Built and running (checked ${checked})`,
    '',
    `Products ${OWNER} built and still runs. Each link answered on the day above.`,
    ''
  );
  for (const p of PRODUCTS) {
    lines.push(
      `- ${link(p.name, p.href)}: ${p.outcome}${p.note ? ` ${p.note}.` : ''}`
    );
  }

  lines.push(
    '',
    '## Optional',
    '',
    `- ${link('Pricing', '/pricing/')}: every active offer and its payment split, from one price file.`,
    `- ${link('Sample acceptance pack', '/end-of-life-migration/sample/')}: demo, fictional company, synthetic data. Real kit output on a synthetic AWS estate.`,
    `- ${link('Sample scope receipt', '/prototype-to-product/sample/')}: demo, fictional company, synthetic data.`,
    `- ${link('CRA Readiness Build, plain Markdown', '/cra-readiness/index.md')}: the same page as text.`,
    `- ${link('How I work', '/how-i-work/')}: acceptance, access and data, ${AI_TOOLS.length ? 'the AI tools and their terms' : 'the AI tools that may see client code (each named with its terms in the written scope)'}, capacity.`,
    `- ${link('About', '/about/')}: who is accountable for the work.`,
    `- ${link('Work', '/work/')}: the live products, with the date each was checked.`,
    `- ${link('Vendor record', '/listing/')}: answers for directory and procurement forms.`,
    `- ${link('Machine-readable catalogue', '/catalog.json')}: the same offers as a schema.org OfferCatalog.`,
    `- ${link('Field notes', '/blog/')}`,
    ''
  );

  return new Response(ascii(lines.join('\n')), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
};
