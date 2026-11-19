/**
 * The self-serve shelf: what each kit is, how it is paid for, delivered and
 * refunded, where the free check lives, and which project takes the work off
 * the buyer's hands.
 *
 * Sources (read 2026-11-08):
 *  - out/1.3.2 offers.json `self-serve-kits-and-reports` (skus, delivery, refunds)
 *  - out/1.3.2 business-plan-v2.md "Self-serve Kits and Reports"
 *  - GET of each live product page on 2026-11-08: cra.toledotechnologies.com
 *    (/ and /pld/), ntoledo319.github.io/podfreeze/, qi.toledotechnologies.com,
 *    toledotechnologies.com/kit/. Tier names and contents are copied from them.
 *
 * Rules carried from the plan:
 *  - Every price comes from prices.ts (or src/config/kit.ts, which reads it).
 *    Tessera's prices are not in prices.ts yet, so its tiers show none
 *    (SHARED-REQUESTS.md asks for them).
 *  - The EOLkits $299 report stays off this page until its fulfilment backend
 *    passes an end-to-end test (P1.61).
 *  - CRA kit files are sent by hand; no turnaround is promised, ever.
 *  - Every kit ends with one line to the matching project at the floor of the
 *    page it links to; podfreeze uses the unpriced "Moving off CocoaPods?" line.
 */
import { KITS, project, from, FLOOR_LABEL } from '../../data/prices';
import { CLOCKS, type Clock } from '../../data/deadlines';
import { briefHref } from '../../data/site';
import { KIT_OFFERS, KIT_ON_SALE, KIT_TEST_COUNT } from '../../config/kit';

/** The day an agent last read every product page this shelf describes. */
export const SHELF_CHECKED = '2026-11-08';

/** ?from= tags: outbound product links, and links inside this site. */
export const FROM_OUT = 'hub-kits';
export const FROM_IN = 'kits';

export interface Tier {
  name: string;
  /** What this tier adds, in one line. */
  adds: string;
  /** From prices.ts. Omitted only where the price file has no figure yet. */
  price?: number;
  /** Shown after the price, e.g. "a month". */
  per?: string;
  /** Where the tier is bought (or, with no price yet, inspected). */
  buy?: string;
  /** Link text; defaults to "Buy". */
  linkLabel?: string;
}

export interface Link {
  label: string;
  href: string;
}

export interface Rather {
  /** The italic question. */
  q: string;
  label: string;
  href: string;
}

export interface ShelfEntry {
  id: string;
  name: string;
  /** Short name for the contents strip. */
  short: string;
  /** What one purchase buys, for the contents strip: "per licence". */
  unit: string;
  host: Link;
  summary: string;
  /** The public clocks this kit answers, from deadlines.ts. */
  clocks: Clock[];
  /** When no clock applies: what it answers. */
  answers?: string;
  tiers: Tier[];
  terms: { checkout: string; delivery: string; refund: string };
  free: Link[];
  /** An honest status line, shown above the terms. */
  status?: string;
  rather: Rather;
}

const clock = (id: string): Clock => {
  const c = CLOCKS.find((x) => x.id === id);
  if (!c) throw new Error(`No clock ${id}`);
  return c;
};

const out = (href: string) => {
  const u = new URL(href);
  u.searchParams.set('from', FROM_OUT);
  return u.toString();
};

const cra = project('cra-readiness-build');
const [CRA_STARTER, CRA_SINGLE, CRA_CONSULTANCY] = KITS.skus.craPldKits.prices;
const [POD_SINGLE, POD_TEAM, POD_ORG] = KITS.skus.podfreeze.prices;

const CRA_HOME = 'https://cra.toledotechnologies.com/';
const CRA_PLD = 'https://cra.toledotechnologies.com/pld/';
const PODFREEZE = 'https://ntoledo319.github.io/podfreeze/';
const TESSERA = 'https://qi.toledotechnologies.com/';

