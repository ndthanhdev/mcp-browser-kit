import { index, type RouteConfig, route } from "@react-router/dev/routes";

const routes = [
	index("pages/home.tsx"),
	route("click-test", "pages/click-test.tsx"),
	route("form-test", "pages/form-test.tsx"),
	route("rich-input-test", "pages/rich-input-test.tsx"),
	route("text-test", "pages/text-test.tsx"),
	route("javascript-test", "pages/javascript-test.tsx"),
	route("fallback-test", "pages/fallback-test.tsx"),
	route("snapshot-test", "pages/snapshot-test.tsx"),
	route("scroll-test", "pages/scroll-test.tsx"),
	route("iframe-test", "pages/iframe-test.tsx"),
	route("iframe-test/inner", "pages/iframe-test-inner.tsx"),
	route("popup-test", "pages/popup-test.tsx"),
	route("auto-wait-test", "pages/auto-wait-test.tsx"),
	route("typing-test", "pages/typing-test.tsx"),
] satisfies RouteConfig;

export default routes;
