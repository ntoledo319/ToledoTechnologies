/**
 * The AI tools that touch client code, as /how-i-work/ and every written
 * scope must name them (out/1.3.1 strategy.json owner decision ai-disclosure;
 * out/1.3.2 offers.json access_policy (f); roadmap P1.62).
 *
 * RULE: a row goes in only from an agent's check inside the provider account,
 * with the date of that check. Never from memory, a pricing page or a guess.
 * Each field is copied exactly as the account or the provider's current terms
 * state it, and `termsHref` links those terms.
 *
 * STATUS (2026-11-08): the account check has not been recorded, so the list
 * is empty: the page shows no register (only the options and the line that
 * the written scope lists every tool), never a pending stamp. This blocks the /how-i-work/
 * release (P1.62 done_when), not the preview. See SHARED-REQUESTS.md.
 */
export interface AiTool {
  /** Provider and product, exactly as named in the account. */
  provider: string;
  product: string;
  /** Plan tier as shown in the account's billing page. */
  planTier: string;
  /** The training setting as read in the account, e.g. "Off: not used to train models". */
  training: string;
  /** Retention of prompts and code, as the provider states it for that tier. */
  retention: string;
  /** Business-use terms that govern it (commercial terms, DPA). */
  businessTerms: string;
  termsHref: string;
  /** ISO date the agent read the account. */
  checked: string;
}

export const AI_TOOLS: AiTool[] = [];

/** The date the list's status was last confirmed (shown while it is empty). */
export const AI_TOOLS_STATUS = '2026-11-08';
