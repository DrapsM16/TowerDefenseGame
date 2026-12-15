import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
	executablePath: process.env.CHROME || "/tmp/chromium",
	args: [
		"--no-sandbox",
		"--enable-unsafe-swiftshader",
		"--use-angle=swiftshader",
	],
});
try {
	const p = await b.newPage({
		viewport: { width: 1280, height: 720 },
		hasTouch: true,
	});
	const errors = [];
	p.on("pageerror", (e) => {
		errors.push(e.message);
		console.log(e.message);
	});
	await p.goto(process.env.URL || "http://localhost:5173");
	await p.waitForSelector("#newGame[style*=left]");
	const shot = async (name) => {
		await p.waitForTimeout(650);
		await p.screenshot({ path: "artifacts/" + name + ".png" });
	};
	await shot("floor");
	await p.setViewportSize({ width: 390, height: 844 });
	await shot("phone");
	await p.tap("#store");
	await p.tap("#back");
	await p.tap("#newGame");
	await p.tap("#back");
	await p.setViewportSize({ width: 1280, height: 720 });
	await p.click("#library");
	await p.waitForSelector("#catalog img[data-loaded]");
	assert.equal(await p.locator("#catalog button").count(), 12);
	await shot("catalog");
	await p.click("#tab10");
	await p.waitForSelector("#bp15");
	await p.click("#allTowers");
	await p.click("#return");
	await p.click("#newGame");
	await p.click("#map3");
	await p.click("#launch");
	await shot("corners");
	assert.deepEqual(errors, []);
	console.log("studio passed");
} finally {
	await b.close();
}
