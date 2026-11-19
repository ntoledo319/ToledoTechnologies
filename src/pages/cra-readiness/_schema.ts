/**
 * Service + Offer JSON-LD for /cra-readiness/, ported from Toledo Apps
 * (satellites/apps/custom/index.html: Service, provider Organization,
 * serviceType, offers[].priceSpecification with minPrice/maxPrice in USD).
 * Changes from the port: prices come from prices.ts, the provider points at the
 * hub Organization @id, and a BreadcrumbList is added (out/1.3.3 seo.schema).
 * No AI-assistance caveat in any description.
 */
import { OFFER, DESCRIPTION } from './_data';
import { LEGAL_NAME } from '../../data/site';

const SITE = 'https://toledotechnologies.com';
const URL_ = `${SITE}${OFFER.href}`;

export function craService() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${URL_}#service`,
    name: OFFER.name,
    url: URL_,
    description: DESCRIPTION,
    serviceType: 'EU Cyber Resilience Act reporting readiness engineering',
    provider: {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Toledo Technologies',
      legalName: LEGAL_NAME,
      url: SITE
    },
    offers: [
      {
        '@type': 'Offer',
        name: OFFER.name,
        url: URL_,
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'PriceSpecification',
          priceCurrency: 'USD',
          minPrice: OFFER.low,
          maxPrice: OFFER.high,
          unitText: OFFER.unit
        }
      }
    ]
  };
}

export function craBreadcrumbs() {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Toledo Technologies',
        item: `${SITE}/`
      },
      { '@type': 'ListItem', position: 2, name: OFFER.name, item: URL_ }
    ]
  };
}
