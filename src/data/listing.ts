/**
 * Canonical vendor record for Toledo Technologies LLC.
 *
 * One source of truth for every place the company is described by someone
 * other than us: directory forms, procurement questionnaires, partner
 * registries and write-ups. Consumed by src/pages/listing.astro.
 * (/catalog.json is generated from prices.ts directly.)
 *
 * Rules for editing this file:
 *   1. Every claim here must already be true and already be published
 *      somewhere on the site. This file restates facts; it does not create
 *      them. Offer scopes come from out/1.3.2 offers.json.
 *   2. Prices are never typed here. They come from src/data/prices.ts, which
 *      is generated from strategy.json.
 *   3. Do not add certifications, client names, review counts, headcount or
 *      years-in-business. We do not have those.
 */
import {
  PROJECTS,
  KITS,
  PROJECT_FLOOR,
  usd,
  splitText,
  type ProjectOffer
} from './prices';
import { CONTACT_EMAIL } from './site';

export const SITE_URL = 'https://toledotechnologies.com';

export interface Entity {
  legalName: string;
  tradingName: string;
  entityType: string;
  jurisdiction: string;
  serviceArea: string;
  workingLanguage: string;
  website: string;
  engagementsEmail: string;
  generalEmail: string;
  publicCode: string;
  founded: null;
}

export const entity: Entity = {
  legalName: 'Toledo Technologies LLC',
  tradingName: 'Toledo Technologies',
  entityType: 'Limited liability company',
  jurisdiction: 'Connecticut, United States',
  serviceArea:
    'Remote, worldwide. Based in Fairfield County, Connecticut. No on-site work.',
  workingLanguage: 'English',
  website: SITE_URL,
  engagementsEmail: CONTACT_EMAIL,
  generalEmail: CONTACT_EMAIL,
  publicCode: 'https://github.com/ntoledo319',
  founded: null
};

/** Who is accountable. How the work is produced is published at /how-i-work/. */
export const deliveryModel = {
  summary:
    'One person: Nick Toledo, sole member of Toledo Technologies LLC, accountable for every deliverable.',
  detail:
    'How the work is produced, which tools see client code and under which terms, and how access is granted and removed are published at /how-i-work/.',
  channel:
    'Written and asynchronous by default. A short call is available on request for a qualified brief.'
};

export interface Offer {
  id: string;
  name: string;
  low: number;
  high: number;
  unit: string;
  url: string;
  summary: string;
  bound: string;
  acceptance: string;
  payment: string;
  turnaround: string;
}

const SCOPE: Record<
  string,
  { summary: string; bound: string; acceptance: string }
> = {
  'end-of-life-migration-sprint': {
    summary:
      'AWS Lambda functions and Amazon Linux 2 hosts moved off their dead runtime and running in production, with a rehearsed rollback and a signed acceptance pack per environment.',
    bound:
      'One AWS account, up to three environments, one runtime family or one AL2 host group. More environments, functions, hosts or apps raise the quoted price.',
    acceptance:
      'The buyer runs the written acceptance checks on staging; production cutover follows in the buyer’s window.'
  },
  'cra-readiness-build': {
    summary:
      'An SBOM from every build, a known-exploited vulnerability watch with an alert path, and a runbook mapped to the EU CRA reporting clocks. Engineering, not legal advice.',
    bound:
      'One product line, up to three repos, one CI system. More repos, more CI systems or device firmware raise the quoted price.',
    acceptance:
      'The buyer runs the written acceptance checks in their own repo and CI.'
  },
  'prototype-to-product': {
    summary:
      'A prototype’s core workflow rebuilt into a product the founder owns: auth, data model, payments, tests and CI, with a launch runbook and 30 days of care.',
    bound: 'A scope cap written into every quote as a named story list.',
    acceptance:
      'Milestone 1 is accepted in writing; the founder then runs the acceptance checks on staging before launch.'
  }
};

export const offers: Offer[] = PROJECTS.map((p: ProjectOffer) => ({
  id: p.id,
  name: p.name,
  low: p.low,
  high: p.high,
  unit: p.unit,
  url: `${SITE_URL}${p.href}`,
  summary: SCOPE[p.id].summary,
  bound: SCOPE[p.id].bound,
  acceptance: SCOPE[p.id].acceptance,
  payment: `${splitText(p)}. The first payment is due on receipt and buys Milestone 1, which is credited to the project.`,
  turnaround:
    'Stated in the written quote. No turnaround is published in advance.'
}));

