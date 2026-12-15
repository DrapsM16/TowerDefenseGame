import { build } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
const { output } = await build({
	configFile: false,
	build: {
		target: "es2022",
		write: false,
		modulePreload: false,
		rollupOptions: { output: { inlineDynamicImports: true } },
	},
});
let html = output.find((f) => f.fileName === "index.html").source;
const js = output.find((f) => f.type === "chunk").code;
const css = output.find((f) => f.fileName.endsWith(".css")).source;
html = html
	.replace(
		/<script type="module"[^>]*><\/script>/,
		() =>
			'<script type="module">' +
			js.replace(/<\/script/gi, "<\\/script") +
			"</script>",
	)
	.replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>");
mkdirSync("artifacts", { recursive: true });
writeFileSync("artifacts/DrapsLabs-Defense.html", html);
