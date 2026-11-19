/**
 * The End-of-Life sample acceptance pack: data for /end-of-life-migration/
 * and /end-of-life-migration/sample/.
 *
 * DEMO: Quarrytide Logistics is a fictional company. The files in ./estate
 * were written for this sample. The output in ./runs is real: the MIT EOLkits
 * CLIs lambda-lifeline 1.0.0 and al2023-gate 1.0.0, run offline (no AWS
 * credentials) against those files on 8 Nov 2026. ./runs.json records each
 * command, its start time (UTC) and its exit code.
 *
 * Nothing in this module types a count: every number shown on the pages is
 * parsed from the raw output below, and the build fails if a pattern stops
 * matching. Line numbers in the work list are looked up in the files.
 */
import { createHash } from 'node:crypto';
import runsIndex from './runs.json';

const RAW_RUNS = import.meta.glob('./runs/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

const RAW_ESTATE = import.meta.glob('./estate/**/*', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

export const DEMO_LABEL = 'Demo — fictional company, synthetic data';
export const COMPANY = 'Quarrytide Logistics';
/** The example account ID AWS uses in its own documentation. */
export const ACCOUNT = '111122223333';
export const REGION = 'us-east-1';
export const ENVIRONMENTS = ['dev', 'staging', 'prod'] as const;

export interface Run {
  id: string;
  command: string;
  tool: string;
  version: string;
  /** ISO timestamp, UTC. */
  started: string;
  exit: number;
  /** Raw output, exactly as the tool printed it (the command line removed). */
  output: string;
}

export const RUNNER = runsIndex.runner;

export const RUNS: Record<string, Run> = Object.fromEntries(
  runsIndex.runs.map((r) => {
    const raw = RAW_RUNS[`./runs/${r.id}.txt`];
    if (!raw) throw new Error(`sample: missing raw output for ${r.id}`);
    const [first, ...rest] = raw.split('\n');
    if (first !== `$ ${r.command}`) throw new Error(`sample: ${r.id} command line drifted`);
    return [r.id, { ...r, output: rest.join('\n').replace(/^\n+/, '').replace(/\s+$/, '') }];
  })
);

export function run(id: string): Run {
  const r = RUNS[id];
  if (!r) throw new Error(`sample: no run ${id}`);
  return r;
}

/** The day the kits ran, YYYY-MM-DD. */
export const RUN_DAY = runsIndex.runs[0].started.slice(0, 10);

function must(re: RegExp, text: string, what: string): RegExpMatchArray {
  const m = text.match(re);
  if (!m) throw new Error(`sample: could not read ${what} from the raw output`);
  return m;
}

const lambdaScan = must(
  /Scanned (\d+) functions · (\d+) healthy · (\d+) at risk/,
  run('01-lambda-scan').output,
  'the Lambda scan summary'
);
const al2Scan = must(
  /Scanned (\d+) resource\(s\)\. (\d+) AL2/,
  run('06-al2-scan').output,
  'the AL2 scan summary'
);
const al2Days = must(/AL2 EOL: (\d+) day\(s\) ago/, run('06-al2-scan').output, 'the AL2 day count');
const cloudinit = must(/(\d+) finding\(s\) across/, run('07-al2-cloudinit').output, 'the cloud-init total');
const iac = must(/(\d+) runtime ref\(s\) would be updated/, run('02-lambda-iac').output, 'the IaC preview');

export const SUMMARY = {
  functions: +lambdaScan[1],
  functionsFlagged: +lambdaScan[3],
  perEnvironment: +lambdaScan[1] / ENVIRONMENTS.length,
  al2Resources: +al2Scan[1],
  al2OnAl2: +al2Scan[2],
  al2DaysPast: +al2Days[1],
  userDataFindings: +cloudinit[1],
  userDataCritical: (run('07-al2-cloudinit').output.match(/\[critical\]/g) || []).length,
  nativeDeps:
    (run('03-lambda-audit').output.match(/UPGRADE|REPLACE/g) || []).length +
    (run('04-lambda-audit2').output.match(/UPGRADE|REPLACE/g) || []).length,
  nodeRefs: +iac[1],
  gateExit: run('10-al2-gate').exit
};

/* Estate files ------------------------------------------------------------ */

export interface EstateFile {
  path: string;
  text: string;
  bytes: number;
  sha256: string;
  role: string;
}

const ROLES: Record<string, string> = {
  'README.txt': 'The demo label, in the folder itself',
  'services/template.yaml': 'SAM template: five functions per stage',
  'services/label-render/package.json': 'Dependencies of the label renderer',
  'services/quote-api/package.json': 'Dependencies of the quote API',
  'infra/hosts.tf': 'Terraform: dispatch host group and ECS workers',
  'hosts/user-data.sh': 'User data the dispatch hosts boot with',
  'hosts/packages.txt': 'Packages the hosts install',
  'aws/lambda-inventory.json': 'What the read-only role lists: Lambda',
  'aws/ec2-inventory.json': 'What the read-only role lists: EC2'
};

const ORDER = Object.keys(ROLES);

export const ESTATE: EstateFile[] = Object.entries(RAW_ESTATE)
  .map(([key, text]) => {
    const path = key.replace('./estate/', '');
    return {
      path,
      text,
      bytes: new TextEncoder().encode(text).length,
      sha256: createHash('sha256').update(text, 'utf8').digest('hex'),
      role: ROLES[path] ?? ''
    };
  })
  .sort((a, b) => ORDER.indexOf(a.path) - ORDER.indexOf(b.path));

export function estateFile(path: string): EstateFile {
  const f = ESTATE.find((e) => e.path === path);
  if (!f) throw new Error(`sample: no estate file ${path}`);
  return f;
}

/** 1-based line of the nth line containing `needle`. */
function lineOf(path: string, needle: string, nth = 1): number {
  const lines = estateFile(path).text.split('\n');
  let seen = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(needle) && ++seen === nth) return i + 1;
  }
  throw new Error(`sample: "${needle}" not found in ${path}`);
}

