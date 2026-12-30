import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = import.meta.dirname;

// Replaces <!-- include:name --> with partials/name.html, so the pages can share
// their head, header and footer.
const includePartials = {
	name: "include-partials",
	transformIndexHtml: {
		order: "pre",
		handler: (html) =>
			html.replace(/<!-- include:([a-z]+) -->/g, (_, name) =>
				readFileSync(resolve(root, `partials/${name}.html`), "utf8").trim()
			),
	},
};

// Any path that isn't a page or a file is a room. In production App Platform's
// `catchall_document` does this; here it is mirrored for `vite` and `vite preview`.
const serveRooms = (server) => {
	server.middlewares.use((req, res, next) => {
		const { pathname, search } = new URL(req.url, "http://localhost");
		const wantsPage = req.headers.accept?.includes("text/html");

		if (/^\/(terms|privacy)$/.test(pathname)) req.url = `${pathname}/${search}`;
		else if (wantsPage && !/^\/((terms|privacy)\/)?$/.test(pathname) && !pathname.includes(".")) {
			req.url = `/room.html${search}`;
		}
		next();
	});
};

// A privacy first web analytics, in production builds only.
const analytics = {
	name: "analytics",
	apply: "build",
	transformIndexHtml: () => [{ tag: "script", attrs: { async: true, src: "https://cabin.veenew.com/hello.js" } }],
};

export default defineConfig({
	appType: "mpa",
	plugins: [
		includePartials,
		analytics,
		{ name: "serve-rooms", configureServer: serveRooms, configurePreviewServer: serveRooms },
	],
	resolve: {
		// The room's template lives in room.html, so Vue needs its template compiler.
		alias: { vue: "vue/dist/vue.esm-bundler.js" },
	},
	define: {
		__VUE_OPTIONS_API__: true,
		__VUE_PROD_DEVTOOLS__: false,
		__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
	},
	build: {
		rolldownOptions: {
			input: ["index.html", "room.html", "terms/index.html", "privacy/index.html"].map((page) => resolve(root, page)),
		},
	},
	server: { port: 8000 },
	preview: { port: 8000 },
});
