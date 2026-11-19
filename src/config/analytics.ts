/**
 * Cloudflare Web Analytics: the facts both halves of Analytics.astro share
 * (the build-time tag decision and the browser script that adds the beacon).
 *
 * The site tag is a PUBLIC value: it ships in the page source and is visible
 * to every visitor, so it is safe to commit. It is NOT a secret. To change it,
 * edit DEFAULT_TOKEN below or set PUBLIC_CF_BEACON_TOKEN in the build
 * environment. An empty token switches analytics off.
 *
 * This token is the "site_token" of the Cloudflare Web Analytics site created
 * for host toledotechnologies.com (the domain resolves straight to the VPS via
 * Porkbun, so it is not proxied through Cloudflare and needs this manual JS
 * beacon; there is no auto-inject). Manage it at:
 *   dash.cloudflare.com -> Analytics & Logs -> Web Analytics.
 */
const DEFAULT_TOKEN = '995219a111fe4d7e909f31238115e36e';

export const CF_BEACON_TOKEN = (
  import.meta.env.PUBLIC_CF_BEACON_TOKEN ?? DEFAULT_TOKEN
).trim();

export const CF_BEACON_SRC =
  'https://static.cloudflareinsights.com/beacon.min.js';

/**
 * How long after the page's load event the beacon is added (10 Nov 2026).
 * A default, chosen for speed; the owner may change it. As a plain
 * type="module" tag, Chrome fetched the beacon early and at high priority
 * from a second server, which pushed mobile LCP to 2.1 to 2.9 s in the lab
 * (hub-v3/perf, run 2). `defer` and adding it on the load event did not fix
 * that; 3 s after the load event passed every run. The cost: a visit that
 * ends before load + 3 s is not counted, and on a slow phone the load event
 * itself can take several seconds.
 */
export const CF_BEACON_DELAY_MS = 3000;