/* The work list: the inventory to file and line ------------------------- */

export type Path = 'transform' | 'hand' | 'iac' | 'host';

export const PATH_LABEL: Record<Path, string> = {
  transform: 'AWS Transform where it fits · reviewed',
  hand: 'By hand · tested',
  iac: 'IaC change',
  host: 'Host change'
};

export interface WorkItem {
  file: string;
  line: string;
  what: string;
  now: string;
  target: string;
  path: Path;
  /** Which run found it, or "read in the file". */
  foundBy: string;
}

const tpl = 'services/template.yaml';
const ud = 'hosts/user-data.sh';

export const WORK: WorkItem[] = [
  {
    file: tpl,
    line: String(lineOf(tpl, 'Runtime: nodejs20.x', 1)),
    what: 'quote-api function',
    now: 'nodejs20.x',
    target: 'nodejs24.x',
    path: 'transform',
    foundBy: 'lambda-lifeline scan, iac'
  },
  {
    file: tpl,
    line: String(lineOf(tpl, 'Runtime: nodejs20.x', 2)),
    what: 'label-render function',
    now: 'nodejs20.x',
    target: 'nodejs24.x',
    path: 'transform',
    foundBy: 'lambda-lifeline scan, iac'
  },
  {
    file: tpl,
    line: String(lineOf(tpl, 'Runtime: python3.10')),
    what: 'manifest-import function',
    now: 'python3.10',
    target: 'python3.12',
    path: 'transform',
    foundBy: 'lambda-lifeline scan'
  },
  {
    file: tpl,
    line: String(lineOf(tpl, 'Runtime: python3.11')),
    what: 'rate-sync function',
    now: 'python3.11',
    target: 'python3.12',
    path: 'hand',
    foundBy: 'lambda-lifeline scan'
  },
  {
    file: tpl,
    line: String(lineOf(tpl, 'Runtime: provided.al2')),
    what: 'scan-ingest custom runtime',
    now: 'provided.al2',
    target: 'provided.al2023',
    path: 'hand',
    foundBy: 'lambda-lifeline scan'
  },
  {
    file: 'services/label-render/package.json',
    line: String(lineOf('services/label-render/package.json', '"sharp"')),
    what: 'sharp, a native module',
    now: '0.32.6',
    target: '0.33.0 or later',
    path: 'hand',
    foundBy: 'lambda-lifeline audit'
  },
  {
    file: 'services/quote-api/package.json',
    line: String(lineOf('services/quote-api/package.json', '"bcrypt"')),
    what: 'bcrypt, a native module',
    now: '5.0.1',
    target: '5.1.1 or later',
    path: 'hand',
    foundBy: 'lambda-lifeline audit'
  },
  {
    file: 'infra/hosts.tf',
    line: String(lineOf('infra/hosts.tf', 'amzn2-ami')),
    what: 'Dispatch host AMI filter',
    now: 'amzn2-ami-kernel-5.10',
    target: 'al2023-ami-*-kernel-6.1',
    path: 'iac',
    foundBy: 'al2023-gate scan (6 resources)'
  },
  {
    file: 'infra/hosts.tf',
    line: String(lineOf('infra/hosts.tf', 'amazon-linux-2/')),
    what: 'ECS worker AMI parameter',
    now: 'amazon-linux-2',
    target: 'amazon-linux-2023',
    path: 'iac',
    foundBy: 'al2023-gate scan'
  },
  {
    file: ud,
    line: String(lineOf(ud, 'amazon-linux-extras')),
    what: 'nginx install',
    now: 'amazon-linux-extras',
    target: 'dnf install nginx',
    path: 'host',
    foundBy: 'al2023-gate cloudinit · critical'
  },
  {
    file: ud,
    line: `${lineOf(ud, '#!/usr/bin/python')}–${lineOf(ud, 'print urllib2')}`,
    what: 'Health check script',
    now: 'Python 2',
    target: 'Python 3',
    path: 'host',
    foundBy: 'al2023-gate cloudinit · critical; body read in the file'
  },
  {
    file: ud,
    line: `${lineOf(ud, 'enable ntpd')}–${lineOf(ud, 'start ntpd')}`,
    what: 'Time sync',
    now: 'ntpd',
    target: 'chronyd',
    path: 'host',
    foundBy: 'al2023-gate cloudinit · high'
  },
  {
    file: ud,
    line: `${lineOf(ud, 'yum update')}, ${lineOf(ud, 'yum install')}`,
    what: 'Package manager calls',
    now: 'yum',
    target: 'dnf',
    path: 'host',
    foundBy: 'al2023-gate cloudinit · medium'
  }
];

