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
	 * Most characters a single fill call types; the rest is reported as
	 * progress for the agent to send with `append`. Also the `auto` threshold:
	 * values up to this long are typed, longer ones are inserted in one step
	 * first. At the 100 ms maximum pause this is 10 s of typing.
	 */
	humanTypingMaxChars: 100,
	/**
	 * Safety limit on typing within one call, for pages that handle each key
	 * slowly: typing stops here and reports how far it got. Leaves room inside
	 * `tabCallTimeoutMs` for the actionability wait, click animation,
	 * verification and settling, so typing never outlives the call.
	 */
	humanTypingBudgetMs: 15_000,
};
