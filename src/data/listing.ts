/**
 * Canonical vendor record for Toledo Technologies LLC.
 *
 * One source of truth for every place the company is described by someone
 * other than us: directory forms, procurement questionnaires, partner
 * registries, machine-readable catalogues, and write-ups.
 *
 * Consumed by:
 *   - src/pages/listing.astro   (the public /listing/ page)
 *   - src/pages/catalog.json.ts (the machine-readable /catalog.json feed)
 *
 * Rules for editing this file:
 *   1. Every claim here must already be true and already be published
 *      somewhere on the site. This file restates facts; it does not create
 *      them.
 *   2. Prices and refund conditions must match the pages they describe. If
 *      one changes, all of them change in the same commit. The three former
 *      fixed-price engagements (file conversion, integration triage,
 *      evaluation harness) were withdrawn on 2026-11-09; do not re-add them
 *      here without a new owner decision.
 *   3. Do not add certifications, client names, review counts, headcount or
 *      years-in-business. We do not have those and a directory listing is a
 *      bad place to start inventing them.
 */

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
  serviceArea: 'Remote, worldwide. No public storefront and no on-site work.',
  workingLanguage: 'English',
  website: SITE_URL,
  engagementsEmail: 'hello@toledotechnologies.com',
  generalEmail: 'hello@toledotechnologies.com',
  publicCode: 'https://github.com/ntoledo319',
  // Deliberately null. A formation date is a fact we have not published, and a
  // listing is not the place to publish one for the first time.
  founded: null
};

/**
 * How the work is actually produced. Restates the disclosure already published
 * at /buy/file-conversion/ ("Toledo Technologies LLC is a US company, and it is
 * AI-operated: correspondence, implementation, testing and handover are run by
 * AI, with the company accountable for delivery").
 */
export const deliveryModel = {
  summary: 'AI-operated. Toledo Technologies LLC is the contracting supplier.',
  detail:
    'Correspondence, implementation, testing and handover are run by AI under ' +
    'the written scope, with the company accountable for delivery. Human ' +
    'review is included only when the scope names the reviewer and that ' +
    'review is actually performed. This is disclosed before an engagement ' +
    'starts, not after.',
  channel: 'Written and asynchronous. No standups, no live debugging sessions.'
};

/**
 * Description copy at the lengths directory and procurement forms actually
 * ask for. Pre-written so a third party describing us gets it right without
 * having to summarise the site themselves.
 *
 * Fixed-scope engagements are quoted from a written brief; projects start at
 * US$5,000. Self-serve products keep their published prices. The three former
 * fixed-price engagements are withdrawn; their record is at /engagements/.
 */
export const descriptions = {
  /** Fits a 100-character field. */
  oneLine:
    'Fixed-scope software work quoted in writing; self-serve kits and reports at published prices.',
  words25:
    'Toledo Technologies LLC quotes fixed-scope software work in writing; ' +
    'projects start at US$5,000. It also sells self-serve kits and reports: ' +
    'a migration acceptance kit and a GTFS feed check report.',
  words50:
    'Toledo Technologies LLC is a software practice that quotes fixed-scope ' +
    'work in writing from a brief; projects start at US$5,000, and the scope ' +
    'and acceptance test are agreed before work starts. Self-serve products ' +
    'at published prices: the Migration Acceptance Kit (US$240 ' +
    'single-organisation licence, US$600 consultancy licence) and the GTFS ' +
    'feed check report (US$99).',
  words100:
    'Toledo Technologies LLC is a remote software practice. Fixed-scope work ' +
    'is quoted in writing from a written brief; projects start at US$5,000, ' +
    'and the scope, the acceptance test and the payment timing are agreed in ' +
    'writing before work starts. Two self-serve products are sold at ' +
    'published prices: the Migration Acceptance Kit (US$240 single-' +
    'organisation licence, US$600 consultancy licence, perpetual, refunded ' +
    'within 30 days on request) and the GTFS feed check (US$99, one written ' +
    'report by email within 24 hours, refunded in full if the feed URL ' +
    'cannot be fetched or is not a GTFS zip). Two runnable samples are ' +
    'published with full source, test records and stated limits; they use ' +
    'invented data and demonstrate method, not client history.'
};