/* The production sign-off sheet: every quoted prod resource -------------- */

export interface Quoted {
  id: string;
  kind: string;
  now: string;
  target: string;
}

const lambdaInv = JSON.parse(estateFile('aws/lambda-inventory.json').text) as {
  Functions: { FunctionName: string; Runtime: string }[];
};
const ec2Inv = JSON.parse(estateFile('aws/ec2-inventory.json').text) as {
  findings: { resource_type: string; resource_id: string; ami_description: string; notes: string[] }[];
};

/** Upgrade targets as the scan printed them (Target column), keyed by runtime. */
const scanTargets: Record<string, string> = Object.fromEntries(
  [...run('01-lambda-scan').output.matchAll(/^qt-\S+\s+(\S+)\s+\S+\s+\S+\s+\d+\s+(\S+)$/gm)].map((m) => [
    m[1],
    m[2]
  ])
);

export const PROD_QUOTED: Quoted[] = [
  ...lambdaInv.Functions.filter((f) => f.FunctionName.startsWith('qt-prod-')).map((f) => ({
    id: f.FunctionName,
    kind: 'Lambda function',
    now: f.Runtime,
    target: scanTargets[f.Runtime] ?? 'see the scan'
  })),
  ...ec2Inv.findings
    .filter((f) => f.notes.some((n) => /prod/.test(n)) && !/2023/.test(f.ami_description))
    .map((f) => ({
      id: f.resource_id,
      kind:
        f.resource_type === 'launch_template'
          ? 'Launch template'
          : f.notes.some((n) => /ECS/.test(n))
            ? 'ECS container instance'
            : 'EC2 host',
      now: 'Amazon Linux 2',
      target: 'AL2023'
    }))
];