const projectsLine: Rather = {
  q: 'Rather not?',
  label: FLOOR_LABEL,
  href: `/pricing/?from=${FROM_IN}`
};

export const SHELF: ShelfEntry[] = [
  {
    id: 'cra-pld-kits',
    name: KITS.skus.craPldKits.name,
    short: 'CRA and PLD kits',
    unit: 'per kit or licence',
    host: { label: 'cra.toledotechnologies.com', href: out(CRA_HOME) },
    summary:
      'The written process around two EU duties: the Cyber Resilience Act’s 24-hour reporting clock, and the Product Liability Directive’s reach into software. Decision trees, report templates and an evidence log, ready before the first incident.',
    clocks: [clock('cra-reporting'), clock('eu-pld'), clock('cra-main')],
    tiers: [
      {
        name: 'Vulnerability Handling Starter Pack',
        adds: 'security.txt, a disclosure policy, an intake and triage runbook and the advisory process. The groundwork for either kit.',
        price: CRA_STARTER,
        buy: out(CRA_HOME)
      },
      {
        name: 'CRA 24-Hour Reporting Kit',
        adds: 'Six documents: the reporting decision tree, the 24-hour, 72-hour and 14-day clocks, three report templates, the evidence log, roles and a tabletop drill. One organisation.',
        price: CRA_SINGLE,
        buy: out(CRA_HOME)
      },
      {
        name: 'EU Product Liability Directive Kit',
        adds: 'Six documents and a combined PDF on the new liability rules for software. One organisation.',
        price: CRA_SINGLE,
        buy: out(CRA_PLD)
      },
      {
        name: 'Consultancy licence',
        adds: 'The same files for either kit, licensed for unlimited client engagements.',
        price: CRA_CONSULTANCY,
        buy: out(CRA_HOME)
      }
    ],
    terms: {
      checkout: 'PayPal: card or PayPal balance, no account needed',
      delivery:
        'By hand. After payment you send a prefilled message, and the files come back in a reply',
      refund: '14 days, through PayPal'
    },
    free: [
      {
        label: 'Check a lockfile against known-exploited vulnerabilities',
        href: out(`${CRA_HOME}check/`)
      },
      {
        label: 'Read the synthetic evidence-log sample',
        href: `${CRA_HOME}samples/cra-evidence-sample.html`
      }
    ],
    rather: {
      q: 'Rather not?',
      label: `The ${cra.name}, ${from(cra.low)}`,
      href: `${cra.href}?from=${FROM_IN}`
    }
  },
  {
    id: 'podfreeze',
    name: KITS.skus.podfreeze.name,
    short: 'podfreeze licences',
    unit: 'per licence',
    host: { label: 'ntoledo319.github.io/podfreeze', href: out(PODFREEZE) },
    summary:
      'Tells you which CocoaPods dependencies can never receive another published version, security fixes included, once trunk goes read-only. Your build does not break; Pro tells you what to do about each exposed pod, and in what order.',
    clocks: [clock('cocoapods-trunk')],
    tiers: [
      {
        name: 'Single project',
        adds: 'A Pro licence for one project. The key verifies offline.',
        price: POD_SINGLE,
        buy: 'https://buy.stripe.com/dRm8wP4nY8pi2l5aZe87K0r'
      },
      {
        name: 'Team',
        adds: 'A Pro licence for a team.',
        price: POD_TEAM,
        buy: 'https://buy.stripe.com/4gM9AT2fQdJC9Nx4AQ87K0s'
      },
      {
        name: 'Organisation audit',
        adds: 'A licence that scans every Podfile.lock in your codebase and writes a dated migration report with a blast-radius table.',
        price: POD_ORG,
        buy: 'https://buy.stripe.com/8x26oHbQqdJCe3Ngjy87K0t'
      }
    ],
    terms: {
      checkout: 'Stripe. One payment, permanent licence',
      delivery: 'A signed key, issued individually by email after payment',
      refund: 'Full refund, no time limit'
    },
    free: [
      {
        label: 'Check a Podfile.lock in your browser',
        href: out(`${PODFREEZE}check.html`)
      },
      { label: 'What 83 real projects show', href: `${PODFREEZE}findings.html` }
    ],
    rather: {
      q: 'Moving off CocoaPods?',
      label:
        'Send your Podfile.lock: every pod inventoried and a written fixed-scope migration quote',
      href: briefHref('podfreeze', { context: 'cocoapods' })
    }
  },
  {
    id: 'migration-acceptance-kit',
    name: KITS.skus.migrationAcceptanceKit.name,
    short: 'Migration Acceptance Kit',
    unit: 'per licence',
    host: {
      label: 'toledotechnologies.com/kit',
      href: `/kit/?from=${FROM_IN}`
    },
    summary: `A standard-library Python tool and a written acceptance procedure that account for every row on both sides of a data migration, and refuse to report a number they cannot reconcile. Full source, ${KIT_TEST_COUNT} tests.`,
    clocks: [],
    answers: 'Any data migration you have to sign off',
    tiers: KIT_OFFERS.map((o) => ({
      name: o.name,
      adds: o.who,
      price: o.price,
      buy: KIT_ON_SALE ? o.paymentLink : `/kit/?from=${FROM_IN}#price`
    })),
    terms: {
      checkout: 'Stripe. One payment, no subscription',
      delivery:
        'Automatic: Stripe shows the release key on its confirmation page',
      refund: '30 days, on request, no reason needed'
    },
    free: [
      {
        label: 'Inspect a generated report first',
        href: `/kit/sample/?from=${FROM_IN}`
      },
      {
        label: 'The acceptance checklist, free and complete',
        href: `/kit/acceptance-checklist/?from=${FROM_IN}`
      },
      {
        label: 'Read the licence before you buy',
        href: `/kit/license/?from=${FROM_IN}`
      }
    ],
    rather: projectsLine
  },
  {
    id: 'tessera',
    name: 'Tessera packs',
    short: 'Tessera packs',
    unit: 'per pack',
    host: { label: 'qi.toledotechnologies.com', href: out(TESSERA) },
    summary:
      'Evidence of what a payment page actually runs: every served script, its host, its integrity and whether it is authorised, then a written pack for the requirement it touches. Evidence, not an assessment: confirm with your acquirer or QSA.',
    clocks: [],
    answers: 'PCI DSS 4.0.1 · requirements 6.4.3, 5.4.1 and 11.6.1',
    tiers: [
      {
        name: 'PCI DSS 6.4.3 remediation pack',
        adds: 'A written remediation pack for the scripts on your payment page. One payment.',
        buy: `${TESSERA}samples/pci-dss-6-4-3-remediation-pack`,
        linkLabel: 'Sample'
      },
      {
        name: 'PCI DSS 5.4.1 email pack',
        adds: 'A written SPF, DKIM and DMARC pack. One payment.',
        buy: `${TESSERA}samples/pci-dss-5-4-1-email-remediation-pack`,
        linkLabel: 'Sample'
      },
      {
        name: 'PCI DSS 11.6.1 evidence ledger',
        adds: 'Re-evaluated every 72 hours, on a hash-chained ledger. Monthly.',
        buy: `${TESSERA}samples/pci-dss-11-6-1-evidence-ledger`,
        linkLabel: 'Sample'
      }
    ],
    status:
      'Checkout opens only after the free check shows a pack applies, and only when delivery is ready. Each pack has a synthetic sample to inspect first.',
    terms: {
      checkout: 'Polar, as merchant of record',
      delivery: 'A written pack after checkout',
      refund: 'Automatic if no complete delivery arrives within 48 hours'
    },
    free: [
      {
        label: 'Run the free served-script check on your payment page',
        href: out(TESSERA)
      }
    ],
    rather: projectsLine
  }
];
