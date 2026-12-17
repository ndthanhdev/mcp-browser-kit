import type { z } from "zod";

/**
 * Extracts the value type from an OVER output schema
 */
type ExtractOverValue<Schema extends Record<string, z.ZodType>> =
	Schema extends {
		value: z.ZodOptional<infer V extends z.ZodType>;
	}
		? z.infer<V>
		: Record<string, never>;

type OverResult<Schema extends Record<string, z.ZodType>> =
	| {
			ok: true;
			value: ExtractOverValue<Schema>;
	  }
	| {
			ok: false;
			reason: string;
	  };

/**
 * Creates an OVER-shaped structured response from a discriminated ok/fail result
 */
export const createOverResponse = <Schema extends Record<string, z.ZodType>>(
	_outputSchema: Schema,
	result: OverResult<Schema>,
	textContent?: string,
) => {
	if (result.ok) {
		return {
			content: [
				{
					type: "text" as const,
					text: textContent ?? JSON.stringify(result.value),
				},
			],
			structuredContent: {
				ok: true,
				value: result.value,
				reason: undefined,
			},
		};
	}
	return {
		content: [
			{
				type: "text" as const,
				text: textContent ?? result.reason,
			},
		],
		structuredContent: {
			ok: false,
			value: undefined,
			reason: result.reason,
		},
	};
};

interface PageChangeSummary {
	changed: boolean;
	navigated: boolean;
	url: string;
	added: number;
	removed: number;
	tooLarge: boolean;
	diff?: string;
	detailsUnavailable?: boolean;
	partial?: {
		typed: number;
		total: number;
		next: string;
	};
}

const describeChange = (change: PageChangeSummary): string => {
	if (change.detailsUnavailable) {
		return "Done. The browser extension is outdated and cannot report what changed — re-read readable-elements to see the result, and update the extension.";
	}
	if (change.navigated) {
		return `Done. Navigated to ${change.url} — read readable-elements for the new page.`;
	}
	if (!change.changed) {
		return "Done. No readable elements changed.";
	}

	const counts = `${change.added} added, ${change.removed} removed`;
	if (change.tooLarge || !change.diff) {
		return `Done. Page changed (${counts}); diff too large to show — read readable-elements for the full snapshot.`;
	}
	return `Done. Page changed (${counts}).\n\`\`\`diff\n${change.diff}\n\`\`\``;
};

/**
 * Renders a page change as the text an agent reads: what is left to send when
 * a fill wrote only part of its text, a one-line summary, then the diff in a
 * fenced block, or a pointer to the full snapshot when omitted.
 */
export const formatPageChange = (change: PageChangeSummary): string => {
	const summary = describeChange(change);
	if (!change.partial) return summary;
	const { typed, total, next } = change.partial;
	return `Typed ${typed} of ${total} characters. Call again with append: true and the remaining ${total - typed} characters, starting with ${JSON.stringify(next)}.\n${summary}`;
};
