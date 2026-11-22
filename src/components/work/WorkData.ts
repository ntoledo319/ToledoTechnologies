/**
 * /work/ only: what the page adds to the shared product list (data/products.ts).
 *
 * Plan of record: out/1.3.3 microsite-map-v2.md ("What the /work/ cards hold",
 * Flagship demos), out/1.3.2 offers.json (prototype-to-product proof_asset) and
 * roadmap P1.61. Rules carried from the plan:
 *  - No customer counts, revenue, logos or testimonials. The only usage number
 *    is the VS Code Marketplace counter (it lives in products.ts).
 *  - Every product link carries ?from=work; Toledo Web carries ?from=work-web.
 *  - No link to a repo whose CI is red, so no GitHub links here.
 *  - DraftedFor is carded only after its release removes the /open footer link.
 *
 * Plates are dated captures of each live page, cropped to 16:10 and stored as
 * WebP kept as base64 text in src/pages/work/_plates/ (so the patch stays
 * text-only) and written out by src/pages/work/plates/[id].webp.ts. Re-capture with
 * services/tools/shot.mjs and change `captured` the same day.
 */
import { PRODUCTS, type Product } from '../../data/products';
import { LAMBDA_SCAN_FIXED, AWS_RUNTIMES } from '../../data/deadlines';

export const FROM = 'work';

export { AWS_RUNTIMES };

export interface Plate {
  src: string;
  alt: string;
  /** What the capture shows, for the caption. */
  shows: string;
  /** ISO day the capture was taken. */
  captured: string;
  /** Caption verb: a capture of the live page, or an image read from a listing. */
  kind?: 'captured' | 'read';
  /** Where the capture was taken, when it is not the product's own host. */
  at?: string;
}

export interface WorkExtra {
  /** The one thing a stranger can do with it now. */
  try?: { text: string; label: string; href: string };
  /** The acceptance check it already meets (offers.json prototype-to-product). */
  check?: string;
  /** An honest boundary, said where the product is shown. */
  limit?: string;
  /** Extra link shown under `try`, for a known gap. */
  caveat?: { text: string; href: string };
  plate?: Plate;
  /** The field it works in, for the intro strip. */
  field: string;
  /** schema.org SoftwareApplication fields. */
  category: string;
  os: string;
}

const CAPTURED = '2026-11-08';

export const EXTRAS: Record<string, WorkExtra> = {
  tessera: {
    field: 'PCI DSS',
    try: {
      text: 'Read the synthetic specimen sheet on its front page, then run the free check on a payment page you own.',
      label: 'Open the specimen',
      href: 'https://qi.toledotechnologies.com/'
    },
    check: 'Checkout opens only when delivery is ready.',
    limit: 'Not an assessor. Confirm scope with your acquirer or QSA.',
    plate: {
      src: '/work/plates/tessera.webp',
      alt: 'Tessera’s front page: a drafting-sheet layout with the headline “Prove what your payment page is running.”, a revisions table and a stamped synthetic seal.',
      shows: 'Front page, synthetic specimen',
      captured: CAPTURED
    },
    category: 'SecurityApplication',
    os: 'Web browser'
  },
  'cra-kit': {
    field: 'EU CRA and PLD',
    try: {
      text: 'Paste a lockfile or SBOM into the free CRA lockfile check. It runs in your browser.',
      label: 'Open the CRA lockfile check',
      href: 'https://cra.toledotechnologies.com/check/'
    },
    limit: 'Engineering, not legal advice.',
    plate: {
      src: '/work/plates/cra.webp',
      alt: 'The CRA kit’s front page, set like a printed brief: “Something you ship is being exploited. You have 24 hours.”',
      shows: 'Front page',
      captured: CAPTURED
    },
    category: 'SecurityApplication',
    os: 'Web browser'
  },
  eolkits: {
    field: 'AWS deprecations',
    try: {
      text: 'Drop a SAM, CDK, Terraform or Serverless file on the free scanner. Nothing is uploaded.',
      label: 'Open the scanner',
      href: 'https://eolkits.com/scan/'
    },
    caveat: LAMBDA_SCAN_FIXED
      ? undefined
      : { text: 'Lambda dates: see AWS’s runtimes table', href: AWS_RUNTIMES },
    plate: {
      src: '/work/plates/eolkits.webp',
      alt: 'EOLkits’ index of AWS migration error fixes: a dark page listing error messages in monospace, each with its platform.',
      shows: 'Error-fix index',
      at: 'eolkits.com/fix',
      captured: CAPTURED
    },
    category: 'DeveloperApplication',
    os: 'Web browser, macOS, Linux'
  },
  podfreeze: {
    field: 'CocoaPods',
    try: {
      text: 'Check a Podfile.lock in the browser. Nothing is uploaded.',
      label: 'Open the podfreeze checker',
      href: 'https://ntoledo319.github.io/podfreeze/check.html'
    },
    plate: {
      src: '/work/plates/podfreeze.webp',
      alt: 'podfreeze’s front page: a dark, plain developer page with the install command and an orange “Check your Podfile.lock now” button.',
      shows: 'Front page',
      captured: CAPTURED
    },
    category: 'DeveloperApplication',
    os: 'Web browser, macOS'
  },
  nofo: {
    field: 'Federal grants',
    try: {
      text: 'Bring a funding notice to the free workspace. No account needed.',
      label: 'Open the workspace',
      href: 'https://nonprofitradar.com/'
    },
    check: 'A signed sandbox payment and refund, recorded with the release.',
    plate: {
      src: '/work/plates/nofo.webp',
      alt: 'NOFO Workspace’s front page: a dark app shell with a sidebar, the headline “Keep every grant requirement connected to its source.” and a notice that new purchases are unavailable.',
      shows: 'Front page',
      captured: CAPTURED
    },
    category: 'BusinessApplication',
    os: 'Web browser'
  },
  paulatim: {
    field: 'Windows',
    try: {
      text: 'Listed in the Microsoft Store, which means it passed Microsoft’s own certification.',
      label: 'Open the listing',
      href: 'https://apps.microsoft.com/detail/9PLRSZZMFPJH'
    },
    plate: {
      src: '/work/plates/paulatim.webp',
      alt: 'Paulatim’s Today screen on Windows: a calm planner with a check-in summary, one suggested next step and the day ahead.',
      shows: 'Store screenshot',
      captured: CAPTURED,
      kind: 'read'
    },
    category: 'LifestyleApplication',
    os: 'Windows'
  },
  'acceptance-kit': {
    field: 'Data migrations',
    try: {
      text: 'Read the sample report: the kit’s real output on two fictional exports.',
      label: 'Open the sample',
      href: '/kit/sample/'
    },
    check:
      'A live Stripe checkout; the release key shows on the confirmation page.',
    plate: {
      src: '/work/plates/acceptance-kit.webp',
      alt: 'The kit’s sample report page: “Six rows in. Six rows out. Five still need a decision.”, labelled fictional data.',
      shows: 'Sample report, fictional data',
      at: 'toledotechnologies.com/kit/sample',
      captured: CAPTURED
    },
    category: 'DeveloperApplication',
    os: 'Python 3 (standard library), any OS'
  }
};

