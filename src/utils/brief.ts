import { isBriefService, type BriefService } from '../data/serviceOffers';

export interface BriefRoutingDefaults {
  service: BriefService;
  source: string;
  context: string;
}

export function resolveBriefRouting(
  search: string,
  defaults: BriefRoutingDefaults
): BriefRoutingDefaults {
  const params = new URLSearchParams(search);
  const requestedService = params.get('service');
  const clock = (params.get('clock') || '')
    .replace(/[^a-z0-9-]/gi, '')
    .slice(0, 40);
  const context = [
    params.get('context') || defaults.context,
    clock && `clock:${clock}`
  ]
    .filter(Boolean)
    .join('; ');
  return {
    service: isBriefService(requestedService)
      ? requestedService
      : defaults.service,
    source: (
      params.get('source') ||
      params.get('from') ||
      defaults.source
    ).slice(0, 80),
    context: context.slice(0, 200)
  };
}

/** ?from= tags that name a project, matched by prefix. */
const FROM_CHOICE: [RegExp, string][] = [
  [/^(eol|hub-eol)/, 'eol'],
  [/^cra/, 'cra'],
  [/^p2p/, 'p2p'],
  [/^(other-build|podfreeze)/, 'other']
];

/** The /brief/ menu choice for a query string: ?service= first, then ?from=. */
export function choiceFor(search: string): string {
  const params = new URLSearchParams(search);
  const service = params.get('service');
  const from = (params.get('from') || params.get('source') || '').toLowerCase();
  const byFrom = FROM_CHOICE.find(([re]) => re.test(from))?.[1];
  if (service === 'care') return 'care';
  if (service === 'migration') return 'eol';
  if (service === 'custom')
    return byFrom && byFrom !== 'eol' ? byFrom : 'other';
  return byFrom || 'unsure';
}

export function createUuidV4(
  cryptoSource: Pick<Crypto, 'getRandomValues'>
): string {
  const bytes = cryptoSource.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10).join('')}`;
}

export function isUuidV4(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
