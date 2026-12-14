import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { TestScreenLayout } from "../layouts/test-screen-layout";

export function meta() {
	return [
		{
			title: "Typing Test",
		},
	];
}

/**
 * A field that only accepts typed characters: a change counts only when a
 * key press came right before it, so one-step inserts are reverted by React.
 * `?slowKeyMs=N` makes every key press block the page for N ms.
 */
export function TypingTestScreen() {
	const [searchParams] = useSearchParams();
	const slowKeyMs = Number(searchParams.get("slowKeyMs") ?? 0);
	const [text, setText] = useState("");
	const keyPressed = useRef(false);

	const handleKeyDown = () => {
		if (slowKeyMs > 0) {
			const until = performance.now() + slowKeyMs;
			while (performance.now() < until) {
				// Busy-wait to simulate a page that handles each key slowly.
			}
		}
		keyPressed.current = true;
	};

	const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
		if (!keyPressed.current) return;
		keyPressed.current = false;
		setText(event.target.value);
	};

	return (
		<div className="p-5 font-sans max-w-3xl">
			<TestScreenLayout>
				<h1 data-testid="page-title" className="text-3xl font-bold mb-6">
					Typing Test Screen
				</h1>

				<section className="mb-8">
					<h2 className="text-2xl font-bold mb-4">Typing-only field</h2>
					<textarea
						data-testid="typing-only-textarea"
						aria-label="Typing only"
						placeholder="Type here"
						value={text}
						onKeyDown={handleKeyDown}
						onChange={handleChange}
						rows={4}
						className="px-4 py-2.5 text-base border border-gray-300 rounded w-full box-border resize-y"
					/>
				</section>

				<section>
					<h2 className="text-2xl font-bold mb-4">Current Field State</h2>
					<pre
						data-testid="typing-state"
						className="m-0 p-4 bg-gray-100 rounded border border-gray-300 whitespace-pre-wrap break-all"
					>
						{text}
					</pre>
				</section>
			</TestScreenLayout>
		</div>
	);
}
