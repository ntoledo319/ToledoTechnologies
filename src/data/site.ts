/**
 * Site-wide facts and navigation for the hub. One place; header, footer and
 * pages read from here. Prices never live here: see prices.ts.
 */
import { FLOOR_LABEL } from './prices';

export const CONTACT_EMAIL = 'hello@toledotechnologies.com';
export const LOCATION = 'Fairfield County, Connecticut';
export const LOCATION_SHORT = 'Fairfield County, CT';
export const OWNER = 'Nick Toledo';
export const LEGAL_NAME = 'Toledo Technologies LLC';

/** Footer, /work/ and /prototype-to-product/ only. */
export const SIGNATURE = 'If you dream it, I’ll build it.';

/** The canonical headline and subline (out/1.3.3 microsites.json hero_line). */
export const HERO_LINE =
  'When a platform or a regulator sets the date, I ship the fix.';
export const HERO_SUB = `Fixed scope, accepted in writing. ${FLOOR_LABEL}.`;

/**
 * The cross-offer acceptance line (homepage, /pricing/, /how-i-work/, /about/):
 * a paraphrase that holds for all three offers. Listed in the P1.55 terms
 * packet for Nick's review.
 */
export const ACCEPTANCE_SENTENCE =
  'The final payment falls due only after the staged build passes the written acceptance checks we agreed on.';

/** The plan's sentence for End-of-Life (out/1.3.1 strategy.md, out/1.3.2 business-plan-v2.md). */
export const EOL_ACCEPTANCE =
  'You pay half to start. You pay the rest only after the staged build passes the written acceptance checks we agreed on.';

/** The plan's sentence for CRA, where the build lands in the client's own repo, not on a staging host. */
export const CRA_ACCEPTANCE =
  'You pay half to start. You pay the rest only after the build in your repo passes the written acceptance checks we agreed on.';

/** Build a brief link that keeps the strategy's ?from= tag. */
export function briefHref(
  from: string,
  extra: Record<string, string> = {}
): string {
  const q = new URLSearchParams({ from, ...extra });
  return `/brief/?${q.toString()}`;
}

export interface NavItem {
  href: string;
  label: string;
  /** Shorter label for tight widths. */
  short?: string;
}

/** Main navigation, in reading order. */
export const NAV: NavItem[] = [
  { href: '/work/', label: 'Work' },
  { href: '/end-of-life-migration/', label: 'End-of-Life' },
  { href: '/cra-readiness/', label: 'CRA' },
  {
    href: '/prototype-to-product/',
    label: 'Prototype to Product',
    short: 'Prototype'
  },
  { href: '/kits-and-reports/', label: 'Kits' },
  { href: '/how-i-work/', label: 'How I work' },
  { href: '/about/', label: 'About' }
];

/** The price label in the nav, exactly "Projects from $5,000". */
export const NAV_PRICE: NavItem = { href: '/pricing/', label: FLOOR_LABEL };

export const NAV_CTA: NavItem = {
  href: briefHref('nav'),
  label: 'Describe the job'
};

/** The studio strip: product satellites that route to this door. */
export const STUDIO_STRIP: NavItem[] = [
  { href: 'https://eolkits.com/', label: 'EOLkits' },
  { href: 'https://cra.toledotechnologies.com/', label: 'CRA and PLD kit' },
  { href: 'https://qi.toledotechnologies.com/', label: 'Tessera' },
  { href: 'https://ntoledo319.github.io/podfreeze/', label: 'podfreeze' }
];

/** The free CRA tool's one name, everywhere it appears (board, CRA page, footer). */
export const CRA_CHECK = 'CRA lockfile check';

export const FREE_CHECKS: NavItem[] = [
  { href: 'https://eolkits.com/scan/', label: 'EOLkits scanner' },
  { href: 'https://cra.toledotechnologies.com/check/', label: CRA_CHECK },
  {
    href: 'https://ntoledo319.github.io/podfreeze/',
    label: 'podfreeze checker'
  },
  {
    href: 'https://eolkits.com/amazon-linux-2-eol-checklist/',
    label: 'AL2 → AL2023 checklist'
  }
];

export const LEGAL: NavItem[] = [
  { href: '/privacy/', label: 'Privacy' },
  { href: '/terms/', label: 'Terms' },
  { href: '/policies/', label: 'Policies' },
  { href: '/listing/', label: 'Vendor record' },
  { href: '/blog/', label: 'Field notes' }
];