/** Category strings and codes directories ask for. */
export const classification = {
  naicsPrimary: {
    code: '541511',
    title: 'Custom Computer Programming Services'
  },
  naicsSecondary: [
    { code: '541512', title: 'Computer Systems Design Services' },
    { code: '541519', title: 'Other Computer Related Services' }
  ],
  // Most directories use free-text categories, not codes. These are the ones
  // that match what we actually sell.
  categories: [
    'Custom software development',
    'Data migration and ETL',
    'API and webhook integration',
    'Software testing and QA automation',
    'Technical due diligence'
  ],
  keywords: [
    'file conversion',
    'schema mapping',
    'data reconciliation',
    'integration triage',
    'webhook debugging',
    'request signing',
    'idempotency',
    'evaluation harness',
    'reproducible benchmarking',
    'Python',
    'TypeScript',
    'Node',
    'SQL',
    'Astro'
  ]
};

export const capabilities = {
  languages: ['Python', 'JavaScript', 'TypeScript', 'Node', 'SQL', 'Shell'],
  data: [
    'CSV',
    'TSV',
    'fixed-width',
    'JSON',
    'XML',
    // Delimited and structured text only. Excel workbooks are neither read
    // nor written — the delivery path has no xlsx reader or writer at all.
    // This list is written for third parties to republish verbatim, so a
    // capability that does not exist must never appear in it.
    'delimited and structured text only — not Excel workbooks',
    'schema mapping',
    'reconciliation against a source of truth',
    'deduplication with a stated policy'
  ],
  integration: [
    'REST and webhook integrations',
    'request signing',
    'retry and idempotency behaviour',
    'failure queues',
    'API debugging against real traffic'
  ],
  testing: [
    'automated test suites',
    'reproducible evaluation harnesses',
    'adversarial and failure-path testing'
  ]
};

/**
 * The disqualifying facts. Published on purpose: a directory that requires any
 * of these should reject the listing, and finding that out from this page is
 * cheaper for everyone than finding it out from a rejected application.
 *
 * Every entry is a statement about today, not a promise about the future.
 */
export const doesNotHave = [
  'No published client references or named case studies. The samples at /proofs/ use invented data and say so.',
  'No third-party reviews or ratings on any review platform. The nonprofit track at /nonprofit/ does trade reduced pricing for a written case study and a short testimonial; nothing collected that way would be an independent review, and none is published today.',
  'No security, accessibility, clinical or financial certifications, and none are issued.',
  'No published D-U-N-S number, CAGE code or federal contractor registration.',
  'No employees to list. One operator, AI-operated delivery, disclosed.',
  'No hourly rate is published. White-label subcontracting for agencies is a separate track, quoted in writing per engagement.'
];

/**
 * Payment terms, stated per route rather than as one rule, because the site
 * publishes two different ones. Do not collapse these.
 */
export const paymentTerms = {
  currency: 'USD',
  method: 'Card, via Stripe. Invoiced and collected in USD.',
  directBuy:
    'Self-serve products are bought up front at their listed prices: the ' +
    'Migration Acceptance Kit at /kit/ and the GTFS feed check at ' +
    '/buy/gtfs-feed-check/. Paying is acceptance of the scope published on ' +
    'those pages.',
  quoted:
    'Fixed-scope work is scoped in writing first and paid on acceptance: ' +
    '50% after the agreed scope and 50% after nonproduction acceptance, ' +
    'unless the written quote says otherwise. Larger work is milestoned ' +
    'against the same rule.',
  tax: 'Prices exclude any tax applicable in the buyer’s jurisdiction.'
};

/** schema.org OfferCatalog. Emitted on /listing/ and as /catalog.json. */
export function offerCatalogSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    '@id': `${SITE_URL}/catalog.json#catalog`,
    name: 'Toledo Technologies products and services',
    url: `${SITE_URL}/listing/`,
    description: descriptions.words50,
    provider: {
      '@type': 'Organization',
      // Same node as the site-wide Organization emitted on the homepage. Name
      // and legalName are kept identical to that node on purpose: redefining a
      // shared @id with a different name gives a consumer two conflicting
      // records for one entity.
      '@id': `${SITE_URL}/#organization`,
      name: entity.tradingName,
      legalName: entity.legalName,
      url: SITE_URL,
      email: entity.generalEmail,
      naics: classification.naicsPrimary.code,
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      sameAs: [entity.publicCode]
    }
  };
}
