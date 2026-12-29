import { useEffect } from "react";

const SCROLL_IDLE_MS = 800;
const SCROLLING_ATTR = "data-mbk-scrolling";

/**
 * Tracks active scroll events across the document via a single passive
 * capture-phase listener so CSS can reveal auto-hiding scrollbars during
 * keyboard, wheel, or programmatic scrolling and hide them once idle.
 */
export const useScrollActivity = () => {
	useEffect(() => {
		const timers = new WeakMap<Element, ReturnType<typeof setTimeout>>();
		const activeElements = new Set<Element>();

		const clearElement = (element: Element) => {
			const existing = timers.get(element);
			if (existing !== undefined) {
				clearTimeout(existing);
				timers.delete(element);
			}
			activeElements.delete(element);
			element.removeAttribute(SCROLLING_ATTR);
		};

		const handleScroll = (event: Event) => {
			const target =
				event.target === document
					? document.documentElement
					: event.target instanceof Element
						? event.target
						: null;
			if (!target) {
				return;
			}

			target.setAttribute(SCROLLING_ATTR, "true");
			activeElements.add(target);

			const previous = timers.get(target);
			if (previous !== undefined) {
				clearTimeout(previous);
			}

			timers.set(
				target,
				setTimeout(() => {
					clearElement(target);
				}, SCROLL_IDLE_MS),
			);
		};

		window.addEventListener("scroll", handleScroll, {
			capture: true,
			passive: true,
		});

		return () => {
			window.removeEventListener("scroll", handleScroll, {
				capture: true,
			});
			for (const element of activeElements) {
				clearElement(element);
			}
		};
	}, []);
};