export const kitsShelf = {
  name: KITS.name,
  url: `${SITE_URL}${KITS.href}`,
  low: KITS.low,
  high: KITS.high,
  summary:
    'CRA and PLD kits, the Migration Acceptance Kit and podfreeze licences, paid at each product’s own checkout.'
};

const floor = usd(PROJECT_FLOOR);
const names = PROJECTS.map((p) => p.name);

export const descriptions = {
  /** Fits a 100-character field. */
  oneLine:
    'Fixed-scope fixes for dated platform and regulatory deadlines, accepted in writing.',
  words25:
    `Toledo Technologies LLC ships fixed-scope projects for dated platform and regulatory deadlines: ` +
    `AWS runtime end-of-life, the EU Cyber Resilience Act, and prototypes rebuilt into products. Projects from ${floor}.`,
  words50:
    `Toledo Technologies LLC is a one-person software studio in Connecticut. It sells three fixed-scope projects: ` +
    `${names[0]} (from ${usd(PROJECTS[0].low)}), ${names[1]} (from ${usd(PROJECTS[1].low)}) and ` +
    `${names[2]} (from ${usd(PROJECTS[2].low)}). Each starts with a free check and a written scope; ` +
    `the final payment falls due only after written acceptance checks pass.`,
  words100:
    `Toledo Technologies LLC is a one-person software studio in Fairfield County, Connecticut, for teams facing a dated ` +
    `platform or regulatory deadline. It sells three fixed-scope projects, each quoted in writing within one business day ` +
    `of a brief: the ${names[0]} for AWS Lambda runtimes and Amazon Linux 2 hosts (from ${usd(PROJECTS[0].low)}), ` +
    `the ${names[1]} for the EU Cyber Resilience Act (from ${usd(PROJECTS[1].low)}, engineering, not legal advice), ` +
    `and ${names[2]} (from ${usd(PROJECTS[2].low)}). The first payment buys a credited Milestone 1; the final payment ` +
    `falls due only after the buyer’s written acceptance checks pass. Its own live products are its case studies.`
};

export const classification = {
  naicsPrimary: {
    code: '541511',
    title: 'Custom Computer Programming Services'
  },
  naicsSecondary: [
    { code: '541512', title: 'Computer Systems Design Services' },
    { code: '541519', title: 'Other Computer Related Services' }
  ],
  categories: [
    'Custom software development',
    'Cloud runtime migration',
    'Software supply-chain security engineering',
    'Software testing and acceptance',
    'Product development'
  ],
  keywords: [
    'AWS Lambda runtime deprecation',
    'Amazon Linux 2 to AL2023',
    'CocoaPods',
    'EU Cyber Resilience Act',
    'Product Liability Directive',
    'SBOM',
    'CycloneDX',
    'known exploited vulnerabilities',
    'acceptance testing',
    'Python',
    'TypeScript',
    'Node',
    'Astro'
  ]
};

export const capabilities = {
  languages: ['Python', 'JavaScript', 'TypeScript', 'Node', 'SQL', 'Shell'],
  data: [
    'CSV, TSV, JSON and XML',
    'schema mapping',
    'reconciliation against a source of truth',
    'delimited and structured text only — not Excel workbooks'
  ],
  integration: [
    'AWS Lambda, EC2 and ECS',
    'CI pipelines',
    'REST and webhook integrations',
    'payments'
  ],
  testing: [
    'automated test suites',
    'written acceptance checks',
    'rollback rehearsal'
  ]
};

export const doesNotHave = [
  'No published client references or named case studies. The products at /work/ are our own; the samples at /proofs/ use invented data and say so.',
  'No third-party reviews or ratings on any review platform.',
  'No SOC 2 report and no insurance held. No security, accessibility, clinical or financial certifications.',
  'No published D-U-N-S number, CAGE code or federal contractor registration.',
  'No employees to list. One accountable person; how the work is produced is published at /how-i-work/.',
  `No hourly rate. Projects are fixed-scope, and the minimum project size is ${floor}.`
];

export const paymentTerms = {
  currency: 'USD',
  method:
    'ACH invoice by default; wire for international buyers. Kits are paid at each product’s own checkout.',
  directBuy: `${KITS.name} are bought at each product’s checkout; refunds are as each product page states.`,
  quoted:
    'Projects are scoped and priced in writing first. The first payment is due on receipt; later milestone payments are due Net 7; the final payment falls due only after the written acceptance checks pass.',
  tax: 'Prices exclude any tax applicable in the buyer’s jurisdiction. A quote is a gross figure.'
};
