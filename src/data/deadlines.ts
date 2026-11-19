/**
 * The Deadline Board: public clocks set by a platform or a regulator.
 *
 * Every row is a fact a stranger can check at `source`. `verified` is the day
 * an agent last read that source and matched the date; change it only when you
 * re-read the source. Dates are calendar days (UTC). Days left are computed at
 * build time and recomputed once in the visitor's browser (DeadlineBoard).
 *
 * Plan of record: out/1.3.3 microsites.json `flagship_demo` and
 * out/1.2.1 demand-2026.md. Rules carried from the plan:
 *  - Lambda rows link AWS's runtimes table, not eolkits.com/scan/, until the
 *    EOLkits runtime-date PR merges and a diff shows 0 mismatches
 *    (roadmap P1.55). Flip LAMBDA_SCAN_FIXED when that receipt exists.
 *  - A passed clock stays listed while the work is still open.
 *  - Free checks carry ?from=hub-board; offer links carry ?from=deadline-board.
 */
import { CRA_CHECK } from './site';

// Every source below was re-read on 2026-11-10 by the run-1 facts check:
// all 9 clocks matched their primary sources (0 mismatches). Re-read all of
// them again before moving this date.
export const BOARD_VERIFIED = '2026-11-10';

/** Flip to true only after the EOLkits scanner diff shows 0 runtime mismatches. */
export const LAMBDA_SCAN_FIXED = false;

/** AWS's Lambda runtimes table: the authority for Lambda dates until the EOLkits scanner matches it. */
export const AWS_RUNTIMES =
  'https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html';
const CRA_REPORTING =
  'https://digital-strategy.ec.europa.eu/en/policies/cra-reporting';

export type OfferKey = 'eol' | 'cra' | 'brief-cocoapods';

export interface Check {
  label: string;
  href: string;
}

export interface Clock {
  id: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** The clock, in a buyer's words. */
  title: string;
  /** Who it hits / what changes. One sentence. */
  detail: string;
  /** Next milestone on the same clock, when the source names one. */
  next?: string;
  /** Who set the date. */
  setter: string;
  source: { label: string; href: string };
  verified: string;
  check: Check;
  offer: OfferKey;
}

const lambdaCheck: Check = LAMBDA_SCAN_FIXED
  ? {
      label: 'Scan your template',
      href: 'https://eolkits.com/scan/?from=hub-board'
    }
  : { label: 'AWS runtimes table', href: AWS_RUNTIMES };

