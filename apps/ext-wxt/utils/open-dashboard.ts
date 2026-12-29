/**
 * Open the extension's Dashboard web page (`dashboard.html`) in a browser tab.
 * Reuses and focuses an already-open dashboard tab when present instead of
 * opening duplicate tabs.
 */
export const openDashboard = async (hash = ""): Promise<void> => {
	const baseUrl = browser.runtime.getURL("/dashboard.html");
	const targetUrl = hash ? `${baseUrl}${hash}` : baseUrl;
	const existing = await browser.tabs.query({
		url: `${baseUrl}*`,
	});
	const tab = existing[0];
	if (tab?.id !== undefined) {
		await browser.tabs.update(tab.id, {
			active: true,
			...(hash
				? {
						url: targetUrl,
					}
				: {}),
		});
		if (tab.windowId !== undefined) {
			await browser.windows.update(tab.windowId, {
				focused: true,
			});
		}
		return;
	}
	await browser.tabs.create({
		url: targetUrl,
	});
};
