/**
 * Studio-owned live products: the proof on the hub.
 *
 * Source: out/1.3.3 microsites.json `proof` and out/1.1.6 proof-sites-audit.md.
 * `checked` is the day an agent fetched `href` and got a 200. Re-check before
 * changing it. Rules (plan of record):
 *  - No customer counts, revenue, logos or testimonials. The only usage number
 *    allowed is the VS Code Marketplace counter, labelled as such.
 *  - DraftedFor is added only after its release removes the footer link to /open.
 *  - NOFO Workspace links its free workspace: new purchases are paused.
 *  - `accent` is the product's own colour, used only as a 4px top rule.
 */

import { RECORD_CHECKED, VSCODE_INSTALLS } from './checked';
import { formatDay } from '../utils/dates';

export interface Product {
  id: string;
  name: string;
  /** One sentence: what it does. */
  outcome: string;
  /** What building it proves about the studio. */
  proves: string;
  /** Plain stack or form factor, only where a public page states it. */
  form: string;
  href: string;
  host: string;
  checked: string;
  /** Optional honest status note shown under the card. */
  note?: string;
  accent?: string;
}

const CHECKED = RECORD_CHECKED;

export const PRODUCTS: Product[] = [
  {
    id: 'tessera',
    name: 'Tessera',
    outcome:
      'Lists every script a payment page actually serves, with hosts, integrity and authorization, on one evidence sheet.',
    proves: 'PCI DSS 6.4.3 and 11.6.1 evidence work',
    form: 'Web app · six /pci/ guides',
    href: 'https://qi.toledotechnologies.com/',
    host: 'qi.toledotechnologies.com',
    checked: CHECKED,
    accent: '#173bff'
  },
  {
    id: 'cra-kit',
    name: 'CRA and PLD kit',
    outcome:
      'Checks a lockfile or SBOM against known-exploited vulnerabilities in the browser, and maps the 24h, 72h and 14-day clocks.',
    proves: 'EU regulatory engineering',
    form: 'Free CRA lockfile check · paid kits',
    href: 'https://cra.toledotechnologies.com/',
    host: 'cra.toledotechnologies.com',
    checked: CHECKED,
    accent: '#8b1e1e'
  },
  {
    id: 'eolkits',
    name: 'EOLkits',
    outcome:
      'Finds dead Lambda runtimes and dependencies in a template, in the browser. Nothing is uploaded.',
    proves: 'AWS deprecation work',
    form: 'MIT CLIs · scanner · 30 /fix/ pages',
    href: 'https://eolkits.com/',
    host: 'eolkits.com',
    checked: CHECKED,
    note: `VS Code extension: ${VSCODE_INSTALLS} installs (Marketplace counter, read ${formatDay(RECORD_CHECKED)})`,
    accent: '#ff5c2a'
  },
  {
    id: 'podfreeze',
    name: 'podfreeze',
    outcome:
      'Tells an iOS or macOS project what the CocoaPods trunk freeze means for its build.',
    proves: 'Timely developer tooling',
    form: 'Checker · 83-project CC0 dataset',
    href: 'https://ntoledo319.github.io/podfreeze/',
    host: 'ntoledo319.github.io/podfreeze',
    checked: CHECKED
  },
  {
    id: 'nofo',
    name: 'NOFO Workspace',
    outcome: 'Turns a federal funding notice into a source-linked checklist.',
    proves: 'A full SaaS build',
    form: 'Next.js · FastAPI · Postgres',
    href: 'https://nonprofitradar.com/',
    host: 'nonprofitradar.com',
    checked: CHECKED,
    note: 'New purchases paused; the free workspace is open'
  },
  {
    id: 'paulatim',
    name: 'Paulatim',
    outcome: 'A planner for Windows, shipped through the Microsoft Store.',
    proves: 'A native desktop release',
    form: 'Windows app',
    href: 'https://apps.microsoft.com/detail/9PLRSZZMFPJH',
    host: 'apps.microsoft.com',
    checked: CHECKED
  },
  {
    id: 'acceptance-kit',
    name: 'Migration Acceptance Kit',
    outcome:
      'Accounts for every row on both sides of a data migration, and refuses to report a number it cannot reconcile.',
    proves: 'Acceptance testing as a product',
    form: 'Standard-library Python · 74 tests',
    href: '/kit/',
    host: 'toledotechnologies.com/kit',
    checked: CHECKED
  }
];

/** Append ?from=<tag> to a product link, keeping any existing query. */
export function withFrom(href: string, tag: string): string {
  const join = href.includes('?') ? '&' : '?';
  return `${href}${join}from=${encodeURIComponent(tag)}`;
}
