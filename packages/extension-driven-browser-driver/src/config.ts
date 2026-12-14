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
	 * In `auto` typing mode, values up to this many characters are typed first;
	 * longer values are inserted in one step first, with typing as the
	 * fallback for fields that reject the insert. At the average pause, 200
	 * characters fit inside `humanTypingBudgetMs`.
	 */
	autoFastTypingThreshold: 200,
	/**
	 * Deadline for typing a value character by character. Longer values are
	 * typed in bursts so they fit; if the page is too slow to finish, typing
	 * stops and the attempt fails. Leaves room inside `tabCallTimeoutMs` for
	 * the actionability wait, click animation, verification and settling, so
	 * typing never outlives the call.
	 */
	humanTypingBudgetMs: 15_000,
};
