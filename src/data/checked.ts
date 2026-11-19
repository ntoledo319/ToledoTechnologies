/**
 * RECORD_CHECKED — the one day the hub's stale-able claims were re-read
 * against their sources, so every page carries a single date.
 *
 * On 2026-11-08 an agent:
 *  - fetched every product link in products.ts and every kit store page:
 *    all answered 200;
 *  - compared the kit prices on cra.toledotechnologies.com (/ and /pld/),
 *    ntoledo319.github.io/podfreeze/ and toledotechnologies.com/kit/ with
 *    prices.ts: every figure matches;
 *  - confirmed out/1.3.1 strategy.json (sha256 1a4e5ca4982a) and out/1.3.2
 *    offers.json (sha256 137914b2ebe2) are the files prices.ts was generated
 *    from, so the prices, scope and terms on the hub stand unchanged;
 *  - read the VS Code Marketplace counter for rupture.rupture-vscode
 *    (gallery API): 119 installs.
 *
 * Re-run every one of those checks before moving this date. The Deadline
 * Board keeps its own BOARD_VERIFIED (deadlines.ts), which is the same day.
 */
export const RECORD_CHECKED = '2026-11-08';

/** The VS Code Marketplace counter, as read on RECORD_CHECKED. */
export const VSCODE_INSTALLS = 119;
