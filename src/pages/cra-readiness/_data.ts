/**
 * /cra-readiness/ — the facts behind the page and its .md twin, in one place.
 *
 * Plan of record (read-only sources):
 *  - out/1.3.2 offers.json `cra-readiness-build`: scope_in, scope_out,
 *    milestones, acceptance_gate, trust_bridge, fit (the free-tools line).
 *  - out/1.3.2 business-plan-v2.md, CRA Readiness Build section.
 *  - out/1.3.3 microsite-map-v2.md: "Step 0 is the free checker, step 1 the kits".
 *  - out/1.3.4 roadmap.json P1 task "deploy /cra-readiness/".
 *
 * Prices never live here: they come from data/prices.ts at render time.
 * Every fact that can go stale carries the date it was read.
 */
import { project, usd, range } from '../../data/prices';
import { briefHref } from '../../data/site';
import { RECORD_CHECKED } from '../../data/checked';

export const OFFER = project('cra-readiness-build');
export const FROM = 'cra-page';
export const BRIEF = briefHref(FROM, { service: 'custom' });

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];
/** "2026-09-11" → "11 September 2026", for dates set in running prose. */
export function longDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
}

/** The day the scope and prices were last re-checked against offers.json (data/checked.ts). */
export const SCOPE_AS_OF = RECORD_CHECKED;

/** The day an agent re-read the European Commission's CRA reporting page. */
export const REPORTING_VERIFIED = '2026-11-08';
export const REPORTING_SOURCE = {
  label: 'European Commission · CRA reporting',
  href: 'https://digital-strategy.ec.europa.eu/en/policies/cra-reporting'
};

/** The day the live kit pages were read for prices and refund terms. */
export const KITS_CHECKED = RECORD_CHECKED;

export const CHECKER = 'https://cra.toledotechnologies.com/check/?from=hub-cra';
export const KIT_CRA = 'https://cra.toledotechnologies.com/?from=hub-cra';
export const KIT_PLD = 'https://cra.toledotechnologies.com/pld/?from=hub-cra';

export const TITLE =
  'CRA Readiness Build: SBOM, known-exploited watch and a 24h runbook in your CI | Toledo Technologies';
export const DESCRIPTION = `SBOM, known-exploited watch and a 24-hour runbook for the EU Cyber Resilience Act, running in your CI. From ${usd(OFFER.low)} ${OFFER.unit}. Engineering, not legal advice.`;
export const LEDE =
  'SBOM, known-exploited watch and a 24-hour runbook running in your CI, with an evidence trail an auditor can read.';

/* ---- The reporting clock (EC page, read 2026-11-08) -------------------- */

export interface Station {
  n: string;
  unit: string;
  name: string;
  /** What the Act asks at this point. */
  ask: string;
  /** What the build has ready at this point. */
  ready: string;
  /** The one station the page is about. */
  focus?: boolean;
}

export const STATIONS: Station[] = [
  {
    n: '0',
    unit: 'hours',
    name: 'Aware',
    ask: 'You become aware of an actively exploited vulnerability, or a severe incident, in your product.',
    ready:
      'The watch has matched your SBOM against the known-exploited catalog and alerted a named person.'
  },
  {
    n: '24',
    unit: 'hours',
    name: 'Early warning',
    ask: 'An early warning through the EU’s Single Reporting Platform. It goes to the CSIRT and is shared with ENISA.',
    ready:
      'The runbook’s 24-hour step, and the draft early-warning text you rehearsed in the drill.',
    focus: true
  },
  {
    n: '72',
    unit: 'hours',
    name: 'Notification',
    ask: 'A full notification, through the same platform.',
    ready:
      'The runbook’s 72-hour step, and the SBOM of each build that shipped the component.'
  },
  {
    n: '14',
    unit: 'days after a fix',
    name: 'Final report',
    ask: 'No later than 14 days after a corrective measure is available. For a severe incident, within a month of the 72-hour notification.',
    ready: 'The evidence log, with every step and its time recorded.'
  }
];

export const CLOCK_FOOT =
  'Filing stays with you. The build turns each step into a rehearsed procedure in your own repo.';

/* ---- Deliverables and their written checks (offers.json) --------------- */

export interface Deliverable {
  days: string;
  milestone1?: boolean;
  name: string;
  detail: string;
  /** The acceptance check, from acceptance_gate. */
  check: string;
}

