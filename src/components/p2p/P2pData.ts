/**
 * Prototype to Product: the words and structure for /prototype-to-product/
 * and its sample scope receipt. Prices never live here: they come from
 * data/prices.ts. Live-product facts (hosts, checked dates) come from
 * data/products.ts.
 *
 * Plan of record: out/1.3.2 offers.json `prototype-to-product` (scope_in,
 * scope_out, milestones, acceptance_gate, proof_asset), out/1.3.2
 * business-plan-v2.md, out/1.3.1 strategy.md (the acceptance sentence for this
 * offer), out/1.3.4 roadmap P1.60 and P2.27.
 *
 * Proposed terms P1 (the Milestone 1 stop) and P9 (the Milestone 1 re-quote)
 * are NOT on these pages: both default to "left out" until Nick rules on them
 * in session 2. The scope-cap line uses the base wording instead: "anything
 * else is a change order or a later phase".
 */
import { project } from '../../data/prices';
import { PRODUCTS, type Product } from '../../data/products';
import { RECORD_CHECKED } from '../../data/checked';

export const P2P = project('prototype-to-product');

/** The day the scope, milestones and checks below were last read against the plan. */
export const TERMS_AS_OF = RECORD_CHECKED;

/** The page tag for brief links (roadmap P1.60: "ends at /brief/?from=p2p"). */
export const FROM = 'p2p';

/** strategy.md: the Prototype to Product version of the acceptance sentence. */
export const P2P_ACCEPTANCE =
  'You pay by milestone. Every later payment is tied to a written check.';

/** The scope cap at the floor (offers.json base_scope). */
export const CAP = {
  workflows: 'One core workflow',
  roles: 'Up to two user roles',
  payments: 'One payment flow'
};

export interface ScopeLine {
  k: string;
  v: string;
}

/** offers.json scope_in, in the buyer's words. */
export const IN_SCOPE: ScopeLine[] = [
  {
    k: 'Blueprint',
    v: 'What to keep from the prototype, the data model, the auth model and the payment flow.'
  },
  {
    k: 'Staging',
    v: 'A clickable staging prototype you can use before the build starts.'
  },
  {
    k: 'Build',
    v: 'The core workflow rebuilt, with automated tests on the auth and money paths.'
  },
  {
    k: 'CI',
    v: 'Continuous integration on your repo, green before every release.'
  },
  { k: 'Deploys', v: 'Staging and production on your own accounts.' },
  { k: 'Design', v: 'A design pass by me across the rebuilt workflow.' },
  {
    k: 'Runbook',
    v: 'A launch runbook: the production steps, written down before launch.'
  },
  { k: 'Care', v: '30 days of care after launch, included.' }
];

/** offers.json scope_out. */
export const OUT_SCOPE: string[] = [
  'Stories beyond the written scope cap',
  'Native mobile apps (quoted separately from your brief)',
  'App-store submission',
  'Marketing, content and SEO campaigns',
  'Your hosting, model and API bills',
  'Data entry',
  'Compliance certifications'
];

export interface Payment {
  /** What unlocks this payment. */
  unlock: string;
  /** When it falls due, short mono line. */
  when: string;
  /** True when a written check stands in front of it. */
  checked: boolean;
}

/**
 * One entry per item of P2P.split (30 · 30 · 25 · 15), in order. offers.json
 * payment_terms: 30% at start, due on receipt, Milestone 1 delivered inside it
 * and credited; the later three Net 7.
 */
export const PAYMENTS: Payment[] = [
  {
    unlock: 'Start. Milestone 1 is delivered inside it and credited.',
    when: 'Day 1 · on receipt',
    checked: false
  },
  {
    unlock: 'You accept Milestone 1 in writing. The build starts.',
    when: 'Day 6 · Net 7',
    checked: true
  },
  {
    unlock: 'Your acceptance checks pass on staging.',
    when: 'Days 31–35 · Net 7',
    checked: true
  },
  {
    unlock: 'Production launch, run from the runbook.',
    when: 'Days 36–40 · Net 7',
    checked: true
  }
];

export interface LedgerRow {
  day: string;
  title: string;
  body?: string;
  /** Index into P2P.split, or a short label such as "Free" or "Credited". */
  pay?: number | string;
  milestone?: boolean;
}

