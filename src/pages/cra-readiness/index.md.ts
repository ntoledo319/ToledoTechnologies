/**
 * /cra-readiness/index.md — the page's machine view (out/1.3.3 design system,
 * principle 5: "Every page has the same facts in its .md twin"). Built from the
 * same ./_data.ts and prices.ts as the page, so the two cannot drift.
 */
import type { APIRoute } from 'astro';
import { usd, range, splitText, KITS } from '../../data/prices';
import { CLOCKS, BOARD_VERIFIED } from '../../data/deadlines';
import { CONTACT_EMAIL, CRA_CHECK } from '../../data/site';
import { formatDay } from '../../utils/dates';
import {
  OFFER,
  BRIEF,
  SCOPE_AS_OF,
  REPORTING_VERIFIED,
  REPORTING_SOURCE,
  KITS_CHECKED,
  CHECKER,
  KIT_CRA,
  KIT_PLD,
  LEDE,
  STATIONS,
  CLOCK_FOOT,
  DELIVERABLES,
  BASE_SCOPE,
  OUT_OF_SCOPE,
  FREE_TOOLS,
  BUILD_BUYS,
  GOOD_FIT,
  NOT_A_FIT,
  longDay
} from './_data';

const SITE = 'https://toledotechnologies.com';

export const GET: APIRoute = () => {
  const kp = KITS.skus.craPldKits.prices.map(usd);
  const kitPrices = `${kp.slice(0, -1).join(', ')} or ${kp.at(-1)}`;
  const ids = ['cra-reporting', 'eu-pld', 'cra-main'];
  const L: string[] = [
    `# ${OFFER.name}`,
    '',
    `> ${LEDE}`,
    '',
    `- Price: ${range(OFFER.low, OFFER.high)} ${OFFER.unit}. ${splitText(OFFER)}. Scope as of ${formatDay(SCOPE_AS_OF)}.`,
    '- Engineering, not legal advice.',
    `- Start: ${SITE}${BRIEF}`,
    `- ${CRA_CHECK} (free): ${CHECKER}`,
    `- HTML page: ${SITE}${OFFER.href}`,
    '',
    `## The reporting clock (${REPORTING_SOURCE.label}, verified ${formatDay(REPORTING_VERIFIED)})`,
    '',
    `Source: ${REPORTING_SOURCE.href}`,
    ''
  ];
  for (const s of STATIONS) {
    L.push(
      `- **${s.n} ${s.unit}: ${s.name}.** The Act asks: ${s.ask} The build has ready: ${s.ready}`
    );
  }
  L.push(
    '',
    CLOCK_FOOT,
    '',
    '## Deliverables and the check that accepts each',
    ''
  );
  for (const d of DELIVERABLES) {
    L.push(
      `- **${d.name}** (${d.days}${d.milestone1 ? ', Milestone 1' : ''}). ${d.detail} Accepted when: ${d.check}`
    );
  }
  L.push(
    '',
    `- Day 1: ${OFFER.split[0]}% to start, due on receipt. Milestone 1 is delivered inside it and credited.`,
    `- Days 13–15: ${OFFER.split[1]}% when the six checks pass, Net 7.`,
    `- Base scope at ${usd(OFFER.low)}: ${BASE_SCOPE}`,
    '- You pay half to start. You pay the rest only after the build in your repo passes the written acceptance checks we agreed on.',
    '',
    '## Not in this build',
    ''
  );
  for (const o of OUT_OF_SCOPE)
    L.push(
      `- ${o.text}${o.linkText ? ` ${o.linkText} (${SITE}${o.href})` : ''}`
    );
  L.push('', '## Free tools vs. this build', '');
  L.push(
    'syft or cdxgen make the SBOM. OSV-Scanner and Dependabot watch dependencies. They are free, and the build uses them where they fit.',
    ''
  );
  for (const t of FREE_TOOLS) L.push(`- ${t.name}: ${t.does} ${t.href}`);
  L.push('', `What ${usd(OFFER.low)} buys:`, '');
  for (const b of BUILD_BUYS) L.push(`- ${b}`);
  L.push(
    '',
    'Only need an SBOM? syft is free.',
    '',
    `## Before you spend ${usd(OFFER.low)}`,
    ''
  );
  L.push(
    `0. Run the ${CRA_CHECK}, free, in your browser, no email: ${CHECKER}`,
    `1. Or write it yourself from a kit: the CRA 24-Hour Reporting Kit (${KIT_CRA}) and the EU PLD Kit (${KIT_PLD}), at ${kitPrices}, PayPal, 14-day refund. Kit prices checked ${formatDay(KITS_CHECKED)}. All kits and reports: ${SITE}${KITS.href}`,
    `2. Get a written scope within 1 business day, free: ${SITE}${BRIEF}`,
    '',
    `## The EU dates (board verified ${formatDay(BOARD_VERIFIED)})`,
    ''
  );
  for (const c of CLOCKS.filter((c) => ids.includes(c.id))) {
    L.push(
      `- ${longDay(c.date)}: ${c.title}. ${c.detail} Source: ${c.source.href}`
    );
  }
  L.push(
    '',
    '## Access and data',
    '',
    '- Read access to your repos, and CI write access on a branch. No production access at any point.',
    '- On request: a short data processing agreement with the European Commission’s standard contractual clauses, the subprocessor list, and an NDA.',
    `- Which tools see your code, and under which terms: ${SITE}/how-i-work/`,
    '',
    '## Fit',
    '',
    ...GOOD_FIT.map((g) => `- Good fit: ${g}`),
    ...NOT_A_FIT.map((b) => `- Not a fit: ${b}`),
    '',
    `Contact: ${CONTACT_EMAIL}`,
    ''
  );
  return new Response(L.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  });
};