export const DELIVERABLES: Deliverable[] = [
  {
    days: 'Days 1–3',
    milestone1: true,
    name: 'CycloneDX SBOM in CI',
    detail: 'The first repo by day 3, then every repo in scope.',
    check: 'A build in your CI emits a CycloneDX SBOM, attached to the build.'
  },
  {
    days: 'Days 1–3',
    milestone1: true,
    name: 'Component EOL register',
    detail:
      'Drafted from the SBOM. On AWS estates, the EOLkits inventory feeds it.',
    check:
      'The register lists every component with an end-of-life date, or “unknown”.'
  },
  {
    days: 'Days 4–7',
    name: 'Known-exploited watch',
    detail:
      'OSV plus the CISA Known Exploited Vulnerabilities catalog, with an alert path to a named person.',
    check:
      'A planted test dependency with a KEV entry alerts the named contact on the next watch run.'
  },
  {
    days: 'Days 8–10',
    name: 'Disclosure policy, security.txt and PLD update-support policy',
    detail:
      'Drafts for your review, each one labelled engineering, not legal advice.',
    check: '/.well-known/security.txt is served on your domain.'
  },
  {
    days: 'Days 8–12',
    name: 'Reporting runbook and tabletop drill',
    detail:
      'Steps mapped to the 24-hour, 72-hour and 14-day clocks, then rehearsed once with a synthetic CVE.',
    check:
      'The drill produces a draft early-warning text inside the runbook’s 24-hour step.'
  },
  {
    days: 'Days 13–15',
    name: 'Evidence log',
    detail: 'One log of everything above. You run the checks, then handover.',
    check: 'You sign the evidence log.'
  }
];

export const BASE_SCOPE = `One product line, up to three repos, one CI system. More repos, more CI systems or connected-device firmware raise the quote, within ${range(OFFER.low, OFFER.high)} ${OFFER.unit}.`;

export const OUT_OF_SCOPE: {
  text: string;
  href?: string;
  linkText?: string;
}[] = [
  { text: 'Legal advice' },
  { text: 'Conformity assessment and notified-body work' },
  { text: 'CE marking, or any certification' },
  { text: 'Filing reports on your behalf' },
  { text: 'Running your account on the reporting platform' },
  { text: 'Penetration testing' },
  {
    text: 'Fixing what the watch finds: a change order, or an',
    linkText: 'End-of-Life Migration Sprint',
    href: `/end-of-life-migration/?from=${FROM}`
  }
];

/* ---- Free tools vs. this build (offers.json `fit`, strategy.md) -------- */

export const FREE_TOOLS: { name: string; does: string; href: string }[] = [
  {
    name: 'syft',
    does: 'Makes an SBOM from a repo or a container image.',
    href: 'https://github.com/anchore/syft'
  },
  {
    name: 'cdxgen',
    does: 'Makes a CycloneDX SBOM across many language ecosystems.',
    href: 'https://github.com/CycloneDX/cdxgen'
  },
  {
    name: 'OSV-Scanner',
    does: 'Matches dependencies against the OSV vulnerability database.',
    href: 'https://github.com/google/osv-scanner'
  },
  {
    name: 'Dependabot',
    does: 'Raises alerts and pull requests for vulnerable dependencies on GitHub.',
    href: 'https://docs.github.com/en/code-security/dependabot'
  }
];

export const BUILD_BUYS: string[] = [
  'The rehearsed 24-hour early-warning path',
  'The clock-mapped reporting runbook',
  'The PLD update-support policy',
  'The component EOL register',
  'The signed evidence log'
];

/* ---- Fit (offers.json buyer, scope_out, fit) --------------------------- */

export const GOOD_FIT = [
  'You sell software or connected devices into the EU',
  '10 to 250 people, and nobody owns product security',
  'You want the reporting path running in CI, not in a binder',
  'Your code builds in a CI system you can change on a branch',
  'You want scope, price and acceptance checks in writing first'
];
export const NOT_A_FIT = [
  'You only need an SBOM: syft makes one for free',
  'Legal advice, conformity assessment or CE marking',
  'Filing reports, or running your reporting account, for you',
  'Penetration testing or a certification',
  'Fixing every finding inside this price'
];