/** offers.json milestones, working days from a cleared first payment. */
export const LEDGER: LedgerRow[] = [
  {
    day: 'Before day 1',
    title: 'Brief, then a scope receipt',
    body: 'The story list, the acceptance checks and the price, in writing within 1 business day.',
    pay: 'Free'
  },
  {
    day: 'Day 1',
    title: 'First invoice clears',
    body: 'Sent only after you confirm the start in writing.',
    pay: 0
  },
  {
    day: 'Days 1–5',
    title: 'Milestone 1',
    body: 'The blueprint and a clickable staging prototype. Delivered inside the first payment and credited to the project.',
    pay: 'Credited',
    milestone: true
  },
  {
    day: 'Day 6',
    title: 'Milestone 1 accepted in writing',
    body: 'The build starts when this payment clears.',
    pay: 1
  },
  {
    day: 'Days 6–30',
    title: 'Build',
    body: 'A staging demo every week, with notes in your repo.'
  },
  {
    day: 'Days 31–35',
    title: 'You run the acceptance checks on staging',
    pay: 2
  },
  { day: 'Days 36–40', title: 'Production launch with the runbook', pay: 3 },
  { day: 'Then 30 days', title: 'Included care', pay: 'Included' }
];

export interface AcceptanceCheck {
  id: string;
  text: string;
  /** Optional: which stories or pages it covers (the sample receipt). */
  covers?: string;
}

/** offers.json acceptance_gate, agreed in writing at Milestone 1. */
export const CHECKS: AcceptanceCheck[] = [
  {
    id: 'A1',
    text: 'Every story in the scope cap passes an automated end-to-end test on staging.'
  },
  {
    id: 'A2',
    text: 'A test-mode purchase, a refund and a webhook replay all reconcile.'
  },
  { id: 'A3', text: 'One user’s account cannot read another user’s records.' },
  { id: 'A4', text: 'CI is green on your repo.' },
  {
    id: 'A5',
    text: 'The agreed key pages meet Core Web Vitals “good”: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.'
  },
  { id: 'A6', text: 'You sign.' }
];

export interface ProofRow {
  check: string;
  /** The acceptance check id it answers, when it answers one. */
  ref?: string;
  product: Product;
  /** Where to send the visitor; defaults to the product link with ?from=p2p. */
  href?: string;
  how: string;
  label?: string;
}

const byId = (id: string) => {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error(`No product ${id}`);
  return p;
};

/** strategy.md / offers.json proof_asset: each product with the check it meets. */
export const PROOF: ProofRow[] = [
  {
    check: 'Purchase and delivery',
    ref: 'A2',
    product: byId('acceptance-kit'),
    how: 'A live Stripe checkout. The release key appears on the confirmation page.'
  },
  {
    check: 'Refund',
    ref: 'A2',
    product: byId('nofo'),
    href: `https://nonprofitradar.com/?from=${FROM}#try`,
    how: 'Its release README records a signed sandbox payment and refund. New purchases are paused, so the link opens the free workspace.',
    label: 'New purchases paused'
  },
  {
    check: 'Sells only what it can deliver',
    product: byId('tessera'),
    how: 'Checkout opens only when delivery is ready.'
  }
];

export interface Faq {
  q: string;
  a: string;
  link?: { label: string; href: string };
}

export const FAQ: Faq[] = [
  {
    q: 'What if the product needs more than one workflow?',
    a: 'Then the quote is higher and still names every story. Whatever the price, anything not on the list is a change order or a later phase.'
  },
  {
    q: 'Who writes the code?',
    a: 'One person, me, running a supervised agent fleet. Agents draft the blueprint, the code, the tests and the deploy scripts. I review every milestone and do the design pass myself, and every change passes tests and your acceptance checks. The tools that see your code, and their terms, are written down on How I work.',
    link: { label: 'How I work', href: '/how-i-work/' }
  },
  {
    q: 'Do I own what you build?',
    a: 'The repo and the accounts are yours from day 1: staging and production run on your own accounts. I run the launch under a production role you grant for the launch window only. Full rights pass on the final payment.'
  },
  {
    q: 'Do we need a call?',
    a: 'No. The brief, the scope receipt and every milestone review are in writing. On request, a 20-minute call for a qualified brief, when I say yes; at most two a week.'
  },
  {
    q: 'Can you build the mobile app too?',
    a: 'Native mobile apps and app-store submission sit outside this offer. They are quoted separately from your brief, on the same written terms.',
    link: { label: 'Something else?', href: '#other-builds' }
  }
];

/* ---------------------------------------------------------------------------
   The sample scope receipt (P2.27). Everything below is fictional and labelled
   "Demo — fictional company, synthetic data" wherever it appears.
   ------------------------------------------------------------------------ */

