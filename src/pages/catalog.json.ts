/**
 * /catalog.json — machine-readable offer catalogue (schema.org OfferCatalog).
 *
 * Generated from the one price file (src/data/prices.ts, itself generated
 * from strategy.json) and the offer scopes in src/data/listing.ts, so it
 * carries the same figures and words as /pricing/, /listing/ and /llms.txt.
 * Active offers only: the three fixed-scope projects and the self-serve
 * shelf, with each kit family as its own Offer. The Care Plan is follow-on
 * work and is never listed. One address: hello@.
 */
import type { APIRoute } from 'astro';
import { PROJECTS, KITS, PRICES } from '../data/prices';
import { PRODUCTS } from '../data/products';
import { offers, kitsShelf } from '../data/listing';
import { CONTACT_EMAIL, LEGAL_NAME, LOCATION } from '../data/site';

const SITE = 'https://toledotechnologies.com';
const ORG = { '@id': `${SITE}/#organization` };
const abs = (href: string) =>
  href.startsWith('http') ? href : `${SITE}${href}`;
/** "One AWS account…" → "one AWS account…" after a colon. */
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const price = (low: number, high: number, unit?: string) => ({
  '@type': 'PriceSpecification',
  priceCurrency: 'USD',
  minPrice: low,
  maxPrice: high,
  ...(unit ? { unitText: unit } : {})
});

/** Where each kit family is sold: the product's own page. */
const KIT_PRODUCT: Record<string, string> = {
  craPldKits: 'cra-kit',
  migrationAcceptanceKit: 'acceptance-kit',
  podfreeze: 'podfreeze'
};

export const GET: APIRoute = () => {
  const projectOffers = PROJECTS.map((p) => {
    const o = offers.find((x) => x.id === p.id);
    if (!o) throw new Error(`catalog.json: no scope for ${p.id} in listing.ts`);
    return {
      '@type': 'Offer',
      name: p.name,
      url: `${SITE}${p.href}`,
      description: `Base scope: ${lc(o.bound)}`,
      priceSpecification: price(p.low, p.high, p.unit),
      itemOffered: {
        '@type': 'Service',
        name: p.name,
        description: o.summary,
        provider: ORG,
        areaServed: 'Worldwide (remote)'
      },
      seller: ORG
    };
  });

  const kitOffers = Object.entries(KITS.skus).map(([key, sku]) => {
    const product = PRODUCTS.find((x) => x.id === KIT_PRODUCT[key]);
    if (!product)
      throw new Error(`catalog.json: no product page for kit ${key}`);
    const prices = [...sku.prices];
    return {
      '@type': 'Offer',
      name: sku.name,
      url: abs(product.href),
      priceSpecification: price(Math.min(...prices), Math.max(...prices)),
      seller: ORG
    };
  });

  const body = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    '@id': `${SITE}/catalog.json`,
    name: 'Toledo Technologies: projects and kits',
    description:
      'Fixed-scope projects, each quoted in writing within 1 business day of a brief, and self-serve kits. ' +
      'A quote is a gross figure. The final payment falls due only after the written acceptance checks pass. ' +
      'The CRA Readiness Build is engineering, not legal advice.',
    url: `${SITE}/pricing/`,
    dateModified: PRICES.source.asOf,
    provider: {
      '@type': 'Organization',
      ...ORG,
      name: 'Toledo Technologies',
      legalName: LEGAL_NAME,
      email: CONTACT_EMAIL,
      url: SITE,
      address: {
        '@type': 'PostalAddress',
        addressRegion: 'CT',
        addressCountry: 'US'
      },
      description: `One-person software studio in ${LOCATION}.`
    },
    itemListElement: [
      ...projectOffers,
      {
        '@type': 'OfferCatalog',
        name: KITS.name,
        url: kitsShelf.url,
        description: kitsShelf.summary,
        itemListElement: kitOffers
      }
    ]
  };

  return new Response(JSON.stringify(body, null, 2) + '\n', {
    headers: {
      'Content-Type': 'application/ld+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    }
  });
};