/**
 * DraftedFor: the 8th card, held back. Its footer still links /open, a public
 * page showing the studio's own sales (GET 2026-11-08). Flip this only after an
 * agent curl of saiditright.com finds no link to /open or any other revenue,
 * order or ops page, and set `checked` to that day.
 */
export const DRAFTEDFOR_OPEN_LINK_REMOVED = false;

const DRAFTEDFOR: Product = {
  id: 'draftedfor',
  name: 'DraftedFor',
  outcome:
    'Writes first drafts of eulogies, speeches and letters from the details a person enters.',
  proves: 'A consumer product, end to end',
  form: 'Web app · 120 pages',
  href: 'https://saiditright.com/',
  host: 'saiditright.com',
  checked: '2026-11-08'
};

const DRAFTEDFOR_EXTRA: WorkExtra = {
  field: 'Consumer writing',
  category: 'LifestyleApplication',
  os: 'Web browser'
};

/**
 * /work/ only: the day an agent fetched each card's `href` and got a 200
 * (curl, 2026-11-22 UTC; the Microsoft Store listing answers 200 after its
 * own locale redirect). A card listed here shows its visible stamp, "Our
 * product · Live · checked <day>". Re-check before changing a date, and drop
 * a card from this list if its site stops answering 200. products.ts
 * `checked` stays the record for the other pages.
 */
const WORK_CHECKED: Record<string, string> = {
  tessera: '2026-11-22',
  'cra-kit': '2026-11-22',
  eolkits: '2026-11-22',
  podfreeze: '2026-11-22',
  nofo: '2026-11-22',
  paulatim: '2026-11-22',
  'acceptance-kit': '2026-11-22'
};

export interface WorkProduct extends Product {
  extra: WorkExtra;
  /** Set when the card's site answered 200 on that day (WORK_CHECKED). */
  stamped?: boolean;
}

/** The products shown on /work/, in plan order, with DraftedFor last when released. */
export const WORK_PRODUCTS: WorkProduct[] = [
  ...PRODUCTS.map((p) => ({
    ...p,
    checked: WORK_CHECKED[p.id] ?? p.checked,
    stamped: p.id in WORK_CHECKED,
    extra: EXTRAS[p.id] ?? {
      field: p.proves,
      category: 'WebApplication',
      os: 'Web browser'
    }
  })),
  ...(DRAFTEDFOR_OPEN_LINK_REMOVED
    ? [{ ...DRAFTEDFOR, extra: DRAFTEDFOR_EXTRA }]
    : [])
];

/** Toledo Web: linked as a live design study, not carded as a product. */
export const TOLEDO_WEB = {
  name: 'Toledo Web',
  host: 'web.toledotechnologies.com',
  href: 'https://web.toledotechnologies.com/?from=work-web',
  checked: '2026-11-08',
  /** Its live headline (GET 2026-11-08). */
  headline: 'Websites that don’t look like everyone else’s.',
  plate: {
    src: '/work/plates/toledo-web.webp',
    alt: 'Toledo Web’s front page: a dark editorial headline in a large serif, “Websites that don’t look like everyone else’s”, with “don’t” set in rose italic.',
    shows: 'Front page',
    captured: CAPTURED
  } satisfies Plate,
  /** The tokens this site's Carbon mode takes from it (styles/record.css). */
  swatches: [
    { name: 'Carbon', hex: '#0a0a0a', role: 'Ground' },
    { name: 'Bone', hex: '#d4cfc7', role: 'Text' },
    { name: 'Champagne', hex: '#e3d5bf', role: 'Accent' },
    { name: 'Rose', hex: '#d899a7', role: 'Toledo Web only' }
  ]
};

const WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten'
];
/** 7 → "seven". */
export function countWord(n: number): string {
  return WORDS[n] ?? String(n);
}

/** Append ?from=<tag>, keeping any existing query. */
export function tagged(href: string, tag = FROM): string {
  const join = href.includes('?') ? '&' : '?';
  return `${href}${join}from=${encodeURIComponent(tag)}`;
}