export const DEMO_LABEL = 'Demo — fictional company, synthetic data';

export const DEMO = {
  company: 'Wrenfield Lessons',
  short: 'Wrenfield',
  domain: 'wrenfield.example',
  ref: 'SR-DEMO-0001',
  product: 'Lesson booking for independent music teachers',
  workflow: 'Book and pay for a lesson',
  roles: ['Teacher', 'Family'],
  paymentFlow: 'Lesson-pack checkout, with refunds',
  prototype: 'A no-code booking prototype with its first paying families',
  broke: 'Double bookings, and refunds done by hand'
};

export interface Story {
  id: string;
  role: string;
  title: string;
  text: string;
}

export const STORIES: Story[] = [
  {
    id: 'S1',
    role: 'Both',
    title: 'Sign up and sign in',
    text: 'A teacher or a family signs up, verifies an email address and signs in.'
  },
  {
    id: 'S2',
    role: 'Teacher',
    title: 'Publish availability',
    text: 'A teacher publishes weekly lesson slots and blocks out holidays.'
  },
  {
    id: 'S3',
    role: 'Family',
    title: 'Book a slot',
    text: 'A family picks an open slot and books it for one student.'
  },
  {
    id: 'S4',
    role: 'System',
    title: 'No double bookings',
    text: 'Two families can never hold the same slot, even when they book in the same second.'
  },
  {
    id: 'S5',
    role: 'Family',
    title: 'Buy a lesson pack',
    text: 'A family pays for a pack of lessons in one checkout. The booking confirms when the payment does.'
  },
  {
    id: 'S6',
    role: 'Family',
    title: 'Cancel and refund',
    text: 'A family cancels inside the teacher’s notice window and the unused lesson is refunded automatically.'
  },
  {
    id: 'S7',
    role: 'Teacher',
    title: 'See my ledger',
    text: 'A teacher sees their own students’ bookings, payments and refunds, and nobody else’s.'
  },
  {
    id: 'S8',
    role: 'Both',
    title: 'Get notified',
    text: 'Both sides get an email for every booking, change and refund.'
  }
];

/** Raised in the brief, outside the cap: a later phase or a change order. */
export const PARKED: string[] = [
  'Group classes',
  'Payouts to several teachers from one account (a marketplace)',
  'A waitlist when a slot fills'
];

export const DEMO_IN: ScopeLine[] = [
  {
    k: 'Blueprint',
    v: 'Keep the prototype’s screens, copy and booking order. Replace its data model, auth and payments.'
  },
  {
    k: 'Staging',
    v: 'A clickable staging prototype of S1–S8 on wrenfield.example’s staging account.'
  },
  {
    k: 'Build',
    v: 'S1–S8 rebuilt, with automated tests on sign-in, booking, checkout and refund.'
  },
  { k: 'CI', v: 'On Wrenfield’s repo, green before every release.' },
  {
    k: 'Deploys',
    v: 'Staging and production on Wrenfield’s own hosting and payment accounts.'
  },
  { k: 'Design', v: 'A design pass on every screen in S1–S8.' },
  {
    k: 'Runbook',
    v: 'The launch runbook, including the switch from the prototype.'
  },
  { k: 'Care', v: '30 days after launch, included.' }
];

export const DEMO_OUT: string[] = [
  'Any story not listed as S1–S8',
  'Native mobile apps and app-store submission',
  'Marketing, content and SEO campaigns',
  'Wrenfield’s hosting, email, payment-processor and API bills',
  'Re-keying the prototype’s bookings by hand',
  'Compliance certifications'
];

export const DEMO_CHECKS: AcceptanceCheck[] = [
  {
    id: 'A1',
    text: 'Each of S1–S8 passes an automated end-to-end test on staging.',
    covers: 'S1–S8'
  },
  {
    id: 'A2',
    text: 'A test-mode lesson-pack purchase, a refund and a webhook replay all reconcile with the booking ledger.',
    covers: 'S5 · S6'
  },
  {
    id: 'A3',
    text: 'One family’s account cannot read another family’s bookings or payments, and one teacher cannot read another teacher’s.',
    covers: 'S1 · S7'
  },
  {
    id: 'A4',
    text: 'CI is green on Wrenfield’s repo at the release commit.',
    covers: 'All'
  },
  {
    id: 'A5',
    text: 'The booking page and the checkout meet Core Web Vitals “good”: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.',
    covers: 'S3 · S5'
  },
  {
    id: 'A6',
    text: 'The founder signs this receipt’s acceptance block.',
    covers: '—'
  }
];
