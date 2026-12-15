export const config = {
	/**
	 * Timeout (in ms) for DOM mutation observation during verification steps.
	 * Set to 300ms to allow sufficient time for DOM updates in slow CI environments.
	 */
	watchMutationTimeoutMs: 300,
	/** Max time to wait for a target to become actionable before acting. */
	actionabilityTimeoutMs: 5_000,
	/** The DOM counts as settled after this long without mutations. */
	settleQuietMs: 150,
	/** Upper bound on the settle wait, for pages that never go quiet. */
	settleTimeoutMs: 3_000,
	/** Max time to wait for a navigation to finish loading. */
	navigationTimeoutMs: 10_000,
	/**
	 * Default ceiling on a single call into a tab's content script, so a
	 * response that never arrives (e.g. a page frozen into bfcache) fails
	 * instead of hanging the tool call.
	 */
	tabCallTimeoutMs: 30_000,
	/**
	 * Most keystrokes a single fill call sends; the rest is reported as
	 * progress for the agent to send with `append`. Also the `auto` threshold:
	 * values up to this long get keystrokes, longer ones are inserted in one
	 * step first. At the 100 ms maximum pause this is 10 s of keystrokes.
	 */
	keystrokesMaxChars: 100,
	/**
	 * Safety limit on keystrokes within one call, for pages that handle each
	 * key slowly: keystrokes stop here and report how far they got. Leaves room
	 * inside `tabCallTimeoutMs` for the actionability wait, click animation,
	 * verification and settling, so keystrokes never outlive the call.
	 */
	keystrokesBudgetMs: 15_000,
};