export const CLOCKS: Clock[] = [
  {
    id: 'al2-eos',
    date: '2026-06-30',
    title: 'Amazon Linux 2 end of support',
    detail:
      'EC2 hosts, ECS container instances and Batch on AL2. They keep running; standard support has ended.',
    setter: 'AWS',
    source: {
      label: 'AWS · Amazon Linux 2 FAQs',
      href: 'https://aws.amazon.com/amazon-linux-2/faqs/'
    },
    verified: BOARD_VERIFIED,
    check: {
      label: 'AL2 → AL2023 checklist',
      href: 'https://eolkits.com/amazon-linux-2-eol-checklist/?from=hub-board'
    },
    offer: 'eol'
  },
  {
    id: 'cra-reporting',
    date: '2026-09-11',
    title: 'EU Cyber Resilience Act: reporting begins',
    detail:
      'Manufacturers report actively exploited vulnerabilities and severe incidents: a 24-hour early warning, then a 72-hour notification.',
    setter: 'European Union',
    source: {
      label: 'European Commission · CRA reporting',
      href: CRA_REPORTING
    },
    verified: BOARD_VERIFIED,
    check: {
      label: CRA_CHECK,
      href: 'https://cra.toledotechnologies.com/check/?from=hub-board'
    },
    offer: 'cra'
  },
  {
    id: 'lambda-python310',
    date: '2026-10-31',
    title: 'Lambda python3.10 deprecated',
    detail: 'No more security patches from AWS. Functions still run.',
    next: 'Create blocked 29 Jul 2027 · update blocked 31 Aug 2027',
    setter: 'AWS',
    source: { label: 'AWS · Lambda runtimes', href: AWS_RUNTIMES },
    verified: BOARD_VERIFIED,
    check: lambdaCheck,
    offer: 'eol'
  },
  {
    id: 'lambda-dotnet8',
    date: '2026-11-10',
    title: 'Lambda dotnet8 deprecated',
    detail: '.NET 8 functions lose AWS patches and support.',
    next: 'Create blocked 29 Jul 2027 · update blocked 31 Aug 2027',
    setter: 'AWS',
    source: { label: 'AWS · Lambda runtimes', href: AWS_RUNTIMES },
    verified: BOARD_VERIFIED,
    check: { label: 'AWS runtimes table', href: AWS_RUNTIMES },
    offer: 'eol'
  },
  {
    id: 'cocoapods-trunk',
    date: '2026-12-02',
    title: 'CocoaPods trunk goes read-only',
    detail:
      'Trunk stops accepting new podspecs, permanently. Existing pods still install.',
    setter: 'CocoaPods',
    source: {
      label: 'CocoaPods blog · Trunk read-only plan',
      href: 'https://blog.cocoapods.org/CocoaPods-Specs-Repo/'
    },
    verified: BOARD_VERIFIED,
    check: {
      label: 'podfreeze checker',
      href: 'https://ntoledo319.github.io/podfreeze/?from=hub-board'
    },
    offer: 'brief-cocoapods'
  },
  {
    id: 'eu-pld',
    date: '2026-12-09',
    title: 'EU Product Liability Directive covers software',
    detail:
      'Applies to products, software included, placed on the EU market after 8 December 2026 (Art. 2(1), as corrected in May 2026).',
    setter: 'European Union',
    source: {
      label: 'EUR-Lex · 2024/2853, corrigendum of 7 May 2026',
      href: 'https://eur-lex.europa.eu/eli/dir/2024/2853/corrigendum/2026-05-07/oj'
    },
    verified: BOARD_VERIFIED,
    check: {
      label: 'PLD scope and free pld-watch',
      href: 'https://cra.toledotechnologies.com/pld/?from=hub-board'
    },
    offer: 'cra'
  },
  {
    id: 'lambda-al2-runtimes',
    date: '2027-06-30',
    title: 'Lambda python3.11 and Java on AL2 deprecated',
    detail: 'python3.11, java8.al2, java11 and java17 on Amazon Linux 2.',
    next: 'Create blocked 29 Jul 2027 · update blocked 31 Aug 2027',
    setter: 'AWS',
    source: { label: 'AWS · Lambda runtimes', href: AWS_RUNTIMES },
    verified: BOARD_VERIFIED,
    check: lambdaCheck,
    offer: 'eol'
  },
  {
    id: 'lambda-block-create',
    date: '2027-07-29',
    title: 'Lambda blocks new functions on deprecated runtimes',
    detail:
      'New functions on every runtime deprecated by then are refused, including python3.11, java8.al2, java11, java17, nodejs22.x, nodejs20.x, python3.10, provided.al2 and dotnet8. Existing ones still run.',
    next: 'Update blocked 31 Aug 2027',
    setter: 'AWS',
    source: { label: 'AWS · Lambda runtimes', href: AWS_RUNTIMES },
    verified: BOARD_VERIFIED,
    check: lambdaCheck,
    offer: 'eol'
  },
  {
    id: 'cra-main',
    date: '2027-12-11',
    title: 'EU Cyber Resilience Act: main obligations apply',
    detail:
      'The full set of duties for products with digital elements sold in the EU.',
    setter: 'European Union',
    source: {
      label: 'European Commission · Cyber Resilience Act',
      href: 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act'
    },
    verified: BOARD_VERIFIED,
    check: {
      label: CRA_CHECK,
      href: 'https://cra.toledotechnologies.com/check/?from=hub-board'
    },
    offer: 'cra'
  }
];

/** Whole days from `today` to `date` (negative once passed). UTC calendar days. */
export function daysBetween(today: string, date: string): number {
  const a = Date.parse(`${today}T00:00:00Z`);
  const b = Date.parse(`${date}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

/** "in 2 days" · "today" · "passed 131 days ago" */
export function daysLabel(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days > 0) return `in ${days.toLocaleString('en-US')} days`;
  if (days === -1) return 'passed yesterday';
  return `passed ${Math.abs(days).toLocaleString('en-US')} days ago`;
}

/** Build day as YYYY-MM-DD (UTC). */
export function buildDay(): string {
  return new Date().toISOString().slice(0, 10);
}
