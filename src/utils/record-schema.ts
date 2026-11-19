/**
 * JSON-LD for Toledo Record pages. Outcome first; no AI-assistance caveat in
 * any description (that disclosure lives on /how-i-work/). Prices come from
 * prices.ts, never typed.
 */
import { PROJECTS, KITS } from '../data/prices';
import { CONTACT_EMAIL, LEGAL_NAME, OWNER } from '../data/site';

const SITE = 'https://toledotechnologies.com';
const DESCRIPTION =
  'Fixed-scope projects for dated platform and regulatory deadlines: AWS Lambda runtimes, Amazon Linux 2, the CocoaPods trunk freeze, the EU Cyber Resilience Act and Product Liability Directive, and prototypes rebuilt into products.';

export function hubOrganization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: 'Toledo Technologies',
    legalName: LEGAL_NAME,
    url: SITE,
    logo: `${SITE}/logo-mark.svg`,
    email: CONTACT_EMAIL,
    founder: { '@type': 'Person', name: OWNER },
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'CT',
      addressCountry: 'US'
    },
    sameAs: ['https://github.com/ntoledo319'],
    description: DESCRIPTION
  };
}

export function hubWebsite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: SITE,
    name: 'Toledo Technologies',
    description: DESCRIPTION,
    publisher: { '@id': `${SITE}/#organization` }
  };
}

/** ProfessionalService with an OfferCatalog whose minPrice values come from prices.ts. */
export function hubService() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE}/#service`,
    name: 'Toledo Technologies',
    url: SITE,
    email: CONTACT_EMAIL,
    areaServed: { '@type': 'Country', name: 'United States' },
    description: DESCRIPTION,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Projects and kits',
      itemListElement: [
        ...PROJECTS.map((p) => ({
          '@type': 'Offer',
          name: p.name,
          url: `${SITE}${p.href}`,
          priceSpecification: {
            '@type': 'PriceSpecification',
            priceCurrency: 'USD',
            minPrice: p.low,
            maxPrice: p.high
          }
        })),
        {
          '@type': 'Offer',
          name: KITS.name,
          url: `${SITE}${KITS.href}`,
          priceSpecification: {
            '@type': 'PriceSpecification',
            priceCurrency: 'USD',
            minPrice: KITS.low,
            maxPrice: KITS.high
          }
        }
      ]
    }
  };
}
