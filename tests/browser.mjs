import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("artifacts", { recursive: true });
const b = await chromium.launch({
	executablePath: process.env.CHROME || "/usr/bin/chromium",
	args: [
		"--no-sandbox",
		"--enable-unsafe-swiftshader",
		"--use-angle=swiftshader",
	],
});
try {
	const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
	let errors = [];
	p.on("pageerror", (e) => {
		console.log(e);
		errors.push(e.message);
	});
	p.on("response", (r) => {
		if (r.status() >= 400) errors.push(r.url());
	});
	p.on("requestfailed", (r) => errors.push(r.url()));
	p.on("console", (m) => {
		if (m.type() === "error") errors.push(m.text());
	});
	await p.goto(process.env.URL || "http://localhost:5173");
	await p.waitForFunction(() => window.state);
	await p.click("#newGame");
	await p.click("#launch");
	await p.screenshot({ path: "artifacts/small.png" });
	await p.click("#buy0");
	await p.mouse.click(505, 248);
	await p.waitForFunction(() => state().towers.length === 1);
	await p.click("#play");
	await p.waitForFunction(() => state().tick > 0);
	await p.click("#pause");
	await p.click("#eye");
	await p.keyboard.press("Escape");
	await p.setViewportSize({ width: 1920, height: 1080 });
	await p.waitForFunction(() => {
		const canvas = document.querySelector("canvas");
		return canvas.clientWidth >= 1600 && canvas.width === canvas.clientWidth;
	});
	await p.screenshot({ path: "artifacts/wide.png" });
	await p.setViewportSize({ width: 800, height: 500 });
	await p.click("#settings");
	await p.check("#optmotion");
	await p.locator("#optmusic").press("Home");
	await p.click("#guest2");
	await p.waitForFunction(() => window.state && state().towers.length === 0);
	await p.click("#workshop");
	assert.equal(await p.isChecked("#optmotion"), true);
	assert.equal(await p.inputValue("#optmusic"), "0");
	await p.click("#guest1");
	await p.waitForFunction(() => window.state && state().towers.length === 1);
	if (
		await p.evaluate(
			() =>
				location.protocol !== "file:" &&
				navigator.serviceWorker.controller !== null,
		)
	) {
		await p.context().setOffline(true);
		await p.reload();
		console.log("offline", errors);
		await p.waitForFunction(() => window.state && state().towers.length === 1);
		await p.context().setOffline(false);
	}
	assert.deepEqual(errors, []);
} finally {
	await b.close();
}
